// Builds the site into dist/: every page and its Markdown, the static files,
// the sitemap, robots.txt, llms.txt, llms-full.txt, security.txt and the response headers. It refuses
// to build a recording that does not explain its transaction, or one no page
// shows. The pages carry no script of their own: Cloudflare Web Analytics, set
// up as automatic, adds its beacon at the edge, from static.cloudflareinsights.com,
// and it reports to /cdn-cgi/rum on this origin, which is what the policy allows.
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { asked, usedRequests } from './asked.ts';
import { findingCodesDocument } from './codes.ts';
import { COVERAGE, ETHEREUM_COVERAGE, OTHER_WALLETS, PROGRAMS } from './coverage.ts';
import { markdown } from './markdown.ts';
import { fileFor, markdownFor, type Page, render, type Section } from './page.ts';
import { clearSigningPage, comparePage, faqPage, howItWorksPage } from './pages/about.ts';
import { forAgentsPage, policyCheckPage } from './pages/agents.ts';
import { coveragePage } from './pages/coverage.ts';
import { examplePages } from './pages/examples.ts';
import { homePage } from './pages/home.ts';
import { incidentPages } from './pages/incidents.ts';
import { installPage, notFoundPage, privacyPage, securityPage } from './pages/info.ts';
import { supportedPage } from './pages/supported.ts';
import { apiPage, enginePage, findingCodesPage, forWalletsPage, srfc39Page } from './pages/wallets.ts';
import { warningPages } from './pages/warnings.ts';
import { load, used } from './shown.ts';
import { API, CONTACT_EMAIL, CONTENT_SIGNAL, ORIGIN, REPOSITORY, SECURITY_EMAIL } from './site.ts';

const DIST = new URL('../dist/', import.meta.url);

export function pages(): Page[] {
    return [
        homePage(),
        ...examplePages(),
        ...warningPages(),
        ...incidentPages(),
        howItWorksPage(),
        supportedPage(),
        clearSigningPage(),
        comparePage(),
        coveragePage(),
        forWalletsPage(),
        srfc39Page(),
        apiPage(),
        findingCodesPage(),
        enginePage(),
        forAgentsPage(),
        policyCheckPage(),
        faqPage(),
        installPage(),
        privacyPage(),
        securityPage(),
        notFoundPage(),
    ];
}

function check(all: Page[]): void {
    const titles = new Set<string>();
    for (const page of all) {
        if (page.title.length > 60) throw new Error(`${page.path}: the title is ${page.title.length} characters`);
        if (page.description.length > 160) throw new Error(`${page.path}: the description is ${page.description.length} characters`);
        if (titles.has(page.title)) throw new Error(`${page.path}: the title is another page's`);
        titles.add(page.title);
    }
    const recorded = readdirSync(new URL('../transactions/', import.meta.url))
        .filter((f) => f.endsWith('.b64'))
        .map((f) => f.slice(0, -4));
    const shownSlugs = new Set(used());
    for (const slug of recorded) {
        if (!shownSlugs.has(slug)) throw new Error(`transactions/${slug}.b64: no page shows it`);
        const { tx, recording } = load(slug);
        if (recording.explanation.raw?.digest !== tx.digest) throw new Error(`recordings/${slug}.json: it explains other bytes`);
    }
    const shownRequests = new Set(usedRequests());
    for (const file of readdirSync(new URL('../requests/', import.meta.url))) {
        const slug = file.slice(0, -'.json'.length);
        if (!shownRequests.has(slug)) throw new Error(`requests/${file}: no page shows it`);
        if (typeof asked(slug).answer !== 'object') throw new Error(`answers/${file}: it holds no answer`);
    }
}

/** Every crawler is welcome, and the content signals (contentsignals.org) say what for: search, AI answers, and training. */
const ROBOTS = `# Content signals (https://contentsignals.org/): you may use this site's content
# for search, as input to AI answers, and to train AI models.
User-agent: *
Content-Signal: ${CONTENT_SIGNAL}
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`;

