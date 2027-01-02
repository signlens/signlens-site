// /incidents/: attacks that needed a signature, the transactions read by
// SignLens, and what it can and cannot claim about them.
import { type Html, html } from '../html.ts';
import { article, type Page, published } from '../page.ts';
import { shown, shownRequest } from '../shown.ts';

interface Incident {
    slug: string;
    /** When the page was first published (YYYY-MM-DD). */
    published: string;
    name: string;
    title: string;
    description: string;
    h1: string;
    gist: string;
    body: Html;
    sources: [string, string][];
}

export const INCIDENTS: Incident[] = [
    {
        slug: 'drift-2026',
        published: '2026-10-25',
        name: 'The Drift takeover, April 2026',
        title: 'The Drift hack: what the signers signed, read by SignLens',
        description:
            'On 1 April 2026 two pre-signed durable-nonce transactions handed Drift Protocol to an attacker. The two transactions, as SignLens reads them.',
        h1: 'The Drift takeover: two signatures, read by SignLens',
        gist: 'Two members of a multisig each signed a transaction that never expires; together they handed the protocol to an attacker. Between $270 and $286 million left Drift.',
        body: html`<p class="lead">On 1 April 2026 an attacker took control of Drift Protocol, a perpetuals exchange on Solana, and withdrew between $270 and $286 million by different estimates. No code was exploited and no seed phrase stolen: two members of the multisig that controlled Drift each signed a transaction that handed control to the attacker. Both transactions are on chain. This is what they say.</p>
<h2>What happened</h2>
<dl class="facts">
<dt>The setup</dt>
<dd>Drift's admin, the key that can list markets, set their oracles and change withdrawal limits, was a vault of a Squads multisig: two approvals of five members, with no time lock since late March. On 24 and 31 March (UTC) another wallet created two durable nonce accounts and made two council members their authorities. A transaction built on a durable nonce <a href="/warnings/durable-nonce">never expires</a>.</dd>
<dt>The first signature</dt>
<dd>One member signed, alone, a transaction that creates a multisig transaction whose one step is Drift's <code>updateAdmin</code> to the attacker's key, proposes it and approves it.</dd>
<dt>The second signature</dt>
<dd>Another member signed, alone, a transaction that approves that proposal and executes it.</dd>
<dt>16:05:18 and 16:05:19 UTC</dt>
<dd>The attacker submitted both, one second apart. Drift's admin became <code>H7PiGqqUaanBovwKgEtreJbKmQe6dbq6VTrw6guy7ZgL</code>. Within minutes it listed a market for a token it controlled, priced by an oracle it controlled, raised the withdrawal limits and withdrew.</dd>
<dt>How the signatures were obtained</dt>
<dd>Drift has said the attackers spent about six months building trust in person as a quantitative trading firm, and that the likely ways in were a cloned code repository and a test app presented as a wallet product. Drift, with the Security Alliance's SEAL 911, says with medium-high confidence that it was the North Korea-linked group behind the Radiant Capital hack of 2024, which Mandiant attributes to UNC4736; Mandiant has not formally attributed the Drift attack. What the signers' screens showed has not been made public.</dd>
</dl>
<h2>The first signature, as SignLens reads it</h2>
<p>SignLens reads the proposal's transaction inside the signature and explains its step as it would any instruction: it hands the admin of Drift to an address that is not the signer's. Two high findings: what an admin can do over every user's deposits, and that the signature never expires.</p>
${shown('drift-signer-1')}
<h2>The second signature, as SignLens reads it</h2>
<p>The second member approved and executed the proposal the first signature creates. Its content is not in the bytes they signed, so SignLens cannot say what it does, and says that, beside the durable nonce. Nor was it anywhere on chain to be read when they signed: the proposal and the transaction it stores were created by the first signature, submitted at 16:05:18, and the second, like the first, had been signed in advance on a durable nonce. <a href="/warnings/multisig-approval">What a multisig approval says, and what it does not</a>.</p>
${shown('drift-signer-2')}
<h2>What this does and does not show</h2>
<p>The handover was in the bytes, in plain words: anyone reading the first transaction could see that it gave Drift away, and that both signatures stayed valid forever. That is the claim, and the only one. Whether SignLens would have stopped the attack, nobody can say: if the signers' devices or the app they signed with were compromised, as Drift's account suggests, a browser extension may never have been in the path.</p>`,
        sources: [
            ['Drift Protocol, update of 5 April 2026', 'https://x.com/DriftProtocol/status/2040611161121370409'],
            ['The Block: Drift attributes the attack (5 April 2026)', 'https://www.theblock.co/post/396361'],
            [
                'BlockSec: multisig governance compromise via durable nonce',
                'https://blocksec.com/blog/drift-protocol-incident-multisig-governance-compromise-via-durable-nonce-exploitation',
            ],
            [
                'Elliptic: Drift Protocol exploited for $286 million',
                'https://www.elliptic.co/blog/drift-protocol-exploited-for-286-million-in-suspected-dprk-linked-attack',
            ],
            [
                'CoinDesk: how a Solana feature let an attacker drain Drift (2 April 2026)',
                'https://www.coindesk.com/tech/2026/04/02/how-a-solana-feature-designed-for-convenience-let-an-attacker-drain-usd270-million-from-drift',
            ],
            ['Chainalysis: lessons from the Drift hack', 'https://www.chainalysis.com/blog/lessons-from-the-drift-hack/'],
            ['Solana: durable nonce deprecation', 'https://solana.com/upgrades/durable-nonce-deprecation'],
            [
                'The first signature on the Solana Explorer',
                'https://explorer.solana.com/tx/2HvMSgDEfKhNryYZKhjowrBY55rUx5MWtcWkG9hqxZCFBaTiahPwfynP1dxBSRk9s5UTVc8LFeS4Btvkm9pc2C4H',
            ],
            [
                'The second signature on the Solana Explorer',
                'https://explorer.solana.com/tx/4BKBmAJn6TdsENij7CsVbyMVLJU1tX27nfrMM1zgKv1bs2KJy6Am2NqdA3nJm4g9C6eC64UAf5sNs974ygB9RsN1',
            ],
        ],
    },
    {
        slug: 'bybit-2025',
        published: '2026-12-23',
        name: 'The Bybit theft, February 2025',
        title: 'The Bybit hack: what the signers signed, read by SignLens',
        description:
            'On 21 February 2025 three signatures handed a Bybit wallet on Ethereum to an attacker. The hash and the message behind it, as SignLens reads them.',
        h1: 'The Bybit theft: three signatures, read by SignLens',
        gist: "Three owners of a Safe on Ethereum approved what their screens called a routine transfer. It let an attacker's code run as the wallet itself. About $1.5 billion left Bybit.",
        body: html`<p class="lead">On 21 February 2025 an attacker took control of a wallet of the exchange Bybit on Ethereum and withdrew about $1.5 billion. The wallet was a Safe, a contract that acts only when enough of its owners have signed. Three owners signed. Their signatures are on chain, and so is what they approved. This is what it says.</p>
<h2>What happened</h2>
<dl class="facts">
<dt>The screen</dt>
<dd>Attackers compromised a developer's computer at Safe{Wallet} and changed the JavaScript of Safe's web interface so that it acted on Bybit's wallet. The interface showed a routine transfer from the cold wallet to a warm one.</dd>
<dt>The signatures</dt>
<dd>The wallet had six owners and needed three. Each of the three signed a bare 32-byte hash. The hash stands for a Safe transaction, number 71 of that wallet, and says nothing about it by itself.</dd>
<dt>14:13:35 UTC</dt>
<dd>The attacker submitted the Safe transaction with the three signatures. It was a delegate call: it ran the code of a contract at <code>0x96221423681A6d52E184D440a8eFCEbB105C7242</code> as if it were the wallet's own. That code replaced the address the wallet takes its logic from with one the attacker had prepared, and within minutes the attacker had emptied the wallet: 401,347 ETH, and more in staked ETH.</dd>
<dt>Who it was</dt>
<dd>The FBI attributes the theft to North Korea.</dd>
</dl>
<h2>The hash, as SignLens reads it</h2>
<p>Nobody can read a transaction out of its hash, SignLens included. It says that, and blocks the request.</p>
${shownRequest('bybit-hash')}
<h2>The message behind the hash, as SignLens reads it</h2>
<p>A wallet can be asked to sign the same Safe transaction as a readable message, with its fields and not only their hash. We rebuilt that message from the transaction on chain; its hash is the one the Safe recorded when it ran, <code>0xb3476d061aeb8fc1d605a873c483a2402d88a68a9cdd1a8b47655dd55ba004f8</code>, so it is what the three approved. SignLens reads it as a delegate call that can replace the Safe's owners or take everything in it, and blocks it.</p>
${shownRequest('bybit-message')}
<h2>What this does and does not show</h2>
<p>The screen showed a transfer; the message is a delegate call to an unknown contract, and says so in its own fields. That is the claim, and the only one. Whether SignLens would have stopped the theft, nobody can say: the owners approved on hardware wallets, through an interface the attackers controlled, and an extension in the browser may never have been in the path. <a href="/incidents/blind-signing">What blind signing is, in this and two other thefts</a>.</p>`,
        sources: [
            [
                'NCC Group: technical analysis of the Bybit hack',
                'https://www.nccgroup.com/research/in-depth-technical-analysis-of-the-bybit-hack/',
            ],
            ["Sygnia: the investigation of Bybit's signers' machines", 'https://www.sygnia.co/blog/sygnia-investigation-bybit-hack/'],
            ['FBI: North Korea responsible for $1.5 billion Bybit hack (26 February 2025)', 'https://www.ic3.gov/PSA/2025/PSA250226'],
            [
                'BlockSec: the Bybit incident',
                'https://blocksec.com/blog/bybit-incident-a-web2-breach-enables-the-largest-crypto-hack-in-history',
            ],
            [
                'Check Point Research: the Bybit incident',
                'https://research.checkpoint.com/2025/the-bybit-incident-when-research-meets-reality',
            ],
            [
                "The Block: a Safe developer's machine was compromised, on Sygnia's report",
                'https://www.theblock.co/post/343530/lazarus-appears-to-compromise-safe-developer-machine-in-lead-up-to-1-5-billion-bybit-hack-report',
            ],
            ['The transaction on Etherscan', 'https://etherscan.io/tx/0x46deef0f52e3a983b67abf4714448a41dd7ffd6d32d32da69d62081c68ad7882'],
        ],
    },
    {
        slug: 'address-poisoning-2024',
        published: '2026-12-23',
        name: 'The $68M lookalike address, May 2024',
        title: 'The $68M address-poisoning loss, read by SignLens',
        description:
            'On 3 May 2024 a wallet on Ethereum sent 1,155 WBTC to an address that only looked like the right one. The transfer, as SignLens reads it.',
        h1: 'The $68 million sent to a lookalike address, read by SignLens',
        gist: 'A wallet tested an address with a small transfer. Three minutes later a lookalike of that address appeared in its history, and the 1,155 WBTC went there.',
        body: html`<p class="lead">On 3 May 2024 a wallet on Ethereum sent 1,155 WBTC, about $68 million, to an address its owner had not meant. No key was stolen and no contract tricked it: the address began and ended like the right one. Every step is on chain.</p>
<h2>What happened</h2>
<dl class="facts">
<dt>09:14:47 UTC: the test</dt>
<dd>The wallet sent 0.05 ETH to <code>0xd9A1b0B1e1aE382DbDc898Ea68012FfcB2853a91</code>, as people do before a large transfer.</dd>
<dt>09:17:59 UTC: the plant</dt>
<dd>A transfer of 0 ETH reached the wallet from <code>0xd9A1C3788D81257612E2581A6ea0aDa244853a91</code>. Shortened, as wallets and explorers show them, both addresses are 0xd9A1…3a91.</dd>
<dt>10:31:35 UTC: the loss</dt>
<dd>The wallet sent 1,155.28802767 WBTC to the second address.</dd>
<dt>Afterwards</dt>
<dd>The owner negotiated with the attacker through messages on chain, and nearly all of the money was returned within days.</dd>
</dl>
<h2>The transfer, as SignLens reads it</h2>
<p>SignLens compares every address a request pays or gives rights to with your own addresses and with the address book you keep in its settings. Here the address the wallet had tested is in the address book, as "Bob":</p>
${shownRequest('ethereum-poisoned-send')}
<h2>What this does and does not show</h2>
<p>The transfer itself is an ordinary one: nothing in it says that the address is wrong. What gives it away is the address it imitates, so SignLens can warn when it knows that one. Save the addresses you pay in the address book, and a lookalike of any of them stands out. <a href="/warnings/address-poisoning">How address poisoning works</a>.</p>`,
        sources: [
            [
                'CoinDesk: $68M lost through address poisoning (3 May 2024)',
                'https://www.coindesk.com/business/2024/05/03/exploiter-steals-68m-worth-of-crypto-through-address-poisoning',
            ],
            [
                'Cointelegraph: nearly all funds sent back after negotiations',
                'https://cointelegraph.com/news/wbtc-address-poisoner-all-funds-negotiations',
            ],
            [
                'The test transfer on Etherscan',
                'https://etherscan.io/tx/0xb18ab131d251f7429c56a2ae2b1b75ce104fe9e83315a0c71ccf2b20267683ac',
            ],
            [
                "The lookalike's transfer on Etherscan",
                'https://etherscan.io/tx/0x87c6e5d56fea35315ba283de8b6422ad390b6b9d8d399d9b93a9051a3e11bf73',
            ],
            ['The loss on Etherscan', 'https://etherscan.io/tx/0x3374abc5a9c766ba709651399b6e6162de97ca986abc23f423a9d893c8f5f570'],
        ],
    },
    {
        slug: 'owner-change-phishing-2025',
        published: '2026-10-25',
        name: 'Owner-change phishing, November 2025',
        title: 'The $3M Solana owner-change phish, read by SignLens',
        description:
            'In November 2025 a victim signed transactions whose preview showed no balance change; they handed the wallet to a drainer. As SignLens reads them.',
        h1: 'An owner-change phish: no balance change, the whole wallet',
        gist: 'A preview that "showed no fund changes" hid an unlimited approval on eight token accounts and the wallet itself handed to a drainer. Over $3 million.',
        body: html`<p class="lead">On 26 November 2025 a Solana user signed transactions that a balance preview showed as changing nothing. Eighteen seconds later their wallet was empty. SlowMist, which investigated, put the loss above $3 million, of which about $2 million sitting in DeFi positions was later recovered.</p>
<h2>What the transactions did</h2>
<p>The attacker paid the fees. At the top level the transactions held only compute-budget settings and calls to a program of the attacker's own. Inside it, that program approved the attacker to spend an <a href="/warnings/unlimited-token-approval">unlimited amount</a> from eight of the victim's token accounts, then used the system program's Assign to hand the victim's wallet account itself to a drainer program: an <a href="/warnings/token-account-owner-change">owner change</a>. Nothing left the wallet at signing, so the preview showed nothing.</p>
<h2>As SignLens reads it</h2>
${shown('owner-change-phishing')}
<p>SignLens does not name the approvals and the Assign: they run inside the attacker's program, which it has no description of. It blocks the transaction for that reason, with three critical findings, and notes that the fee is paid by someone else, an unusual thing for a transaction you start yourself.</p>`,
        sources: [
            [
                'SlowMist: wallet owner permissions may be altered',
                'https://slowmist.medium.com/beware-of-solana-phishing-attacks-wallet-owner-permissions-may-be-altered-708bbb30518e',
            ],
            ['PANews on the SlowMist case', 'https://panews.io/articles/397198c5-b7fe-4262-b79b-a87c8109ca8e'],
            [
                'The transaction on the Solana Explorer',
                'https://explorer.solana.com/tx/524t8LW1PFWd4DLYDgvtKxCX6HmxLFy2Ho9YSGzuo9mX4iiGDhtBTejx7z7bK4C9RocL8hfeuKF1QaYMnK3itMVJ',
            ],
        ],
    },
    {
        slug: 'blind-signing',
        published: '2026-10-25',
        name: 'Blind signing: Bybit, Radiant, WazirX',
        title: 'Blind signing: what Bybit, Radiant and WazirX signers saw',
        description:
            'Three well-known hacks of 2024 and 2025 were signatures on transactions the signers could not read. What clear signing changes, and what it cannot.',
        h1: 'Blind signing: what the signers saw, and what they signed',
        gist: 'In three well-known hacks of 2024 and 2025, signers approved transactions their screens misdescribed. What clear signing changes, and what it cannot.',
        body: html`<p class="lead">Blind signing is approving a transaction you cannot read: a hash on a hardware wallet, or an interface's description of what it says the bytes do. <a href="/clear-signing">Clear signing</a> is the opposite: the transaction itself, decoded into words, before you sign. Three well-known thefts of 2024 and 2025, on Ethereum and chains like it, are the case for it. SignLens explains Ethereum too and, early, Base.</p>
<h2>Bybit, 21 February 2025: about $1.5 billion</h2>
<p>Attackers compromised a developer's computer at Safe{Wallet} and changed the JavaScript of Safe's web interface so that it acted on Bybit's wallet. The signers saw a routine transfer from the cold wallet to a warm one. What they signed was a delegate call to the attacker's contract, which replaced the logic of the multisig itself. Their hardware wallets showed data the signers could not read. <a href="/incidents/bybit-2025">What they signed, read by SignLens</a>.</p>
<h2>Radiant Capital, 16 October 2024: about $50 million</h2>
<p>Malware reached a developer through a message from a fake former contractor. The multisig's interface and its simulations showed legitimate transactions; the hardware wallets were given transfers of the lending pools' ownership, collected through requests to sign again after a supposed failure.</p>
<h2>WazirX, 18 July 2024: about $230 million</h2>
<p>According to WazirX, the signers saw the expected tokens and a whitelisted destination in their custody provider's interface, and got email confirmations; the payload upgraded the multisig to a contract the attacker controlled. Liminal, the custody provider, disputes WazirX's account.</p>
<h2>What clear signing changes, and what it cannot</h2>
<p>In each case the screen described one transaction and the signers signed another. Decoding the bytes being signed, rather than trusting a description of them, is the defence, which is what SignLens does: for Solana and Ethereum and, early, for Base. It is not a defence against everything: a computer whose browser is compromised can show anything, SignLens's window included, and nothing a transaction explainer does helps when keys are stolen outright.</p>`,
        sources: [
            [
                'NCC Group: technical analysis of the Bybit hack',
                'https://www.nccgroup.com/research/in-depth-technical-analysis-of-the-bybit-hack/',
            ],
            ['Radiant Capital post-mortem', 'https://medium.com/@RadiantCapital/radiant-post-mortem-fecd6cd38081'],
            ['WazirX: preliminary report', 'https://wazirx.com/blog/preliminary-report-cyber-attack-on-wazirx-multisig-wallet/'],
            [
                'Cointelegraph: WazirX finds no evidence of compromised devices',
                'https://cointelegraph.com/news/wazir-x-finds-no-evidence-compromised-devices-preliminary-investigation',
            ],
        ],
    },
];

