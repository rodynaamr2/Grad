from rest_framework import serializers
from .models import *

class TransactionTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = TransactionType
        fields = '__all__'

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'

class MerchantCategoryCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = MerchantCategoryCode
        fields = '__all__'

class MerchantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Merchant
        fields = '__all__'

class PrepaidCardSerializer(serializers.ModelSerializer):
    class Meta:
        model = PrepaidCard
        fields = '__all__'

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = '__all__'