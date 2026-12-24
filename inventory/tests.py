
from decimal import Decimal

from django.test import TestCase
from rest_framework.test import APIClient

from accounts.models import Company, User
from .models import Product, Warehouse, Stock, StockMovement


class InventoryAPITests(TestCase):

    def setUp(self):
        self.client = APIClient()

        self.company1 = Company.objects.create(name="Company One")
        self.company2 = Company.objects.create(name="Company Two")

        self.user1 = User.objects.create_user(
    username="admin_one",
    email="admin1@test.com",
    password="Test@12345",
    company=self.company1,
    role="ADMIN"
)

        self.user2 = User.objects.create_user(
    username="admin_two",
    email="admin2@test.com",
    password="Test@12345",
    company=self.company2,
    role="ADMIN"
)

        self.product = Product.objects.create(
            company=self.company1,
            name="Rice",
            sku="RICE001",
            category="Food",
            unit="Kg",
            cost_price=Decimal("50"),
            selling_price=Decimal("60"),
            reorder_level=10
        )

        self.warehouse = Warehouse.objects.create(
            company=self.company1,
            name="Main Warehouse",
            location="Idukki"
        )

        self.stock = Stock.objects.create(
            company=self.company1,
            product=self.product,
            warehouse=self.warehouse,
            quantity=Decimal("5")
        )

    def test_tenant_data_isolation(self):
        self.client.force_authenticate(user=self.user2)

        response = self.client.get(
            "/api/v1/inventory/products/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 0)

    def test_negative_stock_prevention(self):
        self.client.force_authenticate(user=self.user1)

        response = self.client.post(
            "/api/v1/inventory/movements/",
            {
                "product": self.product.id,
                "warehouse": self.warehouse.id,
                "movement_type": "SALE_OUT",
                "quantity": "10",
                "reference": "Test Sale"
            },
            format="json"
        )

        self.assertEqual(response.status_code, 400)

        self.stock.refresh_from_db()

        self.assertEqual(
            self.stock.quantity,
            Decimal("5")
        )