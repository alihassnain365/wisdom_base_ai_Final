import os

from dotenv import load_dotenv

load_dotenv()


# ============================================
# Gemini Configuration
# ============================================

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")


# ============================================
# Cognee Configuration
# ============================================

COGNEE_API_KEY = os.getenv("COGNEE_API_KEY")
COGNEE_TENANT_ID = os.getenv("COGNEE_TENANT_ID")
COGNEE_BASE_URL = os.getenv("COGNEE_BASE_URL")


# ============================================
# Application
# ============================================

APP_NAME = "Wisdom Base"
APP_VERSION = "1.0.0"
DEBUG = True
