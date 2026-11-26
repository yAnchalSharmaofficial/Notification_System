
from .email_service import send_email
from .whatsapp_service import send_whatsapp
from .push_service import send_push

from ..models import NotificationTrigger


class SafeDict(dict):
    """Keep unknown template variables unchanged."""

    def __missing__(self, key):
        return "{" + key + "}"


def dispatch_notification(event_key, user, context=None):
    """
    Find an active trigger and send notifications
    through all enabled channels.
    """

    context = context or {}

    # Fetch the user's WhatsApp number from UserProfile.
    profile = getattr(user, "profile", None)
    phone = profile.phone_number if profile else ""

    # Default values available in notification templates.
    variables = {
        "name": user.get_full_name() or user.username,
        "email": user.email,
        "user_id": str(user.id),
        "phone": phone or "",
        "external_user_id": str(user.id),
    }

    # Custom values can override or add template variables.
    variables.update(context)

    try:
        trigger = NotificationTrigger.objects.get(
            event_key=event_key,
            is_active=True,
        )
    except NotificationTrigger.DoesNotExist:
        return [
            {"status": "skipped", "reason": "Trigger not found or inactive"}
        ]

    results = []

    # Process each enabled channel template.
    templates = trigger.templates.filter(is_enabled=True)

    for template in templates:
        try:
            message = template.body.format_map(SafeDict(variables))
            title = template.title.format_map(SafeDict(variables))
            subject = template.subject.format_map(SafeDict(variables))

            if template.channel == "EMAIL":
                if not user.email:
                    raise ValueError("User email is missing")

                response = send_email(
                    to_email=user.email,
                    subject=subject or trigger.name,
                    body=message,
                )

            elif template.channel == "WHATSAPP":
                phone = variables.get("phone")

                if not phone:
                    raise ValueError("WhatsApp phone number is missing")

                response = send_whatsapp(
                    to_number=phone,
                    template_name=message.strip(),
                )

            elif template.channel == "WEB_PUSH":
                external_user_id = variables.get("external_user_id")

                response = send_push(
                    external_user_id=external_user_id,
                    title=title or trigger.name,
                    message=message,
                )

            else:
                raise ValueError(
                    f"Unsupported channel: {template.channel}"
                )

            results.append({
                "channel": template.channel,
                "status": "success",
                "response": response,
            })

        except Exception as error:
            # One channel failure should not stop other channels.
            results.append({
                "channel": template.channel,
                "status": "failed",
                "error": str(error),
            })

    return results
