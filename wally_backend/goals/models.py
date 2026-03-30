from django.db import models
from users.models import Child

class Goal(models.Model):
    child = models.ForeignKey(Child, on_delete=models.CASCADE)
    goal_name = models.CharField(max_length=100)
    target_amount = models.FloatField()
    saved_amount = models.FloatField(default=0)
    start_date = models.DateField()
    end_date = models.DateField()
    status = models.CharField(max_length=20)


class Reward(models.Model):
    child = models.ForeignKey(Child, on_delete=models.CASCADE)
    points = models.IntegerField()
    description = models.TextField()
    earned_at = models.DateTimeField(auto_now_add=True)