// How SignLens works, what clear signing is, how SignLens compares, and the
// questions people ask.

import { COVERAGE, measuredOrEdited } from '../coverage.ts';
import { requestDiagram } from '../diagrams.ts';
import { VERIFIED_BADGE } from '../explanation.ts';
import { type Html, html } from '../html.ts';
import { article, type Page, published } from '../page.ts';
import { shown } from '../shown.ts';
import { API, CONTACT_EMAIL, REPOSITORY, SECURITY_EMAIL } from '../site.ts';

export function howItWorksPage(): Page {
    const body = html`<h1>How SignLens works</h1>
<p class="lead">SignLens sits between a dapp and your wallet. Dapps see it as one more wallet to connect, through <a href="https://github.com/anza-xyz/wallet-standard">the standard</a> they use to find wallets in the browser, but it holds no keys: a dapp sends it what it wants signed, SignLens explains it in its own window, and once you say so the request goes unchanged to the wallet you actually sign with.</p>
<p>That is <a href="/clear-signing">clear signing</a>, for whichever Solana or Ethereum wallet you use: you read what a transaction does, in words, before your wallet signs it, rather than a hash or a site's description of it.</p>
${requestDiagram()}
<h2>What happens when a dapp asks you to sign</h2>
<ol class="steps">
<li><h3>You connect "SignLens" in the dapp</h3><p>SignLens connects, in turn, to your own wallet in the same page: Phantom, Backpack, Solflare or another Solana wallet.</p></li>
<li><h3>The dapp asks for a signature</h3><p>SignLens keeps its own copy of the transaction, fetches the extra addresses it refers to from a Solana node (the RPC in the settings), simulates it there, and asks SignLens's server to explain it.</p><p>When the explanation names accounts that would explain more, such as the proposal a multisig approval or a DAO vote refers to, SignLens reads them from the same node and asks again.</p></li>
<li><h3>The window opens before your wallet does</h3><p>The verdict and a one-line summary at the top, or, when the transaction does several things, how many, with each on a line of its own; the findings; what the transaction does to you, as a list; each instruction with its fields; and the engine's full text.</p>
<p class="shot"><picture><source media="(prefers-color-scheme: dark)" srcset="/images/window-dark.webp"><img src="/images/window-light.webp" width="440" height="575" alt="The SignLens window on a USDC transfer on a durable nonce: a high finding that the signature has no time limit, what the transaction does, the simulated outcome, and Reject and Continue to Phantom"></picture></p></li>
<li><h3>You decide</h3><p>Reject, and the dapp is told you refused. Continue, and the exact bytes SignLens explained go to the wallet the window names, which asks you as usual.</p><p>A page that changes its transaction afterwards changes nothing, and if you choose another wallet in the settings meanwhile, nothing is signed. The popup lists the requests and what became of each.</p>
<p class="shot"><picture><source media="(prefers-color-scheme: dark)" srcset="/images/popup-dark.webp"><img src="/images/popup-light.webp" width="360" height="392" loading="lazy" alt="The SignLens popup: the API ready, explaining in English and Simplified Chinese, and three requests, a warning passed on, an OK swap passed on, and a blocked swap rejected"></picture></p></li>
</ol>
<h2 id="verdict">The verdict</h2>
<ul>
<li><b class="badge verdict-ok">OK</b>: nothing beyond notes.</li>
<li><b class="badge verdict-warn">Warning</b>: findings to read before you approve, shown first.</li>
<li><b class="badge verdict-block">Blocked</b>: a Critical finding. That is something that normally costs funds or control, or an instruction SignLens cannot explain, such as one of an <a href="/warnings/unknown-program">unknown program</a>. SignLens refuses it unless you choose "Continue anyway" and confirm. <a href="/warnings/unknown-program#what-to-do">What to do when the program is unknown</a>.</li>
<li><b class="badge verdict-block">Error</b>: no explanation, because the API was away or refused. Nothing is known about the transaction, so it is treated as blocked, never as a pass. "Try again" asks once more while the request waits.</li>
</ul>
<p id="severity">The verdict follows the most severe finding. Each finding is marked Info, Warning, High or Critical. With nothing above Info the verdict is OK; a Warning or a High finding makes it Warning; a Critical finding makes it Blocked. An instruction SignLens cannot explain is itself a Critical finding. An <a href="/warnings/unlimited-token-approval">unlimited approval</a> is a High finding, so its verdict is Warning; an <a href="/warnings/token-account-owner-change">owner change</a> is Critical, so it is Blocked. <a href="/finding-codes">Every finding's code and severity</a>.</p>
<h2>Where the words come from</h2>
<p>Each program SignLens explains has a reviewed description of its instructions, checked against real mainnet transactions. The badge marks a token or an account SignLens knows by its address, from a verified token list or by deriving it, not by the name it gives itself. The engine words every sentence, in English, or in Simplified Chinese, reviewed by a native speaker, when your browser asks for it. A simulation is a claim by the Solana node that ran it: SignLens holds it against the decoded instructions, and more leaving than they state is a finding.</p>
<h2>What runs where</h2>
<p>Everything that runs in your browser is open source, TypeScript compiled file for file with no bundler, and each release is built reproducibly, with its checksums and a build attestation (<a href="${REPOSITORY}">the source</a>). In this beta the explanation itself is computed on SignLens's server, which logs the verdict, the finding codes and a hash of the transaction, not the transaction itself; <a href="/privacy">the privacy page</a> lists everything it logs.</p>
<h2 id="ethereum">On Ethereum, and early on Base</h2>
<p>SignLens appears in an Ethereum dapp's wallet list too, beside MetaMask or Rabby: it announces itself to dapps as wallets do (<a href="https://eips.ethereum.org/EIPS/eip-6963">EIP-6963</a>). Pick it there, and what the dapp asks to be signed is explained before it reaches your wallet, as on Solana, then passed on unchanged. Everything that does not sign, such as reading the chain, your accounts or switching chains, goes straight to your wallet.</p>
<p>Requests go to the wallet chosen under "Pass Ethereum requests to" in the settings, which lists the Ethereum wallets of the page in the current tab. With none chosen, SignLens takes the wallet chosen for Solana if the page has it as an Ethereum wallet too (Backpack and Phantom are both), else the only Ethereum wallet the page has; with several, the first connect asks you which and keeps the answer. The window always says "Continue to" the wallet that will sign. If the wallet you chose for Solana is Phantom or Backpack and you sign on Ethereum with another wallet, such as MetaMask, choose that wallet under "Pass Ethereum requests to".</p>
<p>For an upgradeable contract, SignLens checks which code it currently runs and blocks the call if that is not the code it reviewed. <a href="/supported#ethereum">What it explains on Ethereum and Base</a>.</p>
<h2>Watch-only mode</h2>
<p>SignLens can also connect as any address you give it, with no wallet behind it: it explains what a dapp asks that address to sign, and refuses every request. Useful for checking a dapp before you connect a real wallet.</p>
<h2 id="reading">Reading an explanation</h2>
<p>Every explanation on this site is what the SignLens window shows for a transaction, recorded from the engine's answer. One of them, a liquidity position opened on Raydium, with what its marks mean below it:</p>
${shown('raydium-clmm-open-position')}
<dl class="facts">
<dt>The verdict and the summary</dt>
<dd>OK, Warning or Blocked (<a href="#verdict">what each means</a>), then one line saying what the transaction does, or, when it does several things, how many, with each on a line below.</dd>
<dt>Findings</dt>
<dd>What to read before you approve. Critical blocks the request; High and Warning are to read first; Info is for information.</dd>
<dt>What this does</dt>
<dd>The transaction's effects, as sentences: what is sent, received, approved, created, closed or handed over, and by whom. "You" and "Your wallet" are the signer, and accounts SignLens can prove are the signer's are named so.</dd>
<dt>The badge ${VERIFIED_BADGE}</dt>
<dd>A check in a ring after a name or an amount: SignLens knows the token or account by its address, from a verified token list or by deriving it, not by the name it gives itself. It is drawn, not written, so no token's name can carry it.</dd>
<dt>"(claimed, unverified)"</dt>
<dd>A name or a number SignLens could not check: what a token calls itself, or what an RPC reported.</dd>
<dt>"per your RPC"</dt>
<dd>Words taken from an account your RPC returned, such as the option a DAO vote picks or the steps of a multisig proposal. SignLens checks the account is the one the transaction names and decodes as it should, but cannot check that the RPC told the truth; what it says never lowers a finding.</dd>
<dt>"≥" and "≤"</dt>
<dd>At least and at most. Many amounts are only set when the transaction runs: a swap receives at least its minimum, a deposit takes at most what you allowed. SignLens shows the bound the signed transaction guarantees.</dd>
<dt>"UNLIMITED" and "NO TIME LIMIT"</dt>
<dd>An approval of the largest amount there is, and a signature that stays valid until its nonce account is advanced (a <a href="/warnings/durable-nonce">durable nonce</a>).</dd>
<dt>"raw units"</dt>
<dd>An amount of a token whose decimals SignLens does not know, in the token's smallest units: 1,000,000 raw units of a token with six decimals is 1.</dd>
<dt>Short addresses</dt>
<dd>The first and last four characters of an address, such as <code>Ffz5…piwg</code>; hover it for the whole address, or open the full text. Scammers make addresses that share those characters with one you use (<a href="/warnings/address-poisoning">address poisoning</a>), and SignLens flags one that shares them with yours or a contact's.</dd>
<dt>The full text</dt>
<dd>Everything the engine printed: each instruction with its fields, the signers, the fee, and how long the signature stays valid.</dd>
<dt>The line under it</dt>
<dd>Where the transaction comes from (a mainnet transaction, linked to an explorer, or one built to show a case), who it was explained for, and by which engine, on which day.</dd>
</dl>`;
    return {
        path: '/how-it-works',
        title: 'How SignLens works: clear signing on Solana and Ethereum',
        description:
            'Dapps connect SignLens like a wallet, but it holds no keys: it explains each request in its own window, then passes it unchanged to your real wallet.',
        updated: '2026-12-28',
        contents: true,
        body,
    };
}

