// For wallet teams: what the engine behind the extension gives a wallet, the
// API to try it with, and why display rules alone do not replace it.

import { asked } from '../asked.ts';
import { type Chain, type FindingCode, findingCodes } from '../codes.ts';
import { COVERAGE, ETHEREUM_COVERAGE, measuredOrEdited, OTHER_WALLETS, PROGRAMS } from '../coverage.ts';
import { coverageChart, walletDiagram } from '../diagrams.ts';
import { type Html, html } from '../html.ts';
import { day, type Page } from '../page.ts';
import { load } from '../shown.ts';
import { API, CONTACT_EMAIL, REPOSITORY } from '../site.ts';

/** When the section's pages were last rewritten. */
const UPDATED = measuredOrEdited('2026-12-29');

/** The transaction the examples ask about: an owner change, which a balance preview shows nothing of. */
const EXAMPLE = 'token-account-handed-over';

/** The request as a wallet would send it, for a shell. */
export function curl(): string {
    const { tx } = load(EXAMPLE);
    return `curl ${API}/v2/explain \\
  -H 'Content-Type: application/json' \\
  -d '{"transaction": "${tx.base64}",
       "own_keys": ["${tx.signer}"]}'`;
}

/** What the API answered for it, cut down to what a wallet shows first. */
export function answer(): string {
    return short(load(EXAMPLE).recording.explanation as unknown as Record<string, unknown>);
}

/** The same answer whole, as it was recorded. */
function wholeAnswer(): string {
    return JSON.stringify(load(EXAMPLE).recording.explanation, null, 2);
}

/** The answer document's top-level fields: the name, and what it holds. From the engine's explanation schema. */
const DOCUMENT: [string, string][] = [
    ['schema', '<code>"signlens-explanation/2"</code>.'],
    ['chain', '<code>"solana"</code>, <code>"eip155:1"</code> for Ethereum or <code>"eip155:8453"</code> for Base.'],
    [
        'locale',
        'An object: <code>asked</code>, the language tags the request asked for, in its order; <code>used</code>, the one the document is worded in; <code>direction</code>, <code>"ltr"</code> or <code>"rtl"</code>; <code>review</code>, <code>null</code> for English, else an object whose <code>kind</code> is <code>"reviewed"</code> (with <code>by</code> and <code>on</code>, a date), <code>"unreviewed"</code> or <code>"generated"</code>; <code>fallbacks</code>, how many messages are in English because the language has no translation of them.',
    ],
    ['summary', 'A message.'],
    [
        'actions',
        'A list, in order, of <code>{instruction, summary}</code>: the index of the instruction, from 0, and a message. Empty when the transaction only sets up and cleans up.',
    ],
    ['verdict', '<code>"ok"</code>, <code>"warn"</code> or <code>"block"</code>.'],
    [
        'findings',
        'A list, most severe first, of <code>{severity, code, message, instruction}</code>. <code>severity</code> is <code>"info"</code>, <code>"warning"</code>, <code>"high"</code> or <code>"critical"</code>; <code>code</code> is one of <a href="/finding-codes">the finding codes</a>; <code>instruction</code> is the index of the instruction, from 0, or <code>null</code>.',
    ],
    [
        'sections',
        'A list of <code>{kind, title, subtitle, fields, collapsed}</code>: <code>title</code> is a message, <code>subtitle</code> a message or <code>null</code>, <code>collapsed</code> a boolean. Each of <code>fields</code> is <code>{label, value, trust, help}</code>: <code>label</code> a message, <code>value</code> a value, <code>help</code> a message or <code>null</code>.',
    ],
    ['effects', 'A list of <code>{type, value, message}</code>: the effect, and the message that words it.'],
    [
        'raw',
        '<code>{format, digest}</code>, or <code>null</code>: the format of what was explained, and the SHA-256 of its message or <code>null</code>.',
    ],
    [
        'wanted_accounts',
        'A list of <code>{address, reason}</code>, left out when empty: an account whose contents would explain more, and a message saying why. Read each from your RPC and ask again with them in <code>accounts</code>.',
    ],
    ['text', 'The whole explanation as plain text. Present only when the request sets <code>render</code>.'],
];

/** The kinds of part a message is made of. */
const PARTS: [string, string][] = [
    ['{text}', 'Words, among them a number the engine wrote with its digits grouped.'],
    ['{text, emphasis: true}', 'Words to draw as emphasis, where English writes capitals.'],
    ['{value, text}', 'A value, and how the engine writes it.'],
    ['{short, text}', 'An address object, and the address shortened, as <code>4aB8…aB3c</code>.'],
];

/** The types a value takes: the type, and what its `value` is. */
const VALUES: [string, string][] = [
    ['text', "A string from the chain or the caller, such as a memo or a token's name."],
    ['words', 'A message: words of the engine or of a description, such as the label of an option.'],
    [
        'amount',
        '<code>{units, asset, bound, note, words, note_words}</code>. <code>units</code> is a decimal string in the token\'s smallest unit; <code>asset</code> is <code>{id, symbol, decimals, trust, description}</code>, its <code>id</code> <code>"native"</code>, the token\'s address or <code>null</code>; <code>bound</code> is <code>"exact"</code>, <code>"at_least"</code>, <code>"at_most"</code>, <code>"unlimited"</code> or <code>"unknown"</code>; <code>words</code> is the amount as a message, <code>note</code> and <code>note_words</code> a message or <code>null</code>.',
    ],
    [
        'address',
        "<code>{address, label, label_trust, is_self, stand_in, words}</code>. <code>address</code> is the address, or <code>null</code> when <code>stand_in</code>, a message, says what stands in its place; <code>label</code> and <code>words</code> are a message or <code>null</code>; <code>is_self</code> is true for one of the user's own.",
    ],
    ['integer', 'A decimal string.'],
    ['basis_points', 'A number.'],
    ['duration', 'A number of seconds.'],
    ['timestamp', 'A number, Unix seconds.'],
    ['bytes', 'A string of lowercase hex.'],
    ['bool', 'A boolean.'],
    ['list', 'A list of values.'],
];