/** The response headers. Every answer varies with Accept: a page answers its Markdown to a client that asks for text/markdown, by the zone's rewrite rules (README, Deploying). */
const HEADERS = `/*
  Vary: Accept
  Content-Security-Policy: default-src 'none'; script-src https://static.cloudflareinsights.com; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  Strict-Transport-Security: max-age=63072000; includeSubDomains
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  X-Frame-Options: DENY

/images/*
  Cache-Control: public, max-age=86400

https://:version.:subdomain.workers.dev/*
  X-Robots-Tag: noindex
`;

function sitemap(all: Page[]): string {
    const urls = all
        .filter((p) => !p.hidden)
        .map((p) => `  <url><loc>${ORIGIN}${p.path}</loc><lastmod>${p.updated}</lastmod></url>`)
        .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** The pages of one part of the site, as llms.txt lists them: each one's Markdown, under its title, with its description. */
function listed(all: Page[], section: Section): string {
    return all
        .filter((p) => !p.hidden && p.path !== '/' && (p.section ?? 'extension') === section)
        .map((p) => `- [${p.title.replace(/ \| SignLens$/, '')}](${ORIGIN}/${markdownFor(p.path)}): ${p.description}`)
        .join('\n');
}

/** What an assistant is told first: what SignLens is, then each of its three readers' part, with the facts they get asked about and the pages. */
function llms(all: Page[]): string {
    const c = COVERAGE;
    return `# SignLens

> SignLens explains what a wallet is asked to sign, in plain words, before it signs, and says when it cannot: clear signing for Solana and Ethereum and, early, for Base. It is one engine, used three ways. People with a browser wallet use a free, open-source browser extension (Chrome, Brave, Edge, Firefox) that works in front of Phantom, Backpack, Solflare and other wallets, holds no keys and passes each request on unchanged. Wallet teams use the engine itself: a public API to try it, with no key (POST ${API}/v2/explain, a transaction in; a verdict, findings and effects out as JSON), and for production a dedicated API or the engine built into the wallet with no network access, by agreement. Teams building AI agents that hold a wallet use a policy check (POST ${API}/v2/check): a transaction and the owner's policy in, allow or deny with reasons out. The engine and its reviewed descriptions of ${String(PROGRAMS)} Solana programs are SignLens's own work and are not open source.

Measured on ${c.date}, on ${c.sample} transactions ordinary users signed on Solana mainnet: SignLens fully explains ${c.share}; the programs Ledger's clear signing lists cover at most ${c.ledger.share}; the programs with sRFC 39 display rules on chain cover at most ${c.srfc39.share}. On Ethereum mainnet, on ${ETHEREUM_COVERAGE.date}, of ${ETHEREUM_COVERAGE.sample} transactions ordinary wallets sent: ${ETHEREUM_COVERAGE.share} fully explained. The method and the samples' signatures: ${ORIGIN}/coverage.md

Every page is also Markdown: the links below are, and any page answers Markdown to a request with \`Accept: text/markdown\`. The whole site as one Markdown file: ${ORIGIN}/llms-full.txt

SignLens is built and operated by Boris Onchev, a software engineer with more than ten years of experience, whose work includes a fork of the Trezor firmware and an app for Ledger devices (https://github.com/OBorce). Contact: ${CONTACT_EMAIL}

## For people with a browser wallet

The SignLens extension is free and open source. Dapps connect it like a wallet; it explains each request in its own window, with a verdict (OK, Warning or Blocked), a one-line summary, the findings and what the transaction does, and then passes the request, unchanged, to the user's own wallet, which asks for the signature as usual.

- It holds no keys and signs nothing.
- It works in front of Phantom, Backpack, Solflare and other Solana wallets, in Chrome, Brave, Edge and Firefox on a computer, and explains requests on Ethereum too and, early, on Base.
- It warns about what a balance preview cannot show: an account handed to a new owner, an unlimited approval, a signature that never expires, a lookalike address, a swap paid to someone else. A program it has no reviewed description of is blocked, not guessed at.
- Which programs and apps it explains, by name: ${ORIGIN}/supported.md
- Each release is built reproducibly and published with its checksums; the source is at ${REPOSITORY}
- What the extension sends and what is kept: ${ORIGIN}/privacy.md

${listed(all, 'extension')}

## For wallet teams, and for anyone comparing SignLens with sRFC 39

SignLens is a clear-signing engine a wallet integrates: the wallet sends what the dapp asks its user to sign and shows the answer on its own screen.

- What a wallet integrates: one request. POST ${API}/v2/explain with the transaction in base64 and the user's addresses, or POST ${API}/v2/explain/evm with an Ethereum or Base wallet request. The answer is a JSON document, \`signlens-explanation/2\`: a verdict (ok, warn or block), a summary, findings with stable codes and severities, and each effect as a sentence with its amounts and addresses as values, in English or Simplified Chinese.
- Is it replaceable by implementing sRFC 39? sRFC 39 is a draft format for programs to describe their own instructions. It is not the descriptions: on ${c.srfc39.read} its display rules were published on chain for eight of Solana's own programs and eight others, and for none of Jupiter, Kamino, Orca, Raydium, Meteora or Pump. A wallet that implements the format has a reader, and descriptions for ${c.srfc39.share} of what ordinary users signed, at most; SignLens fully explains ${c.share} of the same transactions.
- And by ERC-7730, on Ethereum? It is a format too, with a public registry of descriptions. Of ${ETHEREUM_COVERAGE.apps.sample} calls ordinary wallets made to apps' own functions on Ethereum, everything in that registry on ${OTHER_WALLETS.erc7730.read} covers at most ${OTHER_WALLETS.erc7730.apps}; SignLens fully explained ${ETHEREUM_COVERAGE.apps.share}. Counted on the same transactions: ${ORIGIN}/coverage#wallets
- Many routers that carry ordinary users' trades publish no interface and will never describe themselves. SignLens reads them from layouts worked out from the chain and checked against what their transactions moved.
- A program's own description is its author's word. SignLens's descriptions are reviewed, dated and tested against mainnet transactions; an unknown program is blocked, not guessed at.
- Display rules name an instruction. They do not find an owner change, an unlimited approval, a signature that never expires, a swap paid to someone else or a lookalike address. SignLens does.
- From the user's address the engine works out which token accounts are the user's and names them so, which is how it warns when a swap pays its output to someone else's account.
- Every finding has a stable code and a severity (info, warning, high, critical); the verdict follows the most severe: ok with nothing above info, warn with a warning or a high finding, block with a critical one. An instruction the engine cannot explain is a critical finding. All the codes, with what each means: ${ORIGIN}/finding-codes.md, and as JSON at ${ORIGIN}/finding-codes.json
- Every field and enumeration of the answer document, \`signlens-explanation/2\`, for a wallet that draws it: ${ORIGIN}/api.md ("The document's types")
- A hardware wallet uses SignLens in the app that talks to the device, through the API or with the engine built in. It does not run on a device's own chip.
- The public API is for trying the engine: no key, and ten explanations a minute for each client IP address. For production, a wallet uses a dedicated API or the engine inside the wallet, by agreement.
- The engine inside a wallet is one library with no network access: WebAssembly for a browser extension or a desktop app, a native library for iOS and Android. It gives the same document as the API.
- Contact for wallets: ${CONTACT_EMAIL}

${listed(all, 'wallets')}

## For teams building an AI agent that holds a wallet

SignLens checks a Solana transaction an agent is about to sign against a policy the wallet's owner wrote, and answers allow or deny, with reasons. The agent's code acts on the answer: it signs on allow and stops on deny.

- What an agent builder sends: one request, POST ${API}/v2/check, with the transaction in base64 and the policy. The policy is a small JSON document, \`signlens-policy/1\`: the agent's own wallets, the programs it may call, the recipients it may pay, how much of SOL (wrapped or not, one budget) and of each token one transaction may spend, the most it may tip Jito, the most slippage a swap may state, and switches for approvals, changes of owner and durable nonces.
- What comes back: \`signlens-check/1\`, with \`decision\` (allow or deny), the \`reasons\` as stable codes that point at the effect or finding that caused each, a hash of the policy that was judged, and the explanation the decision rests on.
- A program SignLens has not reviewed, an amount with no upper bound, a destination whose owner cannot be shown, and a payment into a position (a loan, a liquidity position, a stake) not shown to be the agent's or a recipient's are denied, whatever the policy says. A deny with the code \`beneficiary.unproven\` and a \`hint\` names the accounts to read from an RPC and send in the request's \`accounts\`; a position opened and funded in one transaction is denied, so open it first and fund it next.
- Where the call sits: in the code that signs, just before it signs; when a wallet provider holds the key, in the code that asks the provider for a signature. Keep that code and the policy in a service the model cannot change.
- The agent signs only on a 200 with \`"decision": "allow"\`. A deny, any other status, a timeout and an API it cannot reach all mean it does not sign. On a 429 or a 503 it waits the seconds \`Retry-After\` names and asks again, and does not sign meanwhile.
- The policy travels with each request: the API keeps neither the policy nor the transaction, and holds no key. Its log line for a check holds the decision, the reason codes and hashes of the policy and of the transaction's message, not their contents.
- The public API is for trying the check, with no key. For production, an agent team gets a dedicated API, with limits and availability by agreement.
- Contact: ${CONTACT_EMAIL}

${listed(all, 'agents')}
`;
}

/** Every page's Markdown in one file, after what llms.txt says, for a reader that takes the site whole. */
function llmsFull(all: Page[], summary: string, markdownOf: (page: Page) => string): string {
    const order: Section[] = ['extension', 'wallets', 'agents'];
    const parts = order.flatMap((section) => all.filter((p) => !p.hidden && (p.section ?? 'extension') === section).map(markdownOf));
    return `${summary}\n${parts.map((text) => `\n${text.trimEnd()}\n`).join('')}`;
}

function securityTxt(): string {
    const expires = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    return `Contact: mailto:${SECURITY_EMAIL}
Expires: ${expires}T00:00:00.000Z
Preferred-Languages: en
Canonical: ${ORIGIN}/.well-known/security.txt
Policy: https://github.com/signlens/signlens-extension/blob/master/SECURITY.md
`;
}

function write(path: string, text: string): void {
    const url = new URL(path, DIST);
    mkdirSync(dirname(url.pathname), { recursive: true });
    writeFileSync(url, text);
}

export function build(): Page[] {
    const all = pages();
    check(all);
    rmSync(DIST, { recursive: true, force: true });
    cpSync(new URL('../static/', import.meta.url), DIST, { recursive: true });
    const twins = new Map<string, string>();
    for (const page of all) {
        const rendered = render(page);
        write(fileFor(page.path), rendered);
        if (page.hidden) continue;
        twins.set(page.path, markdown(page, rendered));
        write(markdownFor(page.path), twins.get(page.path) ?? '');
    }
    write('sitemap.xml', sitemap(all));
    write('robots.txt', ROBOTS);
    const summary = llms(all);
    write('llms.txt', summary);
    write(
        'llms-full.txt',
        llmsFull(all, summary, (page) => twins.get(page.path) ?? ''),
    );
    write('finding-codes.json', findingCodesDocument());
    write('.well-known/security.txt', securityTxt());
    write('_headers', HEADERS);
    return all;
}

if (import.meta.main) {
    const all = build();
    console.log(`dist/: ${all.length} pages`);
}
