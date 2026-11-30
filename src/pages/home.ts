// The home page: what SignLens is, in the first sentence, then the proof.

import { COVERAGE } from '../coverage.ts';
import { findingLine, summaryHtml, VERIFIED_BADGE, verdictCard } from '../explanation.ts';
import { html } from '../html.ts';
import { installButtons, type Page } from '../page.ts';
import { load } from '../shown.ts';
import { API, CHROME, CONTACT_EMAIL, FIREFOX, NAME, ORIGIN, RELEASES, REPOSITORY, VERSION } from '../site.ts';
import { comparisonTable } from './coverage.ts';
import { INCIDENTS } from './incidents.ts';
import { answer, curl, WHY_NOT_ALONE } from './wallets.ts';
import { WARNINGS } from './warnings.ts';

/** What a balance preview shows leaving the wallet, beside what SignLens says, for the table. */
const TABLE: { on: string; slug: string; leaves: string; example: string }[] = [
    { on: 'Kamino', slug: 'kamino-lend-deposit', leaves: '4,635.28675 USDC', example: '/examples/lending' },
    {
        on: 'Raydium',
        slug: 'raydium-clmm-open-position',
        leaves: 'up to 33.874114 USDC and 0.00985543 GOOGLx',
        example: '/examples/liquidity',
    },
    { on: 'Orca', slug: 'orca-whirlpool-add-liquidity', leaves: 'up to 2.0004 SOL and 0.0019912 ETH', example: '/examples/liquidity' },
    { on: 'Jito', slug: 'jito-stake', leaves: '0.01 SOL', example: '/examples/staking' },
    { on: 'Jupiter', slug: 'jupiter-perps-limit-order', leaves: '1.922511449 SOL', example: '/examples/trading' },
];

const WORKS_WITH: [string, string][] = [
    [
        'Jupiter',
        'Aggregator v6, Order Engine, Limit Order v2, Perpetuals, YOLO, Lend (Earn, Borrow, Flashloan), Lock, DAO staking and governance, Genie and merkle distributors, prediction market, Doves oracle',
    ],
    ['Kamino', 'Lend, Lending Vault, Liquidity, Farms, Limit Orders, Scope'],
    ['Meteora', 'DLMM, DAMM v2, Dynamic Bonding Curve, Alpha Vault, Zap, liquidity distributor'],
    ['Raydium', 'AMM v4, CPMM, CLMM, LaunchLab, router'],
    ['Orca', 'Whirlpool'],
    ['marginfi', 'Project 0'],
    ['Pump', 'Pump.fun, PumpSwap, Pump Fees, Pump stables router'],
    ['Stake pools', "SPL Stake Pool, which Jito's JitoSOL and many others run on"],
    ['Marinade', 'liquid staking for mSOL'],
    ['Jito', 'restaking vaults'],
    ['MetaDAO', 'Futarchy, Conditional Vault'],
    ['Squads', 'v4 multisig (including decoding the transaction inside a proposal)'],
    ['Drift', "only the handover of the protocol's admin, as in the April 2026 attack"],
    [
        'Aggregators and routers',
        'DFlow, Titan, OKX DEX Router, 0x Settler, 1inch Fusion, LI.FI, Rango, Binance router and fee router, Kobayashi router, Liquid Mesh router, FLASHX router, GMGN routers',
    ],
    ['Relay', 'bridge deposits and its forwarder'],
    ['Lighthouse', 'the checks some wallets add to a transaction'],
    [
        "Solana's own programs",
        'SOL transfers, tokens and Token-2022, associated token accounts, native staking, compute budget and fees, memos, lookup tables, program deploys and upgrades',
    ],
];

