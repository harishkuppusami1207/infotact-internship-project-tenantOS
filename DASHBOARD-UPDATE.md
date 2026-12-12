# Infotact Solutions dashboard update

The dashboard has been redesigned while retaining the existing `/api/dashboard` endpoint and authentication flow.

## Included
- Infotact Solutions sidebar branding
- Responsive overview hero with greeting and date
- Summary metrics derived from the API response
- Project progress and task status visualizations
- Featured project and team duty panels
- Upcoming task table, team list, and recent activity
- Loading skeleton, empty states, retryable error state, and reduced-motion support

## Run locally
```bash
npm install
npm run dev
```

The frontend expects the existing backend API to be available on the configured API port (default `5000`).
