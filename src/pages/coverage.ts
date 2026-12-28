// What share of ordinary users' transactions the engine explains, on a dated
// sample anyone can fetch again, and the same sample held against Ledger's
// catalog and against the display rules published on chain.

import { COVERAGE as C, ETHEREUM_COVERAGE as E, OTHER_WALLETS as W } from '../coverage.ts';
import { coverageChart } from '../diagrams.ts';
import type { Html } from '../html.ts';
import { html } from '../html.ts';
import type { Page } from '../page.ts';
import { API } from '../site.ts';

/** The three-way comparison, shown here and on the home page. */
export function comparisonTable(): Html {
    const row = (what: string, signlens: string, ledger: string, srfc: string): Html =>
        html`<tr role="row"><td role="cell" data-label="">${what}</td><td role="cell" data-label="SignLens">${signlens}</td><td role="cell" data-label="Ledger's clear signing">${ledger}</td><td role="cell" data-label="sRFC 39 alone">${srfc}</td></tr>`;
    return html`<div class="table stack"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader"></th><th scope="col" role="columnheader">SignLens</th><th scope="col" role="columnheader">Ledger's clear signing</th><th scope="col" role="columnheader">sRFC 39 alone</th></tr></thead>
<tbody role="rowgroup">
${row(`Of ${C.sample} ordinary users' transactions, ${C.date}`, `${C.share} fully explained`, `${C.ledger.share} at most`, `${C.srfc39.share} at most`)}
${row('Where the descriptions come from', 'Written and reviewed by SignLens, tested on mainnet transactions', `Reviewed and signed by Ledger: ${C.ledger.programs} programs`, "Each program's own authors; on chain for eight of Solana's own programs and eight others")}
${row('Routers that publish no interface', 'Read from layouts worked out from the chain', 'Not listed', 'None')}
${row("Names the user's own token accounts, and warns when a swap pays someone else's", 'Yes', 'Not found in its public code or list', 'Not part of the standard')}
${row('Languages', 'English and Simplified Chinese, the Chinese reviewed by a native speaker; more are planned', 'English: one text for each label in its public list and app code, with no field for a language', "One text for each label, in its author's language; translation is not part of the standard")}
${row('Where it runs', "In the wallet's app or extension: an API, or a library with no network access", "On a Ledger device, with Ledger's app", 'Wherever a wallet implements it')}
</tbody></table></div>`;
}

export function coveragePage(): Page {
    const wallet = (name: string, solana: string, ethereum: string, apps: string): Html =>
        html`<tr role="row"><td role="cell" data-label="">${name}</td><td role="cell" data-label="Solana">${solana}</td><td role="cell" data-label="Ethereum">${ethereum}</td><td role="cell" data-label="Ethereum: calls to apps' own functions">${apps}</td></tr>`;
    const body = html`<h1>Coverage: what share of transactions SignLens explains</h1>
<p class="lead">On ${C.date}, SignLens fully explained ${C.explained} of ${C.sample} transactions that ordinary users signed on Solana mainnet: ${C.share}. Held against the same transactions, the programs Ledger's clear signing describes cover at most ${C.ledger.share}, and the display rules published on chain under sRFC 39 at most ${C.srfc39.share}. On <a href="#ethereum">Ethereum</a>, on ${E.date}, it fully explained ${E.explained} of ${E.sample}: ${E.share}. Both samples are on this page, so that anyone can check the figures.</p>
${coverageChart(false)}
${comparisonTable()}
<p class="fine">The sources and the limits of each figure are below. Ledger's and sRFC 39's are upper bounds.</p>
<h2 id="result">The result</h2>
<div class="table stack"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Of ${C.sample} transactions</th><th scope="col" role="columnheader">Fully explained</th></tr></thead>
<tbody role="rowgroup">
<tr role="row"><td role="cell" data-label="How">With the contents of the transaction's lookup tables</td><td role="cell" data-label="Fully explained">${C.explained} (${C.share})</td></tr>
<tr role="row"><td role="cell" data-label="How">From the signed bytes alone</td><td role="cell" data-label="Fully explained">${C.bytesOnly} (${C.bytesOnlyShare})</td></tr>
</tbody></table></div>
<p>A transaction counts as fully explained when the engine reports nothing it could not read: no unknown program, no instruction or route it could not decode, no amount or account it could not work out. A warning about what a transaction does is the explanation working, and does not count against it. One unreadable instruction among ten makes the whole transaction count as not explained.</p>
<p>The stricter the test for an ordinary user, the higher the share:</p>
<div class="table stack"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">The signer's transactions in the hour before</th><th scope="col" role="columnheader">Transactions</th><th scope="col" role="columnheader">Fully explained</th></tr></thead>
<tbody role="rowgroup">${C.byActivity.map(([under, n, share]) => html`<tr role="row"><td role="cell" data-label="In the hour before">Fewer than ${under}</td><td role="cell" data-label="Transactions">${n}</td><td role="cell" data-label="Fully explained">${share}</td></tr>`)}</tbody></table></div>
<h2 id="sample">How the sample was drawn</h2>
<ul>
<li>${String(C.blocks)} blocks chosen at random from Solana mainnet on 27 December 2026, between 04:19 and 20:31 UTC.</li>
<li>From each block, the successful transactions with one signer that are not votes, whose signer has no other transaction in the same block: a person does not sign twice in one block.</li>
<li>Of those, in random order, the ones whose signer had fewer than 30 transactions in the hour before, which leaves out most bots. Up to ten are kept from each block, so that no block dominates.</li>
</ul>
<p>The sample is what people signed that day, not a list of programs SignLens chose: 47% of it is PumpSwap, 10% Meteora's DAMM v2, 3% a memecoin router with no published interface, 3% Jupiter.</p>
<h2 id="rest">What it does not explain</h2>
<p>${C.unexplained} transactions. ${C.unknownProgram} of them call a program SignLens has no description of, and those are spread over about 170 programs, most of which appear three times or fewer in the sample. The largest, a trading terminal's own router, is 58 of them. SignLens does not guess at these: it says the program is unknown, and the extension blocks the request.</p>
<h2 id="ledger">Compared with Ledger's clear signing</h2>
<p>Ledger's Solana app has shown the transactions of programs Ledger has reviewed in words since 16 November 2026. Ledger serves the list of those programs and their instructions publicly. On ${C.date} it named ${String(C.ledger.programs)} programs. A transaction is counted for Ledger when every instruction it carries belongs to a listed program and is one of that program's listed instructions.</p>
<div class="table stack"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Of ${C.sample} transactions</th><th scope="col" role="columnheader">Transactions</th></tr></thead>
<tbody role="rowgroup">
<tr role="row"><td role="cell" data-label="">SignLens fully explains</td><td role="cell" data-label="Transactions">${C.explained} (${C.share})</td></tr>
<tr role="row"><td role="cell" data-label="">Ledger could show in words, at most</td><td role="cell" data-label="Transactions">${C.ledger.covered} (${C.ledger.share})</td></tr>
<tr role="row"><td role="cell" data-label="">Both</td><td role="cell" data-label="Transactions">${C.ledger.both}</td></tr>
<tr role="row"><td role="cell" data-label="">Only SignLens</td><td role="cell" data-label="Transactions">${C.ledger.onlySignLens}</td></tr>
<tr role="row"><td role="cell" data-label="">Only Ledger</td><td role="cell" data-label="Transactions">${String(C.ledger.onlyLedger)}</td></tr>
</tbody></table></div>
<p>Of the transactions Ledger could show, SignLens fully explains ${C.ledger.bothShare}. Of the ${C.ledger.notCovered} it could not, SignLens fully explains ${C.ledger.onlySignLensShare}. Most of those are PumpSwap, Pump.fun and the routers that trading sites use. The ${String(C.ledger.onlyLedger)} that only Ledger covers are swaps through DFlow, a router SignLens otherwise describes, each with a detail that build did not read, so it refused them instead of guessing.</p>
<p>Ledger's figure is an upper bound, and it measures something different. It comes from Ledger's list, not from a device: it leaves out what a device's memory and its handling of lookup tables and of the newer v1 transaction format do to the figure. And what Ledger does show, it shows on the device's own screen, which a compromised computer cannot change. SignLens runs on the computer or the phone. The two answer different threats and work together: <a href="/faq#ledger">SignLens with a Ledger</a>.</p>
<p>One more difference is in what is said, not in how much. From the user's address SignLens works out which token accounts are theirs, calls them so, and warns when a swap pays its output to an account that is not. In Ledger's public code and list we found the user's accounts used to hide plumbing steps, and no such label or warning. Ledger's shipped app is not public, so this is what its public material shows, as of ${C.date}.</p>
<h2 id="srfc-39">Compared with sRFC 39 alone</h2>
<p><a href="/clear-signing#srfc-39">sRFC 39</a> is a draft standard under which a program publishes how its instructions should be shown. When SignLens read the chain on ${C.srfc39.read}, such display rules were published for eight of Solana's own programs (System, Token, Token-2022, Associated Token, Stake, Address Lookup Table, Compute Budget and Memo) and eight others. ${C.srfc39.covered} of the sample's transactions (${C.srfc39.share}) call only those: plain transfers and the like. That is the most a wallet could show from the standard alone, and it counts every instruction of those programs whether or not a rule covers it. <a href="/for-wallets#srfc-39">Why the standard alone is not enough</a>.</p>
<h2 id="ethereum">Ethereum</h2>
<p>On ${E.date}, SignLens fully explained ${E.explained} of ${E.sample} transactions that ordinary wallets sent on Ethereum mainnet: ${E.share}. Of the ${E.newWallets.sample} from newer wallets, which had sent fewer than 100 transactions before, it explained ${E.newWallets.share}.</p>
<ul>
<li>${E.blocks} blocks chosen at random from Ethereum mainnet between 7 December 09:29 and 14 December 09:30 UTC.</li>
<li>From each block, the successful transactions whose sender has no other transaction in it and sent fewer than 30 in the hour before, at most ten a block.</li>
<li>Of those, the ones whose sender had sent fewer than 1,000 transactions in all, without contracts that only services call, such as price oracles.</li>
</ul>
<p>The rules were written down before the first transaction was fetched, and nothing was added to SignLens because of this sample. 81% of it is sends of ETH and the calls every token has, such as transfers and approvals, nearly all of them explained. Of the ${E.apps.sample} calls to apps' own functions, SignLens explains ${E.apps.explained}: ${E.apps.share}.</p>
<p>A transaction counts as explained here when SignLens reads all of it from descriptions it has reviewed. One it shows only in the app's own words, or of which it reads what you give and not what comes back, carries a warning and does not count. The ${E.unexplained} it does not explain are calls of ${E.unexplainedContracts} contracts, none with more than 32 of them, and 18 creations of a contract. Messages, such as permits and orders, are not in the figure: they leave no transaction to sample.</p>
<p><a href="${E.file}">The ${E.sample} transactions</a>, one to a line with its block. Measured on build <code>${E.build}</code> of the engine.</p>
<h2 id="wallets">Compared with other wallets</h2>
<p>Ledger is not the only wallet that shows what a call does in words. On ${W.date} we read the public code and lists of the wallets that publish theirs, and counted, on the same two samples, the transactions each has a rule for.</p>
<div class="table stack"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">In words</th><th scope="col" role="columnheader">Solana</th><th scope="col" role="columnheader">Ethereum</th><th scope="col" role="columnheader">Ethereum: calls to apps' own functions</th></tr></thead>
<tbody role="rowgroup">
${wallet('SignLens, fully explained', C.share, E.share, E.apps.share)}
${wallet('Ledger, on the device', `${C.ledger.share} at most`, 'Not counted', 'Not counted')}
${wallet('Trezor, on the device', `${W.trezor.solana} at most`, `${W.trezor.ethereum} at most`, `${W.trezor.apps} at most`)}
${wallet('Ambire, in the browser', 'Not supported', `${W.ambire.ethereum} at most`, `${W.ambire.apps} at most`)}
${wallet('The open standards alone: sRFC 39 on Solana, ERC-7730 on Ethereum', `${C.srfc39.share} at most`, `${W.erc7730.ethereum} at most`, `${W.erc7730.apps} at most`)}
</tbody></table></div>
<p>SignLens's figures are measured: the engine ran on every transaction, and one it could not read in full does not count. The others are upper bounds: a rule exists for the call, and whether the wallet showed it well was not tested. The last column says the most about apps, because sends, transfers and approvals are 81% of the Ethereum sample and every wallet here reads most of those. Ledger's list for Ethereum is not open to read, so no figure is given for it.</p>
<ul>
<li>Trezor shows app calls in words on its own screen since September 2026, on Ethereum, Base and other networks, from a public list built on <a href="/clear-signing">ERC-7730</a>: ${W.trezor.formats} functions of ${W.trezor.contracts} contracts on Ethereum. On Solana it knows Solana's own programs and no app.</li>
<li>Ambire, a browser wallet for Ethereum and networks like it, has its own rules for about 40 apps and carries the ERC-7730 registry inside the app (version ${W.ambire.version}).</li>
<li>The open standards are what any wallet could show from published descriptions alone. On Solana those are <a href="#srfc-39">the sRFC 39 display rules on chain</a>. On Ethereum they are the public ERC-7730 registry, in its version of ${W.erc7730.read}, with every send and token call counted as read.</li>
<li>Other wallets decode part of a call, show the names of a function and its arguments with raw values, or show a simulation of the result. Those are not counted here: raw values are not words, and a simulation says what would happen now, not what the signature allows.</li>
</ul>
<h2 id="check">Check it yourself</h2>
<p><a href="${C.file}">The ${C.sample} signatures</a>, one to a line with the block each came from. Fetch any of them from a Solana node and ask <a href="/api">the API</a> about it: the answer's findings say what, if anything, was not read.</p>
<p>The Solana figure is of the transactions of ${C.date}, on build <code>${C.build}</code> of the engine, which describes ${String(C.programs)} programs. A build is one state of the engine and its descriptions, and each gets a name when descriptions are added or corrected. <code>GET ${API}/v1/health</code> answers the build that is serving now, so a figure measured later can be told from this one; a page that names another build, as <a href="/finding-codes">the list of finding codes</a> does, names the one its own content was taken from. Programs change and new ones take over traffic within weeks, so a figure like this goes stale: earlier samples of about a thousand transactions gave 81% in October 2026 and 94% on 7 November, one of 9,940 gave 94.1% on 30 November, and this page is replaced when a new sample is measured.</p>`;
    return {
        path: '/coverage',
        title: 'Coverage: 95.4% on Solana, 90.3% on Ethereum | SignLens',
        description:
            "SignLens fully explained 95.4% of 9,962 ordinary users' Solana transactions (Ledger's clear signing: at most 35.2%) and 90.3% of 10,153 on Ethereum.",
        updated: C.iso,
        section: 'wallets',
        body,
        sources: [
            [
                'Ledger: Solana clear signing, from multiple instructions to one intent (16 November 2026)',
                'https://www.ledger.com/blog-solana-clear-signing',
            ],
            [
                "Ledger's public list of Solana programs (Crypto Asset List service)",
                'https://global.api.prd.ledger.com/cal/v1/solana_programs?output=id,chain_id,program_name,version&ref=branch:main',
            ],
            ['LedgerHQ/app-solana (public source of the Solana app)', 'https://github.com/LedgerHQ/app-solana'],
            ["Trezor's public list of clear-signing descriptions", 'https://github.com/trezor/definitions'],
            ['The ERC-7730 registry', 'https://github.com/ethereum/clear-signing-erc7730-registry'],
            ['Trezor firmware (public source)', 'https://github.com/trezor/trezor-firmware'],
            ["Ambire's rules for explaining a transaction (public source)", 'https://github.com/AmbireTech/ambire-common'],
            ['sRFC 39: Solana Clear Sign (draft)', 'https://github.com/solana-foundation/SRFCs/discussions/4'],
        ],
    };
}