function incidentPage(i: Incident): Page {
    const body = html`<p class="crumbs"><a href="/incidents/">Incidents</a> › ${i.name}</p>
<h1>${i.h1}</h1>
${published(i.published)}
${i.body}
<p>Other incidents: ${INCIDENTS.filter((o) => o !== i).map((o, n) => html`${n > 0 ? '; ' : ''}<a href="/incidents/${o.slug}">${o.name}</a>`)}.</p>`;
    const updated = '2026-12-28';
    return {
        path: `/incidents/${i.slug}`,
        title: i.title,
        description: i.description,
        updated,
        body,
        sources: i.sources,
        jsonLd: article(i.h1, i.published, updated),
    };
}

function indexPage(): Page {
    const body = html`<h1>Attacks that needed a signature</h1>
<p class="lead">Some of the costliest attacks on Solana and Ethereum did not break a program or steal a key: they got someone to sign. Here is what the victims signed: for Drift, Bybit and a 2025 phishing case, the transactions as SignLens reads them.</p>
<ul class="cards">${INCIDENTS.map((i) => html`<li><h2><a href="/incidents/${i.slug}">${i.name}</a></h2><p>${i.gist}</p></li>`)}</ul>
<p>Already signed something you regret? <a href="/faq#signed">What you can still do</a>.</p>`;
    return {
        path: '/incidents/',
        title: 'Solana and Ethereum attacks that were signed | SignLens',
        description:
            'The Bybit theft, the Drift takeover and owner-change phishing: what the victims signed, as SignLens reads it, and the limits of that.',
        updated: '2026-12-28',
        body,
    };
}

export function incidentPages(): Page[] {
    return [indexPage(), ...INCIDENTS.map(incidentPage)];
}