export function clearSigningPage(): Page {
    const h1 = 'Clear signing and blind signing on Solana';
    const updated = measuredOrEdited('2026-12-28');
    const body = html`<h1>${h1}</h1>
${published('2026-10-28', updated)}
<p class="lead">Clear signing means seeing what a transaction will actually do, in plain words decoded from the bytes you are about to sign, before you approve it. You read the action itself: deposit 4,635 USDC into Kamino Lend as collateral, let this key spend your USDC, or make that key the owner of this account. Blind signing is approving a transaction you cannot read: you see a hash on a hardware wallet's screen, or you trust the dapp to tell the truth about what its bytes do. Most Solana wallets show something in between: the balance changes a transaction would cause. The costliest attacks change no balance when you sign them.</p>
<h2 id="today">What signing looks like on Solana today</h2>
<dl class="facts">
<dt>On a hardware wallet</dt>
<dd>Since 16 November 2026, Ledger's Solana app, from version 1.17.0, shows in words the transactions of the programs Ledger has reviewed, starting with Jupiter and Kamino; its announcement also names the OKX DEX router and DFlow. It adds instructions up into what they do together: opening a long on Jupiter's perpetuals is eight instructions and one intent. If any instruction has no reviewed description, the whole transaction "falls back to blind signing with a warning", and signing blind needs the app's blind-signing setting, which every firmware or app update turns off again (Solflare's guide). Ledger names no wallet it works in: it is live in the app "and the DMK", the kit a wallet uses to talk to the device, so what your Ledger shows also depends on the wallet you connect it through.</dd>
<dt>In a software wallet</dt>
<dd>Phantom, Backpack, Solflare and other wallets simulate the transaction and show the balance changes it would cause, with warnings for some known dangers. That shows how much leaves your wallet, not why: a lending deposit, a liquidity position and a wallet drain can all produce the same balance preview. When the simulation fails, the wallets' own help pages say the transaction may succeed anyway.</dd>
<dt>In the dapp</dt>
<dd>The dapp builds the bytes and describes them: a button that says Claim, Swap or Sign in. That description is what an attacker who controls the page gets to write. In February 2025, on Ethereum, Bybit's signers saw a routine transfer from cold storage in an interface attackers had altered, and signed a change to their multisig's own logic: about $1.5 billion (<a href="/incidents/blind-signing">what they saw, and what they signed</a>).</dd>
</dl>
<h2 id="why">Why it matters on Solana</h2>
<p>The transactions that cost the most move nothing when you sign them: they hand over the right to take it later. A balance preview shows no change, and a hardware wallet in blind-signing mode shows nothing it can read.</p>
<ul>
<li><a href="/warnings/token-account-owner-change">Owner changes</a> hand a token account to a new owner (the token program's SetAuthority), or the whole wallet to a program (the system program's Assign). In one academic study of Solana phishing (SolPhishHunter, 2025), owner transfers were 2,171 of 8,058 phishing transactions but 73.85% of the $1.1 million in losses it measured. In November 2025 a victim lost over $3 million after a preview that "showed no fund changes" (<a href="/incidents/owner-change-phishing-2025">the case</a>).</li>
<li><a href="/warnings/unlimited-token-approval">Unlimited approvals</a> let another key spend from one of your token accounts at any time, up to the largest amount there is. The same victim's transactions approved it on eight token accounts.</li>
<li><a href="/warnings/durable-nonce">Durable nonces</a> make a signature that never expires. Two members of Drift's multisig each signed one, and on 1 April 2026 the attacker who held them took control of the protocol; between $270 and $286 million left it (<a href="/incidents/drift-2026">the two signatures</a>).</li>
<li><a href="/warnings/multisig-approval">Multisig approvals</a> sign a reference to a proposal stored on chain, not what it does, so no wallet can show it from the bytes alone.</li>
</ul>
<h2 id="example">What clear signing shows</h2>
<p>Take a real deposit into Kamino Lend. A balance preview shows only 4,635.28675 USDC leaving the wallet. SignLens decodes its instructions and shows that it deposits the USDC into Kamino Lend as collateral:</p>
${shown('kamino-lend-deposit')}
<p>Three things make that possible: a description of each program's instructions, from a source you can trust, to decode the bytes into what they do; names checked by address, so that a token called USDC is Circle's USDC, not a token that copied its name (<a href="/how-it-works#reading">the verified badge</a>); and decoding the bytes that will be signed, not what the dapp says they are. It is not a defence against everything: a compromised computer can show anything, and a stolen key needs no signature.</p>
<h2 id="srfc-39">sRFC 39 and sRFC 41: standards for clear signing on Solana</h2>
<p>On 27 October 2025 a draft, sRFC 39 "Solana Clear Sign", was opened in the Solana Foundation's repository of standards proposals. Its starting point: the interface descriptions programs publish, their IDLs, "provide no guidance on how to present transaction data to users", so users "must blindly sign transactions, a process prone to error and misunderstanding, which often leads to loss of funds."</p>
<p>It proposes that each program's IDL carry display rules: an intent for each instruction, such as "Transfer 10 wSOL to toly.sol.", labels for its accounts and arguments, and how to format amounts, dates and durations. Wallets would fetch them with the IDL; hardware wallets would carry them in their firmware or be given them while signing, and must be able to show the intent from the IDL and the instruction data alone.</p>
<p>The open question is trust. An IDL is written by the program's own authors, and a drainer can describe its program as harmless: replies in the discussion propose curated lists of trusted programs, and verified builds to establish where an IDL comes from. Ledger, for now, is the curator: "Until dapp developers publish this metadata themselves, the Ledger curated registry carries it", and each description it sends the device is signed by Ledger. On 29 May 2026 Ledger proposed sRFC 41, which follows value from one instruction to the next to state what a whole transaction does; its clear signing reads both. As of November 2026 sRFC 39 is still a draft. On Ethereum the equivalent is ERC-7730, the clear-signing standard Ledger started and handed to the Ethereum Foundation on 12 May 2026.</p>
<h2 id="now">Clear signing on Solana now</h2>
<p>Ledger is one of the first to read display rules like sRFC 39's, on the device's own screen, for the programs it has reviewed. Trezor shows Solana's own programs in words, and no app (<a href="/coverage#wallets">the wallets compared</a>). For the rest, clear signing on Solana means decoding a transaction before your wallet asks you to sign it. That is what SignLens does: dapps connect it like a wallet, and it explains each transaction in its own window, from a reviewed description of each program it knows, then passes it on unchanged to your wallet (<a href="/how-it-works">how it works</a>). A program it has no description of is not guessed at: the request is <a href="/warnings/unknown-program">blocked</a>. It is free, works in front of Phantom, Backpack, Solflare and other Solana wallets, and runs in Chrome, Brave, Edge and Firefox on a computer. <a href="/compare">How it compares</a> with wallet previews, scam lists, explorers and hardware wallets.</p>
<p>How far each reaches can be measured. On ${COVERAGE.date}, of ${COVERAGE.sample} transactions ordinary users signed, the programs with display rules on chain covered at most ${COVERAGE.srfc39.share}, the programs Ledger lists at most ${COVERAGE.ledger.share}, and SignLens fully explained ${COVERAGE.share}: <a href="/coverage">the measurement and its limits</a>.</p>
<p>With a Ledger, the two work together. SignLens explains the transaction in its window before your wallet sees it, and blocks a program it has no description of rather than letting it be signed blind; the Ledger then shows, on a screen the computer cannot change, what it has a reviewed description of.</p>
<h2 id="before-you-sign">What to do before you sign</h2>
<p>With SignLens or without it, and whichever wallet you use:</p>
<ul>
<li>Reject a transaction that hands over an account or approves an unlimited amount, unless you know why it needs to.</li>
<li>Sign a transaction that never expires only when you meant to sign something to be sent later, and you know who will hold it.</li>
<li>On a Ledger, update the Solana app to version 1.17.0 or later, so that the programs Ledger has reviewed are shown in words, and turn blind signing on only for the dapp that needs it, and off again afterwards, as Solflare's guide advises.</li>
<li>For a large transaction, check what it does somewhere other than the page asking you to sign it.</li>
</ul>`;
    return {
        path: '/clear-signing',
        title: 'Clear signing on Solana: what it is and why it matters',
        description:
            "Clear signing shows what a Solana transaction does, in words, before you sign it. Blind signing on Solana today, Ledger's clear signing, and sRFC 39.",
        updated,
        body,
        sources: [
            ['sRFC 39: Solana Clear Sign (draft, Solana Foundation)', 'https://github.com/solana-foundation/SRFCs/discussions/4'],
            [
                'sRFC 41: Solana Clear Sign Meta-Intents Extension (proposed by Ledger)',
                'https://github.com/solana-foundation/SRFCs/discussions/12',
            ],
            [
                'Ledger: Solana clear signing, from multiple instructions to one intent (16 November 2026)',
                'https://www.ledger.com/blog-solana-clear-signing',
            ],
            [
                'Solflare: import your Ledger device (blind signing)',
                'https://docs.solflare.com/solflare/onboarding/web-app-and-extension/import-your-ledger-device',
            ],
            ['Ledger: Clear Signing and ERC-7730', 'https://developers.ledger.com/docs/clear-signing/overview'],
            ['Jupiter Wallet: security ("Approval previews estimate balance changes")', 'https://jup.ag/wallet/security'],
            ['Solflare: why did my transaction fail', 'https://help.solflare.com/en/articles/9263757-why-did-my-transaction-fail'],
            ['SolPhishHunter: phishing on Solana (arXiv, 2025)', 'https://arxiv.org/html/2505.04094v1'],
            [
                'SlowMist: wallet owner permissions altered (2025)',
                'https://slowmist.medium.com/beware-of-solana-phishing-attacks-wallet-owner-permissions-may-be-altered-708bbb30518e',
            ],
            ['Chainalysis: lessons from the Drift hack', 'https://www.chainalysis.com/blog/lessons-from-the-drift-hack/'],
            [
                'NCC Group: technical analysis of the Bybit hack',
                'https://www.nccgroup.com/research/in-depth-technical-analysis-of-the-bybit-hack/',
            ],
        ],
        jsonLd: article(h1, '2026-10-28', updated),
    };
}

