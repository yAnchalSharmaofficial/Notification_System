
from django.contrib import admin
from .models import NotificationTrigger, NotificationTemplate, UserProfile

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):

    list_display = ("user", "phone_number")
    search_fields = ("user__username", "phone_number")


@admin.register(NotificationTrigger)
class NotificationTriggerAdmin(admin.ModelAdmin):

    list_display = ('id', 'name', 'event_key', 'is_active')

    list_filter = ('is_active',)

    search_fields = ('name', 'event_key')


@admin.register(NotificationTemplate)
class NotificationTemplateAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'trigger',
        'channel',
        'is_enabled'
                )

    list_filter = ('channel', 'is_enabled')

    search_fields = ('trigger__name', 'body')
