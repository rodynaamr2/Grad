from django.contrib import admin
from .models import Transaction, TransactionType, Category, MerchantCategoryCode, Merchant, PrepaidCard
admin.site.register(Transaction)
admin.site.register(TransactionType)
admin.site.register(Category)
admin.site.register(MerchantCategoryCode)
admin.site.register(Merchant)
admin.site.register(PrepaidCard)


