from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets
from .models import Goal, Reward
from .serializers import GoalSerializer, RewardSerializer

class GoalViewSet(viewsets.ModelViewSet):
    queryset = Goal.objects.all()
    serializer_class = GoalSerializer
    
    def get_queryset(self):
        qs = super().get_queryset()
        child_id = self.request.query_params.get('child_id')
        if child_id:
            qs = qs.filter(child_id=child_id)
        return qs

class RewardViewSet(viewsets.ModelViewSet):
    queryset = Reward.objects.all()
    serializer_class = RewardSerializer
    
    def get_queryset(self):
        qs = super().get_queryset()
        child_id = self.request.query_params.get('child_id')
        if child_id:
            qs = qs.filter(child_id=child_id)
        return qs