# Sentinel Journal

## 2024-05-22 - [CRITICAL] Client-Side Credential Exposure in Admin Panel
**Vulnerability:** The Admin panel (`src/pages/Admin.jsx`) performs authentication by comparing the user's input against `process.env.REACT_APP_ADMIN_KEY` directly in the browser. This embeds the secret key in the frontend bundle, making it accessible to anyone who inspects the code.
**Learning:** Even with environment variables, "Client-Side Authentication" is almost always insecure if it involves secret verification. `REACT_APP_` variables are baked into the build.
**Prevention:** Authentication logic must live on the server. The frontend should only send credentials to the server and receive a token.
