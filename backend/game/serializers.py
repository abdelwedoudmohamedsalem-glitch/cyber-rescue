from rest_framework import serializers
from .models import Mission
class MissionPublicSerializer(serializers.ModelSerializer):
    class Meta:
        model=Mission
        fields=["id","order","title","category","description","evidence_label","evidence","question","placeholder","points"]
