from django.db import models
from users.models import Parent, Child
from transactions.models import Transaction

class NotificationType(models.Model):
    type_name = models.CharField(max_length=50)
    description = models.TextField()


class Alert(models.Model):
    parent = models.ForeignKey(Parent, on_delete=models.CASCADE)
    child = models.ForeignKey(Child, on_delete=models.CASCADE)
    transaction = models.ForeignKey(Transaction, on_delete=models.CASCADE)
    alert_type = models.CharField(max_length=100)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20)


class ParentNotification(models.Model):
    parent = models.ForeignKey(Parent, on_delete=models.CASCADE)
    child = models.ForeignKey(Child, on_delete=models.CASCADE)
    transaction = models.ForeignKey(Transaction, on_delete=models.CASCADE)
    notif_type = models.ForeignKey(NotificationType, on_delete=models.CASCADE)
    title = models.CharField(max_length=100)
    message = models.TextField()
    severity_level = models.CharField(max_length=20)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class ChildNotification(models.Model):
    child = models.ForeignKey(Child, on_delete=models.CASCADE)
    notif_type = models.ForeignKey(NotificationType, on_delete=models.CASCADE)
    related_goal = models.ForeignKey('goals.Goal', on_delete=models.SET_NULL, null=True)
    related_reward = models.ForeignKey('goals.Reward', on_delete=models.SET_NULL, null=True)
    title = models.CharField(max_length=100)
    message = models.TextField(blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)