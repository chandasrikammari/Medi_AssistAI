from django.urls import path

from .views import (
    AdminOverviewView,
    AppointmentDetailView,
    AppointmentListCreateView,
    ChatHistoryView,
    ChatView,
    ClearChatView,
    DoctorListView,
    HealthAnalyticsView,
    MedicalHistoryDetailView,
    MedicalHistoryListCreateView,
    MedicalReportDetailView,
    MedicalReportListCreateView,
    PDFReportView,
    ReSummarizeReportView,
    SymptomAnalyzeView,
    SymptomRecordListView,
)

urlpatterns = [
    path('reports/', MedicalReportListCreateView.as_view(), name='reports'),
    path('reports/<int:pk>/', MedicalReportDetailView.as_view(), name='report-detail'),
    path('reports/<int:pk>/summarize/', ReSummarizeReportView.as_view(), name='report-summarize'),
    path('symptoms/analyze/', SymptomAnalyzeView.as_view(), name='symptom-analyze'),
    path('symptoms/', SymptomRecordListView.as_view(), name='symptoms'),
    path('history/', MedicalHistoryListCreateView.as_view(), name='history'),
    path('history/<int:pk>/', MedicalHistoryDetailView.as_view(), name='history-detail'),
    path('doctors/', DoctorListView.as_view(), name='doctors'),
    path('appointments/', AppointmentListCreateView.as_view(), name='appointments'),
    path('appointments/<int:pk>/', AppointmentDetailView.as_view(), name='appointment-detail'),
    path('chat/', ChatView.as_view(), name='chat'),
    path('chat/history/', ChatHistoryView.as_view(), name='chat-history'),
    path('chat/clear/', ClearChatView.as_view(), name='chat-clear'),
    path('analytics/', HealthAnalyticsView.as_view(), name='analytics'),
    path('pdf-report/', PDFReportView.as_view(), name='pdf-report'),
    path('admin/overview/', AdminOverviewView.as_view(), name='admin-overview'),
]
