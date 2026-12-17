# CareerTrack – Student Opportunity & Internship Tracker

CareerTrack is a full-stack web application designed to help students organize, manage, and track their internship and job applications in one place.

Students can maintain application records, monitor recruitment progress, manage deadlines, and view their application activity through a centralized dashboard.

## Features

### User Authentication
- User registration and login.
- Token-based authentication using Django REST Framework.
- User-specific application management.
- Protected API endpoints.

### Application Management
- Add new internship and job applications.
- View saved applications.
- Update application details.
- Delete applications.
- Store company name, job role, location, stipend, application date, deadline, job link, and notes.

### Application Status Tracking

Track applications through the following stages:
- Applied
- Assessment
- Interview
- Selected
- Rejected

### Dashboard
- View application statistics.
- Monitor application progress.
- Track recent applications.
- View application statuses.

### Search and Filtering
- Search applications.
- Filter applications by status.
- Organize and review saved opportunities.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, Django 5.2 |
| REST API | Django REST Framework |
| Authentication | DRF Token Authentication |
| Database | MySQL 8.0 |
| Database Connector | mysqlclient |
| Development Tools | Visual Studio Code |
| Version Control | Git and GitHub |

## Project Architecture

CareerTrack follows a frontend-backend architecture.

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
│   │   └── admin.py
│   │
│   └── manage.py
│
├── frontend/
│   ├── css/
│   │   ├── style.css
│   │   ├── dashboard.css
│   │   ├── forms.css
│   │   └── applications.css
│   │
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── applications.js
│   │   ├── details.js
│   │   ├── form.js
│   │   └── main.js
│   │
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

## Database Configuration

CareerTrack uses MySQL as its relational database management system.

**Database name:** `careertrack_db`

**Database engine:** MySQL

Django ORM is used to interact with the database.

The main application model stores:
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

Each application can be associated with a registered user.

## API and Authentication

The backend exposes REST API endpoints using Django REST Framework.

The application uses token-based authentication to identify authenticated users.

The frontend communicates with the backend through HTTP requests.

The API handles application creation, retrieval, updating, and deletion.

## Installation and Setup

### Prerequisites

Install the following:
- Python
- MySQL Server 8.0
- MySQL Workbench (optional)
- Visual Studio Code
- Git

### 1. Clone the repository

```bash
git clone https://github.com/pullelasaisampath-crypto/CareerTrack.git
cd CareerTrack
```

### 2. Create and activate a virtual environment

Windows PowerShell:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```bash
pip install "Django>=5.2,<5.3"
pip install djangorestframework django-cors-headers mysqlclient
```

### 4. Create the MySQL database

Open MySQL Workbench and execute:

```sql
CREATE DATABASE careertrack_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

Create a dedicated MySQL user and grant it access to the database.

### 5. Configure environment variables

Configure the following environment variables for your local development environment:

```text
CAREERTRACK_DB_PASSWORD=your_mysql_password
DJANGO_SECRET_KEY=your_secret_key
DJANGO_DEBUG=True
```

Configure the database connection in:

```text
backend/config/settings.py
```

The database configuration should use the MySQL backend:

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'careertrack_db',
        'USER': 'careertrack_user',
        'PASSWORD': os.environ.get('CAREERTRACK_DB_PASSWORD'),
        'HOST': '127.0.0.1',
        'PORT': '3306',
        'OPTIONS': {
            'charset': 'utf8mb4',
        },
    }
}
```

Never commit real passwords or secret keys to GitHub.

### 6. Run database migrations

Navigate to the backend directory:

```bash
cd backend
```

Run:

```bash
python manage.py migrate
```

### 7. Start the Django development server

```bash
python manage.py runserver
```

Backend:

```text
http://127.0.0.1:8000/
```

### 8. Start the frontend

Open the `frontend` directory in Visual Studio Code.

Use the Live Server extension to launch:

```text
http://127.0.0.1:5500/
```

The frontend communicates with the Django backend through the REST API.

## Testing

Run Django's built-in system check:

```bash
python manage.py check
```

Run the automated test suite:

```bash
python manage.py test
```

The test suite should cover:
- User registration and authentication.
- Application CRUD operations.
- API authorization.
- User-specific data access.
- Invalid input validation.

Manual testing should also verify that different users cannot access or modify each other's application records.

## Future Improvements

Planned enhancements include:
- Advanced application analytics and visualizations.
- Automated deadline and follow-up reminders.
- CSV import and export.
- Interview round and interview notes management.
- Production deployment.

## Learning Outcomes

This project provides practical experience with:
- Full-stack web application development.
- REST API design and integration.
- Relational database management using MySQL.
- Django models, serializers, views, and authentication.
- Frontend and backend communication.
- Git and GitHub version control.

## Author

**Sampath**

B.Tech – Computer Science and Engineering

GitHub: https://github.com/pullelasaisampath-crypto

## License

This project is developed for educational and portfolio purposes.