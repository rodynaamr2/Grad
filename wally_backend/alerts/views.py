from django.shortcuts import render
from django.db import transaction as db_transaction

# Create your views here.
from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response

from users.models import Child
from transactions.models import Transaction

from .models import *
from .serializers import *

class NotificationTypeViewSet(viewsets.ModelViewSet):
    queryset = NotificationType.objects.all()
    serializer_class = NotificationTypeSerializer

class AlertViewSet(viewsets.ModelViewSet):
    queryset = Alert.objects.all()
    serializer_class = AlertSerializer
    
    def get_queryset(self):
        qs = super().get_queryset()
        parent_id = self.request.query_params.get('parent_id')
        child_id = self.request.query_params.get('child_id')
        if parent_id:
            qs = qs.filter(parent_id=parent_id)
        if child_id:
            qs = qs.filter(child_id=child_id)
        return qs

class ParentNotificationViewSet(viewsets.ModelViewSet):
    queryset = ParentNotification.objects.all()
    serializer_class = ParentNotificationSerializer
    
    def get_queryset(self):
        qs = super().get_queryset()
        parent_id = self.request.query_params.get('parent_id')
        child_id = self.request.query_params.get('child_id')
        if parent_id:
            qs = qs.filter(parent_id=parent_id)
        if child_id:
            qs = qs.filter(child_id=child_id)
        return qs

class ChildNotificationViewSet(viewsets.ModelViewSet):
    queryset = ChildNotification.objects.all()
    serializer_class = ChildNotificationSerializer
    
    def get_queryset(self):
        qs = super().get_queryset()
        child_id = self.request.query_params.get('child_id')
        if child_id:
            qs = qs.filter(child_id=child_id)
        return qs


@api_view(["POST"])
def request_money(request):
    """
    Child requests money: creates a pending Transaction and a ParentNotification.
    Body: child_id, amount (positive number), reason (string)
    """
    child_id = request.data.get("child_id")
    amount = request.data.get("amount")
    reason = (request.data.get("reason") or "").strip() or "Money request"

    if not child_id or amount is None:
        return Response({"error": "child_id and amount are required"}, status=400)

    try:
        amount_f = float(amount)
    except (TypeError, ValueError):
        return Response({"error": "Invalid amount"}, status=400)

    if amount_f <= 0:
        return Response({"error": "Amount must be positive"}, status=400)

    try:
        child = Child.objects.select_related("parent").get(pk=child_id)
    except Child.DoesNotExist:
        return Response({"error": "Child not found"}, status=404)

    tx = Transaction.objects.create(
        child=child,
        amount=amount_f,
        category=reason[:100],
        status="pending",
    )

    notif_type, _ = NotificationType.objects.get_or_create(
        type_name="money_request",
        defaults={"description": "Child requested money from parent"},
    )

    ParentNotification.objects.create(
        parent=child.parent,
        child=child,
        transaction=tx,
        notif_type=notif_type,
        title="Money request",
        message=f"{child.firstname} requested ${amount_f:.2f} for: {reason}",
        severity_level="info",
    )

    return Response(
        {
            "status": "ok",
            "transaction_id": tx.id,
            "message": "Request sent to your parent",
        },
        status=201,
    )


@api_view(["POST"])
def respond_money_request(request):
    """
    Parent approves or rejects a pending money request transaction.
    Body: parent_id, transaction_id, action ('approve' | 'reject')
    """
    parent_id = request.data.get("parent_id")
    transaction_id = request.data.get("transaction_id")
    action = (request.data.get("action") or "").lower()

    if not parent_id or not transaction_id or action not in ("approve", "reject"):
        return Response(
            {"error": "parent_id, transaction_id, and action (approve|reject) are required"},
            status=400,
        )

    try:
        tx = Transaction.objects.select_related("child").get(pk=transaction_id)
    except Transaction.DoesNotExist:
        return Response({"error": "Transaction not found"}, status=404)

    if tx.child.parent_id != int(parent_id):
        return Response({"error": "Forbidden"}, status=403)

    if (tx.status or "").lower() != "pending":
        return Response({"error": "This request was already processed"}, status=400)

    if action == "reject":
        tx.status = "rejected"
        tx.save(update_fields=["status"])
        return Response({"status": "rejected"})

    # approve
    with db_transaction.atomic():
        tx.status = "approved"
        tx.save(update_fields=["status"])
        child = tx.child
        child.balance = float(child.balance) + float(tx.amount)
        child.save(update_fields=["balance"])

    return Response(
        {
            "status": "approved",
            "new_balance": child.balance,
            "child_id": child.id,
        }
    )

@api_view(["POST"])
def send_alert(request):
    """
    Parent sends an alert to child.
    Body: parent_id, child_id, message (string)
    """
    parent_id = request.data.get("parent_id")
    child_id = request.data.get("child_id")
    message = (request.data.get("message") or "").strip()

    if not parent_id or not child_id or not message:
        return Response({"error": "parent_id, child_id, and message are required"}, status=400)

    try:
        child = Child.objects.select_related("parent").get(pk=child_id)
    except Child.DoesNotExist:
        return Response({"error": "Child not found"}, status=404)

    if child.parent_id != int(parent_id):
        return Response({"error": "Forbidden"}, status=403)

    notif_type, _ = NotificationType.objects.get_or_create(
        type_name="parent_alert",
        defaults={"description": "Alert sent by parent to child"},
    )

    ChildNotification.objects.create(
        child=child,
        notif_type=notif_type,
        title="Message from Parent",
        message=message,
    )

    return Response(
        {
            "status": "ok",
            "message": "Alert sent to child",
        },
        status=201,
    )