export function comparePage(): Page {
    const body = html`<h1>SignLens compared with wallet previews, scam lists and explorers</h1>
<p class="lead">Solana wallets already show you something before you sign: the balance changes a simulation estimates, and warnings for some known dangers. SignLens adds what a transaction is for, read from its instructions, and checks what it reads. It works alongside your wallet's own checks, not instead of them.</p>
<div class="table stack"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Tool</th><th scope="col" role="columnheader">When</th><th scope="col" role="columnheader">What it shows</th><th scope="col" role="columnheader">What it misses</th></tr></thead>
<tbody role="rowgroup">
<tr role="row"><td role="cell" data-label="Tool"><b>SignLens</b></td><td role="cell" data-label="When">When you sign, before your wallet asks</td><td role="cell" data-label="What it shows">What each instruction does, in words, with findings and verified token and account names</td><td role="cell" data-label="What it misses">Programs it has no reviewed description of, which it blocks. In <a href="/coverage">a sample of ordinary users' transactions</a>, ${COVERAGE.unexplained} of ${COVERAGE.sample} were not fully explained; the extension runs in desktop browsers, not on phones</td></tr>
<tr role="row"><td role="cell" data-label="Tool">Wallet balance preview (Phantom, Backpack, Solflare, Jupiter Wallet)</td><td role="cell" data-label="When">When you sign</td><td role="cell" data-label="What it shows">The balance changes a simulation estimates, and warnings for some known dangers</td><td role="cell" data-label="What it misses">Often what a transaction is for; owner changes and approvals beyond the cases their warnings cover; little when the simulation fails</td></tr>
<tr role="row"><td role="cell" data-label="Tool">Scam lists (in wallets, and extensions such as Scam Sniffer)</td><td role="cell" data-label="When">When you browse or sign</td><td role="cell" data-label="What it shows">Whether a site or address is already known to be malicious</td><td role="cell" data-label="What it misses">What nobody has reported yet; legitimate dapps are sometimes flagged too</td></tr>
<tr role="row"><td role="cell" data-label="Tool">Explorers (Solana Explorer, Solscan)</td><td role="cell" data-label="When">Mostly after the transaction lands</td><td role="cell" data-label="What it shows">Every instruction, decoded</td><td role="cell" data-label="What it misses">Once it has landed it is too late, and inspecting one before means copying it out of the dapp</td></tr>
<tr role="row"><td role="cell" data-label="Tool">Hardware clear signing (Ledger)</td><td role="cell" data-label="When">On the device</td><td role="cell" data-label="What it shows">Since November 2026, the transactions of the programs Ledger has reviewed, such as Jupiter's and Kamino's, in words, on the device's own screen</td><td role="cell" data-label="What it misses">A transaction with any instruction it has no reviewed description of, which falls back to blind signing: on ${COVERAGE.date} its listed programs covered at most ${COVERAGE.ledger.share} of the same sample (<a href="/coverage">the measurement</a>); it needs Solana app 1.17.0 or later and a wallet that supports it</td></tr>
</tbody></table></div>
<h2>Why a balance preview is not enough</h2>
<p>A preview simulates the transaction and shows how your balances would change. That says how much, not what for: a deposit, a liquidity position and a drain can show the same line. And the transactions that hand over control (an <a href="/warnings/token-account-owner-change">owner change</a>, an <a href="/warnings/unlimited-token-approval">unlimited approval</a>, a <a href="/warnings/durable-nonce">signature that never expires</a>) move nothing when you sign them. Wallets add warnings for some of these, and when the simulation fails their own help pages say the transaction may succeed anyway.</p>
<h2>Why a scam list is not enough</h2>
<p>A list catches what someone has already reported. A drainer site launched an hour ago is on no list, and a legitimate new dapp can be on one by mistake. SignLens does not judge the site: it reads what the transaction would do.</p>
<h2>Other wallets</h2>
<p><a href="/coverage#wallets">Which wallets explain a transaction in words, on Solana and on Ethereum</a>: counted on the same transactions.</p>`;
    return {
        path: '/compare',
        title: 'SignLens vs wallet previews, scam lists and explorers',
        description:
            'How SignLens compares with Solana wallet balance previews, scam blocklists, explorers and hardware clear signing, and why it works alongside them.',
        updated: measuredOrEdited('2026-12-28'),
        body,
        sources: [
            ['Phantom: security at Phantom', 'https://phantom.com/learn/blog/security-at-phantom'],
            ['Jupiter Wallet: security ("Approval previews estimate balance changes")', 'https://jup.ag/wallet/security'],
            ['Solflare: why did my transaction fail', 'https://help.solflare.com/en/articles/9263757-why-did-my-transaction-fail'],
            [
                'Ledger: Solana clear signing, from multiple instructions to one intent (16 November 2026)',
                'https://www.ledger.com/blog-solana-clear-signing',
            ],
        ],
    };
}

