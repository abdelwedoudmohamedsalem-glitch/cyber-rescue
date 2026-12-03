from django.db.models import F, Window, ExpressionWrapper, DurationField
from django.db.models.functions import RowNumber
import re

from django.utils import timezone
from rest_framework.decorators import api_view, throttle_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.throttling import AnonRateThrottle

from .models import GameSession, Mission, MissionProgress, Player
from .serializers import MissionPublicSerializer
from .services import normalize_answer

SESSION_KEY = "cyber_rescue_session"


@api_view(["GET"])
def health(request):
    return Response({
        "status": "ok",
        "service": "cyber-rescue-api"
    })


@api_view(["GET"])
def missions(request):
    return Response(
        MissionPublicSerializer(
            Mission.objects.filter(active=True),
            many=True
        ).data
    )


@api_view(["POST"])
def start_game(request):
    pseudo = request.data.get("pseudo")

    if not isinstance(pseudo, str):
        return Response(
            {"error": "Le pseudonyme est obligatoire."},
            status=status.HTTP_400_BAD_REQUEST
        )

    pseudo = pseudo.strip()

    if not re.fullmatch(r"[A-Za-z0-9_-]{3,20}", pseudo):
        return Response(
            {
                "error": (
                    "Le pseudo doit contenir entre 3 et 20 caractères : "
                    "lettres, chiffres, tirets ou underscores."
                )
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    player, created = Player.objects.get_or_create(
        pseudo__iexact=pseudo,
        defaults={"pseudo": pseudo}
    )

    game = GameSession.objects.create(player=player)

    request.session[SESSION_KEY] = str(game.id)
    request.session.set_expiry(60 * 60 * 8)

    return Response(
        {
            "ok": True,
            "pseudo": player.pseudo,
            "session_id": str(game.id)
        },
        status=status.HTTP_201_CREATED
    )


def get_game(request):
    sid = request.session.get(SESSION_KEY)

    if not sid:
        return None

    try:
        return GameSession.objects.get(id=sid)
    except (GameSession.DoesNotExist, ValueError):
        return None


@api_view(["GET"])
def game_state(request):
    game = get_game(request)

    if not game:
        return Response({"started": False})

    done = list(
        game.progress.filter(
            completed_at__isnull=False
        ).values_list("mission__order", flat=True)
    )

    return Response({
        "started": True,
        "score": game.score,
        "completed": done,
        "finished": bool(game.completed_at),
        "pseudo": game.player.pseudo if game.player else None,
        "elapsed_seconds": max(
            0,
            int(
                (
                    (game.completed_at or timezone.now())
                    - game.created_at
                ).total_seconds()
            )
        )
    })


@api_view(["POST"])
@throttle_classes([AnonRateThrottle])
def submit_answer(request):
    game = get_game(request)

    if not game:
        return Response(
            {"error": "Session absente. Démarrez une partie."},
            status=401
        )

    mid = request.data.get("mission_id")
    answer = request.data.get("answer")

    if not isinstance(mid, str) or not isinstance(answer, str):
        return Response(
            {"error": "mission_id et answer sont requis."},
            status=400
        )

    try:
        mission = Mission.objects.get(id=mid, active=True)
    except Mission.DoesNotExist:
        return Response({"error": "Mission introuvable."}, status=404)

    if game.completed_at:
        return Response({"error": "Session terminée."}, status=409)

    progress, _ = MissionProgress.objects.get_or_create(
        session=game,
        mission=mission
    )

    if progress.completed_at:
        return Response({"ok": True, "score": game.score})

    expected = (
        game.progress.filter(completed_at__isnull=False).count() + 1
    )

    if mission.order != expected:
        return Response(
            {"error": "Terminez les missions dans l'ordre."},
            status=409
        )

    if normalize_answer(answer) != normalize_answer(mission.answer):
        return Response({
            "ok": False,
            "message": "Réponse incorrecte. Analysez à nouveau les éléments."
        })

    award = max(
        0,
        mission.points - (50 if progress.hint_used else 0)
    )

    progress.completed_at = timezone.now()
    progress.awarded = award
    progress.save(update_fields=["completed_at", "awarded"])

    game.score += award

    if (
        game.progress.filter(completed_at__isnull=False).count()
        == Mission.objects.filter(active=True).count()
    ):
        game.completed_at = timezone.now()
        game.save(update_fields=["score", "completed_at"])
    else:
        game.save(update_fields=["score"])

    return Response({
        "ok": True,
        "finished": bool(game.completed_at),
        "score": game.score,
        "awarded": award
    })


@api_view(["POST"])
def show_hint(request):
    game = get_game(request)

    if not game:
        return Response({"error": "Session absente."}, status=401)

    mid = request.data.get("mission_id")

    try:
        mission = Mission.objects.get(id=mid, active=True)
    except Mission.DoesNotExist:
        return Response({"error": "Mission introuvable."}, status=404)

    expected = (
        game.progress.filter(completed_at__isnull=False).count() + 1
    )

    if mission.order != expected:
        return Response(
            {"error": "Mission non accessible."},
            status=409
        )

    progress, _ = MissionProgress.objects.get_or_create(
        session=game,
        mission=mission
    )

    progress.hint_used = True
    progress.save(update_fields=["hint_used"])

    return Response({
        "hint": mission.hint,
        "used": True
    })

@api_view(["GET"])
def leaderboard(request):
    results = (
        GameSession.objects
        .filter(
            completed_at__isnull=False,
            player__isnull=False
        )
        .annotate(
            elapsed=ExpressionWrapper(
                F("completed_at") - F("created_at"),
                output_field=DurationField()
            )
        )
        .annotate(
            player_rank=Window(
                expression=RowNumber(),
                partition_by=[F("player_id")],
                order_by=[
                    F("score").desc(),
                    F("elapsed").asc(),
                    F("completed_at").asc()
                ]
            )
        )
        .filter(player_rank=1)
        .order_by(
            "-score",
            "elapsed",
            "completed_at"
        )[:10]
    )

    ranking = []

    for position, game in enumerate(results, start=1):
        ranking.append({
            "rank": position,
            "pseudo": game.player.pseudo,
            "score": game.score,
            "elapsed_seconds": max(
                0,
                int(game.elapsed.total_seconds())
            ),
            "completed_at": game.completed_at
        })

    return Response({
        "count": len(ranking),
        "leaderboard": ranking
    })
