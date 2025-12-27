## 2024-02-14 - Removed Hardcoded Secrets
**Vulnerability:** Found hardcoded fallback credentials ('admin'/'admin') and JWT secret ('dev_secret') in the authentication logic. This allowed potential unauthorized access if environment variables were not set in production.
**Learning:** Even "dev-only" fallbacks can be dangerous if they make it into production code paths. It's better to fail fast (crash or 500) if required configuration is missing than to fall back to insecure defaults.
**Prevention:** Ensure all secrets are loaded strictly from environment variables. Add startup checks to validate critical environment variables are present and exit if not.
