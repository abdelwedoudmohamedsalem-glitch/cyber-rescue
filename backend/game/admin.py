from django.contrib import admin
from .models import GameSession, Mission, MissionProgress
@admin.register(Mission)
class MissionAdmin(admin.ModelAdmin):
    list_display=("order","title","category","active")
    list_filter=("category","active")
admin.site.register(GameSession)
admin.site.register(MissionProgress)
