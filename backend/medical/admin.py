from django.contrib import admin

from .models import Appointment, ChatMessage, MedicalHistory, MedicalReport, SymptomRecord


@admin.register(MedicalReport)
class MedicalReportAdmin(admin.ModelAdmin):
    list_display = ('title', 'patient', 'uploaded_at')
    search_fields = ('title', 'patient__username')


@admin.register(SymptomRecord)
class SymptomRecordAdmin(admin.ModelAdmin):
    list_display = ('patient', 'severity', 'created_at')


@admin.register(MedicalHistory)
class MedicalHistoryAdmin(admin.ModelAdmin):
    list_display = ('patient', 'diagnosis', 'visit_date', 'doctor')


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ('patient', 'doctor', 'priority_level', 'status', 'appointment_date')
    list_filter = ('priority_level', 'status')


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'created_at')
