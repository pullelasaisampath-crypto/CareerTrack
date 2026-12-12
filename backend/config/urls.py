
from django.contrib import admin
from django.urls import path
from applications import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', views.home),

    path('api/register/', views.register),
    path('api/login/', views.login),
    path('api/logout/', views.logout),

    path('api/applications/', views.application_list),
    path('api/applications/<int:pk>/', views.application_detail),
]
