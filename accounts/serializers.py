from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Company

User = get_user_model()


class CompanyRegistrationSerializer(serializers.ModelSerializer):
    username = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = Company
        fields = ['name', 'username', 'email', 'password']

    def create(self, validated_data):
        username = validated_data.pop('username')
        email = validated_data.pop('email')
        password = validated_data.pop('password')

        company = Company.objects.create(**validated_data)

        User.objects.create_user(
            username=username,
            email=email,
            password=password,
            company=company,
            role='ADMIN'
        )

        return company
