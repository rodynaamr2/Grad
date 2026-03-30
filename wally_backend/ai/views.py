from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets
from .models import AIRecommendation
from .serializers import AIRecommendationSerializer

class AIRecommendationViewSet(viewsets.ModelViewSet):
    queryset = AIRecommendation.objects.all()
    serializer_class = AIRecommendationSerializer
    
    def get_queryset(self):
        qs = super().get_queryset()
        child_id = self.request.query_params.get('child_id')
        if child_id:
            qs = qs.filter(child_id=child_id)
        return qs