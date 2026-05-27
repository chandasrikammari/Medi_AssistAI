from django.contrib.auth import get_user_model
from django.http import HttpResponse
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Appointment, ChatMessage, MedicalHistory, MedicalReport, SymptomRecord
from .permissions import IsAdmin, IsDoctorOrAdmin
from .serializers import (
    AppointmentSerializer,
    ChatMessageSerializer,
    MedicalHistorySerializer,
    MedicalReportSerializer,
    SymptomRecordSerializer,
)
from .services.ai_service import chat_response, summarize_medical_report
from .services.appointment_priority import calculate_priority
from .services.disease_predictor import predict_diseases
from .services.nlp_service import analyze_symptoms
from .services.ocr_service import extract_text_from_file
from .services.pdf_service import generate_patient_report

User = get_user_model()


class MedicalReportListCreateView(generics.ListCreateAPIView):
    serializer_class = MedicalReportSerializer
    parser_classes = (MultiPartParser, FormParser)

    def get_queryset(self):
        user = self.request.user
        if user.role == User.Role.ADMIN:
            return MedicalReport.objects.all()
        if user.role == User.Role.DOCTOR:
            patient_ids = Appointment.objects.filter(doctor=user).values_list('patient_id', flat=True)
            return MedicalReport.objects.filter(patient_id__in=patient_ids)
        return MedicalReport.objects.filter(patient=user)

    def perform_create(self, serializer):
        report = serializer.save(patient=self.request.user)
        file_path = report.file.path
        content_type = getattr(report.file, 'content_type', '')
        extracted = extract_text_from_file(file_path, content_type)
        report.extracted_text = extracted
        report.ai_summary = summarize_medical_report(extracted)
        report.save()


class MedicalReportDetailView(generics.RetrieveDestroyAPIView):
    serializer_class = MedicalReportSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == User.Role.ADMIN:
            return MedicalReport.objects.all()
        if user.role == User.Role.DOCTOR:
            patient_ids = Appointment.objects.filter(doctor=user).values_list('patient_id', flat=True)
            return MedicalReport.objects.filter(patient_id__in=patient_ids)
        return MedicalReport.objects.filter(patient=user)


class ReSummarizeReportView(APIView):
    def post(self, request, pk):
        try:
            report = MedicalReport.objects.get(pk=pk, patient=request.user)
        except MedicalReport.DoesNotExist:
            if request.user.role in (User.Role.ADMIN, User.Role.DOCTOR):
                report = MedicalReport.objects.get(pk=pk)
            else:
                return Response({'detail': 'Not found.'}, status=404)
        if report.extracted_text:
            report.ai_summary = summarize_medical_report(report.extracted_text)
            report.save()
        return Response(MedicalReportSerializer(report).data)


class SymptomAnalyzeView(APIView):
    def post(self, request):
        symptoms_text = request.data.get('symptoms_text', '')
        severity = request.data.get('severity', 'moderate')
        duration_days = int(request.data.get('duration_days', 1))

        if not symptoms_text.strip():
            return Response({'detail': 'Symptoms text is required.'}, status=400)

        nlp_result = analyze_symptoms(symptoms_text, severity, duration_days)
        diseases = predict_diseases(symptoms_text, nlp_result)

        record = SymptomRecord.objects.create(
            patient=request.user,
            symptoms_text=symptoms_text,
            severity=severity,
            duration_days=duration_days,
            nlp_analysis=nlp_result,
            predicted_diseases=diseases,
        )
        return Response(SymptomRecordSerializer(record).data, status=201)


class SymptomRecordListView(generics.ListAPIView):
    serializer_class = SymptomRecordSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == User.Role.ADMIN:
            return SymptomRecord.objects.all()
        if user.role == User.Role.DOCTOR:
            patient_ids = Appointment.objects.filter(doctor=user).values_list('patient_id', flat=True)
            return SymptomRecord.objects.filter(patient_id__in=patient_ids)
        return SymptomRecord.objects.filter(patient=user)


class MedicalHistoryListCreateView(generics.ListCreateAPIView):
    serializer_class = MedicalHistorySerializer

    def get_queryset(self):
        user = self.request.user
        patient_id = self.request.query_params.get('patient_id')
        if user.role == User.Role.ADMIN:
            qs = MedicalHistory.objects.all()
        elif user.role == User.Role.DOCTOR:
            qs = MedicalHistory.objects.all()
        else:
            qs = MedicalHistory.objects.filter(patient=user)
        if patient_id:
            qs = qs.filter(patient_id=patient_id)
        return qs

    def perform_create(self, serializer):
        doctor = self.request.user if self.request.user.role == User.Role.DOCTOR else None
        serializer.save(doctor=doctor)


class MedicalHistoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = MedicalHistorySerializer
    queryset = MedicalHistory.objects.all()


class DoctorListView(generics.ListAPIView):
    def get(self, request):
        doctors = User.objects.filter(role=User.Role.DOCTOR)
        data = [
            {
                'id': d.id,
                'name': d.get_full_name() or d.username,
                'specialization': d.specialization,
                'email': d.email,
            }
            for d in doctors
        ]
        return Response(data)


