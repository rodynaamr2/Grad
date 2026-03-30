from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import (
    AlertViewSet,
    ParentNotificationViewSet,
    ChildNotificationViewSet,
    request_money,
    respond_money_request,
    send_alert,
)

router = DefaultRouter()
router.register('alerts', AlertViewSet)
router.register('parent-notifications', ParentNotificationViewSet)
router.register('child-notifications', ChildNotificationViewSet)

urlpatterns = [
    path('request-money/', request_money),
    path('respond-money-request/', respond_money_request),
    path('send-alert/', send_alert),
] + router.urls