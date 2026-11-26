
from rest_framework import serializers

from .models import NotificationTrigger, NotificationTemplate


class NotificationTemplateSerializer(serializers.ModelSerializer):
    # Allow the dashboard to assign a template to a trigger using its ID.
    trigger = serializers.PrimaryKeyRelatedField(
        queryset=NotificationTrigger.objects.all()
    )

    class Meta:
        model = NotificationTemplate
        fields = [
            "id",
            "trigger",
            "channel",
            "title",
            "subject",
            "body",
            "variable_mapping",
            "is_enabled",
        ]
        read_only_fields = ["id"]


class NotificationTriggerSerializer(serializers.ModelSerializer):
    # Include associated templates when fetching trigger details.
    templates = NotificationTemplateSerializer(many=True, read_only=True)

    class Meta:
        model = NotificationTrigger
        fields = [
            "id",
            "name",
            "event_key",
            "is_active",
            "templates",
        ]
        read_only_fields = ["id"]
