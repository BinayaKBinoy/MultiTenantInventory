
from rest_framework.routers import DefaultRouter

from .views import (
    ProductViewSet,
    WarehouseViewSet,
    StockViewSet,
    StockMovementViewSet,
    SupplierViewSet,
    ReportsViewSet,
    AuditLogViewSet
)

router = DefaultRouter()

router.register('products', ProductViewSet, basename='product')
router.register('warehouses', WarehouseViewSet, basename='warehouse')
router.register('stocks', StockViewSet, basename='stock')
router.register('movements', StockMovementViewSet, basename='movement')
router.register('suppliers', SupplierViewSet, basename='supplier')
router.register('reports', ReportsViewSet, basename='reports')
router.register('audit-logs', AuditLogViewSet, basename='audit-log')
urlpatterns = router.urls