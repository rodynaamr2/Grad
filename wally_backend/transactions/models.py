from django.db import models
from users.models import Child

class TransactionType(models.Model):
    name = models.CharField(max_length=100)
    ai_flag = models.BooleanField(default=False)


class Category(models.Model):
    category_name = models.CharField(max_length=100)
    description = models.TextField()


class MerchantCategoryCode(models.Model):
    code = models.IntegerField()
    field = models.CharField(max_length=255)


class Merchant(models.Model):
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True)
    merchant_name = models.CharField(max_length=100)
    status = models.CharField(max_length=20)
    merchant_category_code = models.ForeignKey(MerchantCategoryCode, on_delete=models.SET_NULL, null=True)


class PrepaidCard(models.Model):
    child = models.ForeignKey(Child, on_delete=models.CASCADE)
    card_number = models.CharField(max_length=20)
    expiry_date = models.DateField()
    cvv_hash = models.TextField()
    status = models.CharField(max_length=20)
    balance = models.FloatField(default=0)


class Transaction(models.Model):
    transaction_type = models.ForeignKey(TransactionType, on_delete=models.SET_NULL, null=True)
    card = models.ForeignKey(PrepaidCard, on_delete=models.SET_NULL, null=True)
    child = models.ForeignKey(Child, on_delete=models.CASCADE)
    amount = models.FloatField()
    category = models.CharField(max_length=100)
    merchant = models.ForeignKey(Merchant, on_delete=models.SET_NULL, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20)