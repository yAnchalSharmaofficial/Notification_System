import requests
from django.conf import settings


def send_push(external_user_id, title, message):
    """Send a web push notification through OneSignal."""

    app_id = settings.ONESIGNAL_APP_ID
    api_key = settings.ONESIGNAL_REST_API_KEY

    if not app_id or not api_key:
        raise Exception(
            "OneSignal credentials missing. Check ONESIGNAL_APP_ID and "
            "ONESIGNAL_REST_API_KEY in .env and settings.py, then restart the server."
        )

    url = "https://api.onesignal.com/notifications?c=push"

    headers = {
        "Authorization": f"Key {api_key}",
        "Content-Type": "application/json",
    }

    payload = {
        "app_id": app_id,
        "include_aliases": {
            "external_id": [f"user_{external_user_id}"]
        },
        "target_channel": "push",
        "headings": {"en": title},
        "contents": {"en": message},
    }

    response = requests.post(url, json=payload, headers=headers, timeout=10)
    print("ONESIGNAL:", response.status_code, response.text)

    # Return the actual OneSignal error instead of a generic 400.
    if not response.ok:
        raise Exception(
            f"OneSignal API Error ({response.status_code}): {response.text}"
        )

    data = response.json()

    # OneSignal can return 200 with an empty id and errors (e.g. not subscribed).
    if not data.get("id") or data.get("errors"):
        raise Exception(f"OneSignal did not send the notification: {data}")

    return data