from rest_framework.routers import DefaultRouter
from .views import *

router = DefaultRouter()
router.register('transactions', TransactionViewSet)
router.register('cards', PrepaidCardViewSet)
router.register('merchants', MerchantViewSet)

urlpatterns = router.urls