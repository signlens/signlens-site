// Install, privacy, security, and the page for a path that does not exist.
import { html } from '../html.ts';
import { installButtons, type Page } from '../page.ts';
import { CHROME, FIREFOX, RELEASES, REPOSITORY, SECURITY_EMAIL, SITE_REPOSITORY, SUPPORT_EMAIL, VERSION } from '../site.ts';

export function installPage(): Page {
    const body = html`<h1>Install SignLens</h1>
<p class="lead">SignLens ${VERSION} is a free beta for desktop Chrome, Brave and Edge (version 111 or later) and Firefox (140 or later). It is on the Chrome Web Store and on Firefox Add-ons. It explains what dapps ask you to sign on Solana and Ethereum and, early, on Base.</p>
${installButtons()}
<p class="muted fine">Brave installs it from the Chrome Web Store too, and so does Edge once you choose "Allow extensions from other stores" in the banner at the top of the store.</p>
<h2>Then connect through SignLens</h2>
<ol>
<li>A new install opens a setup page in a tab of its own: add your wallet addresses there, so that explanations can say "you", and pin SignLens to the toolbar.</li>
<li>In a dapp, choose <b>SignLens</b> when it asks you to connect a wallet, not your wallet itself. SignLens then connects to your own wallet; if the page has several, it asks once which one.</li>
<li>From then on every request opens the SignLens window first. Continue, and your wallet asks you as usual.</li>
</ol>
<h3 id="ethereum">On Ethereum</h3>
<p>SignLens is in the wallet list beside MetaMask or Rabby. To sign with MetaMask while Phantom or Backpack is your Solana wallet, choose MetaMask under "Ethereum wallet" in the settings. <a href="/how-it-works#ethereum">How it works on Ethereum</a>.</p>
<h3 id="settings">The settings</h3>
<p>In the popup's settings you can:</p>
<ul>
<li>choose the language SignLens and its explanations are in;</li>
<li>choose the Solana wallet and the Ethereum wallet it passes requests to;</li>
<li>list your own addresses, so that explanations can say "you";</li>
<li>keep an address book, so that transfers name the people you pay and <a href="/warnings/address-poisoning">lookalikes</a> stand out;</li>
<li>under Advanced, set your own RPCs for Solana, Ethereum and Base, the nodes SignLens asks for what a transaction refers to;</li>
<li>see what each server is sent, under "What is sent, and where";</li>
<li>turn "Explain Ethereum requests" off;</li>
<li>turn off "Show the explanation and ask first": then only the requests SignLens would refuse open the window, and the rest go straight on to your wallet.</li>
</ul>
<h2>Chrome, Brave and Edge</h2>
<p>Open <a href="${CHROME}">SignLens in the Chrome Web Store</a> and choose "Add to Chrome". The browser keeps it up to date.</p>
<p>To load a package you have checked yourself instead, download <code>signlens-extension-${VERSION}.zip</code> from the <a href="${RELEASES}">latest release</a>. It comes with its SHA-256 checksum and a build attestation; the <a href="${REPOSITORY}#verifying-a-package">README says how to check them</a>. Unzip it, open <code>chrome://extensions</code>, turn on "Developer mode", choose "Load unpacked" and pick the unzipped folder. An extension loaded this way does not update itself.</p>
<h2>Firefox</h2>
<p>Open <a href="${FIREFOX}">SignLens on Firefox Add-ons</a> and choose "Add to Firefox". Firefox keeps it up to date. If the SignLens popup says the browser has not let it reach the API, press "Allow https access" there.</p>
<p class="note">SignLens never asks for a seed phrase or a private key, and never signs anything. Anything that asks you for one, in SignLens's name or not, is a scam.</p>`;
    return {
        path: '/install',
        title: 'Install SignLens for Chrome and Firefox',
        description: `Install the SignLens ${VERSION} beta from the Chrome Web Store for Chrome, Brave and Edge, or from Firefox Add-ons, and connect it in front of your wallet.`,
        updated: '2026-12-28',
        body,
    };
}

