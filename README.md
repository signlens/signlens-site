# signlens.dev

The site of [SignLens](https://github.com/signlens/signlens-extension),
which explains what a wallet is asked to sign, in plain words, before it
signs. The site has a part for each of its readers: people with a browser
wallet (the extension: what it shows on real mainnet transactions, what
it warns about, the attacks it reads, how to install it), teams building
a wallet (the engine and its API), and teams building an agent that
holds a wallet (the policy check).

Plain HTML, written by a small TypeScript script that Node runs as it is,
with no runtime dependency and no script in the pages. Served by
Cloudflare Workers static assets. Each page is also written as Markdown,
which a client that asks for it (`Accept: text/markdown`) gets at the
page's own address, by two rewrite rules on the zone (see Deploying).

## Building

Node 26.1 or later (`nvm use` reads `.nvmrc`).

```sh
npm ci
npm run build    # dist/: every page and its Markdown, the static files, sitemap.xml, robots.txt, llms.txt, llms-full.txt, security.txt, _headers
npm run serve    # dist/ on http://127.0.0.1:8788, resolved as Workers resolves it
npm run check    # Biome (lint and format) and the TypeScript compiler, strict
npm test         # builds, then checks every link, page head, the sitemap, the Markdown and the transaction reader
```

## Layout

| | |
|---|---|
| `src/build.ts` | the build: every page into `dist/`, and the checks that refuse a recording that explains other bytes or that no page shows |
| `src/page.ts` | a page, and the shell every page is rendered in |
| `src/pages/` | the pages, each in one of the site's sections, which sets its menu: for people with a browser wallet (home, examples, warnings, incidents, how it works, what it explains, clear signing, the comparison, the FAQ, install, privacy, security), for wallet teams (the overview, sRFC 39, coverage, the API, the engine), and for teams building an agent (the overview, the policy check); and the 404 |
| `src/explanation.ts` | an explanation (`signlens-explanation/2`) as the SignLens window shows it, in HTML: the engine's words, with the amounts and addresses they name laid out as the extension's `src/ui/render.ts` lays them out |
| `src/diagrams.ts` | the diagrams, in HTML styled by the stylesheet: their example words come from the recordings |
| `src/transaction.ts` | a transaction file: its header lines and its bytes |
| `src/html.ts` | HTML from template literals, escaping what is interpolated |
| `src/markdown.ts` | a page's main column as Markdown, for agents: written beside its HTML as `faq.md`, `examples/index.html.md` |
| `src/build.ts` (`llms`) | `llms.txt`, for an assistant asked about SignLens: what it is, then a part for each reader with the facts they get asked about and their pages' Markdown; `llms-full.txt` is that followed by every page's Markdown |
| `transactions/` | the transactions the site shows: mainnet ones with their signature, constructed ones marked so |
| `recordings/` | what a SignLens API answered for each, written by `npm run record` |
| `requests/`, `answers/` | the other requests the site shows (an Ethereum request, the policy checks), each as the path and body sent, and what a SignLens API answered, written by `npm run record` too and read through `src/asked.ts` |
| `reference/finding-codes.json` | the engine's list of finding codes, copied by `npm run finding-codes` with the engine commit it was taken at, read through `src/codes.ts` and shown on `/finding-codes` |
| `static/` | the stylesheet, the icons and the images, copied as they are |
| `design/og.html` | the social preview, rendered into `static/images/og.png` |
| `wrangler.jsonc` | the Workers configuration: `dist/` as static assets, 404s from `404.html`, no `workers.dev` copy |

## The examples are recorded, never written

Every explanation on the site is what the SignLens engine answered for
that transaction, recorded and committed. A transaction file's header
says whose transaction it is to SignLens: `# signer: <key>` when the user
is not the fee payer, `# contact: Name <key>` for each address-book entry,
the addresses its lookup tables load (`# loaded-writable:`,
`# loaded-readonly:`), and, for an explanation that names accounts to
read, those accounts as an RPC returned them, one `# account: <address>
<owner> <slot> <base64 data>` line each with a `# accounts read:
YYYY-MM-DD` line, which the recording sends as the extension does and
the card's caption mentions.

To add one: put the transaction under `transactions/<slug>.b64`, show it
on a page with `shown('<slug>')`, and record it. Record against an API
built from the engine commit that production runs, or will run when the
site goes out:

```sh
SIGNLENS_API_URL=http://127.0.0.1:8787 npm run record -- <slug>
```

The same holds for a request that is not a Solana transaction, such as
the Ethereum request on the API's page: `requests/<slug>.json` holds the
path and the body, a page shows it with `asked('<slug>')`, and `npm run
record -- <slug>` writes the answer to `answers/<slug>.json`.

An Ethereum request that a page shows as a card (`shownRequest('<slug>')`)
says where it comes from beside its path and body: `transaction` and
`block`, the mainnet transaction it became, whose input, sender, target and
value are the body's; or `part_of`, the transaction a signed message was taken from.
With neither, the card says the request is a constructed one. The Ethereum
examples and the two Bybit requests were recorded from production on
2026-12-23, at engine `9ccf7d5d`. The Bybit message is rebuilt from the
Safe's transaction on chain, and a test holds its hash against the one the
owners signed.

The policy checks (`agent-check-denied`, `agent-check-allowed`,
`agent-check-lending`) were recorded on 2026-12-12 from an API built at the engine commit production
runs, `cb3cf8f9`, and then from production itself, which answered the
same. The two about a repayment (`agent-check-repay`, and
`agent-check-repay-account`, which sends the obligation's account as an
RPC returned it) were recorded from production on 2026-12-14, at engine
`76bd4923`. Everything else was recorded again on 2026-12-14 from
an API built at `76bd4923`, and no answer changed. To record them from production again, a few at a time, since
the public API answers ten requests a minute:

```sh
SIGNLENS_API_URL=https://api.signlens.dev npm run record -- agent-check-denied agent-check-allowed agent-check-lending ethereum-permit
SIGNLENS_API_URL=https://api.signlens.dev npm run record -- agent-check-repay agent-check-repay-account
```

The build refuses a recording whose digest is not its transaction's, and
a transaction no page shows. It refuses a request no page shows as well. Re-recording everything after an engine
change (`npm run record`) shows what changed on the site as a diff.

## The finding codes are the engine's list

The page of finding codes shows the list the engine generates from its
registry (`docs/finding-codes.json` there, `signlens-finding-codes/1`),
copied and never edited. After a deploy of the engine, take the copy
again from a clean checkout at the commit production runs:

```sh
npm run finding-codes -- /path/to/the/engine
```

It writes `reference/finding-codes.json` with the day and the engine
commit. The build refuses a copy whose schema is another, that names no
commit, or that holds a code, chain or severity it cannot show, and it
serves the engine's document as `/finding-codes.json`.

## Deploying

Cloudflare's Git integration (Workers Builds) deploys `master`:

- build command `npm run check && npm test && npm run build`, deploy
  command `npx wrangler deploy`, production branch `master`, with the
  Wrangler version pinned in `package.json`;
- the custom domain `signlens.dev` on the Worker, and nowhere else:
  `wrangler.jsonc` turns the `workers.dev` route off. A branch build
  still gets a preview URL on `workers.dev`, which `_headers` marks
  `noindex`;
- `www.signlens.dev` redirects to `signlens.dev`, set in the dashboard: a
  proxied DNS record for `www` (an `AAAA` to `100::`) and a redirect rule
  from `www.signlens.dev/*` to `https://signlens.dev/${1}`, status 301,
  query string kept;
- a request for Markdown gets the page's Markdown, by two URL rewrite
  rules set in the dashboard (Rules), each rewriting the path dynamically
  when `any(http.request.headers["accept"][*] contains "text/markdown")`:
  a path ending in `/` to `concat(http.request.uri.path, "index.html.md")`,
  and a path with no `.` that does not end in `/` to
  `concat(http.request.uri.path, ".md")`. Static assets already serve
  `.md` as `text/markdown`, and `_headers` adds `Vary: Accept`. After a
  deploy, `curl -sI -H "Accept: text/markdown" https://signlens.dev/faq`
  shows whether they apply.

Visits are counted by Cloudflare Web Analytics with automatic setup:
Cloudflare adds its beacon to every HTML response at the edge, so the
pages carry none. The Content-Security-Policy in `_headers` allows that
beacon (`script-src https://static.cloudflareinsights.com`) and its
reports to `/cdn-cgi/rum` on the same origin (`connect-src 'self'`), and
nothing else. After a deploy, `curl -s https://signlens.dev/ | grep
cloudflareinsights` shows whether the beacon is being added.

The window and popup images in `static/images/` are the extension's own
screenshots (`npm run screenshots -- -g "in en "` in its checkout, for the English ones, into `docs/images/`), taken
at twice the pixel density so that they stay sharp on high-density
screens (`deviceScaleFactor: 2` in its test harness's browser context for
that run), and kept as lossless WebP: the same pixels in about a third of
the PNG's size (sharp's `webp({ lossless: true })`; `cwebp -lossless`
does the same).

The icons are the extension's drawing: `static/icon.svg` as it is;
`static/favicon.ico`, for whatever asks for `/favicon.ico` instead of
reading the page's links, holds the extension's 16, 32 and 48 pixel PNGs
(`npm run favicon -- ../signlens-extension/static/icons`); and
`static/apple-touch-icon.png`, the icon a phone puts on its home screen,
is rendered from `design/apple-touch-icon.html` at 180×180 like the social
preview below.

The social preview is rendered from `design/og.html` with Playwright, for
example from the extension's checkout:

```sh
npx playwright screenshot --viewport-size=1200,630 file://$PWD/design/og.html static/images/og.png
```

## License

Apache-2.0, see [`LICENSE`](LICENSE). SignLens is not affiliated with the
projects whose programs it explains; their names are their owners'
trademarks.