/** The kinds of effect: the type, and the fields of its `value`. */
const EFFECTS: [string, string][] = [
    ['transfer', '<code>from</code>, <code>to</code>, <code>amount</code>'],
    ['burn', '<code>account</code>, <code>amount</code>'],
    [
        'authority_change',
        '<code>subject</code>, <code>authority</code> (a message), <code>new_authority</code> (an address or <code>null</code>)',
    ],
    ['delegate', '<code>subject</code>, <code>delegate</code>, <code>amount</code>'],
    ['revoke', '<code>subject</code>'],
    [
        'create',
        '<code>account</code>, <code>owner</code>, <code>deposit</code> (an amount or <code>null</code>), <code>if_missing</code> and <code>not_returned</code> (booleans)',
    ],
    ['close', '<code>account</code>, <code>destination</code>'],
    ['fee', '<code>payer</code>, <code>amount</code>'],
    ['lifetime', '<code>{"type": "recent_blockhash"}</code>, or <code>{"type": "durable_nonce", "value": {nonce_account}}</code>'],
    ['proposed', '<code>by</code>, <code>effect</code>: an effect a multisig proposal carries for later, as <code>{type, value}</code>'],
    ['other', '<code>description</code> (a message)'],
];

/** The kinds of section: the type, and what it holds. */
const SECTIONS: [string, string][] = [
    ['summary', 'The overview, in a paragraph.'],
    ['instruction', 'One instruction or call, in the order they run; its <code>value</code> is <code>{index}</code>, from 0.'],
    [
        'nested',
        'An instruction carried inside another to run later, a step of a multisig proposal; its <code>value</code> is <code>{parent, index}</code>, from 0.',
    ],
    ['message', 'A message or a structure signed off-chain: a text, a sign-in, typed data.'],
    ['housekeeping', 'Instructions that only set up and clean up, grouped.'],
    ['signers', 'Who signs and who pays.'],
    ['fees', 'The fees.'],
    ['lifetime', 'How long the signature stays valid.'],
    ['claims', 'What the requesting app states.'],
    ['raw', 'What was explained, and its digest.'],
];

/** A table of two columns, the first a code. */
function pairs(first: string, second: string, rows: [string, string][]): Html {
    return html`<div class="table stack named"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">${first}</th><th scope="col" role="columnheader">${second}</th></tr></thead>
<tbody role="rowgroup">${rows.map(([name, what]) => html`<tr role="row"><td role="cell" data-label="${first}"><code>${name}</code></td><td role="cell" data-label="${second}">${html([what] as unknown as TemplateStringsArray)}</td></tr>`)}</tbody>
</table></div>`;
}

/** Every error the explain and check endpoints answer: the status, the code, and when. */
const ERRORS: [string, string, string][] = [
    ['400', 'json', 'For a Solana transaction or a check: the body is not JSON, or has no <code>transaction</code>.'],
    [
        '400',
        'request',
        'A field holds a value it does not take, or is one the API does not know. For an Ethereum or Base request, also a body that is not JSON or lacks a required field. The message names the field by its place.',
    ],
    ['400', 'key', 'An address that is not a base58 public key of 32 bytes.'],
    ['400', 'transaction', 'The transaction is not base64, is empty or over 4,096 bytes, or is not a well-formed Solana transaction.'],
    ['400', 'too_large', 'The transaction is well formed but larger than the network accepts, so it cannot be sent as built.'],
    ['400', 'lookup_tables', "The loaded addresses sent do not match in number what the transaction's lookup tables load."],
    ['400', 'undecodable', "An Ethereum or Base request that signs or sends nothing, or whose parameters are not its method's."],
    ['400', 'policy', 'For <code>/v2/check</code>: the policy is not a <code>signlens-policy/1</code> document.'],
    ['400, 411, 413', 'body', 'The body could not be read, has no <code>Content-Length</code>, or is over 64 KiB.'],
    ['404', 'path', 'No such path.'],
    ['405', 'method', 'The path takes the other method.'],
    ['415', 'content_type', 'A <code>POST</code> without <code>Content-Type: application/json</code>.'],
    ['429', 'rate', 'Past the limit; <code>Retry-After</code> says when to ask again.'],
    ['500', 'engine', 'The engine failed to answer.'],
    ['503', 'busy', 'Every worker is busy; <code>Retry-After</code> says when to ask again.'],
];

/** Why a wallet that reads display rules itself does not get the same result; the home page and the FAQ say it shorter. */
export const WHY_NOT_ALONE: [string, string][] = [
    [
        'A standard is a format, not the descriptions',
        `sRFC 39 says how a program may describe its instructions. Someone still has to write a description of every instruction of every program, and keep it right as programs change. When SignLens read the chain on ${COVERAGE.srfc39.read}, the display rules sRFC 39 proposes were published for eight of Solana's own programs (System, Token, Token-2022 and the like) and eight others. Jupiter, Kamino, Orca, Raydium, Meteora and Pump had none. A wallet that implements the standard today explains a transfer, and little else.`,
    ],
    [
        'Many programs will never describe themselves',
        "A good part of what people sign goes through routers whose authors publish no interface at all: trading terminals, aggregators' own routers, exchange proxies. SignLens reads them from a layout worked out from their transactions on chain, and checks each reading against what those transactions moved.",
    ],
    [
        "A program's own description is its author's word",
        "Display rules are written by whoever wrote the program, and a drainer can describe its program as harmless. The standard's own discussion leaves open who vouches for a description. Every description SignLens uses is reviewed, dated and tested against real mainnet transactions, and a program it has none for is blocked, not guessed at.",
    ],
    [
        'Describing is not judging',
        "A display rule says what an instruction is called and how to show its fields. It does not say that this transaction hands your token account to a stranger, approves an unlimited amount, never expires, pays a swap's output to someone else, or sends to an address that imitates one you know. Those findings, and the verdict they add up to, come from a model of what a transaction does to the signer, which is most of the engine.",
    ],
    [
        'One language for each program',
        'A display rule holds one text for each instruction and each field, in the language its authors wrote it in, and the standard has no place for a translation. When the question came up in its discussion, the answer proposed was to leave translation out of scope. SignLens words every explanation itself, so a sentence is translated once and reviewed, whatever program it describes: in English and in Simplified Chinese today, which a native speaker reviewed, with more languages planned.',
    ],
    [
        'It has to be kept up',
        "Routers are upgraded without notice and new programs take over traffic within weeks. SignLens measures what share of ordinary users' transactions it fully explains on dated samples of mainnet, publishes the result with the sample's signatures, and works through what is left.",
    ],
];

