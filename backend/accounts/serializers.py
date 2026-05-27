from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import PatientProfile

User = get_user_model()


class PatientProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = PatientProfile
        fields = (
            'date_of_birth', 'blood_group', 'allergies',
            'chronic_conditions', 'emergency_contact',
        )


class UserSerializer(serializers.ModelSerializer):
    patient_profile = PatientProfileSerializer(required=False)

    class Meta:
        model = User
        fields = (
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'phone', 'specialization', 'license_number',
            'patient_profile',
        )
        read_only_fields = ('id',)


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    patient_profile = PatientProfileSerializer(required=False)

    class Meta:
        model = User
        fields = (
            'username', 'email', 'password', 'first_name', 'last_name',
            'role', 'phone', 'specialization', 'license_number',
            'patient_profile',
        )

    def create(self, validated_data):
        profile_data = validated_data.pop('patient_profile', None)
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        if user.role == User.Role.PATIENT:
            PatientProfile.objects.create(user=user, **(profile_data or {}))
        return user
