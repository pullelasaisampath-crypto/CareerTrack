from rest_framework import serializers
from .models import Application


class ApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = [
            "id", "owner", "company", "role", "location",
            "application_date", "deadline", "stipend",
            "status", "job_link", "notes"
        ]
        read_only_fields = ["id", "owner"]

    def validate_company(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Company name is required.")
        return value

    def validate_role(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Role is required.")
        return value

    def validate_job_link(self, value):
        value = value.strip()
        if value and not value.startswith(("http://", "https://")):
            raise serializers.ValidationError("Enter a valid http or https URL.")
        return value
