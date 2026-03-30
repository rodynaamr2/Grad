from django.db import models
from users.models import Child

class AIRecommendation(models.Model):
    child = models.ForeignKey(Child, on_delete=models.CASCADE)
    recommendation_text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)