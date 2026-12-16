# Ester Xiao's website

The portfolio of Ester Xiao, climate risk analyst. In English, German and Traditional Chinese.

It is in development, and shows a placeholder page until the design is final.

## Built with

Payload CMS 4, Next.js 16 and React 19 on Vercel, with Postgres on Neon.

## Run it on your computer

You need Docker, Node 22 or newer and pnpm 11.

1. Copy `.env.example` to `.env` and replace the example secrets.
2. `docker compose up -d` starts the database.
3. `pnpm install`, then `pnpm dev`. The site is at <http://localhost:3000>, the admin at <http://localhost:3000/admin>.
4. Sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`. `pnpm fixture` fills the site with neutral text.

## Working on it

[CONTRIBUTING.md](CONTRIBUTING.md) says how an issue becomes a pull request and what the checks enforce. [AGENTS.md](AGENTS.md) holds the rules for coding agents.

## Licence

The website is source-available, not open source. You may use it for any non-commercial purpose, with attribution.

- The code is under the [PolyForm Noncommercial License 1.0.0](LICENSE). Its "Required Notice" line is the attribution, and every copy keeps it.
- The design is under [CC BY-NC 4.0](LICENSE-DESIGN).
- What came from others stays under its own licence: see [NOTICE](NOTICE).
- Not licensed at all: Ester Xiao's name, portrait, photographs and texts.
