from django.contrib import admin
from .models import Alert, ParentNotification, ChildNotification, NotificationType

admin.site.register(Alert)
admin.site.register(ParentNotification)
admin.site.register(ChildNotification)
admin.site.register(NotificationType)

# Register your models here.
