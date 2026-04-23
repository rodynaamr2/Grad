from django.shortcuts import render
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import AIRecommendation
from .serializers import AIRecommendationSerializer
from .ml_model import train_model, recommend_for_child
import json

class AIRecommendationViewSet(viewsets.ModelViewSet):
    queryset = AIRecommendation.objects.all()
    serializer_class = AIRecommendationSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        child_id = self.request.query_params.get('child_id')
        if child_id:
            qs = qs.filter(child_id=child_id)
        return qs

    @action(detail=False, methods=['post'])
    def get_recommendations(self, request):
        child_id = request.data.get('child_id')
        goal_amount = request.data.get('goal_amount')
        goal_category = request.data.get('goal_category')

        if not child_id or not goal_amount:
            return Response(
                {"error": "child_id and goal_amount are required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # Train the model (in production, this should be cached)
            model = train_model()

            # Get recommendations
            recommendations = recommend_for_child(model, child_id, goal_amount, goal_category)

            # Save to database
            rec = AIRecommendation.objects.create(
                child_id=child_id,
                recommendation_text=json.dumps(recommendations)
            )

            return Response(recommendations, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )