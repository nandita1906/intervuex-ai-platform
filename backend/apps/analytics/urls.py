from django.urls import path
from . import views

app_name = "analytics"

urlpatterns = [
    path("dashboard/", views.DashboardView.as_view(), name="dashboard"),
    path("history/", views.PerformanceHistoryView.as_view(), name="history"),
    path("weak-areas/", views.WeakAreasView.as_view(), name="weak-areas"),
    path("compare/", views.CompareSessionsView.as_view(), name="compare"),
]