/** The request the Ethereum examples ask about: a permit that lets its spender take every USDC of the account. */
const ETHEREUM_EXAMPLE = 'ethereum-permit';

/** An answer cut down to what a wallet shows first: the verdict, the summary and the first finding. */
function short(explanation: Record<string, unknown>, more: Record<string, unknown> = {}): string {
    const e = explanation as {
        schema: string;
        verdict: string;
        summary?: { text: string };
        findings: { code: string; severity: string; message: { text: string } }[];
    };
    const finding = e.findings[0];
    return JSON.stringify(
        {
            schema: e.schema,
            ...more,
            verdict: e.verdict,
            summary: { text: e.summary?.text },
            findings: finding ? [{ code: finding.code, severity: finding.severity, message: { text: finding.message.text } }] : [],
        },
        null,
        2,
    );
}

/** The Ethereum request as a wallet would send it, for a shell. */
function evmCurl(): string {
    const { path, body } = asked(ETHEREUM_EXAMPLE);
    const lines = Object.entries(body).map(([name, value]) => `"${name}": ${JSON.stringify(value)}`);
    return `curl ${API}${path} \\\n  -H 'Content-Type: application/json' \\\n  -d '{${lines.join(',\n       ')}}'`;
}

/** The Ethereum figure in one sentence, with its link. */
function measuredOnEthereum(): Html {
    const e = ETHEREUM_COVERAGE;
    return html`On ${e.date} SignLens fully explained ${e.share} of ${e.sample} transactions ordinary wallets sent on Ethereum mainnet: <a href="/coverage#ethereum">the measurement</a>.`;
}

/** The measured comparison in one sentence, for a page that must stand alone. */
function measured(): string {
    return `On ${COVERAGE.date}, on ${COVERAGE.sample} transactions ordinary users signed on Solana mainnet, SignLens fully explained ${COVERAGE.share}; the programs Ledger's clear signing lists cover at most ${COVERAGE.ledger.share}, and the programs with sRFC 39 display rules on chain at most ${COVERAGE.srfc39.share}`;
}

export function forWalletsPage(): Page {
    const body = html`<h1>SignLens for wallets</h1>
<p class="lead">SignLens is a clear-signing engine for wallets. Give it what a dapp asks your user to sign, on Solana and Ethereum and, early, on Base, and it answers with what your wallet can show before the user signs: a verdict, a one-line summary, the findings, and each effect in words, as JSON.</p>
<div class="actions"><a class="button primary" href="#try">Try the API</a><a class="button" href="#contact">Contact</a></div>
${walletDiagram(load(EXAMPLE))}
${coverageChart()}
<h2 id="try">Try it</h2>
<p>This transaction changes the owner of the signer's USDC account. Nothing leaves the wallet, so a balance preview shows no change. Ask the public API about it, with no key and no sign-up:</p>
<pre tabindex="0" aria-label="The request">${curl()}</pre>
<p>The answer, cut down here to its first fields:</p>
<pre tabindex="0" aria-label="The answer">${answer()}</pre>
<p>The whole document also carries every instruction decoded, the effects as sentences with their amounts and addresses as values, the fee, how long the signature stays valid, and the text ready to show. <a href="/api">The API reference</a> has the request's fields, the limits and the errors, for Solana and for <a href="/api#ethereum">Ethereum and Base</a>.</p>
<h2 id="ways">Two ways to use it</h2>
<dl class="facts">
<dt>The API</dt>
<dd>What the extension itself uses, at <code>${API.replace('https://', '')}</code>. Open to try with no key, at ten requests a minute for each client IP address: call it from your app or your server. For production, a wallet gets a dedicated API with limits and availability by agreement: write to us. <a href="/api">The API reference</a>.</dd>
<dt>Inside your wallet</dt>
<dd>The engine is one library with no network access of its own: your wallet hands it the bytes and gets the document back, so nothing leaves the device. It builds as WebAssembly for a browser extension or a desktop app, and as a native library for iOS and Android. Wallet teams license it from SignLens. <a href="/engine">The engine inside a wallet</a>.</dd>
</dl>
<h2 id="get">What a wallet gets</h2>
<ul>
<li><b>Explanations of ${String(PROGRAMS)} Solana programs</b>, among them Jupiter, Kamino, Meteora, Raydium, Orca, Pump and the routers trading terminals use: <a href="/supported#solana">the list</a>. An unknown program is reported as unknown, never guessed at.</li>
<li><b>Ethereum, and early Base</b>: messages and sign-ins, token permits and Permit2, orders on UniswapX and Seaport, Safe transactions, and transactions that send ETH or tokens, trade on Uniswap, 1inch, 0x or Curve, lend and borrow on Aave and Morpho, stake, or move to another chain: <a href="/supported#ethereum">the list</a>. The answer is the same document as for Solana: <a href="/api#ethereum">Ethereum requests</a>. ${measuredOnEthereum()}</li>
<li><b>Findings a balance preview cannot give</b>: <a href="/warnings/token-account-owner-change">accounts given away</a>, <a href="/warnings/unlimited-token-approval">unlimited approvals</a>, <a href="/warnings/durable-nonce">signatures that never expire</a>, <a href="/warnings/address-poisoning">lookalike addresses</a>, <a href="/warnings/swap-output-elsewhere">a swap paid to someone else</a>, and a simulation that disagrees with what the bytes say.</li>
<li><b>The user's own accounts, worked out and named</b>: from the wallet address you send, the engine derives the user's token accounts and calls them theirs ("Your USDC account"), by arithmetic and not on the dapp's word. That is how it can say that a swap pays its output to an account that is not the user's, or that the account being handed over is the user's own.</li>
<li><b>Names checked by address</b>: a token is called USDC only when its address is Circle's.</li>
<li><b>A document, not a picture</b>: every sentence comes with its parts, so your wallet shows it in its own design. It is worded in English or in Simplified Chinese, which a native speaker reviewed: send the user's languages in the request's <code>locale</code> field, and the answer says which one it used.</li>
<li><b>All three Solana transaction formats</b>: legacy, v0 with lookup tables, and v1.</li>
<li><b>A check for a wallet nobody reads for</b>: the same engine judges a Solana transaction against a policy the wallet's owner wrote, and answers allow or deny with reasons. <a href="/for-agents">SignLens for agents</a>.</li>
</ul>
<h2 id="srfc-39">What a display standard alone does not give</h2>
<p><a href="/clear-signing#srfc-39">sRFC 39</a> is a draft format in which a Solana program may describe its own instructions. It is a format; SignLens is the reviewed descriptions of ${String(PROGRAMS)} programs, the routers that publish no interface read from the chain, and the checks that find an owner change, an unlimited approval or a swap paid to someone else. <a href="/srfc-39">What a wallet gets from SignLens that sRFC 39 alone does not</a>, point by point, with Ledger's clear signing beside the two.</p>
<p><a href="/clear-signing#srfc-39">ERC-7730</a> is the same idea on Ethereum: a format, and a public registry of the descriptions written in it so far. On the ${ETHEREUM_COVERAGE.apps.sample} calls to apps' own functions in our Ethereum sample, everything in that registry covers at most ${OTHER_WALLETS.erc7730.apps}; SignLens fully explained ${ETHEREUM_COVERAGE.apps.share}: <a href="/coverage#wallets">counted on the same transactions</a>.</p>
<h2 id="hardware">Hardware wallets</h2>
<p>A hardware wallet is a device and the app that talks to it. SignLens works in the app: on the desktop, the phone or the browser extension, it explains the transaction before the app sends it to the device, through the API or with the engine built in. That is where most of the reading happens today, since a device's screen has room for a few lines. SignLens does not run on a device's own chip.</p>
<p>The extension already works this way in front of any wallet, a hardware wallet's browser extension included: <a href="/faq#ledger">with a Ledger or another hardware wallet</a>.</p>
<h2 id="open">What is open, and what is not</h2>
<p>The extension is open source under the Apache 2.0 licence (<a href="${REPOSITORY}">its repository</a>), and each release is built reproducibly, so anyone can check what it sends and that it passes a request on unchanged. The engine and its library of program descriptions are SignLens's own work and are not public: they are what the API serves and what a wallet licenses.</p>
<h2 id="contact">Contact</h2>
<p>Write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> about a dedicated API for production, running the engine inside your wallet, a program or a contract you need explained, or a language.</p>`;
    return {
        path: '/for-wallets',
        title: 'SignLens for wallets: a clear-signing engine and API',
        description:
            'A clear-signing engine for wallets, on Solana, Ethereum and, early, Base: verdict, findings and effects as JSON, from an API or inside the wallet.',
        updated: UPDATED,
        section: 'wallets',
        body,
    };
}

