# LunchtimeLaunch

Sell-once Lean Canvas workbook. Founders complete a short intake, see a free Problem + Customer Segments preview, then pay US$9 once for a structured one-page Lean Canvas PDF, Markdown export, and three validation actions.

The original Firebase Studio prototype lives at the repository root. This folder is the commercial package.

## Truthfulness

This product does not invent market sizes, competitor reviews, financial rates, startup-cost estimates, or logos. Any estimate on the canvas is labelled as the founder's own working assumption to validate.

Unpaid visitors never trigger a paid AI call. Generation runs only after Stripe reports a verified US$9 payment.

## Run locally

```bash
cd packaged
npm install
npm test
npm run dev
```

Open http://127.0.0.1:4310

## Environment

| Variable | Purpose |
| --- | --- |
| `STRIPE_SECRET_KEY` | Stripe secret key for Checkout |
| `STRIPE_PRICE_ID` | Defaults to `price_1UsH3qJX7P4FcFtYw15yEJ04` |
| `STRIPE_WEBHOOK_SECRET` | Optional. Enables signed webhooks and refund revocation |
| `AI_API_KEY` | OpenAI-compatible API key, used only after payment |
| `AI_BASE_URL` | Defaults to `https://api.openai.com/v1` |
| `AI_MODEL` | Defaults to `gpt-4o-mini` |
| `APP_BASE_URL` | Optional. When unset, success and cancel URLs use the request host |
| `TURSO_DATABASE_URL` | Turso database, preferred when set |
| `DATABASE_URL` | Postgres, used when Turso is unset |
| `SQLITE_PATH` | Local SQLite fallback |
| `RESEND_API_KEY` | Optional email delivery |
| `DOWNLOAD_TOKEN_SECRET` | Optional. Generated and stored if unset |

Digital downloads are non-refundable once delivered, except in cases of technical error or duplicate charge—email gwen@evecount.com and we'll make it right.
