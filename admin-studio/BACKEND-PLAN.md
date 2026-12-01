# Omah Aksara Admin Studio — deployment notes

## Target architecture

- Admin UI: static page on GitHub Pages at `/admin-studio/`.
- Admin backend: a separate Google Apps Script project named **Omah Aksara Admin Studio**.
- Private draft storage: Google Drive folder owned by the Apps Script project.
- Admin index/CRM: only the `Admin_*` tabs in the configured spreadsheet.
- Public invitation: published to `omahaksara/invitation` only after an explicit Publish action.

Google Apps Script is a data/API bridge only. The daily admin interface is opened from GitHub Pages, not from the Apps Script URL.

## Cross-origin bridge

GitHub Pages and Apps Script are different origins. The frontend therefore does not depend on browser CORS or put a GitHub token in public JavaScript.

1. The browser submits an HTTPS form to the Apps Script Web App in a hidden iframe.
2. Apps Script runs a strict allowlist of admin operations and stores the result briefly in Script Cache.
3. The browser polls a JSONP response using a cryptographically random request ID.
4. Small results are kept in CacheService. Large draft/media responses are written temporarily to a private Drive folder and deleted after retrieval.

The frontend stores only the Apps Script Web App URL in local browser storage. It does not store the admin password or session token. The session token exists in page memory only and expires through CacheService.

## Install / update

1. In the separate **Omah Aksara Admin Studio** Apps Script project, replace the contents of `Code.gs` with `Code.gs` from this directory.
2. Keep the existing Script Properties. Do not rerun spreadsheet setup and do not paste this backend into the production RSVP/guestbook project.
3. Save the Apps Script project and update the existing Web App deployment to a new version. Keep the same deployment URL if possible.
4. Open `https://omahaksara.github.io/admin-studio/` after this branch is merged and GitHub Pages has deployed.
5. On the login screen, paste the Web App URL for the **Admin Studio** project. Do not use the invitation RSVP/guestbook API URL shown in the invitation form.
6. Sign in with the existing Admin Studio password.

For the Apps Script Web App deployment, use **Execute as: Me** and **Who has access: Anyone** so the static GitHub Pages page can reach the bridge without a Google sign-in redirect. This is an internet-reachable endpoint, not an anonymous admin: the server verifies the strong admin password, applies a login lockout, and every protected operation checks the short-lived session token. Keep the password unique and at least 12 characters. Never put `OA_GITHUB_TOKEN`, password hashes, or plaintext passwords in this repository.

## Supported API operations

The bridge exposes only an explicit allowlist: login, logout, admin defaults, draft listing/loading/saving, published invitation listing, registry access, publish, and admin order operations. Unknown method names are rejected.

## Safety boundaries

- Do not change `omahaksara/invitation/backend/Code.gs` or the production RSVP/guestbook deployment.
- Do not change existing invitation data, old URLs, RSVP, or guestbook endpoints.
- Drafts remain private in Google Drive. Publishing is a separate explicit action.
- Existing slugs are rejected by the backend; a new draft cannot overwrite an existing client.
- The public repository contains frontend and backend source only, never Script Properties or secrets.
- Do not merge this PR or use the panel for customer orders until the bridge has been deployed and the end-to-end tests below pass.

## Verification checklist

- [ ] GitHub Pages page loads from `/admin-studio/`.
- [ ] Admin Web App URL can be saved in the browser.
- [ ] Correct password logs in; incorrect password is rejected and rate-limited.
- [ ] Draft list and published list load.
- [ ] A test draft can be saved to private Drive and loaded again, including its media.
- [ ] Import WhatsApp → GPT → JSON fills the intended form fields and leaves unknown data blank.
- [ ] JSON export is valid `schemaVersion: 2`.
- [ ] Preview uses the invitation engine in demo mode and does not submit RSVP/guestbook data.
- [ ] Publish is tested only with a disposable unique test slug.
- [ ] Existing production RSVP, guestbook, client records, and invitation URLs remain unchanged.
