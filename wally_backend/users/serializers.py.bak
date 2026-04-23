from rest_framework import serializers
from .models import Parent,Child

class ParentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Parent
        fields = '__all__'

class ChildSerializer(serializers.ModelSerializer):
    class Meta:
        model = Child
        fields = '__all__'

    def validate_password_hash(self, value):
        if len(value) < 6 or not any(c.isupper() for c in value) or not any(c.islower() for c in value) or not any(c.isdigit() for c in value) or not any(not c.isalnum() for c in value):
            raise serializers.ValidationError(
                "Password must be at least 6 characters and include uppercase, lowercase, number, and symbol"
            )
        return value