/** SignLens, Ledger and the standard side by side, on the page that says why the standard alone is not the same. */
function comparisonTable(): Html {
    const row = (what: string, signlens: string, ledger: string, srfc: string): Html =>
        html`<tr role="row"><td role="cell" data-label="">${what}</td><td role="cell" data-label="SignLens">${signlens}</td><td role="cell" data-label="Ledger's clear signing">${ledger}</td><td role="cell" data-label="sRFC 39 alone">${srfc}</td></tr>`;
    return html`<div class="table stack"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader"><span class="unseen">What is compared</span></th><th scope="col" role="columnheader">SignLens</th><th scope="col" role="columnheader">Ledger's clear signing</th><th scope="col" role="columnheader">sRFC 39 alone</th></tr></thead>
<tbody role="rowgroup">
${row(`Of ${COVERAGE.sample} ordinary users' transactions, ${COVERAGE.date}`, `${COVERAGE.share} fully explained`, `${COVERAGE.ledger.share} at most`, `${COVERAGE.srfc39.share} at most`)}
${row('Where the descriptions come from', 'Written and reviewed by SignLens, tested on mainnet transactions', `Reviewed and signed by Ledger: ${COVERAGE.ledger.programs} programs`, "Each program's own authors; on chain for eight of Solana's own programs and eight others")}
${row('Routers that publish no interface', 'Read from layouts worked out from the chain', 'Not listed', 'None')}
${row("Names the user's own token accounts, and warns when a swap pays someone else's", 'Yes', 'Not found in its public code or list', 'Not part of the standard')}
${row('Languages', 'English and Simplified Chinese, the Chinese reviewed by a native speaker; more are planned', 'English: one text for each label in its public list and app code, with no field for a language', "One text for each label, in its author's language; translation is not part of the standard")}
${row('Where it runs', "In the wallet's app or extension: an API, or a library with no network access", "On a Ledger device, with Ledger's app", 'Wherever a wallet implements it')}
</tbody></table></div>`;
}

export function srfc39Page(): Page {
    const body = html`<h1>What a wallet gets from SignLens that sRFC 39 alone does not</h1>
<p class="lead">sRFC 39 is a draft standard for how a Solana program may describe its own instructions to a wallet. It is a format, not the descriptions. SignLens is a clear-signing engine with reviewed descriptions of ${String(PROGRAMS)} programs and the checks on top of them, which a wallet uses through an API or builds in. ${measured()}.</p>
${comparisonTable()}
<p class="fine">Ledger's and sRFC 39's figures are upper bounds. <a href="/coverage">How each was measured, and the sample's signatures</a>.</p>
<h2 id="why">Why implementing the standard does not give a wallet the same</h2>
<p>A wallet can implement <a href="/clear-signing#srfc-39">sRFC 39</a>, and should when programs publish under it. What it then has is a reader for descriptions. These are what SignLens adds:</p>
<dl class="facts">${WHY_NOT_ALONE.map(([name, text]) => html`<dt>${name}</dt><dd>${text}</dd>`)}</dl>
<h2 id="together">The two fit together</h2>
<p>A standard for how descriptions are written, and a reviewed, tested library of them with the checks on top. <a href="/for-wallets">What SignLens gives a wallet</a>, <a href="/api">the API</a>, and <a href="/compare">how SignLens compares</a> with wallet previews.</p>`;
    return {
        path: '/srfc-39',
        title: 'SignLens and sRFC 39: beyond a display standard',
        description: `sRFC 39 is a format, not the descriptions. On ${COVERAGE.date} SignLens explained ${COVERAGE.share} of ${COVERAGE.sample} Solana transactions; sRFC 39's rules on chain at most ${COVERAGE.srfc39.share}.`,
        updated: measuredOrEdited('2026-12-24'),
        section: 'wallets',
        body,
        sources: [['sRFC 39: Solana Clear Sign (draft)', 'https://github.com/solana-foundation/SRFCs/discussions/4']],
    };
}

