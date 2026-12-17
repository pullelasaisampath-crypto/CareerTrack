from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework.authtoken.models import Token
from rest_framework import status
from .models import Application


class CareerTrackAPITests(APITestCase):

    def setUp(self):
        self.user1 = User.objects.create_user(
            username="student1@example.com",
            email="student1@example.com",
            password="CareerTrack@Test2026!"
        )
        self.user2 = User.objects.create_user(
            username="student2@example.com",
            email="student2@example.com",
            password="CareerTrack@Test2026!"
        )
        self.token1 = Token.objects.create(user=self.user1)
        self.token2 = Token.objects.create(user=self.user2)
        self.application = Application.objects.create(
            owner=self.user1,
            company="Google",
            role="Software Engineer Intern",
            location="Bangalore",
            status="Applied"
        )

    def authenticate_user1(self):
        self.client.credentials(HTTP_AUTHORIZATION="Token " + self.token1.key)

    def authenticate_user2(self):
        self.client.credentials(HTTP_AUTHORIZATION="Token " + self.token2.key)

    def test_user_registration(self):
        response = self.client.post("/api/register/", {
            "name": "New Student",
            "email": "newstudent@example.com",
            "password": "CareerTrack@Test2026!"
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email="newstudent@example.com").exists())

    def test_user_login(self):
        response = self.client.post("/api/login/", {
            "email": "student1@example.com",
            "password": "CareerTrack@Test2026!"
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("token", response.data)

    def test_unauthenticated_user_cannot_access_applications(self):
        response = self.client.get("/api/applications/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_can_create_application(self):
        self.authenticate_user1()
        response = self.client.post("/api/applications/", {
            "company": "Amazon",
            "role": "SDE Intern",
            "location": "Hyderabad",
            "status": "Applied"
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Application.objects.get(company="Amazon").owner, self.user1)

    def test_user_can_view_only_own_applications(self):
        Application.objects.create(owner=self.user2, company="Microsoft", role="Developer Intern")
        self.authenticate_user1()
        response = self.client.get("/api/applications/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["company"], "Google")

    def test_user_can_view_own_application(self):
        self.authenticate_user1()
        response = self.client.get(f"/api/applications/{self.application.id}/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_user_can_update_own_application(self):
        self.authenticate_user1()
        response = self.client.put(f"/api/applications/{self.application.id}/", {
            "company": "Google",
            "role": "SDE Intern",
            "location": "Bangalore",
            "application_date": str(self.application.application_date),
            "deadline": None,
            "stipend": None,
            "status": "Interview",
            "job_link": "",
            "notes": ""
            },
            format="json"
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.application.refresh_from_db()
        self.assertEqual(self.application.status, "Interview")

    def test_user_can_delete_own_application(self):
        self.authenticate_user1()
        response = self.client.delete(f"/api/applications/{self.application.id}/")
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Application.objects.filter(id=self.application.id).exists())

    def test_user_cannot_view_another_users_application(self):
        self.authenticate_user2()
        response = self.client.get(f"/api/applications/{self.application.id}/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_cannot_update_another_users_application(self):
        self.authenticate_user2()
        response = self.client.put(f"/api/applications/{self.application.id}/", {
            "company": "Hacked Company",
            "role": "Developer",
            "application_date": str(self.application.application_date),
            "status": "Selected"
        })
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_user_cannot_delete_another_users_application(self):
        self.authenticate_user2()
        response = self.client.delete(f"/api/applications/{self.application.id}/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertTrue(Application.objects.filter(id=self.application.id).exists())

