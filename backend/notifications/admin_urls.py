
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .admin_views import (
    NotificationTriggerViewSet,
    NotificationTemplateViewSet,
    TestNotificationView,
)

# Register dashboard API routes.
router = DefaultRouter()

router.register(
    "triggers",
    NotificationTriggerViewSet,
    basename="notification-trigger",
)

router.register(
    "templates",
    NotificationTemplateViewSet,
    basename="notification-template",
)



urlpatterns = [
    path("", include(router.urls)),

    path(
        "templates/<int:pk>/test/",
        TestNotificationView.as_view(),
        name="template-test",
    ),
]
