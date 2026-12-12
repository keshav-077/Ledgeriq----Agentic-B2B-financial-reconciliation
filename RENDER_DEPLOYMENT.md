# LedgerIQ deployment on Render

This deployment uses two Render web services: one Docker service for FastAPI and one Docker service for Next.js. MongoDB is external because Render does not provide a native MongoDB database service. Use MongoDB Atlas or another managed MongoDB provider and place its connection string in the backend service as `MONGODB_URI`. Existing AWS configuration is intentionally untouched; this deployment does not remove AWS variables, files, or deployment options.

## Before deploying

Create a MongoDB database and allow the Render backend's outbound network access. Prefer a restricted database user and a database-specific connection string. Generate a strong value for `SECRET_KEY`. Prepare Gemini credentials only if AI analysis is required, and prepare SMTP credentials only if approved discrepancy emails should be sent. Do not commit `.env`, service-account JSON, API keys, SMTP passwords, or MongoDB credentials.

## Deploy with the Blueprint

In Render, create a new Blueprint and select the repository. Render reads `render.yaml` and creates `ledgeriq-backend` and `ledgeriq-frontend`. Enter the values marked `sync: false`. After the backend exists, set `FRONTEND_BASE_URL` and `ALLOWED_ORIGINS` to the public HTTPS URL of the frontend service. For example, if the frontend URL is `https://ledgeriq-frontend.onrender.com`, use that exact origin in both values. `ALLOWED_ORIGINS` must be a comma-separated list of browser origins and must not include a path.

The frontend receives the backend service hostname through Render's `fromService` setting as `BACKEND_URL`. Next.js proxies browser requests for `/api`, `/uploads`, and `/mcp` to that backend. This keeps the browser on the frontend origin and avoids hard-coding a backend URL into client-side JavaScript. `NEXT_PUBLIC_API_URL` remains empty so the existing Axios client uses same-origin paths.

## Required backend variables

At minimum, set `MONGODB_URI`, `MONGODB_DB_NAME`, `SECRET_KEY`, `FRONTEND_BASE_URL`, `ALLOWED_ORIGINS`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `ADMIN_EMAIL`. Set `GEMINI_API_KEY` and `GEMINI_MODEL` for Gemini/ADK analysis. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `EMAIL_FROM` for email delivery. `GOOGLE_CLOUD_PROJECT` and `GOOGLE_CLOUD_LOCATION` are retained for the Google configuration used by the application, but the exact authentication method must match the Gemini/ADK setup selected for the environment.

## Storage warning

The backend currently writes uploaded files to `UPLOAD_DIR`. The Blueprint uses `/tmp/ledgeriq-uploads`, which is writable but ephemeral on Render. Files stored there can disappear after a restart or redeploy. For production, use a durable object-storage implementation or attach a persistent disk where appropriate, and update the application configuration consistently. This warning is especially important for logos, portal files, and statement uploads.

## First deployment checks

Open the backend URL's `/health` endpoint and confirm it returns an OK response. Open the frontend URL and confirm the login page loads. Verify the browser can call `/api/v1/auth/me` after login, which tests the Next.js proxy and backend CORS configuration. Complete onboarding, create a counterparty, and test a small statement upload. Then create one known matching pair and one known mismatch, run reconciliation, confirm progress updates, and verify that an AI draft remains awaiting approval. Only after SMTP credentials are configured should you test approval and external delivery.

## Render-specific limitations

The reconciliation engine currently runs as an in-process FastAPI background task. Render service restarts can interrupt an active run, so this is not a durable job architecture. For production scale, move runs and large ERP syncs to a persistent queue and worker service. The local ERP agent must be configured with the public backend API URL and its ERP API key; it cannot use the frontend URL. The MCP HTTP endpoint is served by the backend and should not be made publicly usable without the application's shared authentication and a network policy.

## AWS configuration

No AWS configuration has been removed or replaced. AWS-specific variables and files remain available for environments that use them. Render uses the Dockerfiles and `render.yaml`; it does not require AWS credentials unless an AWS-backed feature is separately enabled. Keep AWS secrets in the relevant deployment environment and keep Render secrets in Render's environment-variable store.