export function enginePage(): Page {
    const body = html`<h1>The SignLens engine inside a wallet</h1>
<p class="lead">The SignLens engine is one library with no network access of its own. A wallet that builds it in hands it what a dapp asks the user to sign and gets back the same document the API answers: a verdict, a summary, the findings and each effect in words. Nothing leaves the device. Wallet teams license it from SignLens.</p>
<h2 id="what">What a wallet builds in</h2>
<dl class="facts">
<dt>For a browser extension or a desktop app</dt>
<dd>WebAssembly, about 840 KB before the program descriptions.</dd>
<dt>For iOS and Android</dt>
<dd>A native library.</dd>
<dt>For a hardware wallet</dt>
<dd>The engine runs in the app that talks to the device, on the desktop, the phone or in the browser, and explains the transaction before the app sends it to the device.</dd>
</dl>
<h2 id="same">The same answer as the API</h2>
<p>The engine built into a wallet and the engine behind <code>${API.replace('https://', '')}</code> are the same: the document is <code>signlens-explanation/2</code> either way, with the same verdicts, finding codes and wording, in English or in Simplified Chinese. A team can build against <a href="/api">the public API</a> first and move the engine into the wallet later without changing what its screen reads.</p>
<p>It explains Solana transactions and messages, and requests on Ethereum and, early, on Base. ${measured()} (<a href="/coverage">the measurement</a>). ${measuredOnEthereum()}</p>
<h2 id="chain">What the wallet reads from the chain</h2>
<p>The engine reads no network, so the wallet gives it what the signed bytes refer to and the wallet already reads from its RPC: the addresses a Solana transaction's lookup tables load, the token accounts among its accounts, a simulation if the wallet ran one. Each is checked against the bytes, not trusted: <a href="/api#explain">the request's fields</a>.</p>
<h2 id="licence">Licensing</h2>
<p>The engine and its library of program descriptions are SignLens's own work. A wallet licenses them. Write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>`;
    return {
        path: '/engine',
        title: 'The SignLens engine inside a wallet, with no network',
        description:
            'One library with no network access: WebAssembly for extensions and desktop apps, native for iOS and Android. The same answer as the API. Licensed to wallets.',
        updated: UPDATED,
        section: 'wallets',
        body,
    };
}

const FIELDS: [string, string][] = [
    ['transaction', 'The transaction to explain, in base64: its signatures and its message, signed or not. The only field you must send.'],
    [
        'own_keys',
        "The user's own addresses, at most 8. The explanation says \"you\" for them, and the engine derives their token accounts, so that it can tell the user's accounts from a stranger's.",
    ],
    [
        'loaded_writable, loaded_readonly',
        "The addresses the transaction's lookup tables load, in the message's order, as you read them from an RPC. Without them an instruction that names a loaded address cannot be fully explained.",
    ],
    [
        'locale',
        'The languages the user prefers, as BCP 47 tags in order, at most 8. The explanation is worded in the first one SignLens has, and in English otherwise.',
    ],
    ['render', 'Set to true to get <code>text</code>, the whole explanation as plain text, for a wallet that shows text only.'],
    [
        'simulation',
        "What you saw when you simulated the transaction: whether it failed, and each account's balance change. The engine holds it against what the bytes say and reports a disagreement; it can never improve the verdict.",
    ],
    [
        'token_accounts',
        'The token accounts among the accounts of the transaction, as you read them from an RPC, each with its mint. The engine tells from them which are the user\'s. <a href="#token-accounts">How to fill it</a>.',
    ],
    [
        'contacts',
        "The user's address book, at most 64 names and addresses, so that transfers name who is paid and lookalikes of a contact are found. A stand-in can be sent in place of each name.",
    ],
    ['token_hints', 'Symbols and decimals for tokens the verified list lacks, shown as "claimed, unverified".'],
    [
        'accounts',
        'Accounts an earlier answer asked for in <code>wanted_accounts</code>, such as a multisig proposal, as your RPC returned them: each as its <code>address</code>, the <code>owner</code> program, the <code>data</code> in base64 and the <code>slot</code> of the RPC reply; at most 16, of 16 KiB each. All four fields are required.',
    ],
];

const EVM_FIELDS: [string, string][] = [
    [
        'method',
        'The method the dapp called: <code>personal_sign</code>, <code>eth_signTypedData_v4</code> or <code>eth_sendTransaction</code>.',
    ],
    ['params', 'Its parameters, as the dapp passed them.'],
    [
        'chain_id',
        'The chain the wallet is on, as a number or as the hexadecimal text <code>eth_chainId</code> returns: 1 for Ethereum, 8453 for Base.',
    ],
    ['account', 'The user\'s account that would sign. The explanation says "you" for it.'],
    ['own_accounts', "The user's other accounts, at most 8, so that a transfer between them reads as the user's own."],
    [
        'origin',
        'The origin of the page that asks, such as <code>https://app.example</code>. A sign-in message for another site is a finding.',
    ],
    [
        'implementations',
        'For each upgradeable contract the request calls, the address of the code it runs now, as you read it from an RPC: an object of at most 8, proxy to implementation. A call is explained only when that is the code SignLens reviewed.',
    ],
    [
        'facets',
        'For a contract whose functions run in parts that can be replaced one by one (a diamond, <a href="https://eips.ethereum.org/EIPS/eip-2535">ERC-2535</a>), such as those of LI.FI and Rango: the function the request calls, by its four-byte selector, and the address of the part that runs it now, as you read it from the contract\'s storage: an object of at most 8 functions in all. As with <code>implementations</code>, a call is explained only when that is the code SignLens reviewed.',
    ],
    [
        'positions',
        "The Uniswap liquidity positions the request names, as you read them from an RPC, at most 8: for each position manager, each position number with its pool's two tokens.",
    ],
    ['contacts', "The user's address book, at most 64 names and addresses, as for a Solana transaction."],
    ['locale, render', 'As for a Solana transaction.'],
];