class AppointmentListCreateView(generics.ListCreateAPIView):
    serializer_class = AppointmentSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == User.Role.ADMIN:
            return Appointment.objects.all()
        if user.role == User.Role.DOCTOR:
            return Appointment.objects.filter(doctor=user)
        return Appointment.objects.filter(patient=user)

    def perform_create(self, serializer):
        urgency = float(self.request.data.get('urgency_score', 0))
        symptoms = self.request.data.get('symptoms_summary', '')
        reason = self.request.data.get('reason', '')
        score, level = calculate_priority(symptoms, reason, urgency)
        serializer.save(
            patient=self.request.user,
            priority_score=score,
            priority_level=level,
        )


class AppointmentDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = AppointmentSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role in (User.Role.ADMIN, User.Role.DOCTOR):
            return Appointment.objects.all()
        return Appointment.objects.filter(patient=user)


class ChatView(APIView):
    def post(self, request):
        message = request.data.get('message', '').strip()
        if not message:
            return Response({'detail': 'Message is required.'}, status=400)

        history = ChatMessage.objects.filter(user=request.user).order_by('created_at')
        hist_data = [{'role': m.role, 'content': m.content} for m in history]

        ChatMessage.objects.create(user=request.user, role='user', content=message)
        reply = chat_response(message, hist_data)
        assistant_msg = ChatMessage.objects.create(user=request.user, role='assistant', content=reply)

        return Response({
            'user_message': ChatMessageSerializer(
                ChatMessage.objects.filter(user=request.user).order_by('-created_at')[1]
            ).data,
            'assistant_message': ChatMessageSerializer(assistant_msg).data,
        })


class ChatHistoryView(generics.ListAPIView):
    serializer_class = ChatMessageSerializer

    def get_queryset(self):
        return ChatMessage.objects.filter(user=self.request.user)


class ClearChatView(APIView):
    def delete(self, request):
        ChatMessage.objects.filter(user=request.user).delete()
        return Response(status=204)


class HealthAnalyticsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        from collections import Counter

        user = request.user
        symptoms = SymptomRecord.objects.all()
        appointments = Appointment.objects.all()
        histories = MedicalHistory.objects.all()

        if user.role == User.Role.PATIENT:
            symptoms = symptoms.filter(patient=user)
            appointments = appointments.filter(patient=user)
            histories = histories.filter(patient=user)
        elif user.role == User.Role.DOCTOR:
            patient_ids = appointments.filter(doctor=user).values_list('patient_id', flat=True)
            symptoms = symptoms.filter(patient_id__in=patient_ids)
            histories = histories.filter(patient_id__in=patient_ids)
            appointments = appointments.filter(doctor=user)

        priority_dist = Counter(a.priority_level for a in appointments)
        status_dist = Counter(a.status for a in appointments)
        diagnoses = Counter(h.diagnosis for h in histories)

        monthly_symptoms = {}
        for s in symptoms:
            key = s.created_at.strftime('%Y-%m')
            monthly_symptoms[key] = monthly_symptoms.get(key, 0) + 1

        disease_counts = Counter()
        for s in symptoms:
            for d in s.predicted_diseases:
                disease_counts[d.get('disease', 'Unknown')] += 1

        return Response({
            'priority_distribution': dict(priority_dist),
            'status_distribution': dict(status_dist),
            'top_diagnoses': dict(diagnoses.most_common(8)),
            'monthly_symptoms': monthly_symptoms,
            'disease_predictions': dict(disease_counts.most_common(8)),
            'total_symptoms': symptoms.count(),
            'total_appointments': appointments.count(),
            'total_histories': histories.count(),
        })


class PDFReportView(APIView):
    def get(self, request):
        user = request.user
        patient_id = request.query_params.get('patient_id')

        if user.role == User.Role.PATIENT:
            patient = user
        elif patient_id and user.role in (User.Role.DOCTOR, User.Role.ADMIN):
            patient = User.objects.get(pk=patient_id, role=User.Role.PATIENT)
        else:
            return Response({'detail': 'patient_id required for doctors/admins.'}, status=400)

        profile = getattr(patient, 'patient_profile', None)
        history = list(
            MedicalHistory.objects.filter(patient=patient).values(
                'visit_date', 'diagnosis', 'treatment'
            )
        )
        for h in history:
            h['visit_date'] = str(h['visit_date'])

        reports = list(
            MedicalReport.objects.filter(patient=patient).values('title', 'uploaded_at')
        )
        for r in reports:
            r['uploaded_at'] = str(r['uploaded_at'])

        patient_data = {
            'name': patient.get_full_name() or patient.username,
            'email': patient.email,
            'blood_group': profile.blood_group if profile else 'N/A',
            'allergies': profile.allergies if profile else 'N/A',
        }

        pdf_bytes = generate_patient_report(patient_data, history, reports)
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="mediassistai_report_{patient.username}.pdf"'
        return response


class AdminOverviewView(APIView):
    permission_classes = (IsAdmin,)

    def get(self, request):
        return Response({
            'users_by_role': {
                'patients': User.objects.filter(role=User.Role.PATIENT).count(),
                'doctors': User.objects.filter(role=User.Role.DOCTOR).count(),
                'admins': User.objects.filter(role=User.Role.ADMIN).count(),
            },
            'reports': MedicalReport.objects.count(),
            'appointments_by_priority': {
                level: Appointment.objects.filter(priority_level=level).count()
                for level in ['critical', 'high', 'medium', 'normal']
            },
        })
