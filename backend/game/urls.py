from django.urls import path
from . import views

urlpatterns = [
    path("health/", views.health),
    path("missions/", views.missions),
    path("game/start/", views.start_game),
    path("game/state/", views.game_state),
    path("game/answer/", views.submit_answer),
    path("game/hint/", views.show_hint),
    path("leaderboard/", views.leaderboard),
]
