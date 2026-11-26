from django.contrib.auth.models import User
from django.db import models

class UserProfile(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile"
    )

    # WhatsApp number with country code.
    phone_number = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    def __str__(self):
        return self.user.username


class NotificationTrigger(models.Model):

    name = models.CharField(max_length=100)

    # Unique identifier used by backend code.
    event_key = models.SlugField(unique=True)

    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class NotificationTemplate(models.Model):

    CHANNEL_CHOICES = [
        ('WHATSAPP', 'WhatsApp'),
        ('EMAIL', 'Email'),
        ('WEB_PUSH', 'Web Push'),
    ]

    trigger = models.ForeignKey(
        NotificationTrigger,
        on_delete=models.CASCADE,
        related_name='templates'
    )

    channel = models.CharField(
        max_length=20,
        choices=CHANNEL_CHOICES
    )

    title = models.CharField(max_length=255, blank=True)

    subject = models.CharField(max_length=255, blank=True)

    body = models.TextField()

    # Stores dynamic values used inside message templates.
    variable_mapping = models.JSONField(default=dict, blank=True)

    # Admin can enable or disable individual channels.
    is_enabled = models.BooleanField(default=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['trigger', 'channel'],
                name='unique_trigger_channel'
            )
        ]

    def __str__(self):
        return f"{self.trigger.name} - {self.channel}"
