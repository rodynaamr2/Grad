from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ParentViewSet , ChildViewSet , login, signup

router = DefaultRouter()
router.register('parents', ParentViewSet)
router.register('children', ChildViewSet)
urlpatterns = [
    path('', include(router.urls)),
    path('login/', login),
    path('signup/', signup),
]