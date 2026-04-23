from rest_framework import serializers
from django.contrib.auth.hashers import make_password
from .models import Parent, Child

class ParentSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = Parent
        fields = '__all__'
        extra_kwargs = {
            'password_hash': {'write_only': True}
        }

    def validate_password(self, value):
        if len(value) < 6 or not any(c.isupper() for c in value) or not any(c.islower() for c in value) or not any(c.isdigit() for c in value) or not any(not c.isalnum() for c in value):
            raise serializers.ValidationError(
                "Password must be at least 6 characters and include uppercase, lowercase, number, and symbol"
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        if password:
            validated_data['password_hash'] = make_password(password)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        if password:
            validated_data['password_hash'] = make_password(password)
        return super().update(instance, validated_data)

class ChildSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = Child
        fields = '__all__'
        extra_kwargs = {
            'password_hash': {'write_only': True}
        }

    def validate_password(self, value):
        if len(value) < 6 or not any(c.isupper() for c in value) or not any(c.islower() for c in value) or not any(c.isdigit() for c in value) or not any(not c.isalnum() for c in value):
            raise serializers.ValidationError(
                "Password must be at least 6 characters and include uppercase, lowercase, number, and symbol"
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        if password:
            validated_data['password_hash'] = make_password(password)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        if password:
            validated_data['password_hash'] = make_password(password)
        return super().update(instance, validated_data)

    def validate_password_hash(self, value):
        if len(value) < 6 or not any(c.isupper() for c in value) or not any(c.islower() for c in value) or not any(c.isdigit() for c in value) or not any(not c.isalnum() for c in value):
            raise serializers.ValidationError(
                "Password must be at least 6 characters and include uppercase, lowercase, number, and symbol"
            )
        return value
