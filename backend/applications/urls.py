
from django.contrib import admin
from django.urls import path
from applications import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.home),
    path('api/applications/', views.application_list),
]
