# CareerTrack – Student Opportunity & Internship Tracker

CareerTrack is a full-stack web application that helps students organize, manage, and track their internship and job applications in one place.

Students can maintain application records, monitor recruitment progress, manage deadlines, and analyze their application activity through a centralized dashboard.

## Features

### 1. User Authentication
- User registration and login.
- Token-based authentication using Django REST Framework.
- Protected API endpoints.
- User-specific application management.

### 2. Application Management
- Add internship and job applications.
- View saved applications.
- Update application details.
- Delete applications.
- Store company name, job role, location, stipend, application date, deadline, job link, and notes.

### 3. Application Status Tracking

Track applications through five stages:
- Applied
- Assessment
- Interview
- Selected
- Rejected

### 4. Dashboard and Analytics
- View total application statistics.
- Monitor application progress.
- View application status distribution.
- Visualize monthly application activity.
- Track recent applications and upcoming deadlines.

### 5. Search and Filtering
- Search saved applications.
- Filter applications by status.
- Review and organize opportunities.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, Django 5.2 |
| REST API | Django REST Framework |
| Authentication | DRF Token Authentication |
| Database | MySQL 8.0 |
| Database Connector | mysqlclient |
| Version Control | Git and GitHub |
| Development Environment | Visual Studio Code |

## Project Architecture

CareerTrack follows a frontend-backend architecture. The frontend communicates with the Django REST API, which handles authentication, application management, and database operations.

```text
CareerTrack/
│
├── backend/
│   ├── config/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   │
│   ├── applications/
│   │   ├── migrations/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── tests.py
│   │   └── admin.py
│   │
│   └── manage.py
│
├── frontend/
│   ├── css/
│   ├── js/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── applications.html
│   ├── add-application.html
│   └── application-details.html
│
├── .gitignore
└── README.md
```

## Database Design

CareerTrack uses MySQL as its relational database management system.

- **Database name:** `careertrack_db`
- **Database engine:** MySQL
- **ORM:** Django ORM

The application model stores:

- Company
- Role
- Location
- Application date
- Deadline
- Stipend
- Application status
- Job link
- Notes
- Application owner

Each application is associated with its registered owner. Users can access and manage only their own application records.

## REST API Endpoints

The backend exposes REST API endpoints through Django REST Framework.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register/` | Register a new user |
| POST | `/api/login/` | Authenticate a user |
| POST | `/api/logout/` | Log out |
| GET | `/api/applications/` | Retrieve applications |
| POST | `/api/applications/` | Create an application |
| GET | `/api/applications/<id>/` | Retrieve an application |
| PUT | `/api/applications/<id>/` | Update an application |
| DELETE | `/api/applications/<id>/` | Delete an application |

**Authentication:** Protected application endpoints use token-based authentication. The frontend sends the authentication token with API requests.

## Installation and Setup

### Prerequisites

Install:
- Python
- MySQL Server 8.0
- Visual Studio Code
- Git
- Live Server extension for VS Code

MySQL Workbench is optional.

### 1. Clone the repository

```bash
git clone https://github.com/pullelasaisampath-crypto/CareerTrack.git
cd CareerTrack
```

### 2. Create a virtual environment

Open PowerShell in the project root:

```powershell
python -m venv venv
```

Activate it:

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```powershell
python -m pip install "Django>=5.2,<5.3" djangorestframework django-cors-headers mysqlclient
```

### 4. Create the MySQL database

Open MySQL Workbench and execute:

```sql
CREATE DATABASE careertrack_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Create a dedicated database user:

```sql
CREATE USER 'careertrack_user'@'localhost'
IDENTIFIED BY 'YOUR_OWN_STRONG_PASSWORD';

GRANT ALL PRIVILEGES ON careertrack_db.*
TO 'careertrack_user'@'localhost';
```

Use your own password instead of the placeholder.

### 5. Configure environment variables

In the same PowerShell terminal, set:

```powershell
$env:CAREERTRACK_DB_PASSWORD = "YOUR_MYSQL_PASSWORD"
$env:DJANGO_SECRET_KEY = "YOUR_SECRET_KEY"
$env:DJANGO_DEBUG = "True"
```

These variables are read by `backend/config/settings.py`.

Do not commit real passwords or secret keys to GitHub.

### 6. Run database migrations

Navigate to the backend directory:

```powershell
cd backend
```

Run:

```powershell
python manage.py migrate
```

### 7. Start the Django backend

```powershell
python manage.py runserver
```

Backend address:

```text
http://127.0.0.1:8000/
```

### 8. Start the frontend

Open the project in Visual Studio Code.

Open the `frontend` directory and launch `index.html` using the Live Server extension.

Frontend address:

```text
http://127.0.0.1:5500/
```

Keep the Django backend running while using the frontend.

## Testing

CareerTrack includes automated API tests using Django's `APITestCase`.

Run Django's system check:

```powershell
python manage.py check
```

Run the automated tests:

```powershell
python manage.py test applications
```

The existing test suite contains 11 tests covering:

- User registration.
- User login.
- Blocking unauthenticated API access.
- Application creation.
- Viewing user-specific applications.
- Retrieving an individual application.
- Updating an application.
- Deleting an application.
- Preventing access to another user's application.
- Preventing unauthorized updates.
- Preventing unauthorized deletion.

## Future Improvements

Potential enhancements include:
- Automated deadline and follow-up reminders.
- CSV import and export.
- Interview round and interview notes management.
- Production deployment.

## Learning Outcomes

This project provided practical experience with:

- Full-stack web application development.
- REST API design and integration.
- Relational database management using MySQL.
- Django models, serializers, views, and authentication.
- Frontend and backend communication.
- Token-based authentication and authorization.
- Automated API testing.
- Git and GitHub version control.

## Author

**Sampath**

B.Tech – Computer Science and Engineering

GitHub: [pullelasaisampath-crypto](https://github.com/pullelasaisampath-crypto)

**Repository:** [CareerTrack](https://github.com/pullelasaisampath-crypto/CareerTrack)

## License

This project is developed for educational and portfolio purposes.