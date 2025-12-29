## 2025-12-29 - Hardcoded Credentials & Timing Attacks
**Vulnerability:** The application used hardcoded fallback values ('admin'/'admin' and 'dev_secret') for critical authentication parameters if environment variables were missing. It also used standard string comparison for credentials.
**Learning:** Default values for secrets are a 'fail-open' vulnerability. If configuration fails, the system becomes insecure rather than non-functional.
**Prevention:** Always ensure secrets are required. If a secret is missing, the application should crash or refuse to function (fail-secure). Use `crypto.timingSafeEqual` for all secret comparisons.
