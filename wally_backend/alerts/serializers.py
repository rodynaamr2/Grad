from rest_framework import serializers
from .models import *

class NotificationTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationType
        fields = '__all__'

class AlertSerializer(serializers.ModelSerializer):
    class Meta:
        model = Alert
        fields = '__all__'

class ParentNotificationSerializer(serializers.ModelSerializer):
    transaction_id = serializers.IntegerField(source="transaction.id", read_only=True)
    transaction_amount = serializers.FloatField(source="transaction.amount", read_only=True)
    transaction_status = serializers.CharField(source="transaction.status", read_only=True)
    transaction_category = serializers.CharField(source="transaction.category", read_only=True)
    child_name = serializers.CharField(source="child.firstname", read_only=True)

    class Meta:
        model = ParentNotification
        fields = [
            "id",
            "parent",
            "child",
            "transaction",
            "notif_type",
            "title",
            "message",
            "severity_level",
            "is_read",
            "created_at",
            "transaction_id",
            "transaction_amount",
            "transaction_status",
            "transaction_category",
            "child_name",
        ]

class ChildNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChildNotification
        fields = '__all__'