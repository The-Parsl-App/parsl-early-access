# parsl.app

The Parsl Ops early access site. Static pages plus one Vercel function.

- `index.html`, `privacy.html`, `terms.html`, `site.css`: the site
- `api/early-access.js`: saves each request to Vercel Blob (private) and copies it to the CRM sheet when `SHEET_WEBHOOK_URL` is set
- `api/requests.js`: lists saved requests for the team (needs `ADMIN_TOKEN`)
- `apps-script/Code.gs`: the Google Apps Script that writes requests into the "Early access" tab of the Parsl Customer CRM and emails theparslapp@gmail.com

Environment variables (Vercel): `BLOB_READ_WRITE_TOKEN` (added by the Blob store), `SHEET_WEBHOOK_URL`, `SHEET_WEBHOOK_SECRET`, `ADMIN_TOKEN`.

Deploys from `main` on Vercel (project `parsl-site`). Domain: parsl.app.