export function homePage(): Page {
    const handover = load('token-account-handed-over').recording;
    const body = html`<section class="hero">
<div>
<h1>Know what you're signing on Solana</h1>
<p class="lead">${NAME} is a free Solana transaction explainer: a browser extension that says in plain words what each transaction does before your wallet signs it, and blocks the ones it cannot read.</p>
${installButtons()}
<ul class="trust"><li>Holds no keys</li><li><a href="${REPOSITORY}">Open-source extension</a>, built reproducibly</li><li>Works with the wallet you already use: Phantom, Backpack, Solflare and others</li></ul>
<p class="muted fine">The extension is a beta, version ${VERSION}, for Chrome, Brave, Edge and Firefox on a computer; <a href="/privacy">it asks SignLens's server for the explanation</a>.</p>
</div>
<div class="contrast">
<div class="preview"><p class="label">A balance preview shows</p><p class="nothing">No tokens leave your wallet</p></div>
<p class="label">SignLens shows, for the same transaction</p>
${verdictCard(handover, html`A constructed transaction, built to show this case: <a href="/warnings/token-account-owner-change">a signature that gives an account away</a>.`)}
</div>
</section>
<section class="band">
<h2>Building a wallet?</h2>
<p>The extension is open source. The engine behind it is not: wallet teams use it through <a href="/api">a free API with no key</a>, or license it to run inside their wallet, fully offline. On ${COVERAGE.date} it fully explained ${COVERAGE.share} of ${COVERAGE.sample} transactions ordinary users signed; the programs Ledger's clear signing lists cover at most ${COVERAGE.ledger.share}, and the draft standard sRFC 39 alone ${COVERAGE.srfc39.share} (<a href="/coverage">how that was measured</a>). <a href="#for-wallets">Why, and an example to paste</a>.</p>
</section>
<section class="band how">
<div>
<h2>How it works</h2>
<ol class="steps">
<li><h3>Add it to your browser</h3><p>From the Chrome Web Store or Firefox Add-ons. A setup page opens: add your wallet addresses there, so that explanations can say "you".</p></li>
<li><h3>Connect through SignLens</h3><p>When a dapp asks you to connect a wallet, choose <b>SignLens</b>, not your wallet itself. It connects, in turn, to your own wallet in the same page.</p></li>
<li><h3>Read, then continue</h3><p>Every request opens the SignLens window first. Continue, and it is passed on, unchanged, to your wallet, where you approve or reject as usual.</p></li>
</ol>
<p><a href="/install">Installing it, step by step</a>, and <a href="/how-it-works">how it reads a transaction</a>.</p>
</div>
<figure><picture><source media="(prefers-color-scheme: dark)" srcset="/images/deposit-dark.webp"><img src="/images/deposit-light.webp" width="440" height="575" loading="lazy" alt="The SignLens window on a deposit: OK, Deposit 4,635.28675 USDC, with the verified badge, into Kamino Lend as collateral; what it does, from your wallet to Kamino Lend, the fee and how long it is valid; and Reject and Continue to Phantom"></picture></figure>
</section>
<section class="band">
<h2>It warns about what a balance preview cannot show</h2>
<p>Some of the worst transactions take nothing when you sign them: they hand over the right to take it later. SignLens flags them right under the verdict. Each line below is what it says of a real or a constructed transaction.</p>
<ul class="cards grid">${WARNINGS.map((w) => html`<li><h3><a href="/warnings/${w.slug}">${w.name}</a></h3><p>${w.gist}</p>${findingLine(load(w.example).recording)}</li>`)}</ul>
</section>
<section class="band">
<h2>Real attacks, read by SignLens</h2>
<p>The transactions behind attacks that needed a signature, as SignLens reads them, and what that does and does not prove.</p>
<ul class="cards grid">${INCIDENTS.map((i) => html`<li><h3><a href="/incidents/${i.slug}">${i.name}</a></h3><p>${i.gist}</p></li>`)}</ul>
</section>
<section class="band">
<h2>More than a balance preview</h2>
<p>Before you sign, your wallet can show what a transaction will take from you. It does not say where that goes or what it buys. A deposit into a lending market, a liquidity position, a stake, a leveraged order and a drain can all look the same there. SignLens reads the transaction itself, every instruction of it, and says in words what it does: <a href="/clear-signing">clear signing</a>, in front of the wallet you already use.</p>
<p>Real mainnet transactions, by what leaves the wallet and by SignLens's summary of them:</p>
<div class="table stack"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">On</th><th scope="col" role="columnheader">Leaves your wallet</th><th scope="col" role="columnheader">SignLens says</th></tr></thead>
<tbody role="rowgroup">${TABLE.map((row) => html`<tr role="row"><td role="cell" data-label="On"><a href="${row.example}">${row.on}</a></td><td role="cell" data-label="Leaves your wallet">${row.leaves}</td><td role="cell" data-label="SignLens says">${summaryHtml(load(row.slug).recording)}</td></tr>`)}</tbody>
</table></div>
<p>The badge ${VERIFIED_BADGE} marks a token or an account SignLens knows by its address, not by the name it gives itself; "≤" an amount the program may take less of. <a href="/examples/">More examples</a>, from lending to multisig proposals.</p>
</section>
<section class="band">
<h2 id="works-with">Works with</h2>
<p>SignLens explains the programs below, whichever site calls them: a Jupiter swap reads the same on jup.ag as in another site's swap widget.</p>
<dl class="works">${WORKS_WITH.map(([project, what]) => html`<div><dt>${project}</dt><dd>${what}</dd></div>`)}</dl>
<p>A program not on the list is shown as unknown, and its transaction blocked. SignLens is not affiliated with any of these projects; their names are their owners' trademarks.</p>
</section>
<section class="band">
<h2 id="for-wallets">For wallets: the same engine, on a free API</h2>
<p>The extension is one way to use ${NAME}. The engine behind it is available to wallets: send it the transaction a dapp wants signed and it answers with a verdict, a summary, the findings and each effect in words, as JSON for your own screen. Given the user's address, it works out which token accounts are theirs and names them so, which is how it catches a swap paid to someone else's account. It answers on a free API with no key. It also runs inside a wallet, fully offline: the engine is one library with no network access, built as WebAssembly for desktop and browser apps and as a native library for iOS and Android, which wallet teams license. For a hardware wallet it works in the app that talks to the device.</p>
<pre tabindex="0" aria-label="A request to the API">${curl()}</pre>
<pre tabindex="0" aria-label="The answer, cut down">${answer()}</pre>
<h3>SignLens, Ledger's clear signing and sRFC 39</h3>
${comparisonTable()}
<p class="fine">Measured on ${COVERAGE.date}; Ledger's and sRFC 39's figures are upper bounds. <a href="/coverage">The method, the limits and the sample</a>.</p>
<h3>Why a wallet does not get this by implementing sRFC 39</h3>
<p><a href="/clear-signing#srfc-39">sRFC 39</a> is a draft standard for programs to describe their own instructions. It is a format; ${NAME} is the reviewed descriptions and the checks.</p>
<ul>${WHY_NOT_ALONE.map(([name, text]) => html`<li><b>${name}.</b> ${text.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.')}</li>`)}</ul>
<p>The extension is open source so that anyone can check what it does. The engine and its descriptions are ${NAME}'s own work: served by the API at <code>${API.replace('https://', '')}</code>, and licensed to wallets. <a href="/for-wallets">${NAME} for wallets</a>, <a href="/api">the API reference</a>, or write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
</section>
<section class="band">
<h2>What it isn't</h2>
<ul>
<li><b>Not a wallet.</b> It holds no keys and signs nothing. Your wallet still asks you for every signature, as it did before.</li>
<li><b>Not a guarantee.</b> OK means SignLens read every instruction and found nothing to warn about, not that a trade is a good one or a token worth holding. If an explanation looks wrong, press Wrong under it and say why.</li>
<li><b>Not a guess.</b> What it cannot read, it says it cannot read, and a program it does not know blocks the request. A simulation, or an account it reads, is shown as the claim of the Solana node that gave it, not as fact.</li>
<li><b>The extension is not offline, in this beta.</b> It asks SignLens's server for the explanation, and the server sees the transaction; <a href="/privacy">the privacy page</a> says what it keeps. The engine itself needs no network, and <a href="/for-wallets#ways">runs offline inside a wallet</a>.</li>
<li><b>Not on every chain yet.</b> SignLens explains Solana mainnet today. Ethereum and Base are built and being tested with real wallets, and come next. It runs in Chrome, Brave, Edge and Firefox on a computer.</li>
</ul>
</section>
<section class="band get">
<h2>Get it</h2>
<p>SignLens ${VERSION} is free, on the Chrome Web Store for Chrome, Brave and Edge, and on Firefox Add-ons.</p>
${installButtons()}
<p class="fine">Each release is also on <a href="${RELEASES}">GitHub</a>, built reproducibly and published with its checksums. <a href="/install">How to install it</a>, <a href="/how-it-works">how it works</a>, and <a href="/faq">questions people ask</a>.</p>
</section>`;
    return {
        path: '/',
        title: 'SignLens: Solana transaction explainer for your wallet',
        description:
            'A free browser extension that explains, in plain words, each Solana transaction a dapp asks you to sign. Works with Phantom, Backpack and Solflare.',
        updated: '2026-11-30',
        wide: true,
        body,
        jsonLd: {
            '@context': 'https://schema.org',
            '@graph': [
                { '@type': 'WebSite', '@id': `${ORIGIN}/#website`, url: `${ORIGIN}/`, name: NAME },
                {
                    '@type': 'Organization',
                    '@id': `${ORIGIN}/#organization`,
                    name: NAME,
                    url: `${ORIGIN}/`,
                    logo: `${ORIGIN}/icon-128.png`,
                    sameAs: [REPOSITORY],
                },
                {
                    '@type': 'SoftwareApplication',
                    name: NAME,
                    description:
                        'A browser extension that explains each Solana transaction a dapp asks you to sign, in plain words, before your wallet signs it.',
                    applicationCategory: 'SecurityApplication',
                    operatingSystem: 'Chrome, Firefox',
                    softwareVersion: VERSION,
                    downloadUrl: RELEASES,
                    sameAs: [CHROME, FIREFOX],
                    license: 'https://www.apache.org/licenses/LICENSE-2.0',
                    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
                    publisher: { '@id': `${ORIGIN}/#organization` },
                },
            ],
        },
    };
}