export function privacyPage(): Page {
    const body = html`<h1>Privacy</h1>
<p class="lead">What the SignLens extension and this site send, to whom, and what is kept. Last changed 29 December 2026.</p>
<h2>The extension</h2>
<h3>What goes to the SignLens API</h3>
<p>In this beta, SignLens's server computes the explanation. For each transaction a dapp asks you to sign, the extension sends the SignLens API:</p>
<ul>
<li>the transaction, and the addresses its lookup tables load;</li>
<li>the outcome of the simulation, if it ran;</li>
<li>at most eight of your addresses from the settings (in watch-only mode the watched one), so that the explanation can say "you";</li>
<li>the language you chose in the settings, if any, then the languages your browser asks for, at most eight in all, so that it is worded in the first of them SignLens has;</li>
<li>at most 64 addresses from your address book, each with a stand-in for its name: its place in the list and a random tag drawn for each request, which says nothing of the name. The extension puts the names back before the window shows the explanation, so they never leave your browser.</li>
</ul>
<p>It asks again:</p>
<ul>
<li>when account lookup is on and the explanation names accounts it would read, such as a multisig proposal and the transaction it stores or a DAO proposal and its options: with those accounts as your RPC returned them, at most twice;</li>
<li>when token lookup is on and the explanation leaves tokens unnamed: with their symbols;</li>
<li>when you press "Try again" or "Show in English" in the window.</li>
</ul>
<p>This happens when the dapp asks, before the window opens, and also when "Show the explanation and ask first" is off and no window opens. A Solana message to sign never leaves the extension: SignLens shows it as it is.</p>
<p>For each request the API logs the time, how long it took, the verdict, the finding codes, the program names, the size and a SHA-256 hash of the transaction's message, and keeps nothing else. The hash cannot be turned back into the transaction, but once the transaction is on chain anyone can compute the same hash from it, so a log line can be matched to that transaction and its signer.</p>
<h3>Ethereum requests</h3>
<p>With "Explain Ethereum requests" on in the settings, as it is unless you turn it off, SignLens also stands before your Ethereum wallet. For each request an Ethereum site asks you to sign, the extension sends the SignLens API:</p>
<ul>
<li>the request as the site made it: the text to sign, the typed data (a token approval or an order, for instance) or the transaction;</li>
<li>the chain your wallet says it is on;</li>
<li>at most eight of your Ethereum addresses from the settings, so that the explanation can say "you";</li>
<li>at most 64 Ethereum addresses from your address book, each with a stand-in for its name, as above;</li>
<li>your languages, as above;</li>
<li>with a sign-in message, the site you are on, to be checked against the site the message names: in Firefox only once you allow it, which Firefox asks when you turn Ethereum requests on, and which "Permissions and data" in its add-ons manager changes. Without it, the window says that the site could not be checked;</li>
<li>for a transaction, what it read from your RPC, below: which code each contract the transaction calls runs, when that code can be replaced, for the contract or for the function called; for each Uniswap or Aerodrome liquidity position the transaction names only by its number, its two tokens and, for a position of Uniswap v3 or Aerodrome, who holds it; and, when simulation is on, what your RPC says the transaction would do.</li>
</ul>
<p>Your Solana addresses and the Solana addresses in your address book do not go with an Ethereum request.</p>
<p>For an Ethereum request the API logs the time, how long it took, the verdict, the finding codes, the request's method (such as <code>personal_sign</code>) and its chain, the size, and for a message the Keccak-256 hash that is signed, and keeps nothing else: never the text, the typed data, your addresses or the site. Whoever has the message, the site that asked among them, can compute the same hash, and so match a log line to it.</p>
<h3>Your IP address</h3>
<p>Every request reaches the API through Cloudflare, which sees your IP address, as it does for any site it serves. The API uses the address only to count your requests against its limit, in memory and as a keyed hash, and logs it nowhere.</p>
<h3>Where the API runs</h3>
<p>The SignLens API runs on servers SignLens operates, one of them at Google Cloud in the United States. Cloudflare sends each request to the server nearer to you, and to another when one is down; Google processes the requests that reach its server for SignLens. Each keeps its own log and the feedback it receives, as below, and SignLens copies the feedback to its own computer to read it.</p>
<h3>Your RPC and the token list</h3>
<p>The RPC in the settings, by default the public <code>solana-rpc.publicnode.com</code>:</p>
<ul>
<li>is asked for the lookup tables of every transaction that uses any;</li>
<li>sees the whole transaction when simulation is on;</li>
<li>is asked for the accounts an explanation names when account lookup is on, and for the mints of unlisted tokens when token lookup is on. Those mints also go to the token list, by default Jupiter's <code>lite-api.jup.ag</code>.</li>
</ul>
<p>Simulation, account lookup and token lookup are on by default; the settings turn them off, and the RPC and the token list can be your own.</p>
<p>With Ethereum requests on, the RPCs for Ethereum and Base, by default the public <code>ethereum-rpc.publicnode.com</code> and <code>base-rpc.publicnode.com</code>, are asked for each transaction:</p>
<ul>
<li>which code each contract it calls runs, when that code can be replaced, for the contract or for the function called;</li>
<li>for each Uniswap or Aerodrome liquidity position it names only by number, at most eight, its two tokens and, for a position of Uniswap v3 or Aerodrome, who holds it;</li>
<li>when simulation is on, what the transaction would do.</li>
</ul>
<p>They see those contracts' addresses, which of their functions is called, those positions' numbers and your IP address. For the simulation they also see your address, the whole transaction, and any spender it would give an allowance to; the setting turns that off, and then they see nothing else of the request. The settings can point them at your own.</p>
<h3>Feedback</h3>
<p>The feedback strip under an explanation sends nothing until you rate it, and says what a rating sends before you give one. A rating sends, for each transaction explained:</p>
<ul>
<li>the rating and your comment;</li>
<li>a hash of the transaction;</li>
<li>the site's host and the extension's version (in Firefox only once you allow them);</li>
<li>the wallet method the site called, and the language the explanation was in;</li>
<li>what the window showed you: the verdict, the summary, with any contact in it as "a contact", the findings by code and severity, and the program each instruction calls.</li>
</ul>
<p>The transaction itself goes only if you tick "Send this transaction to SignLens so it can be looked into", which is offered unticked. A rating of an Ethereum message names it by the hash that is signed, and the message never goes with it: the box is not offered. An Ethereum transaction has no such hash, so it cannot be rated.</p>
<p>Feedback is kept to improve the explanations; to have yours deleted, write to <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a> with the time you sent it.</p>
<h3>What the dapp learns</h3>
<p>The dapp is told whether the request was passed on, rejected by you, or refused by SignLens and why, never the verdict or the explanation. In watch-only mode it learns the watched address only once you allow it.</p>
<h2 id="policy-check">The policy check</h2>
<p>A program that asks <a href="/policy-check">the policy check</a> about a transaction, such as an agent's wallet, sends the SignLens API the transaction, the addresses its lookup tables load, and the policy: the wallets, the programs, the recipients and the caps its owner wrote. The API keeps neither the transaction nor the policy.</p>
<p>It logs what it logs for an explanation, as above, and with it the decision, the reason codes, and a SHA-256 hash of the policy as it was judged: nothing the policy says, no wallet, recipient, program list or cap. The hash is the same for every request under one policy, so the log can count a policy's requests without knowing whose it is. The client's IP address is used as above.</p>
<h2>This site</h2>
<p>signlens.dev is static pages served by Cloudflare. It sets no cookies of its own and runs no script but Cloudflare Web Analytics, which counts visits, the pages viewed, the referring site and the visitor's country, without cookies or local storage. Cloudflare processes those requests for us; its own security systems may set a strictly necessary cookie when they inspect traffic.</p>
<h2>What SignLens does not do</h2>
<p>No accounts, no advertising, no selling or sharing of data, no tracking across sites. The extension's source is public (<a href="${REPOSITORY}">${REPOSITORY.replace('https://', '')}</a>), and so is this site's (<a href="${SITE_REPOSITORY}">${SITE_REPOSITORY.replace('https://', '')}</a>).</p>
<h2>Questions</h2>
<p>Write to <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>`;
    return {
        path: '/privacy',
        title: 'Privacy | SignLens',
        description:
            'What the SignLens extension sends to its API, your RPC and the token list, what is kept, and what signlens.dev counts.',
        updated: '2026-12-28',
        contents: true,
        body,
    };
}

