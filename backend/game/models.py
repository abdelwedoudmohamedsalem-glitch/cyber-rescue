
import uuid

from django.db import models
from django.db.models.functions import Lower
from django.core.validators import RegexValidator


class Player(models.Model):
    pseudo = models.CharField(
        max_length=20,
        validators=[
            RegexValidator(
                regex=r"^[A-Za-z0-9_-]{3,20}$",
                message="Le pseudo doit contenir entre 3 et 20 caractères : lettres, chiffres, tirets ou underscores."
            )
        ]
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                Lower("pseudo"),
                name="unique_player_pseudo_ci"
            )
        ]

    def __str__(self):
        return self.pseudo


class GameSession(models.Model):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    player = models.ForeignKey(
        Player,
        on_delete=models.PROTECT,
        related_name="sessions",
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    score = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"{self.player} - {self.score} points"


class Mission(models.Model):
    id = models.SlugField(primary_key=True, max_length=50)
    order = models.PositiveSmallIntegerField(unique=True)
    title = models.CharField(max_length=160)
    category = models.CharField(max_length=60)
    description = models.TextField()
    evidence_label = models.CharField(max_length=160)
    evidence = models.TextField()
    question = models.CharField(max_length=300)
    placeholder = models.CharField(max_length=100, blank=True)
    answer = models.CharField(max_length=200)
    hint = models.TextField()
    points = models.PositiveSmallIntegerField(default=200)
    active = models.BooleanField(default=True)

    class Meta:
        ordering = ["order"]


class MissionProgress(models.Model):
    session = models.ForeignKey(
        GameSession,
        on_delete=models.CASCADE,
        related_name="progress"
    )
    mission = models.ForeignKey(
        Mission,
        on_delete=models.CASCADE
    )
    completed_at = models.DateTimeField(null=True, blank=True)
    hint_used = models.BooleanField(default=False)
    awarded = models.PositiveSmallIntegerField(default=0)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["session", "mission"],
                name="unique_session_mission"
            )
        ]
