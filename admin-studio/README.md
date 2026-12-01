# Omah Aksara Admin Studio

Prototype workspace at /admin-studio/ for preparing invitation drafts.

Current: 7-step wizard, canonical active-theme registry lookup, V2 draft JSON builder, browser-side WebP/JPEG compression, bulk gallery selection, local form draft storage, media manifest/export, and preview URL generation.

Security boundary: this is NOT a secure authenticated admin or publishing system. GitHub Pages serves public static files. A JavaScript-only password is not security, so no password is embedded here. The page explicitly labels local-only mode. Login/session verification, Drive upload, cross-device drafts, slug uniqueness checks, client-file writes, publishing, and Apps Script integration are not implemented.

Next integration must use a server-side admin API with credentials in Script Properties, session/token validation, Drive folder mapping, upload type/size checks, and allowlisted actions. Keep existing RSVP/guestbook handlers unchanged. Test with an isolated Apps Script deployment, test spreadsheet, and test Drive folder before production. Follow invitation/docs/DATA-SCHEMA.md. Exported data is always draft and must be validated before use.


See [BACKEND-PLAN.md](./BACKEND-PLAN.md) for the secure production architecture and setup requirements.
