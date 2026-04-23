from django.shortcuts import render
from django.db.models import Q
from django.contrib.auth.hashers import make_password
from rest_framework.response import Response
from rest_framework.decorators import api_view
# Create your views here.
from rest_framework import viewsets
from .models import Parent, Child
from .serializers import ParentSerializer, ChildSerializer

class ParentViewSet(viewsets.ModelViewSet):
    queryset = Parent.objects.all()
    serializer_class = ParentSerializer

class ChildViewSet(viewsets.ModelViewSet):
    queryset = Child.objects.all()
    serializer_class = ChildSerializer
    
    def get_queryset(self):
        qs = super().get_queryset()
        parent_id = self.request.query_params.get('parent_id')
        if parent_id:
            qs = qs.filter(parent_id=parent_id)
        return qs


@api_view(['POST'])
def login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    role = request.data.get('role')  # parent or child

    if role == 'parent':
        try:
            user = Parent.objects.get(email=username)
            if user.check_password(password):
                return Response({
                    "status": "success",
                    "role": "parent",
                    "user_id": user.id,
                    "name": user.name
                })
        except Parent.DoesNotExist:
            pass
        return Response({"error": "Invalid credentials"}, status=400)

    elif role == 'child':
        try:
            user = Child.objects.get(Q(username=username) | Q(firstname=username))
            if user.check_password(password):
                return Response({
                    "status": "success",
                    "role": "child",
                    "user_id": user.id,
                    "name": user.firstname
                })
        except Child.DoesNotExist:
            pass
        return Response({"error": "Invalid credentials"}, status=400)

    return Response({"error": "Invalid role"}, status=400)


@api_view(['POST'])
def signup(request):
    """
    Create a new parent account and return a LoginResponse-like payload,
    matching what the frontend expects.
    """
    role = request.data.get('role')
    if role != 'parent':
        return Response({"error": "Only parent signup is supported"}, status=400)

    name = request.data.get('name')
    email = request.data.get('email')
    password = request.data.get('password')
    phoneNumber = request.data.get('phoneNumber')
    address = request.data.get('address')

    missing = []
    if not name:
        missing.append("name")
    if not email:
        missing.append("email")
    if not password:
        missing.append("password")
    if not phoneNumber:
        missing.append("phoneNumber")
    if not address:
        missing.append("address")
    if missing:
        return Response({"error": f"Missing required fields: {', '.join(missing)}"}, status=400)

    if Parent.objects.filter(email=email).exists():
        return Response({"error": "Email already exists"}, status=400)

    # Password strength validation
    if len(password) < 6 or not any(c.isupper() for c in password) or not any(c.islower() for c in password) or not any(c.isdigit() for c in password) or not any(not c.isalnum() for c in password):
        return Response(
            {
                "error": "Password must be at least 6 characters and include uppercase, lowercase, number, and symbol"
            },
            status=400,
        )

    parent = Parent.objects.create(
        name=name,
        email=email,
        password_hash=make_password(password),
        phoneNumber=phoneNumber,
        address=address,
    )
    return Response({
        "status": "success",
        "role": "parent",
        "user_id": parent.id,
        "name": parent.name
    }, status=201)