# Omah Aksara Admin Studio

GitHub Pages admin workspace at `/admin-studio/`.

## Architecture

- `index.html`: static admin interface hosted by GitHub Pages.
- `Code.gs`: backend bridge for the separate Google Apps Script project **Omah Aksara Admin Studio**.
- `BACKEND-PLAN.md`: deployment steps, API design, and safety checklist.

The daily interface is opened from GitHub Pages. Google Apps Script is used only as the private data/API bridge for authentication, Drive drafts, admin indexes, and explicit publishing to `omahaksara/invitation`.

## Included in the UI

- Seven-step invitation workflow and active theme registry.
- WhatsApp conversation → GPT prompt → schemaVersion 2 JSON import.
- Safe import mode and contextual text suggestions.
- Media selection/compression, local preview, validation, JSON export.
- Private draft save/load and explicit publish workflow through the Admin Apps Script bridge.

## Security boundaries

- Never put GitHub tokens, password hashes, or plaintext passwords in this public repository.
- The frontend stores only the Admin Apps Script Web App URL in local browser storage. Passwords are verified server-side; the session token remains in page memory.
- Drafts and media are private in Google Drive until explicit publishing.
- Do not paste this Admin Studio backend into the production RSVP/guestbook Apps Script project.
- Existing invitation client data, URLs, RSVP, guestbook, and production endpoints must remain unchanged.

This PR must stay unmerged until the separate Admin Apps Script project is updated and the login, draft save/load, media restoration, and isolated test publish flow have been verified.
