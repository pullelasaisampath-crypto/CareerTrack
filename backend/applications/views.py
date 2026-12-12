
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.authtoken.models import Token

from .models import Application
from .serializers import ApplicationSerializer


User = get_user_model()


def home(request):
    return JsonResponse({
        "message": "Welcome to CareerTrack Backend!",
        "status": "Backend is working"
    })


# User Registration
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):

    name = request.data.get('name', '').strip()
    email = request.data.get('email', '').strip().lower()
    password = request.data.get('password', '')

    if not name or not email or not password:
        return Response(
            {'error': 'All fields are required.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(email__iexact=email).exists():
        return Response(
            {'error': 'An account with this email already exists.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = User(
        username=email,
        email=email,
        first_name=name
    )

    try:
        validate_password(password, user=user)
    except ValidationError as error:
        return Response(
            {'error': list(error.messages)},
            status=status.HTTP_400_BAD_REQUEST
        )

    user.set_password(password)
    user.save()

    token, created = Token.objects.get_or_create(user=user)

    return Response(
        {
            'message': 'Account created successfully.',
            'token': token.key,
            'user': {
                'name': user.first_name,
                'email': user.email
            }
        },
        status=status.HTTP_201_CREATED
    )


# User Login
@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):

    email = request.data.get('email', '').strip().lower()
    password = request.data.get('password', '')

    user = authenticate(
        request,
        username=email,
        password=password
    )

    if user is None:
        return Response(
            {'error': 'Email or password is incorrect.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    token, created = Token.objects.get_or_create(user=user)

    return Response({
        'message': 'Login successful.',
        'token': token.key,
        'user': {
            'name': user.first_name or user.username,
            'email': user.email
        }
    })


# User Logout
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):

    request.user.auth_token.delete()

    return Response({
        'message': 'Logout successful.'
    })


# List and Create Applications
@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def application_list(request):

    if request.method == 'GET':
        applications = Application.objects.filter(
            owner=request.user
        ).order_by('-application_date')

        serializer = ApplicationSerializer(applications, many=True)
        return Response(serializer.data)

    serializer = ApplicationSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save(owner=request.user)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Retrieve, Update and Delete One Application
@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def application_detail(request, pk):

    application = get_object_or_404(
        Application,
        pk=pk,
        owner=request.user
    )

    if request.method == 'GET':
        serializer = ApplicationSerializer(application)
        return Response(serializer.data)

    if request.method == 'PUT':
        serializer = ApplicationSerializer(
            application,
            data=request.data
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    if request.method == 'DELETE':
        application.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
