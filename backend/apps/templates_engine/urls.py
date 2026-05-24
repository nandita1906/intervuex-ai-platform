from django.urls import path
from . import views

app_name = "templates_engine"

urlpatterns = [
    path("", views.TemplateListView.as_view(), name="list"),
    path("<uuid:pk>/", views.TemplateDetailView.as_view(), name="detail"),
    path("create/", views.TemplateCreateView.as_view(), name="create"),
    path("<uuid:pk>/update/", views.TemplateUpdateView.as_view(), name="update"),
]
