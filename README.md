# CareerTrack — Student Opportunity & Application Tracker

CareerTrack is a full-stack web application for students to record and track internship and job applications.

## Features
- User registration, login, and logout using Django REST Framework token authentication.
- User-specific application records.
- Create, view, update, and delete applications.
- Track company, role, location, application date, deadline, stipend, status, job link, and notes.
- Dashboard summaries and application search/filtering in the frontend.

## Technology
- Frontend: HTML, CSS, JavaScript
- Backend: Python, Django, Django REST Framework
- Database: SQLite (development)

## Project structure
```text
CareerTrack/
├── backend/
│   ├── applications/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── css/
│   ├── js/
│   ├── login.html
│   └── ...
└── .gitignore
```

## Run locally (Windows PowerShell)

### 1. Create and activate a virtual environment
```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Configure Django
For local development, the settings include a development-only fallback secret key.
Before deployment, set a strong unique `DJANGO_SECRET_KEY`, set `DJANGO_DEBUG=False`, and set `DJANGO_ALLOWED_HOSTS` to your real hostnames. Never commit secrets.

### 3. Apply migrations and start the backend
```powershell
python manage.py migrate
python manage.py runserver
```
Backend API: `http://127.0.0.1:8000/`

### 4. Open the frontend
Open `frontend/login.html` using VS Code Live Server. The current CORS settings allow:
- `http://127.0.0.1:5500`
- `http://localhost:5500`

If Live Server uses a different port, update `CORS_ALLOWED_ORIGINS` in `backend/config/settings.py`.

## Run backend tests
From the `backend` folder:
```powershell
python manage.py test applications
```

## API routes
- `POST /api/register/`
- `POST /api/login/`
- `POST /api/logout/` (authenticated)
- `GET /api/applications/` (authenticated)
- `POST /api/applications/` (authenticated)
- `GET /api/applications/<id>/` (authenticated, owner only)
- `PUT /api/applications/<id>/` (authenticated, owner only)
- `DELETE /api/applications/<id>/` (authenticated, owner only)

## Security notes
- Application endpoints require token authentication.
- Application queries are scoped to the authenticated user.
- Passwords are stored using Django's password hashing.
- The SQLite database, virtual environment, and local secrets are excluded from Git.
- The development fallback secret key is not suitable for production. Configure a unique secret before deployment.

## Current limitations
This project is prepared for local development and portfolio review. Before public production deployment, configure HTTPS, production-grade secret management, secure cookie/host settings as applicable, a production database, and deployment-specific CORS/hosts.
