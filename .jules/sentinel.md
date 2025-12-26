## 2024-05-23 - Hardcoded Credentials in Auth
**Vulnerability:** The application was configured to fallback to `admin`/`admin` credentials and `dev_secret` for JWT signing if environment variables were missing. This meant a production deployment without these variables set would be insecure by default.
**Learning:** Default parameter values can be dangerous when they represent secrets. Always ensure production environments fail to start or disable insecure defaults rather than silently falling back to them.
**Prevention:** Explicitly check for `NODE_ENV === 'production'` and disable default credentials/secrets.
