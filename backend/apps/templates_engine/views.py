"""
Template Views - List and manage interview templates.
"""

from rest_framework import generics, permissions
from .models import CompanyTemplate
from .serializers import CompanyTemplateListSerializer, CompanyTemplateDetailSerializer


class TemplateListView(generics.ListAPIView):
    """List all active templates."""

    serializer_class = CompanyTemplateListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = CompanyTemplate.objects.filter(is_active=True)
        company_type = self.request.query_params.get("type")
        if company_type:
            qs = qs.filter(company_type=company_type)
        return qs


class TemplateDetailView(generics.RetrieveAPIView):
    """Get template details with seed questions."""

    serializer_class = CompanyTemplateDetailSerializer
    permission_classes = [permissions.AllowAny]
    queryset = CompanyTemplate.objects.filter(is_active=True)


class TemplateCreateView(generics.CreateAPIView):
    """Admin-only: Create new template."""

    serializer_class = CompanyTemplateDetailSerializer
    permission_classes = [permissions.IsAdminUser]


class TemplateUpdateView(generics.UpdateAPIView):
    """Admin-only: Update template."""

    serializer_class = CompanyTemplateDetailSerializer
    permission_classes = [permissions.IsAdminUser]
    queryset = CompanyTemplate.objects.all()
