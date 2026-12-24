from decimal import Decimal

from django.db import transaction
from django.db.models import F, Sum, DecimalField, ExpressionWrapper
from django.shortcuts import get_object_or_404

from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import (
    Product, Warehouse, Stock, StockMovement, Supplier, AuditLog
)

from .serializers import (
    ProductSerializer,
    WarehouseSerializer,
    StockSerializer,
    StockMovementSerializer,
    SupplierSerializer,
    AuditLogSerializer
)

from .permissions import IsAdminOrManager


# PRODUCT MANAGEMENT
class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Product.objects.filter(
            company=self.request.user.company
        )

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)


# WAREHOUSE MANAGEMENT
class WarehouseViewSet(viewsets.ModelViewSet):
    serializer_class = WarehouseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Warehouse.objects.filter(
            company=self.request.user.company
        )

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)


# STOCK MANAGEMENT
class StockViewSet(viewsets.ModelViewSet):
    serializer_class = StockSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Stock.objects.filter(
            company=self.request.user.company
        )

    def perform_create(self, serializer):
        company = self.request.user.company

        product = serializer.validated_data['product']
        warehouse = serializer.validated_data['warehouse']

        if product.company_id != company.id:
            raise ValidationError("Invalid product.")

        if warehouse.company_id != company.id:
            raise ValidationError("Invalid warehouse.")

        serializer.save(company=company)

    @action(detail=False, methods=['get'], url_path='low-stock')
    def low_stock(self, request):
        stocks = self.get_queryset().filter(
            quantity__lte=F('product__reorder_level')
        )

        serializer = self.get_serializer(stocks, many=True)

        return Response(serializer.data)


# STOCK MOVEMENT MANAGEMENT
class StockMovementViewSet(viewsets.ModelViewSet):
    serializer_class = StockMovementSerializer
    permission_classes = [IsAdminOrManager]

    http_method_names = ['get', 'post', 'head', 'options']

    def get_queryset(self):
        return StockMovement.objects.filter(
            company=self.request.user.company
        )

    @action(detail=False, methods=['post'], url_path='transfer')
    @transaction.atomic
    def transfer(self, request):
        company = request.user.company

        product_id = request.data.get('product')
        from_id = request.data.get('from_warehouse')
        to_id = request.data.get('to_warehouse')

        try:
            quantity = Decimal(
                str(request.data.get('quantity'))
            )
        except Exception:
            raise ValidationError("Enter a valid quantity.")

        if quantity <= 0:
            raise ValidationError(
                "Quantity must be greater than zero."
            )

        if from_id == to_id:
            raise ValidationError(
                "Source and destination must be different."
            )

        product = get_object_or_404(
            Product, id=product_id, company=company
        )

        source = get_object_or_404(
            Warehouse, id=from_id, company=company
        )

        destination = get_object_or_404(
            Warehouse, id=to_id, company=company
        )

        source_stock, _ = Stock.objects.select_for_update().get_or_create(
            company=company,
            product=product,
            warehouse=source,
            defaults={'quantity': 0}
        )

        if source_stock.quantity < quantity:
            raise ValidationError("Insufficient stock.")

        destination_stock, _ = Stock.objects.select_for_update().get_or_create(
            company=company,
            product=product,
            warehouse=destination,
            defaults={'quantity': 0}
        )

        source_stock.quantity -= quantity
        destination_stock.quantity += quantity

        source_stock.save()
        destination_stock.save()

        StockMovement.objects.create(
            company=company,
            product=product,
            warehouse=source,
            movement_type='TRANSFER',
            quantity=quantity,
            reference=f"Transfer to {destination.name}"
        )

        StockMovement.objects.create(
            company=company,
            product=product,
            warehouse=destination,
            movement_type='TRANSFER',
            quantity=quantity,
            reference=f"Transfer from {source.name}"
        )

        return Response({
            "message": "Stock transferred successfully",
            "quantity": quantity
        }, status=status.HTTP_200_OK)

    @transaction.atomic
    def perform_create(self, serializer):
        company = self.request.user.company

        product = serializer.validated_data['product']
        warehouse = serializer.validated_data['warehouse']
        movement_type = serializer.validated_data['movement_type']
        quantity = serializer.validated_data['quantity']

        if product.company_id != company.id:
            raise ValidationError("Invalid product.")

        if warehouse.company_id != company.id:
            raise ValidationError("Invalid warehouse.")

        if movement_type == 'TRANSFER':
            raise ValidationError(
                "Use the separate transfer API."
            )

        stock, created = Stock.objects.select_for_update().get_or_create(
            company=company,
            product=product,
            warehouse=warehouse,
            defaults={'quantity': 0}
        )

        if movement_type in ['PURCHASE_IN', 'RETURN']:
            stock.quantity += quantity

        elif movement_type == 'SALE_OUT':
            if stock.quantity < quantity:
                raise ValidationError("Insufficient stock.")

            stock.quantity -= quantity

        elif movement_type == 'ADJUSTMENT':
            new_quantity = stock.quantity + quantity

            if new_quantity < 0:
                raise ValidationError("Stock cannot be negative.")

            stock.quantity = new_quantity

        stock.save()
        serializer.save(company=company)


# SUPPLIER MANAGEMENT
class SupplierViewSet(viewsets.ModelViewSet):
    serializer_class = SupplierSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Supplier.objects.filter(
            company=self.request.user.company
        )

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)


# REPORTS MANAGEMENT
class ReportsViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    # Stock Summary Report
    @action(detail=False, methods=['get'], url_path='stock-summary')
    def stock_summary(self, request):
        company = request.user.company

        stocks = Stock.objects.filter(
            company=company
        ).values(
            'warehouse__name'
        ).annotate(
            total_quantity=Sum('quantity')
        )

        return Response(list(stocks))

    # Inventory Valuation Report
    @action(detail=False, methods=['get'], url_path='valuation')
    def valuation(self, request):
        company = request.user.company

        total = Stock.objects.filter(
            company=company
        ).aggregate(
            total_value=Sum(
                ExpressionWrapper(
                    F('quantity') * F('product__cost_price'),
                    output_field=DecimalField(
                        max_digits=14,
                        decimal_places=2
                    )
                )
            )
        )

        return Response({
            "total_inventory_value": total['total_value'] or 0
        })
class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return AuditLog.objects.filter(
            company=self.request.user.company
        )