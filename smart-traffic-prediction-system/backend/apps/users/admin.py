from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Traffic Platform", {"fields": ("role", "created_at")}),
    )
    readonly_fields = ("created_at",)
