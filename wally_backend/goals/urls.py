from rest_framework.routers import DefaultRouter
from .views import *

router = DefaultRouter()
router.register('goals', GoalViewSet)
router.register('rewards', RewardViewSet)

urlpatterns = router.urls