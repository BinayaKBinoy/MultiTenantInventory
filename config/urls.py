from django.contrib import admin
from django.urls import path, include

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('admin/', admin.site.urls),

    # Account APIs
    path('api/v1/accounts/', include('accounts.urls')),

    # JWT Login
    path(
        'api/v1/accounts/login/',
        TokenObtainPairView.as_view(),
        name='token_obtain_pair'
    ),

    # JWT Token Refresh
    path(
        'api/v1/accounts/token/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),

    # Product Management API
    path('api/v1/inventory/', include('inventory.urls')),
]