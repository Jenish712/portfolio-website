## 2024-02-18 - Hardcoded Credential Fallbacks
**Vulnerability:** The authentication system used hardcoded fallbacks ('admin'/'admin' and 'dev_secret') when environment variables were missing.
**Learning:** Even if intended for development, hardcoded fallbacks in production-reachable code (like `authRoutes.ts`) create a "secure by default" failure. If a deployment script fails to set env vars, the app shouldn't default to known weak credentials.
**Prevention:** Explicitly check `NODE_ENV === 'production'`. If true, disable all insecure fallbacks and fail startup or request processing if critical secrets are missing.
