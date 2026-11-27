# NotifyFlow

A small notification system. When a trigger fires (user login or logout), the backend sends a message on three channels: WhatsApp, Email and Web Push. An admin dashboard lets the admin edit the message for each trigger and channel, send a test, and turn each one on or off.

## Live links

- Frontend (admin dashboard): https://notification-system-flame.vercel.app/
- Backend (API + Django admin): https://notification-system-xdl2.onrender.com
- Walkthrough video: https://drive.google.com/file/d/1I83jCnBEDTHDMWy1Pj_x59R07eQakOsQ/view?usp=sharing
- Code: https://github.com/yAnchalSharmaofficial/Notification_System

Note: the backend runs on Render's free plan and sleeps when idle. The first request can take about a minute. Open the backend link once and wait before logging in.

## Admin login

- Username: admin
- Password: admin

Use the same login on the dashboard and on `https://notification-system-xdl2.onrender.com/admin/`.

## Triggers built

| Trigger | When it fires |
|---|---|
| Login | A user logs in |
| Logout | A user logs out |

Each trigger has one template per channel, so the dashboard is a grid: rows are triggers, columns are channels.

## Channels and providers

| Channel | Provider |
|---|---|
| WhatsApp | Meta WhatsApp Cloud API (sandbox test number) |
| Email | Brevo (free plan) |
| Web Push | OneSignal (free plan) |

## How it works

1. A user logs in or out.
2. Django fires the trigger and reads that trigger's templates from the database.
3. For every channel that is switched ON, it calls the matching sender (WhatsApp, Email or Push).

Templates live in the database, so the admin can change wording and switch channels on or off without a code change.

## Admin dashboard features

- Create and edit a template for each trigger and channel
- Test send for any cell
- Toggle a channel on or off for a trigger

## Tech stack

- Backend: Django, Django REST Framework, PostgreSQL, gunicorn, whitenoise (hosted on Render)
- Frontend: React with Vite (hosted on Vercel)

## Environment variables (names only)

Backend (Render):

`SECRET_KEY`, `DEBUG`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `FRONTEND_URL`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `WHATSAPP_ACCESS_TOKEN`, `PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`, `WHATSAPP_API_VERSION`, `ONESIGNAL_APP_ID`, `ONESIGNAL_REST_API_KEY`

Frontend (Vercel):

`VITE_API_BASE_URL`

## Notes and limitations

- **WhatsApp runs on Meta's sandbox test number.** Business-initiated messages need an approved template, so the WhatsApp template body holds the Meta template name (currently `hello_world`). Only phone numbers added to the sandbox recipient list can receive messages.
- **The Meta access token is temporary** and expires in about 24 hours. If WhatsApp stops working, generate a new token and update `WHATSAPP_ACCESS_TOKEN` on Render.
- **The WhatsApp recipient is the phone number saved on the user's profile** in the Django admin (country code plus number, no `+`).
- **Web Push needs permission.** Open the frontend in a normal browser window and allow notifications. Incognito and some browsers block the cross-site cookies the login needs.
- Free sandbox accounts are used for every service.

## Run locally

Backend:

```
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Frontend:

```
cd frontend
npm install
npm run dev
```

Add a `.env` file in `backend/` with the variable names listed above, and set `VITE_API_BASE_URL=http://localhost:8000/api` in `frontend/.env`.
