# Meet Me Now

One Node 24 service hosts React Router 7 Framework Mode and Socket.IO. Express serves assets and forwards application requests to React Router. The home and admin actions persist messages, then notify the visitor and staff rooms to revalidate their loaders. No message content travels in socket events.

## Local setup

Run `npm ci`, copy `.env.example` to `.env`, and run `npm run dev`. Open http://localhost:3000 and use /admin for the inbox. Set APP_URL to the exact browser origin if changing the host or port.

- Set ADMIN_PASSWORD for the single administrator. Signed cookie sessions last eight hours.
- Set MONGODB_URI to enable persistent chat. The inbox shows the latest 100 messages across conversations. Each visitor sees up to 100 messages from their session.
- For optional email, set SMTP_HOST, SMTP_USER, SMTP_PASSWORD, MAIL_FROM and NOTIFY_TO. Use SMTP_PORT=587 with SMTP_SECURE=false for STARTTLS or SMTP_PORT=465 with SMTP_SECURE=true for implicit TLS. Enter credentials without URL encoding. Visitor messages notify the owner. Admin replies use the last email provided in the thread. Use a scoped SMTP account and test with a mail sandbox first.
- Supply a PDF at CV_PATH. The /cv resource route returns 404 without it. Manage the inline work photos in app/portraits and their captions in app/Moments.tsx.

## Outgoing email

All outgoing email uses Nodemailer over SMTP. [Render Free blocks ports 25, 465 and 587](https://render.com/docs/free). For a provider that supports STARTTLS on port 2525, set SMTP_PORT=2525 and SMTP_SECURE=false. Use the host and credentials from that provider. Gmail SMTP requires a host that permits 465 or 587.

## Reply by email

1. Configure MongoDB and SMTP above. Use a single plain email address for NOTIFY_TO. The owner must reply from that address.
2. Use a dedicated inbox supporting IMAP over TLS and plus addressing (chat+tag@example.com). Set IMAP_HOST, IMAP_PORT (993), IMAP_USER and IMAP_PASSWORD locally and in your hosting environment. Use an app password if required. Set IMAP_ADDRESS if the login differs from the mailbox email. Use a base address without a plus sign.
3. Restart the service. Start a new chat with a visitor email, reply from the owner inbox and check chat. Then reply to the visitor notification and check /admin. No public webhook is needed.

The server checks INBOX read-only every 30 seconds. Reply above the quoted text from the original recipient address. Use plain text up to 1,500 characters and keep the total message below 1 MiB. Private reply addresses expire after 30 days. Do not forward them. Attachments are ignored. Saved messages remain in chat if SMTP delivery fails. Leave IMAP_HOST empty for direct email replies without chat sync.

## Verification

Run `npm run typecheck`, `npm test`, `npm run build`, then `npm run e2e`. Install Chromium using `npx playwright install chromium` or set PW_CHANNEL to chrome for local Chrome. Playwright starts the built app on port 3419. The Vitest message test replaces MongoDB, SMTP and room emission with test doubles.

## Single service deployment

Deploy one always-on Node.js 24 instance. Build with `npm ci --include=dev && npm run build` and start with `npm start`. Set NODE_ENV to production, APP_URL to the public HTTPS origin and SESSION_SECRET to a random secret of at least 32 characters. Inject secrets at runtime. Set CV_PATH to the absolute path of the CV file.

Forward HTTP and WebSocket upgrades on /socket.io/ to the same PORT (default 3000). Use a proxy idle timeout above 60 seconds. Only set TRUST_PROXY_HOPS when all requests traverse that exact number of trusted proxies and the edge sanitizes forwarded headers. Keep one replica because room membership lives in memory.

After deployment verify a visitor and a separate signed-in browser can exchange messages, reload history, receive test email, and download the PDF. Confirm the WebSocket stays connected beyond the proxy timeout.

## Render

Connect the repository through New Blueprint and review render.yaml before applying. It selects one paid 0.5 CPU / 512 MB web service because free services sleep and block common SMTP ports. Review the price and provide the prompted secrets in Render. Allow the service outbound addresses in MongoDB Atlas if using an IP access list.

The service uses RENDER_EXTERNAL_URL automatically. Set APP_URL for a custom domain and redirect other domains to it. The Blueprint assumes one trusted proxy hop. Verify this for your network before launch. Upload cv.pdf as a Render secret file at /etc/secrets/cv.pdf. The download itself is public.

See [Render WebSockets](https://render.com/docs/websocket), [Blueprint specification](https://render.com/docs/blueprint-spec) and [free service limits](https://render.com/docs/free).

## Featured projects

The catalog in `app/projects.ts` drives the filters, cards and server-rendered pages at `/projects/:slug`. Edit the briefs there for descriptions, project relationships, architecture steps and features. Keep slugs stable because they identify saved settings and exploration progress. The icon map and fallback illustrations live in `app/ProjectGrid.tsx`.

Sign in at `/admin` with MongoDB connected. Select a project under Projects, edit its status, role, comma-separated technologies and public links, then choose **Publish changes**. Supply direct public HTTPS image URLs for the logo, cover and up to 16 screenshots, one per line. No upload service is required. A blank field removes that link or image. Empty screenshot lists hide the gallery. Unconfigured covers and logos use illustrations. The gallery follows the order of the supplied URLs.

Verify the destination and its visibility before publishing. URL validation checks format, not reachability or permissions. Never enter internal links, credentials, private repository links or unapproved screenshots. Each enterprise update requires an explicit approval check. Public pages use the catalog defaults when MongoDB is unavailable. Review the draft contribution summaries and add verified technology details and hackathon results before launch.

Playwright uses the built application with an isolated in-memory replacement for the MongoDB collections in `tests/site-server.mjs`. It does not write to the deployment database.
