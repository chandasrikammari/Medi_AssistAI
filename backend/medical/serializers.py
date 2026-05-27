from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Appointment, ChatMessage, MedicalHistory, MedicalReport, SymptomRecord

User = get_user_model()


class MedicalReportSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.get_full_name', read_only=True)

    class Meta:
        model = MedicalReport
        fields = (
            'id', 'patient', 'patient_name', 'title', 'file',
            'extracted_text', 'ai_summary', 'uploaded_at',
        )
        read_only_fields = ('extracted_text', 'ai_summary', 'uploaded_at', 'patient')


class SymptomRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = SymptomRecord
        fields = (
            'id', 'patient', 'symptoms_text', 'severity', 'duration_days',
            'nlp_analysis', 'predicted_diseases', 'created_at',
        )
        read_only_fields = ('nlp_analysis', 'predicted_diseases', 'created_at', 'patient')


class MedicalHistorySerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.get_full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.get_full_name', read_only=True)

    class Meta:
        model = MedicalHistory
        fields = (
            'id', 'patient', 'patient_name', 'doctor', 'doctor_name',
            'visit_date', 'diagnosis', 'treatment', 'medications', 'notes', 'created_at',
        )
        read_only_fields = ('created_at',)


class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.get_full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.get_full_name', read_only=True)

    class Meta:
        model = Appointment
        fields = (
            'id', 'patient', 'patient_name', 'doctor', 'doctor_name',
            'appointment_date', 'reason', 'symptoms_summary',
            'priority_score', 'priority_level', 'status', 'created_at',
        )
        read_only_fields = ('priority_score', 'priority_level', 'created_at')


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ('id', 'role', 'content', 'created_at')
        read_only_fields = ('role', 'created_at')