export function apiPage(): Page {
    const body = html`<h1>The SignLens API</h1>
<p class="lead">The SignLens API explains what a wallet is asked to sign: send a Solana transaction, an Ethereum request or, early, one on Base, and get its explanation as JSON, with a verdict, a summary, the findings and each effect in words. It is the API the SignLens extension uses, open to try with no key and no sign-up. <a href="/for-wallets">What it is for</a>.</p>
<div class="table stack"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Endpoint</th><th scope="col" role="columnheader">Send</th><th scope="col" role="columnheader">Get</th></tr></thead>
<tbody role="rowgroup">
<tr role="row"><td role="cell" data-label="Endpoint"><a href="#explain"><code>POST /v2/explain</code></a></td><td role="cell" data-label="Send">A Solana transaction</td><td role="cell" data-label="Get">Its explanation</td></tr>
<tr role="row"><td role="cell" data-label="Endpoint"><a href="#ethereum"><code>POST /v2/explain/evm</code></a></td><td role="cell" data-label="Send">An Ethereum or Base wallet request</td><td role="cell" data-label="Get">Its explanation</td></tr>
<tr role="row"><td role="cell" data-label="Endpoint"><a href="/policy-check"><code>POST /v2/check</code></a></td><td role="cell" data-label="Send">A Solana transaction and a policy</td><td role="cell" data-label="Get">Allow or deny, with reasons: <a href="/policy-check">the policy check</a></td></tr>
<tr role="row"><td role="cell" data-label="Endpoint"><a href="#status"><code>GET /v1/health</code></a></td><td role="cell" data-label="Send"></td><td role="cell" data-label="Get">The engine and the build that is serving</td></tr>
</tbody></table></div>
<p>The base address is <code>${API}</code>.</p>
<ul class="contents">
<li><a href="#explain">The requests</a><ul><li><a href="#explain">Explain a Solana transaction</a></li><li><a href="#token-accounts">Token accounts you read</a></li><li><a href="#ethereum">Explain an Ethereum or Base request</a></li></ul></li>
<li><a href="#answer">The answers</a><ul><li><a href="#answer">The answer</a></li><li><a href="#types">The document's types</a></li></ul></li>
<li><a href="#limits">Using it</a><ul><li><a href="#limits">Limits</a></li><li><a href="#errors">Errors</a></li><li><a href="#status">What is running</a></li><li><a href="#kept">What is kept</a></li></ul></li>
</ul>
<h2 id="explain">Explain a Solana transaction</h2>
<p><code>POST ${API}/v2/explain</code>, with a JSON body and <code>Content-Type: application/json</code>:</p>
<pre tabindex="0" aria-label="The request">${curl()}</pre>
<p><a href="#answer">What it answers</a>. The request's fields:</p>
<div class="table stack named"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Field</th><th scope="col" role="columnheader">What it is</th></tr></thead>
<tbody role="rowgroup">${FIELDS.map(([name, what]) => html`<tr role="row"><td role="cell" data-label="Field"><code>${name}</code></td><td role="cell" data-label="What it is">${html([what] as unknown as TemplateStringsArray)}</td></tr>`)}</tbody>
</table></div>
<p>The fields that are lists of objects, as they are written:</p>
<pre tabindex="0" aria-label="The other fields of a request">"contacts": [{"name": "Bob", "address": "&lt;address&gt;"}],
"token_hints": [{"mint": "&lt;mint&gt;", "symbol": "HMYD", "decimals": 6}],
"simulation": {
  "failure": null,
  "units": 4200,
  "changes": [
    {"account": "&lt;token account&gt;", "owner": "&lt;its owner&gt;", "mint": "&lt;mint&gt;", "delta": "-996423"},
    {"account": "&lt;wallet&gt;", "mint": null, "delta": "-5000"}
  ]
}</pre>
<p>In <code>simulation</code>, <code>failure</code> is the error, or <code>null</code>; <code>units</code> the compute units used; each <code>delta</code> the account's balance after less before, in base units as a decimal string; and <code>mint</code> is <code>null</code> for SOL.</p>
<p>Every field but <code>transaction</code> is optional. A field the API does not know is an error, so that a misspelt one is not silently dropped. A request is at most 64 KiB.</p>
<h2 id="token-accounts">Token accounts you read</h2>
<p>If you read the transaction's accounts from an RPC, for a simulation or a balance preview, send what you found:</p>
<pre tabindex="0" aria-label="The token accounts field">"token_accounts": {
  "read": [
    { "address": "&lt;a token account&gt;", "mint": "&lt;its mint&gt;" }
  ],
  "unread": []
}</pre>
<dl class="facts">
<dt><code>read</code></dt><dd>Each account that is a token account, of the Token program or of Token-2022, with the mint it holds. At most 256.</dd>
<dt><code>unread</code></dt><dd>Each account you asked for and could not read, at most 256. The engine will try to derive whether any of them is the user's.</dd>
</dl>
<p>Read every account the transaction names, the ones its lookup tables load included; the signers and the programs it calls can be left out. An account that is not a token account goes in neither list.</p>
<p>A mint you send is checked, not trusted: an account is called the user's only when its address follows from the user's address and that mint. The user's accounts of tokens no list names are known as theirs this way too.</p>
<h2 id="ethereum">Explain an Ethereum or Base request</h2>
<p><code>POST ${API}/v2/explain/evm</code>. The body is the request the dapp made to the wallet, as it made it, with what the wallet knows beside it. This one asks the user to sign a permit: a message, which moves nothing when it is signed.</p>
<pre tabindex="0" aria-label="The Ethereum request">${evmCurl()}</pre>
<p>The answer, cut down to its first fields:</p>
<pre tabindex="0" aria-label="The answer to the Ethereum request">${short(asked(ETHEREUM_EXAMPLE).answer, { chain: asked(ETHEREUM_EXAMPLE).answer.chain })}</pre>
<div class="table stack named"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Field</th><th scope="col" role="columnheader">What it is</th></tr></thead>
<tbody role="rowgroup">${EVM_FIELDS.map(([name, what]) => html`<tr role="row"><td role="cell" data-label="Field"><code>${name}</code></td><td role="cell" data-label="What it is">${html([what] as unknown as TemplateStringsArray)}</td></tr>`)}</tbody>
</table></div>
<p>The fields read from the chain, as they are written:</p>
<pre tabindex="0" aria-label="The fields read from the chain">"implementations": {"&lt;proxy&gt;": "&lt;implementation&gt;"},
"facets": {"&lt;diamond&gt;": {"&lt;selector&gt;": "&lt;facet&gt;"}},
"positions": {"&lt;position manager&gt;": {"&lt;number&gt;": ["&lt;lower token address&gt;", "&lt;higher token address&gt;"]}}</pre>
<p>Only <code>method</code> and <code>params</code> are required, and a field the API does not know is an error, as for a Solana transaction. The answer is the same document as for Solana, with <code>"chain"</code> set to <code>eip155:1</code> for Ethereum or <code>eip155:8453</code> for Base.</p>
<dl class="facts">
<dt>Signatures</dt><dd><code>personal_sign</code> and <code>eth_signTypedData_v4</code>: a text, a Sign-In with Ethereum message with its site checked against <code>origin</code>, token permits, Permit2 allowances and transfers, UniswapX and Seaport orders, Safe transactions, and authorizations on Morpho.</dd>
<dt>Transactions</dt><dd><code>eth_sendTransaction</code>: a send of ETH; a token's or an NFT's transfer or approval; wrapping ETH; swaps, liquidity, lending, savings, staking, bridges and NFT orders at the apps SignLens has reviewed: <a href="/supported#ethereum">the list</a>.</dd>
<dt>Everything else</dt><dd>Answered <code>200</code> with a verdict of <code>block</code>, or of <code>warn</code> for a call shown in the words its app publishes for it. A method that signs or sends nothing is an error with <code>400</code>.</dd>
</dl>
<h2 id="answer">The answer</h2>
<p>A document with <code>"schema": "signlens-explanation/2"</code>, cut down here to its first fields:</p>
<pre tabindex="0" aria-label="The answer">${answer()}</pre>
<details class="full"><summary>The whole answer to the Solana request above</summary><pre tabindex="0" aria-label="The whole answer">${wholeAnswer()}</pre></details>
<dl class="facts">
<dt><code>verdict</code></dt><dd><code>ok</code>, <code>warn</code> or <code>block</code>, from the most severe finding: <code>ok</code> with nothing above <code>info</code>, <code>warn</code> with a <code>warning</code> or a <code>high</code> finding, <code>block</code> with a <code>critical</code> one. An instruction the engine cannot explain, such as one of a program it has no description of, is a <code>critical</code> finding.</dd>
<dt><code>summary</code></dt><dd>One line saying what the transaction does.</dd>
<dt><code>findings</code></dt><dd>What the user should read before signing, each with a stable <code>code</code> and a <code>severity</code>: <code>critical</code>, <code>high</code>, <code>warning</code> or <code>info</code>. <a href="/finding-codes">Every code, with its severities and what it means</a>.</dd>
<dt><code>effects</code></dt><dd>What the transaction does, as sentences and as values: what is sent, received, approved, created, closed or handed over.</dd>
<dt><code>actions</code>, <code>sections</code></dt><dd>Each instruction decoded, with its program and fields, then the signers, the fee and how long the signature stays valid.</dd>
<dt><code>locale</code></dt><dd>The language the document is worded in, and how many messages fell back to English.</dd>
<dt><code>raw.digest</code></dt><dd>The SHA-256 of the message that was explained, to check that the answer is about the bytes you sent.</dd>
</dl>
<p>Each message has its <code>text</code> and its <code>parts</code>, in which an amount, a token or an address is a value of its own, so that a wallet can draw it its own way.</p>
<h2 id="limits">Limits</h2>
<ul>
<li>Ten explanations a minute for each client IP address, Solana and Ethereum together. Past that the answer is <code>429</code> with <code>Retry-After</code>. On a <code>429</code> or a <code>503</code>, wait the seconds <code>Retry-After</code> names, then send the same request again: a <code>429</code> names the wait until the limit admits the next request, a <code>503</code> names one second. Until an answer comes the client has no explanation. For more, write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</li>
<li>The API answers no cross-origin request from a web page's script: call it from your server, your app, or an extension's background.</li>
<li>A <code>POST</code> must say <code>Content-Type: application/json</code>, or it is refused with <code>415</code>.</li>
<li>This is a beta. A client must treat anything but a <code>200</code> as "no explanation", never as a pass.</li>
</ul>
<h2 id="errors">Errors</h2>
<p>An error is <code>{"schema": "signlens-api-error/1", "error": {"code": "…", "message": "…"}}</code>. Act on the <code>code</code>; the <code>message</code> is written to be shown.</p>
<div class="table stack"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Status</th><th scope="col" role="columnheader">Code</th><th scope="col" role="columnheader">When</th></tr></thead>
<tbody role="rowgroup">${ERRORS.map(([status, code, when]) => html`<tr role="row"><td role="cell" data-label="Status">${status}</td><td role="cell" data-label="Code"><code>${code}</code></td><td role="cell" data-label="When">${html([when] as unknown as TemplateStringsArray)}</td></tr>`)}</tbody>
</table></div>
<h2 id="types">The document's types</h2>
<p>Everything a renderer has to handle in <code>signlens-explanation/2</code>. A <b>message</b> is <code>{id, parts, text}</code>: <code>id</code> names it, or is <code>null</code>; <code>text</code> is the parts joined. A <b>value</b>, an effect, a section's <code>kind</code> and a lifetime are <code>{"type": "…", "value": …}</code>, with no <code>value</code> where the type carries none. An <b>address</b> and an <b>amount</b> are the objects of the value table, wherever a field holds one. A <code>trust</code> or a <code>label_trust</code> is <code>"fact"</code>, <code>"verified"</code> or <code>"claimed"</code>. A field that has nothing is <code>null</code>.</p>
<h3 id="types-document">The document</h3>
${pairs('Field', 'What it holds', DOCUMENT)}
<h3 id="types-parts">A message's parts</h3>
${pairs('Part', 'What it is', PARTS)}
<h3 id="types-values">Values</h3>
${pairs('Type', 'Its value', VALUES)}
<h3 id="types-effects">Effects</h3>
${pairs('Type', 'Its value', EFFECTS)}
<h3 id="types-sections">Sections</h3>
${pairs('Type', 'What it holds', SECTIONS)}
<p>The name <code>signlens-explanation/2</code> changes only when the shape changes incompatibly. A new <code>type</code>, a new optional field and a new finding code come under the same name: keep a default for a <code>type</code> you do not know, which an effect's <code>message</code> and a part's <code>text</code> give you, and draw a finding you do not know by its <code>severity</code>. Code that decides something keys on a finding's <code>code</code> or a message's <code>id</code>, never on the words, which change with the language.</p>
<h2 id="status">What is running</h2>
<p><code>GET ${API}/v1/health</code> answers the engine's version, the build, how many programs its descriptions cover and the languages it carries.</p>
<h2 id="kept">What is kept</h2>
<p>For each request the API logs the time, the verdict, the finding codes, the program names and a hash of the transaction's message, not the transaction. <a href="/privacy">The privacy page</a> has the rest.</p>`;
    return {
        path: '/api',
        title: 'The SignLens API: explain a Solana or Ethereum request',
        description:
            'POST a Solana transaction or an Ethereum request, get its explanation as JSON: verdict, summary, findings, effects. Free to try, no key. Fields and limits.',
        updated: UPDATED,
        section: 'wallets',
        body,
    };
}

