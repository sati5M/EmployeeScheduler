from rest_framework import serializers
from django.contrib.auth import get_user_model, authenticate
from . models import *

UserModel = get_user_model()

class UserLoginSerializer(serializers.ModelSerializer):
    email = serializers.EmailField()
    password = serializers.CharField()
    class Meta:
        model = UserModel
        fields = ['email', 'password']

    def check_user(self, clean_data):
        # Checks if user can be logged in
        user = authenticate(username=clean_data['email'], password=clean_data['password'])
        if user:
            return user

class UserSerializer(serializers.ModelSerializer):
        class Meta:
            model = UserModel
            fields = ('email', 'employeeId_id')
        