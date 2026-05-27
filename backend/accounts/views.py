from django.contrib.auth import get_user_model
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import RegisterSerializer, UserSerializer

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class UserListView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        user = self.request.user
        if user.role == User.Role.ADMIN:
            return User.objects.all().order_by('-date_joined')
        if user.role == User.Role.DOCTOR:
            return User.objects.filter(role=User.Role.PATIENT)
        return User.objects.filter(id=user.id)


class CustomTokenObtainPairView(TokenObtainPairView):
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            user = User.objects.get(username=request.data.get('username'))
            response.data['user'] = UserSerializer(user).data
        return response


class DashboardStatsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        from medical.models import Appointment, MedicalHistory, MedicalReport, SymptomRecord

        user = request.user
        stats = {
            'total_patients': User.objects.filter(role=User.Role.PATIENT).count(),
            'total_doctors': User.objects.filter(role=User.Role.DOCTOR).count(),
            'total_reports': MedicalReport.objects.count(),
            'total_appointments': Appointment.objects.count(),
            'pending_appointments': Appointment.objects.filter(status='pending').count(),
            'symptom_analyses': SymptomRecord.objects.count(),
            'history_entries': MedicalHistory.objects.count(),
        }
        if user.role == User.Role.PATIENT:
            stats['my_reports'] = MedicalReport.objects.filter(patient=user).count()
            stats['my_appointments'] = Appointment.objects.filter(patient=user).count()
            stats['my_symptoms'] = SymptomRecord.objects.filter(patient=user).count()
        elif user.role == User.Role.DOCTOR:
            stats['my_patients'] = Appointment.objects.filter(doctor=user).values('patient').distinct().count()
            stats['my_appointments'] = Appointment.objects.filter(doctor=user).count()
        return Response(stats)
