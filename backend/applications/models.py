
from django.db import models
from django.utils import timezone
from django.contrib.auth.models import User


class Application(models.Model):

    STATUS_CHOICES = [
        ('Applied', 'Applied'),
        ('Assessment', 'Assessment'),
        ('Interview', 'Interview'),
        ('Selected', 'Selected'),
        ('Rejected', 'Rejected'),
    ]

    owner = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='applications'
    )

    company = models.CharField(max_length=100)
    role = models.CharField(max_length=100)
    location = models.CharField(max_length=100, blank=True)

    application_date = models.DateField(default=timezone.localdate)
    deadline = models.DateField(null=True, blank=True)

    stipend = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Applied'
    )

    job_link = models.URLField(blank=True)
    notes = models.TextField(blank=True)

    def __str__(self):
        return self.company + " - " + self.role
