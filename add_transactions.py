#!/usr/bin/env python
import os
import django
import sys
from datetime import datetime, timedelta
import random

# Setup Django
sys.path.append('/Users/rodynaaafifi/Documents/grad/wally_backend')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'wally_backend.settings')
django.setup()

from transactions.models import Category, Merchant, TransactionType, Transaction
from users.models import Child

def create_sample_transactions():
    # Get Assem
    try:
        assem = Child.objects.get(firstname='assem')
        print(f"Found child: {assem.firstname} (ID: {assem.id})")
    except Child.DoesNotExist:
        print("Child 'assem' not found!")
        return

    # Create categories
    categories = {}
    for cat_name in ['Food', 'Shopping', 'Transportation', 'Entertainment']:
        cat, created = Category.objects.get_or_create(
            category_name=cat_name,
            defaults={'description': f'{cat_name} related purchases'}
        )
        categories[cat_name] = cat
        if created:
            print(f"Created category: {cat_name}")

    # Create merchants
    merchants = {}
    merchant_data = [
        ('McDonald\'s', 'Food'),
        ('Starbucks', 'Food'),
        ('Amazon', 'Shopping'),
        ('Uber', 'Transportation'),
        ('Netflix', 'Entertainment'),
        ('Target', 'Shopping')
    ]

    for merch_name, cat_name in merchant_data:
        cat = categories[cat_name]
        merch, created = Merchant.objects.get_or_create(
            merchant_name=merch_name,
            defaults={'category': cat, 'status': 'active'}
        )
        merchants[merch_name] = merch
        if created:
            print(f"Created merchant: {merch_name}")

    # Create transaction type
    purchase_type, created = TransactionType.objects.get_or_create(
        name='Purchase',
        defaults={'ai_flag': False}
    )
    if created:
        print("Created transaction type: Purchase")

    # Create sample transactions for Assem
    transactions_data = [
        {'merchant': 'McDonald\'s', 'amount': -15.99, 'category': 'Food'},
        {'merchant': 'Starbucks', 'amount': -5.75, 'category': 'Food'},
        {'merchant': 'Amazon', 'amount': -89.99, 'category': 'Shopping'},
        {'merchant': 'Uber', 'amount': -12.50, 'category': 'Transportation'},
        {'merchant': 'Netflix', 'amount': -15.99, 'category': 'Entertainment'},
        {'merchant': 'Target', 'amount': -45.67, 'category': 'Shopping'},
        {'merchant': 'McDonald\'s', 'amount': -8.99, 'category': 'Food'},
        {'merchant': 'Uber', 'amount': -22.30, 'category': 'Transportation'},
    ]

    created_count = 0
    for i, tx_data in enumerate(transactions_data):
        merchant = merchants[tx_data['merchant']]
        category = categories[tx_data['category']]

        # Create transaction with timestamp from a few days ago
        days_ago = random.randint(1, 30)
        timestamp = datetime.now() - timedelta(days=days_ago)

        transaction = Transaction.objects.create(
            transaction_type=purchase_type,
            child=assem,
            amount=tx_data['amount'],
            category=tx_data['category'],
            merchant=merchant,
            timestamp=timestamp,
            status='completed'
        )
        created_count += 1
        print(f"Created transaction: {tx_data['merchant']} - ${tx_data['amount']} ({tx_data['category']})")

    print(f"\nSuccessfully created {created_count} transactions for {assem.firstname}!")

if __name__ == '__main__':
    create_sample_transactions()