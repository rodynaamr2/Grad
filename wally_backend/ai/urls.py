from rest_framework.routers import DefaultRouter
from .views import *

router = DefaultRouter()
router.register('recommendations', AIRecommendationViewSet)

urlpatterns = router.urls