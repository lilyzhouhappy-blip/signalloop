# Connect a YouTube account to SignalLoop

SignalLoop's operator configures **one Google OAuth application** for the deployment. Every signed-in user then connects their own Google account through SignalLoop. OAuth state is unique per flow, and the resulting channel is saved to that user's workspace. Users do not need Google Cloud credentials. Each YouTube account is authorized separately; repeat **Add channel → YouTube** to add another one.

## One-time operator setup

1. In Google Cloud Console, select or create a project. Enable **YouTube Data API v3** and **YouTube Analytics API**.
2. Configure the OAuth consent screen. While the app is in testing, add each prospective connector's Google account as a **test user**. For unrestricted public connections, publish the app and complete Google's verification for the requested scopes. The existing provider requests YouTube upload, management, partner and analytics scopes.
3. Create an OAuth client of type **Web application**. Add `http://localhost:4200` to **Authorized JavaScript origins** and `http://localhost:4200/integrations/social/youtube` to **Authorized redirect URIs**. Use the production origin and same callback path for deployment.
4. Set `YOUTUBE_CLIENT_ID` and `YOUTUBE_CLIENT_SECRET` in the local root `.env`. Keep them out of Git and chat. Confirm `FRONTEND_URL=http://localhost:4200`, then restart the backend.
## Each user's connection

5. Sign in to SignalLoop, open `/workspace` → **Channels & Accounts** → **Add channel** → **YouTube** → **Continue to authorization**. Sign in to Google and grant access. If Google returns multiple channels, choose the desired one in the callback step.
6. The callback returns to `/workspace`. Check **Channels & Accounts** for the new account, then repeat to connect another YouTube account. Choose the intended account when creating a content record.

If authorization fails, inspect the callback error and confirm that the user's Google account is admitted during testing, the consent screen and APIs are enabled, and the exact redirect URI matches the frontend URL. Local automated tests verify separate OAuth states for two workspaces, account isolation, error handling, cancellation, and account selection. A live Google consent round trip remains an operator acceptance test after app credentials are configured.