/** The questions, by what they are about; each has an id to be linked by, which stays when its words change. */
const FAQ: { id: string; name: string; questions: [string, string, string | Html][] }[] = [
    {
        id: 'basics',
        name: 'The basics',
        questions: [
            [
                'what',
                'What is SignLens?',
                'A free browser extension for Chrome, Brave, Edge and Firefox that explains, in plain words, each Solana transaction a dapp asks you to sign, before your wallet signs it, and warns about what a balance preview cannot show. It explains requests on Ethereum too and, early, on Base.',
            ],
            ['cost', 'Does it cost anything?', 'No. The extension is free, and open source under the Apache 2.0 licence.'],
            ['phone', 'Does it work on my phone?', 'No. It is an extension for desktop Chrome, Brave, Edge and Firefox.'],
            [
                'chains',
                'Which chains?',
                html`Solana mainnet, Ethereum mainnet and, early, Base. On Ethereum and Base it explains the common requests: messages and sign-ins, permits, sends and approvals, orders, and swaps, lending and liquidity on the apps it has reviewed. <a href="/supported#ethereum">The list</a>.`,
            ],
            [
                'language',
                'Is SignLens in my language?',
                'The extension and its explanations are in English and in Simplified Chinese, reviewed in full by a native speaker. SignLens uses Chinese when your browser asks for it, and English otherwise, unless you choose one under "Language" on the setup page or at the top of the settings in the popup. An explanation in Chinese has a "Show in English" button, to read it against the English.',
            ],
            [
                'who',
                'Who makes SignLens?',
                html`SignLens is built and operated by Boris Onchev, a software engineer with more than ten years of experience, whose work includes a fork of the Trezor firmware and an app for Ledger devices. Write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>, or see <a href="https://github.com/OBorce">github.com/OBorce</a>.`,
            ],
        ],
    },
    {
        id: 'wallets',
        name: 'Wallets and compatibility',
        questions: [
            [
                'wallet',
                'Is SignLens a wallet? Do I have to move my funds?',
                'No. SignLens holds no keys and signs nothing. It sits in front of the wallet you already use, and passes each request on to it unchanged once you say so. Your funds stay where they are.',
            ],
            [
                'which-wallets',
                'Which wallets does it work with?',
                'Phantom, Backpack, Solflare and the other Solana wallets dapps can connect to in the browser. In an Ethereum dapp, SignLens is in the wallet list beside MetaMask or Rabby and passes each request to the Ethereum wallet you chose; Backpack and Phantom are Ethereum wallets too.',
            ],
            [
                'ledger',
                'Does SignLens work with a Ledger or another hardware wallet?',
                html`Yes, through the browser wallet your Ledger is connected to, such as Phantom, Backpack or Solflare. SignLens explains the transaction in its own window, then passes it to that wallet, which sends it to the Ledger to sign. Since November 2026 a Ledger with Solana app 1.17.0 or later can show in words the transactions of the programs Ledger has reviewed, such as Jupiter's and Kamino's, if the wallet it is connected through supports it; anything else it signs blind, with blind signing on (<a href="/clear-signing#today">what signing looks like today</a>). SignLens explains both, and blocks a program it has no description of. It does not replace the Ledger: a compromised computer could show anything in SignLens's window, but not on the Ledger's screen, and your keys stay on the device.`,
            ],
            [
                'v1',
                'Does it read v1 transactions?',
                'Yes, as well as legacy and v0 ones. SignLens tells a dapp it takes the transaction versions your wallet signs: v1 with a wallet that signs them, such as Backpack or Jupiter Wallet, and legacy and v0 otherwise, so a request you approve is never one your wallet refuses. Some dapps, such as jup.ag, build v1 transactions only for a wallet that says it takes them. In watch-only mode, where nothing is signed, it takes all three.',
            ],
            [
                'squads',
                'Can it check a Squads multisig proposal?',
                html`When the proposal is created in the transaction you sign, yes: SignLens decodes its transaction step by step. When you only <a href="/warnings/multisig-approval">approve a proposal created earlier</a>, the bytes you sign do not contain it: SignLens fetches the proposal and the transaction it stores from your RPC and decodes the steps, noting that those details come from your RPC, not the bytes you are signing. If the RPC cannot return the proposal, SignLens warns that it cannot see what you are approving.`,
            ],
        ],
    },
    {
        id: 'shows',
        name: 'What it shows and what it catches',
        questions: [
            [
                'preview',
                "How is it different from my wallet's transaction preview?",
                html`A preview shows the balance changes a simulation estimates: how much leaves your wallet, not why. SignLens reads the instructions and says what they do: deposit as collateral, open a liquidity position, stake SOL, or hand an account over to someone else. It also catches what moves nothing when you sign, such as an owner change or an unlimited approval. <a href="/compare">The two side by side</a>.`,
            ],
            [
                'clear-signing',
                'What is clear signing? What is blind signing?',
                html`Clear signing is seeing the transaction itself, decoded into words, before you sign. Blind signing is approving a transaction you cannot read: a hash, or an interface's description of what the bytes do. SignLens brings clear signing to Solana and Ethereum requests in the browser. Read <a href="/clear-signing">Clear signing on Solana</a> for what each looks like today and why it matters.`,
            ],
            [
                'verified',
                'What does the verified badge mean?',
                'The check in a ring after a name or an amount means that SignLens knows the token or account by its on-chain address, either from a verified token list or by deriving its address (a program-derived address, or an associated token account), not by the name it gives itself. A token SignLens cannot verify is named by its mint address, as an unverified token.',
            ],
            [
                'drainer',
                'What is a wallet drainer?',
                html`A site, or a transaction, made to empty your wallet. On Solana a drainer often gets you to sign something that moves nothing at once but hands over control: an <a href="/warnings/token-account-owner-change">owner change</a> of a token account or of the wallet itself, an <a href="/warnings/unlimited-token-approval">unlimited approval</a>, or transfers hidden inside a program of its own. A balance preview can show nothing for those.`,
            ],
            [
                'stop-drainer',
                'Can SignLens stop a wallet drainer?',
                html`It reads each transaction before your wallet signs it. Changing the owner of your account is flagged as critical and blocks the request; an unlimited approval is a High finding, which makes <a href="/how-it-works#severity">the verdict</a> Warning; and a custom drainer program is blocked as unknown because SignLens has no reviewed description of it (as in <a href="/incidents/owner-change-phishing-2025">the November 2025 case</a>). It cannot help when a seed phrase or a key is stolen, which needs no signature, or when the computer itself is compromised.`,
            ],
            [
                'signed',
                'I think I signed something bad. What now?',
                'SignLens reads a request before you sign it; it cannot undo one already sent. If you typed your seed phrase anywhere, move what is left to a new wallet made from a new phrase. If you signed an approval, revoke it in your wallet or a tool you already trust. If an account changed owner, only the new owner controls it. Ignore anyone who offers to recover the funds for a fee.',
            ],
            [
                'unknown',
                'What happens with a program SignLens does not know?',
                html`It is shown as unknown, and the request is <a href="/warnings/unknown-program">blocked by default</a>. You can still choose "Continue anyway". A block means SignLens cannot vouch for the program, not that the dapp is malicious.`,
            ],
            [
                'never-expires',
                'Why does SignLens warn that a signature never expires?',
                html`The transaction is built on a <a href="/warnings/durable-nonce">durable nonce</a>: it stays valid until the nonce is used, so whoever holds it can send it at any later time. That is how <a href="/incidents/drift-2026">the Drift takeover of April 2026</a> worked.`,
            ],
        ],
    },
    {
        id: 'limits',
        name: 'Privacy and limits',
        questions: [
            [
                'server',
                'What does SignLens send to its server?',
                html`In this beta, the unsigned transaction, the addresses its lookup tables load, the simulation result, the accounts the explanation asks for as your RPC returned them, your addresses from the settings, your languages (the one you chose in the settings, if any, then your browser's), and your address book's addresses, each with a random stand-in for its name: the names stay in your browser. For an Ethereum request it sends the message or transaction, its chain, your Ethereum addresses from the settings and your languages, what it read about the contracts from your RPC, and, for a sign-in, the site you are on. The server logs the verdict, the finding codes and, except for an Ethereum transaction, a hash of what you were asked to sign, never the request itself. <a href="/privacy">The privacy page</a> has the details.`,
            ],
            [
                'wrong',
                'Can SignLens be wrong?',
                'Yes. OK means it read every instruction and found nothing to warn about, not that a trade is a good one. It can misread a program or miss something; the feedback strip under every explanation is there to say so.',
            ],
            [
                'down',
                'What if the SignLens server is down?',
                'The window says it has no explanation, and the request is treated as blocked, never passed as safe. You can still choose to continue.',
            ],
        ],
    },
    {
        id: 'for-wallets',
        name: 'For wallet teams',
        questions: [
            [
                'api',
                'Is there an API? Can a wallet use SignLens without the extension?',
                html`Yes. Try the engine behind the extension through the public API, with no key: send a transaction to <code>${API.replace('https://', '')}/v2/explain</code> and get the verdict, the summary, the findings and the effects as JSON. For production, wallets use a dedicated API or build the engine into the wallet, where it runs with no network access, by agreement. <a href="/for-wallets">SignLens for wallets</a> has an example to paste, and <a href="/api">the API reference</a> the fields and limits.`,
            ],
            [
                'srfc-39-enough',
                "Can't a wallet just implement sRFC 39 and get the same?",
                html`No. sRFC 39 is a draft format for programs to describe their own instructions; it is not the descriptions. On ${COVERAGE.srfc39.read} its display rules were published on chain for eight of Solana's own programs and eight others, and for none of Jupiter, Kamino, Orca, Raydium, Meteora or Pump. Many routers publish no interface at all and never will. A program's own description is its author's word, a drainer's included. And a display rule names an instruction; it does not find the owner change, the unlimited approval or the signature that never expires. <a href="/for-wallets#srfc-39">The reasons at length</a>.`,
            ],
            [
                'open-source',
                'Is SignLens open source?',
                html`The extension is, under the Apache 2.0 licence, and each release is built reproducibly, so anyone can check what it sends and that it changes nothing (<a href="${REPOSITORY}">its repository</a>). The engine and its reviewed descriptions of programs are not public: they are SignLens's own work, served by the API and licensed to wallets.`,
            ],
            [
                'hardware-wallet-team',
                'We make a hardware wallet. Where does SignLens fit?',
                html`In your app: the desktop, phone or browser app that talks to the device explains the transaction before it sends it there, through the API or with the engine built in, which needs no network. SignLens does not run on a device's own chip. <a href="/for-wallets#hardware">More</a>.`,
            ],
            ['contact', 'Who do we talk to?', html`Write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.`],
        ],
    },
    {
        id: 'reporting',
        name: 'Reporting a problem',
        questions: [
            [
                'report',
                'How do I report a wrong explanation or a security problem?',
                html`A wrong or unclear explanation: the feedback strip under it. A security problem: write to <a href="mailto:${SECURITY_EMAIL}">${SECURITY_EMAIL}</a>, as <a href="/security">the security page</a> says.`,
            ],
        ],
    },
];

