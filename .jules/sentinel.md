## 2024-05-23 - Hardcoded Auth Fallbacks
**Vulnerability:** Found hardcoded secrets (`dev_secret`) and credentials (`admin`/`admin`) in `server/src/auth.ts` and `server/src/authRoutes.ts` used as fallback when environment variables are missing.
**Learning:** Even if documentation states strict env var usage, implementation might have developer conveniences that introduce security risks. Codebase memory was incorrect about the absence of hardcoded secrets.
**Prevention:** Always verify code implementation against security claims. Use "fail-secure" defaults (throw error) rather than "fail-open" (use weak default) when critical configuration is missing.
