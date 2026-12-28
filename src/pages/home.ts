// The home page: what SignLens is, in the first sentence, then the proof.

import { COVERAGE, ETHEREUM_COVERAGE, measuredOrEdited } from '../coverage.ts';
import { requestDiagram } from '../diagrams.ts';
import { findingLine, summaryHtml, VERIFIED_BADGE, verdictCard } from '../explanation.ts';
import { html } from '../html.ts';
import { installButtons, type Page } from '../page.ts';
import { load, loadRequest } from '../shown.ts';
import { CHROME, FIREFOX, NAME, ORIGIN, RELEASES, REPOSITORY, VERSION } from '../site.ts';
import { INCIDENTS } from './incidents.ts';
import { WARNINGS } from './warnings.ts';

/** The warnings shown here; the rest are on their own page. */
const SHOWN = ['token-account-owner-change', 'unlimited-token-approval', 'address-poisoning', 'unknown-program'];

/** What a balance preview shows leaving the wallet, beside what SignLens says, for the table. */
const TABLE: { on: string; slug: string; leaves: string; example: string; ethereum?: true }[] = [
    { on: 'Kamino', slug: 'kamino-lend-deposit', leaves: '4,635.28675 USDC', example: '/examples/lending' },
    { on: 'Jupiter', slug: 'jupiter-perps-limit-order', leaves: '1.922511449 SOL', example: '/examples/trading' },
    { on: 'Uniswap, on Ethereum', slug: 'ethereum-uniswap-swap', leaves: '250 USDT', example: '/examples/ethereum', ethereum: true },
];

export function homePage(): Page {
    const handover = load('token-account-handed-over').recording;
    const body = html`<section class="hero">
<div>
<h1>Know what you're signing on Solana and Ethereum</h1>
<p class="lead">${NAME} is a free browser extension that says in plain words what each Solana transaction and Ethereum request does before your wallet signs it, and blocks the ones it cannot read. Support for Base is early.</p>
${installButtons()}
<p class="muted fine">For Chrome, Brave, Edge and Firefox on a computer. Beta, version ${VERSION}; <a href="/privacy">it asks SignLens's server for the explanation</a>.</p>
<ul class="trust"><li>Holds no keys</li><li><a href="${REPOSITORY}">Open-source extension</a>, built reproducibly</li><li>Works with the wallet you already use: Phantom, Backpack, Solflare, MetaMask and others</li></ul>
</div>
<div class="contrast">
<div class="preview"><p class="label">A balance preview shows</p><p class="nothing">No tokens leave your wallet</p></div>
<p class="label">SignLens shows, for the same transaction</p>
${verdictCard(handover, html`A constructed transaction, built to show this case: <a href="/warnings/token-account-owner-change">a signature that gives an account away</a>.`)}
</div>
</section>
<section class="band">
<h2>How it works</h2>
${requestDiagram()}
<div class="how">
<div>
<ol class="steps">
<li><h3>Add it to your browser</h3><p>From the Chrome Web Store or Firefox Add-ons. A setup page opens: add your wallet addresses there, so that explanations can say "you".</p></li>
<li><h3>Connect through SignLens</h3><p>When a dapp asks you to connect a wallet, choose <b>SignLens</b>, not your wallet itself. It connects, in turn, to your own wallet in the same page.</p></li>
<li><h3>Read, then continue</h3><p>Every request opens the SignLens window first. Continue, and it is passed on, unchanged, to your wallet, where you approve or reject as usual.</p></li>
</ol>
<p><b>Not a wallet.</b> It holds no keys and signs nothing. Your wallet still asks you for every signature, as it did before.</p>
<p><a href="/install">Installing it, step by step</a>, and <a href="/how-it-works">how it reads a transaction</a>.</p>
</div>
<figure><picture><source media="(prefers-color-scheme: dark)" srcset="/images/deposit-dark.webp"><img src="/images/deposit-light.webp" width="440" height="575" loading="lazy" alt="The SignLens window on a deposit: OK, Deposit 4,635.28675 USDC, with the verified badge, into Kamino Lend as collateral; what it does, from your wallet to Kamino Lend, the fee and how long it is valid; and Reject and Continue to Phantom"></picture></figure>
</div>
</section>
<section class="band">
<h2>It warns about what a balance preview cannot show</h2>
<p>Some of the worst transactions take nothing when you sign them: they hand over the right to take it later. SignLens flags them right under the verdict. Each card ends with what it says of one, real or constructed.</p>
<ul class="cards grid">${WARNINGS.filter((w) => SHOWN.includes(w.slug)).map((w) => html`<li><h3><a href="/warnings/${w.slug}">${w.name}</a></h3><p>${w.gist}</p>${findingLine(load(w.example).recording)}</li>`)}</ul>
<p><a href="/warnings/">All seven, and what else it checks for</a>.</p>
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
<tbody role="rowgroup">${TABLE.map((row) => html`<tr role="row"><td role="cell" data-label="On"><a href="${row.example}">${row.on}</a></td><td role="cell" data-label="Leaves your wallet">${row.leaves}</td><td role="cell" data-label="SignLens says">${summaryHtml((row.ethereum ? loadRequest(row.slug) : load(row.slug)).recording)}</td></tr>`)}</tbody>
</table></div>
<p>The badge ${VERIFIED_BADGE} marks a token or an account SignLens knows by its address, not by the name it gives itself; "≥" the least that must come out. <a href="/examples/">More examples</a>, from lending to multisig proposals, on Solana and <a href="/examples/ethereum">on Ethereum</a>. <a href="/compare">How SignLens compares</a> with wallet previews, scam lists, explorers and hardware wallets.</p>
</section>
<section class="band">
<h2 id="works-with">What it explains</h2>
<p>SignLens explains ${String(COVERAGE.programs)} Solana programs, among them Jupiter, Kamino, Meteora, Raydium, Orca and Pump, whichever site calls them. A program it does not know is blocked.</p>
<p id="ethereum">On Ethereum and, early, on Base it explains sends, approvals, permits and sign-ins, and Uniswap, Aave, Morpho and others.</p>
<p><a href="/supported">The full list</a>.</p>
</section>
<section class="band">
<h2 id="for">Building a wallet or an agent?</h2>
<ul class="cards grid doors">
<li id="for-wallets"><h3><a href="/for-wallets">Building a wallet</a></h3><p>The engine behind the extension, for your own screen: a verdict, the findings and each effect as JSON, from an API or built into your wallet. It fully explained ${COVERAGE.share} of ${COVERAGE.sample} transactions ordinary users signed on Solana, and ${ETHEREUM_COVERAGE.share} of ${ETHEREUM_COVERAGE.sample} on Ethereum (<a href="/coverage">how it was measured</a>).</p><p><a href="/for-wallets">${NAME} for wallets</a>, and <a href="/api">the API</a>.</p></li>
<li id="for-agents"><h3><a href="/for-agents">Building an agent</a></h3><p>Before your agent signs, send the transaction and the policy its wallet's owner wrote. The same engine answers allow or deny, with the reasons.</p><p><a href="/for-agents">${NAME} for agents</a>, and <a href="/policy-check">the policy check</a>.</p></li>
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
        title: 'SignLens: Solana and Ethereum transaction explainer',
        description:
            'A free browser extension that explains, in plain words, each Solana transaction and Ethereum request a dapp asks you to sign, and, early, requests on Base.',
        updated: measuredOrEdited('2026-12-28'),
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
                        'A browser extension that explains each Solana transaction and Ethereum request a dapp asks you to sign, in plain words, before your wallet signs it, and, early, requests on Base.',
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
