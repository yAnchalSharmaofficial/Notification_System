import requests
from django.conf import settings


def _base():
    return f"https://graph.facebook.com/{settings.WHATSAPP_API_VERSION}"


def _headers():
    return {
        "Authorization": f"Bearer {settings.WHATSAPP_ACCESS_TOKEN}",
        "Content-Type": "application/json",
    }


def _check(resp):
    print("WHATSAPP:", resp.status_code, resp.text)
    if not resp.ok:
        raise Exception(f"WhatsApp API Error ({resp.status_code}): {resp.text}")
    return resp.json()


def create_template(name, body_text, language="en_US", category="UTILITY"):
    """Create a template. name: lowercase_with_underscores only."""
    payload = {
        "name": name,
        "language": language,
        "category": category,
        "components": [{"type": "BODY", "text": body_text}],
    }
    return _check(requests.post(
        f"{_base()}/{settings.WHATSAPP_BUSINESS_ACCOUNT_ID}/message_templates",
        json=payload, headers=_headers(), timeout=15))


def sync_template_status(name):
    """Returns PENDING / APPROVED / REJECTED (or None if not found)."""
    resp = requests.get(
        f"{_base()}/{settings.WHATSAPP_BUSINESS_ACCOUNT_ID}/message_templates",
        params={"name": name}, headers=_headers(), timeout=15)
    data = _check(resp).get("data", [])
    return data[0]["status"] if data else None


def send_whatsapp(to_number, template_name, language="en_US", params=None):
    """Send an approved template. to_number: country code + number, no '+'."""
    template = {"name": template_name, "language": {"code": language}}
    if params:
        template["components"] = [{
            "type": "body",
            "parameters": [{"type": "text", "text": str(p)} for p in params],
        }]
    payload = {
        "messaging_product": "whatsapp",
        "to": to_number,
        "type": "template",
        "template": template,
    }
    return _check(requests.post(
        f"{_base()}/{settings.PHONE_NUMBER_ID}/messages",
        json=payload, headers=_headers(), timeout=15))