from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status
from .models import Application


class ApplicationAPITests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(
            username="student@example.com",
            email="student@example.com",
            password="StrongTestPassword!2026"
        )
        self.client.force_authenticate(user=self.user)

    def test_authenticated_user_can_create_application(self):
        response = self.client.post("/api/applications/", {
            "company": "Example Corp",
            "role": "Software Intern",
            "status": "Applied",
            "job_link": "https://example.com/jobs"
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Application.objects.get().owner, self.user)

    def test_user_only_sees_own_applications(self):
        other = get_user_model().objects.create_user(
            username="other@example.com",
            email="other@example.com",
            password="AnotherStrongPassword!2026"
        )
        Application.objects.create(
            owner=other, company="Private Corp", role="Intern"
        )
        response = self.client.get("/api/applications/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, [])

    def test_unauthenticated_user_cannot_list_applications(self):
        self.client.force_authenticate(user=None)
        response = self.client.get("/api/applications/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_invalid_status_is_rejected(self):
        response = self.client.post("/api/applications/", {
            "company": "Example Corp",
            "role": "Intern",
            "status": "Unknown"
        }, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
