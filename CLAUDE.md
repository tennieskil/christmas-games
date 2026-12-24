# CLAUDE.md

## Supabase

- Project: "Christmas Games", ref `drqjltyeeyzclyyjedmk` (eu-west-1)
- Access it with the personal access token in the `CHRISTMAS_SUPABASE_ACCESS_TOKEN` env variable. It is exported in `~/.zshrc`, so non-interactive shells need `zsh -ic '<command>'` to see it.
- The Supabase CLI reads `SUPABASE_ACCESS_TOKEN`, so map it per command: `SUPABASE_ACCESS_TOKEN="$CHRISTMAS_SUPABASE_ACCESS_TOKEN" supabase ...`
- Never print the token or commit its value.
- Migrations live in `supabase/migrations`. Push them with `supabase db push --remote=drqjltyeeyzclyyjedmk`. Always pass `--remote`: the CLI defaults to the local stack, which may belong to another project.

## Deploy

- Live at https://jul.jarlskog.com, on Cloudflare Workers via OpenNext. Config is in `wrangler.jsonc`; the custom domain there creates the DNS record and certificate.
- Deploy with `pnpm run deploy` (plain `pnpm deploy` is a different, built-in command). It reads the Cloudflare token from the macOS Keychain entry `escape-finder-cloudflare`, shared with the escape-finder project. The token can't edit DNS records directly.
- `NEXT_PUBLIC_*` values come from the local `.env` at build time, so changing them needs a new deploy.
