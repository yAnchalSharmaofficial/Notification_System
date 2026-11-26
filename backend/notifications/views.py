
import logging

from django.contrib.auth import authenticate, login, logout
from django.middleware.csrf import get_token

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import status

from .services.dispatcher import dispatch_notification


logger = logging.getLogger(__name__)

class CSRFTokenView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            "csrfToken": get_token(request)
        })


class LoginView(APIView):
    # Login does not require an existing authenticated session.
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        # Validate required fields.
        if not username or not password:
            return Response(
                {"error": "Username and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Verify the user's credentials.
        user = authenticate(
            request,
            username=username,
            password=password,
        )

        if user is None:
            return Response(
                {"error": "Invalid username or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        # Create the user's Django session.
        login(request, user)

        # Fire the LOGIN notification trigger.
        try:
            dispatch_notification("LOGIN", user)
        except Exception:
            logger.exception("LOGIN notification dispatch failed")

        return Response(
            {
                "message": "Login successful.",
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                },
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user

        # Fire the LOGOUT trigger before ending the session.
        try:
            dispatch_notification("LOGOUT", user)
        except Exception:
            logger.exception("LOGOUT notification dispatch failed")

        # End the user's Django session.
        logout(request)

        return Response(
            {"message": "Logout successful."},
            status=status.HTTP_200_OK,
        )


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response(
        {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "is_staff": user.is_staff,
        },
        status=status.HTTP_200_OK,
    )
          