"""
Interview URL configuration.
"""

from django.urls import path
from . import views

app_name = "interviews"

urlpatterns = [
    path("", views.InterviewListView.as_view(), name="list"),
    path("<uuid:pk>/", views.InterviewDetailView.as_view(), name="detail"),
    path("create/", views.CreateInterviewView.as_view(), name="create"),
    path("<uuid:session_id>/start/", views.StartInterviewView.as_view(), name="start"),
    path("<uuid:session_id>/answer/", views.SubmitAnswerView.as_view(), name="answer"),
    path("<uuid:session_id>/end/", views.EndInterviewView.as_view(), name="end"),
    path("<uuid:session_id>/score/", views.InterviewScoreView.as_view(), name="score"),
]
