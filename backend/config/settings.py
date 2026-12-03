import os
from pathlib import Path
from dotenv import load_dotenv
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")
SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "unsafe-development-key")
DEBUG = os.getenv("DJANGO_DEBUG", "True").lower() == "true"
ALLOWED_HOSTS = [x.strip() for x in os.getenv("DJANGO_ALLOWED_HOSTS", "127.0.0.1,localhost").split(",") if x.strip()]
INSTALLED_APPS = [
 "django.contrib.admin","django.contrib.auth","django.contrib.contenttypes","django.contrib.sessions",
 "django.contrib.messages","django.contrib.staticfiles","rest_framework","corsheaders","game"
]
MIDDLEWARE = [
 "django.middleware.security.SecurityMiddleware","corsheaders.middleware.CorsMiddleware",
 "django.contrib.sessions.middleware.SessionMiddleware","django.middleware.common.CommonMiddleware",
 "django.middleware.csrf.CsrfViewMiddleware","django.contrib.auth.middleware.AuthenticationMiddleware",
 "django.contrib.messages.middleware.MessageMiddleware","django.middleware.clickjacking.XFrameOptionsMiddleware"
]
ROOT_URLCONF="config.urls"
TEMPLATES=[{"BACKEND":"django.template.backends.django.DjangoTemplates","DIRS":[],"APP_DIRS":True,
 "OPTIONS":{"context_processors":["django.template.context_processors.request","django.contrib.auth.context_processors.auth","django.contrib.messages.context_processors.messages"]}}]
WSGI_APPLICATION="config.wsgi.application"
ASGI_APPLICATION="config.asgi.application"
DATABASES={"default":{"ENGINE":"django.db.backends.postgresql","NAME":os.getenv("DB_NAME","cyberrescue"),
 "USER":os.getenv("DB_USER","cyberuser"),"PASSWORD":os.getenv("DB_PASSWORD",""),
 "HOST":os.getenv("DB_HOST","127.0.0.1"),"PORT":os.getenv("DB_PORT","5432"),"CONN_MAX_AGE":60}}
LANGUAGE_CODE="fr-fr"
TIME_ZONE="Africa/Nouakchott"
USE_I18N=True
USE_TZ=True
STATIC_URL="static/"
DEFAULT_AUTO_FIELD="django.db.models.BigAutoField"
FRONTEND_ORIGIN=os.getenv("FRONTEND_ORIGIN","http://localhost:3000")
CORS_ALLOWED_ORIGINS=[FRONTEND_ORIGIN]
CORS_ALLOW_CREDENTIALS=True
CSRF_TRUSTED_ORIGINS=[FRONTEND_ORIGIN]
SESSION_COOKIE_HTTPONLY=True
SESSION_COOKIE_SAMESITE="Lax"
SESSION_COOKIE_SECURE=not DEBUG
CSRF_COOKIE_SAMESITE="Lax"
CSRF_COOKIE_SECURE=not DEBUG
REST_FRAMEWORK={"DEFAULT_AUTHENTICATION_CLASSES":["rest_framework.authentication.SessionAuthentication"],
 "DEFAULT_PERMISSION_CLASSES":["rest_framework.permissions.AllowAny"],
 "DEFAULT_THROTTLE_CLASSES":["rest_framework.throttling.AnonRateThrottle"],
 "DEFAULT_THROTTLE_RATES":{"anon":"120/hour"}}
