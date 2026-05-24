from django.contrib import admin
from .models import CompanyTemplate, TemplateQuestion


class TemplateQuestionInline(admin.TabularInline):
    model = TemplateQuestion
    extra = 1


@admin.register(CompanyTemplate)
class CompanyTemplateAdmin(admin.ModelAdmin):
    list_display = ["name", "company_type", "difficulty_level", "is_active", "is_premium", "usage_count"]
    list_filter = ["company_type", "difficulty_level", "is_active", "is_premium"]
    search_fields = ["name"]
    inlines = [TemplateQuestionInline]
    readonly_fields = ["id", "usage_count", "created_at", "updated_at"]