export function securityPage(): Page {
    const body = html`<h1>Security</h1>
<p class="lead">How to report a problem, and how to check that the SignLens you run is the one published.</p>
<h2>Reporting a vulnerability</h2>
<p>A way to make SignLens show a transaction as something it is not, pass a request on without your decision, or send what it says it does not: write to <a href="mailto:${SECURITY_EMAIL}">${SECURITY_EMAIL}</a>, not to the issue tracker, as the extension's <a href="${REPOSITORY}/blob/master/SECURITY.md">security policy</a> says. An explanation that is wrong or unclear goes through the feedback strip under it.</p>
<h2>What SignLens never does</h2>
<ul>
<li>It never asks for a seed phrase or a private key, and holds none.</li>
<li>It never signs anything: every signature is your own wallet's, after its own prompt.</li>
<li>It never changes a transaction: what goes to your wallet is the copy of the bytes it explained.</li>
</ul>
<h2>Checking a release</h2>
<p>Each release package is built reproducibly, on Linux, macOS and Windows, which must produce the same bytes, and is published with its SHA-256 and a build provenance attestation. The README's <a href="${REPOSITORY}#verifying-a-package">verifying a package</a> shows how to check both, and how to rebuild a release from its tag and get the same bytes.</p>
<h2>Permissions</h2>
<p>The extension stores its settings, and reaches the SignLens API, the RPCs for Solana, Ethereum and Base, and the token list, all named on <a href="/privacy">the privacy page</a>. It runs in the pages you visit to offer itself as a wallet to dapps there.</p>`;
    return {
        path: '/security',
        title: 'Security | SignLens',
        description: 'How to report a SignLens vulnerability, what SignLens never does, and how to verify a release package.',
        updated: '2026-12-28',
        body,
    };
}

export function notFoundPage(): Page {
    const body = html`<h1>Nothing here</h1>
<p class="lead">There is no page at this address.</p>
<p>The <a href="/">home page</a> says what SignLens is; the <a href="/examples/">examples</a> show it on real transactions.</p>`;
    return {
        path: '/404',
        title: 'Not found | SignLens',
        description: 'There is no page at this address.',
        updated: '2026-10-25',
        body,
        hidden: true,
    };
}
