
import os
import requests


def send_email(to_email, subject, body):
    """Send an email using the Brevo API."""

    api_key = os.getenv("BREVO_API_KEY")
    sender_email = os.getenv("BREVO_SENDER_EMAIL")
    sender_name = os.getenv("BREVO_SENDER_NAME", "Notification System")

    url = "https://api.brevo.com/v3/smtp/email"

    headers = {
        "accept": "application/json",
        "api-key": api_key,
        "content-type": "application/json",
    }

    payload = {
        "sender": {
            "name": sender_name,
            "email": sender_email,
        },
        "to": [{"email": to_email}],
        "subject": subject,
        "textContent": body,
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=15,
    )

    # response.raise_for_status()
    if not response.ok:
        print("Brevo Error:", response.status_code)
        print("Brevo Response:", response.text)
        response.raise_for_status()
    return response.json()
