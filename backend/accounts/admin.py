from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import PatientProfile, User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'role', 'is_staff')
    list_filter = ('role', 'is_staff')
    fieldsets = BaseUserAdmin.fieldsets + (
        ('MediAssistAI', {'fields': ('role', 'phone', 'specialization', 'license_number')}),
    )
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('MediAssistAI', {'fields': ('role', 'phone', 'specialization', 'license_number')}),
    )


@admin.register(PatientProfile)
class PatientProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'blood_group', 'date_of_birth')
