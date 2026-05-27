from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from accounts.models import PatientProfile
from medical.models import Appointment, MedicalHistory

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed demo users for MediAssistAI'

    def handle(self, *args, **options):
        demos = [
            ('admin', 'admin123', User.Role.ADMIN, {}),
            ('doctor1', 'doctor123', User.Role.DOCTOR, {
                'first_name': 'Sarah', 'last_name': 'Chen',
                'specialization': 'General Medicine', 'license_number': 'MD-1001',
            }),
            ('doctor2', 'doctor123', User.Role.DOCTOR, {
                'first_name': 'James', 'last_name': 'Wilson',
                'specialization': 'Cardiology', 'license_number': 'MD-1002',
            }),
            ('patient1', 'patient123', User.Role.PATIENT, {
                'first_name': 'John', 'last_name': 'Doe', 'email': 'john@example.com',
            }),
            ('patient2', 'patient123', User.Role.PATIENT, {
                'first_name': 'Emily', 'last_name': 'Smith', 'email': 'emily@example.com',
            }),
        ]
        for username, password, role, extra in demos:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={'role': role, **extra},
            )
            if created:
                user.set_password(password)
                user.save()
                self.stdout.write(self.style.SUCCESS(f'Created {username}'))
            else:
                self.stdout.write(f'Exists: {username}')

            if role == User.Role.PATIENT:
                PatientProfile.objects.get_or_create(
                    user=user,
                    defaults={
                        'blood_group': 'O+',
                        'allergies': 'Penicillin',
                        'chronic_conditions': 'Hypertension',
                    },
                )

        patient = User.objects.filter(username='patient1').first()
        doctor = User.objects.filter(username='doctor1').first()
        if patient and doctor:
            MedicalHistory.objects.get_or_create(
                patient=patient,
                visit_date='2024-06-15',
                defaults={
                    'doctor': doctor,
                    'diagnosis': 'Hypertension Stage 1',
                    'treatment': 'Lifestyle modification and monitoring',
                    'medications': 'Lisinopril 10mg daily',
                },
            )
            from django.utils import timezone
            from datetime import timedelta

            Appointment.objects.get_or_create(
                patient=patient,
                doctor=doctor,
                appointment_date=timezone.now() + timedelta(days=3),
                defaults={
                    'reason': 'Follow-up blood pressure check',
                    'symptoms_summary': 'mild headache, occasional dizziness',
                    'priority_score': 0.45,
                    'priority_level': 'medium',
                },
            )

        self.stdout.write(self.style.SUCCESS('Demo data seeded successfully.'))