/** An answer as text, for structured data: its words without their links. */
function plain(answer: string | Html): string {
    if (typeof answer === 'string') return answer;
    return answer.value
        .replace(/<[^>]*>/g, '')
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
}

export function faqPage(): Page {
    const body = html`<h1>Questions about SignLens</h1>
<ul class="contents">${FAQ.map((section) => html`<li><a href="#${section.id}">${section.name}</a><ul>${section.questions.map(([id, q]) => html`<li><a href="#${id}">${q}</a></li>`)}</ul></li>`)}</ul>
${FAQ.map((section) => html`<h2 id="${section.id}">${section.name}</h2>${section.questions.map(([id, q, a]) => html`<h3 id="${id}">${q}</h3><p>${a}</p>`)}`)}`;
    return {
        path: '/faq',
        title: 'SignLens FAQ: clear signing on Solana and Ethereum',
        description:
            'Is SignLens a wallet? Which wallets does it work with? What is blind signing? What does it send to its server? Answers about SignLens.',
        updated: measuredOrEdited('2026-12-28'),
        body,
        jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQ.flatMap((section) =>
                section.questions.map(([, q, a]) => ({
                    '@type': 'Question',
                    name: q,
                    acceptedAnswer: { '@type': 'Answer', text: plain(a) },
                })),
            ),
        },
    };
}
