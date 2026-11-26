
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework import viewsets
from rest_framework.permissions import IsAdminUser

from .models import NotificationTrigger, NotificationTemplate
from .serializers import (
    NotificationTriggerSerializer,
    NotificationTemplateSerializer,
)

from .services.email_service import send_email
from .services.whatsapp_service import send_whatsapp
from .services.push_service import send_push


class NotificationTriggerViewSet(viewsets.ModelViewSet):
    # Only authenticated staff users can manage triggers.
    permission_classes = [IsAdminUser]

    queryset = NotificationTrigger.objects.all().order_by("id")
    serializer_class = NotificationTriggerSerializer


class NotificationTemplateViewSet(viewsets.ModelViewSet):
    # Only authenticated staff users can manage templates.
    permission_classes = [IsAdminUser]

    serializer_class = NotificationTemplateSerializer

    def get_queryset(self):
        # Start with all notification templates.
        queryset = NotificationTemplate.objects.select_related(
            "trigger"
        ).all().order_by("id")

        # Allow filtering templates by trigger ID.
        trigger_id = self.request.query_params.get("trigger")
        if trigger_id:
            queryset = queryset.filter(trigger_id=trigger_id)

        # Allow filtering templates by channel.
        channel = self.request.query_params.get("channel")
        if channel:
            queryset = queryset.filter(channel=channel.upper())

        return queryset

# Keeps unknown template variables unchanged instead of raising KeyError.
class SafeFormatDict(dict):
    def __missing__(self, key):
        return "{" + key + "}"


class TestNotificationView(APIView):
    # Only admin users can test notification templates.
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        # Get the selected template.
        template = get_object_or_404(
            NotificationTemplate,
            pk=pk
        )

        # Use the logged-in admin's details for testing.
        user = request.user

        context = SafeFormatDict({
            "name": user.get_full_name() or user.get_username(),
            "email": user.email,
            "user_id": user.pk,
            "phone": (
                getattr(getattr(user, "profile", None), "phone_number", None)
                or ""
            ),
            "external_user_id": str(user.pk),
        })

        # Replace template variables with test user details.
        body = template.body.format_map(context)
        title = template.title.format_map(context)
        subject = template.subject.format_map(context)

        try:
            # Send only through the selected template's channel.
            if template.channel == "EMAIL":

                if not user.email:
                    return Response(
                        {"detail": "Your account does not have an email address."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                result = send_email(
                    user.email,
                    subject or template.trigger.name,
                    body
                )

            elif template.channel == "WHATSAPP":

                phone = context["phone"]

                if not phone:
                    return Response(
                        {"detail": "Your account does not have a phone number."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                result = send_whatsapp(phone, body.strip())

            elif template.channel == "WEB_PUSH":

                result = send_push(
                    str(user.pk),
                    title or template.trigger.name,
                    body
                )

            else:
                return Response(
                    {"detail": "Unsupported notification channel."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            return Response({
                "message": "Test notification sent successfully.",
                "channel": template.channel,
                "result": result
            }, status=status.HTTP_200_OK)

        except Exception as error:
            return Response({
                "detail": "Failed to send test notification.",
                "error": str(error)
            }, status=status.HTTP_502_BAD_GATEWAY)
