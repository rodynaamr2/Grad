from django.shortcuts import render
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from datetime import datetime, timedelta
from django.db.models import Sum, Count
from django.utils import timezone
from .models import *
from .serializers import *
from users.models import Child

class TransactionTypeViewSet(viewsets.ModelViewSet):
    queryset = TransactionType.objects.all()
    serializer_class = TransactionTypeSerializer

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

class MerchantCategoryCodeViewSet(viewsets.ModelViewSet):
    queryset = MerchantCategoryCode.objects.all()
    serializer_class = MerchantCategoryCodeSerializer

class MerchantViewSet(viewsets.ModelViewSet):
    queryset = Merchant.objects.all()
    serializer_class = MerchantSerializer

class PrepaidCardViewSet(viewsets.ModelViewSet):
    queryset = PrepaidCard.objects.all()
    serializer_class = PrepaidCardSerializer

class TransactionViewSet(viewsets.ModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    
    def get_queryset(self):
        qs = super().get_queryset()
        child_id = self.request.query_params.get('child_id')
        if child_id:
            qs = qs.filter(child_id=child_id)
        return qs

    @action(detail=False, methods=['get'])
    def spending_analysis(self, request):
        """Get spending analysis for a child"""
        child_id = request.query_params.get('child_id')
        days = int(request.query_params.get('days', 30))
        
        if not child_id:
            return Response(
                {"error": "child_id is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            child = Child.objects.get(id=child_id)
        except Child.DoesNotExist:
            return Response(
                {"error": "Child not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        # Get transactions for the specified period
        start_date = timezone.now() - timedelta(days=days)
        transactions = Transaction.objects.filter(
            child=child,
            timestamp__gte=start_date,
            status__in=['completed', 'success', 'approved']
        )

        # Category breakdown
        category_breakdown = transactions.values('category').annotate(
            total=Sum('amount'),
            count=Count('id')
        ).order_by('total')

        # Convert to positive amounts and calculate percentages
        total_spent = abs(sum([t['total'] or 0 for t in category_breakdown]))
        
        category_data = []
        for item in category_breakdown:
            amount = abs(item['total'] or 0)
            percentage = (amount / total_spent * 100) if total_spent > 0 else 0
            category_data.append({
                'category': item['category'],
                'amount': amount,
                'percentage': round(percentage, 2),
                'count': item['count']
            })

        # Daily spending trend
        daily_spending = {}
        for i in range(days):
            date = (timezone.now() - timedelta(days=i)).date()
            daily_spending[date.isoformat()] = 0

        daily_transactions = transactions.values('timestamp__date').annotate(
            total=Sum('amount')
        ).order_by('timestamp__date')

        for item in daily_transactions:
            date_key = item['timestamp__date'].isoformat()
            daily_spending[date_key] = abs(item['total'] or 0)

        # Sort by date
        daily_trend = [
            {'date': date, 'amount': amount}
            for date, amount in sorted(daily_spending.items())
        ]

        # Weekly breakdown
        weekly_breakdown = {}
        for i in range((days // 7) + 1):
            week_key = f"Week {i + 1}"
            weekly_breakdown[week_key] = 0

        now = timezone.now()
        for transaction in transactions:
            week_num = (now - transaction.timestamp).days // 7
            if week_num < (days // 7) + 1:
                week_key = f"Week {week_num + 1}"
                if week_key in weekly_breakdown:
                    weekly_breakdown[week_key] += abs(transaction.amount or 0)

        weekly_data = [
            {'week': week, 'amount': amount}
            for week, amount in sorted(weekly_breakdown.items(), reverse=True)
        ]

        # Summary stats
        total_spent_all = abs(sum([t.amount or 0 for t in transactions]))
        avg_daily = total_spent_all / days if days > 0 else 0
        avg_transaction = total_spent_all / transactions.count() if transactions.count() > 0 else 0
        spending_limit = child.spending_limit or 0
        remaining_budget = spending_limit - (total_spent_all % spending_limit)
        budget_used_percent = (total_spent_all % spending_limit) / spending_limit * 100 if spending_limit > 0 else 0

        return Response({
            'child_id': child_id,
            'period_days': days,
            'summary': {
                'total_spent': round(total_spent_all, 2),
                'avg_daily': round(avg_daily, 2),
                'avg_transaction': round(avg_transaction, 2),
                'transaction_count': transactions.count(),
                'spending_limit': spending_limit,
                'budget_used_percent': round(budget_used_percent, 2),
                'remaining_budget': round(max(0, remaining_budget), 2),
            },
            'by_category': category_data,
            'daily_trend': daily_trend,
            'weekly_breakdown': weekly_data,
        })