/** The chains of the list, in the order and under the names the page gives them. */
const CODE_CHAINS: [Chain, string, string][] = [
    ['solana', 'solana', 'Solana'],
    ['evm', 'ethereum', 'Ethereum and Base'],
];

/** The id a row is linked by: the code, after `evm-` in the second table, since some codes are in both. */
function rowId(chain: Chain, code: string): string {
    return chain === 'evm' ? `evm-${code}` : code;
}

/** The letters the codes of one chain begin with, each a link to its first row. */
function letters(chain: Chain, codes: FindingCode[]): Html {
    const first = codes.filter(({ code }, i) => code[0] !== codes[i - 1]?.code[0]);
    return html`<p class="letters">${first.map(({ code }) => html`<a href="#${rowId(chain, code)}">${code[0]}</a> `)}</p>`;
}

/** The rows of one chain. */
function codeRows(chain: Chain, codes: FindingCode[]): Html[] {
    return codes.map(
        ({ code, severities, meaning }) =>
            html`<tr role="row" id="${rowId(chain, code)}"><td role="cell" data-label="Code"><code>${code}</code></td><td role="cell" data-label="Severity">${severities.join(', ')}</td><td role="cell" data-label="Meaning">${meaning}</td></tr>`,
    );
}

export function findingCodesPage(): Page {
    const { codes, copied, engine } = findingCodes();
    const of = (chain: Chain): FindingCode[] => codes.filter((entry) => entry.chains.includes(chain));
    const both = codes.filter(({ chains }) => chains.length > 1).length;
    const body = html`<h1>SignLens finding codes</h1>
<p class="lead">Every finding in <a href="/api#answer">an explanation</a> has a stable <code>code</code>. These are the ${String(codes.length)} codes the SignLens engine raises: ${String(of('solana').length)} on Solana and ${String(of('evm').length)} on Ethereum and Base, ${String(both)} of them on both, each with the severities it can take and what it means. A wallet draws a finding from its <code>code</code> and its <code>severity</code>, and shows its <code>message</code>, which the engine words for the transaction at hand.</p>
<p>Jump to: ${CODE_CHAINS.map(([chain, id, name]) => html`<a href="#${id}">${name}, ${String(of(chain).length)} codes</a> · `)}<a href="/finding-codes.json">the list as JSON</a></p>
<p>Building an agent? <a href="/policy-check">The policy check</a> gives these codes in its reasons.</p>
<p>The list is the engine's own, taken on ${day(copied)} from build <code>${engine}</code>. A build is one state of the engine and its descriptions; <code>GET ${API}/v1/health</code> names the build that is serving, and <a href="/coverage">the coverage figure</a> names the build it was measured on, on the day it was measured. The same list as JSON, <code>signlens-finding-codes/1</code>: <a href="/finding-codes.json">finding-codes.json</a>.</p>
<h2 id="severity">Severity and the verdict</h2>
<p>A finding is <code>info</code>, <code>warning</code>, <code>high</code> or <code>critical</code>, and the verdict follows the most severe one: <code>ok</code> with nothing above <code>info</code>, <code>warn</code> with a <code>warning</code> or a <code>high</code> finding, <code>block</code> with a <code>critical</code> one. An instruction the engine cannot explain, such as one of a program it has no description of, is a <code>critical</code> finding, so it blocks. A code that lists more than one severity takes the one the transaction calls for. <a href="/policy-check">The policy check</a> denies on a <code>high</code> or <code>critical</code> finding unless a switch of the policy permits it.</p>
${CODE_CHAINS.map(
    ([chain, id, name]) => html`<h2 id="${id}">${name}</h2>
${letters(chain, of(chain))}
<div class="table stack plain"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Code</th><th scope="col" role="columnheader">Severity</th><th scope="col" role="columnheader">Meaning</th></tr></thead>
<tbody role="rowgroup">${codeRows(chain, of(chain))}</tbody>
</table></div>`,
)}
<p>The codes are a contract: a code keeps its meaning, and new ones are added as the engine learns new programs and new findings. Draw a code you do not know by its <code>severity</code>.</p>`;
    return {
        path: '/finding-codes',
        title: 'SignLens finding codes: every code, severity and meaning',
        description: `The ${String(codes.length)} finding codes of a SignLens explanation, on Solana and on Ethereum and Base: each code, the severities it takes and what it means.`,
        updated: copied,
        under: '/api',
        section: 'wallets',
        body,
    };
}
