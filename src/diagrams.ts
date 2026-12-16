// The site's diagrams: boxes and arrows in HTML, a row on a wide screen and
// a column on a narrow one, styled in static/style.css. Their words are text
// like the rest of the page. What is only drawn (the arrows, the buttons of
// a window) is hidden from a screen reader and left out of the Markdown.
import { COVERAGE } from './coverage.ts';
import { type Recording, short, VERDICT_WORD } from './explanation.ts';
import { type Html, html } from './html.ts';
import type { TransactionFile } from './transaction.ts';

/** An arrow from one box to the next, with the words beside it. */
function arrow(words = '', back = false): Html {
    return html`<div class="${back ? 'arrow back' : 'arrow'}"><i aria-hidden="true"></i>${words ? html`<span>${words}</span>` : ''}</div>`;
}

/** Whose box it is, SignLens's own in its colour, over what it does. */
function named(who: string, what: string, ours = false): Html {
    return html`<p class="${ours ? 'label ours' : 'label'}">${who}</p><p class="what">${what}</p>`;
}

/** Where SignLens stands: between the dapp and the wallet. */
export function requestDiagram(): Html {
    return html`<figure class="diagram"><div class="lane three">
<div class="box">${named('A dapp', 'Asks for a signature')}<p>A swap, a deposit, a sign-in, or something worse.</p></div>
${arrow('the request')}
<div class="box lens">${named('SignLens', 'Says what it does, in plain words', true)}<p class="chips"><span class="chip verdict-ok">OK</span> <span class="chip verdict-warn">Warning</span> <span class="chip verdict-block">Blocked</span></p><div class="buttons" aria-hidden="true"><span>Reject</span><span class="go">Continue</span></div></div>
${arrow('the same request, unchanged')}
<div class="box">${named('Your wallet', 'Holds your keys, and signs')}<p>It asks you as it always did: Phantom, Backpack, Solflare, MetaMask and others.</p></div>
</div><figcaption>You read the explanation before your wallet is asked. Reject, and the request never reaches your wallet.</figcaption></figure>`;
}

/** What a wallet gets for a transaction: its bytes in, the document out, and the wallet's own screen. */
export function walletDiagram({ tx, recording }: { tx: TransactionFile; recording: Recording }): Html {
    const { verdict, summary, findings } = recording.explanation;
    const finding = findings[0];
    if (!finding) throw new Error('the wallet diagram shows a finding, and its recording has none');
    // Past the empty signature it starts with, whose every letter is the same.
    const bytes = `${tx.base64.slice(0, 12)}…${tx.base64.slice(88, 176)}…`;
    return html`<figure class="diagram"><div class="lane screen">
<div class="box">${named('What the dapp sends', 'Bytes')}<p class="data">${bytes}</p></div>
${arrow("with your user's address")}
<div class="box lens">${named('The SignLens engine', 'A document', true)}<p class="data"><b>verdict</b>: ${verdict}</p><p class="data"><b>summary</b>: ${summary.text}</p><p class="data"><b>findings</b>: ${finding.code}, ${finding.severity}</p><p class="data"><b>effects</b>, <b>sections</b> and the rest</p><p>From an API, or inside your wallet with no network access.</p></div>
${arrow('JSON, your design')}
<div class="box device verdict-${verdict}">${named("Your wallet's screen", VERDICT_WORD[verdict])}<p><b>${summary.text}</b></p><p>${finding.message.text}</p><div class="buttons" aria-hidden="true"><span>Reject</span></div></div>
</div><figcaption>A balance preview shows no change for this transaction. The engine's words arrive as data, and your wallet draws them.</figcaption></figure>`;
}

/** Where the policy check sits: in a service that signs, which the model cannot change. `asks` is what the model proposed, `reason` the code it was denied with. */
export function agentDiagram(asks: string, reason: string): Html {
    return html`<figure class="diagram"><div class="lane service">
<div class="box">${named('Your agent', 'The model proposes')}<p>${asks}</p></div>
${arrow('a transaction')}
<div class="box zone">${named('Your signing service', 'The model cannot change it')}<p>It holds the owner's policy: which programs, who may receive, how much.</p><p class="outcome verdict-ok"><b>allow</b>: it signs</p><p class="outcome verdict-block"><b>deny</b>: it does not sign. Here the address only looks like the one the owner allowed: <code>${reason}</code></p></div>
<div class="both">${arrow('transaction and policy')}${arrow('allow or deny, with reasons', true)}</div>
<div class="box lens">${named('SignLens', 'Reads every instruction', true)}<p>Who receives what, how much, and whose account it is, judged against the policy.</p></div>
</div><figcaption>The service signs on an allow and on nothing else: not on an error, and not on a timeout.</figcaption></figure>`;
}

/** How the policy check proves a position's owner when the bytes alone do not name one. */
export function positionDiagram(hint: string, code: string): Html {
    return html`<figure class="diagram"><div class="lane checks">
<div class="box lens">${named('First check', 'SignLens answers', true)}<p>The bytes do not say whose position is credited.</p><p class="outcome verdict-block"><b>deny</b>: <code>${code}</code>, <code>hint</code> <code>${short(hint)}</code></p></div>
${arrow('getAccountInfo')}
<div class="box">${named('Your trusted RPC', 'Reads the hinted account')}<p>Returns <code>owner</code>, <code>data</code> and <code>slot</code> at the time of the check.</p></div>
${arrow('ask again with accounts')}
<div class="box lens">${named('Second check', 'SignLens decodes it', true)}<p class="outcome verdict-ok"><b>allow</b>: the owner is yours or a recipient, and the other rules pass</p><p class="outcome verdict-block"><b>deny</b>: another owner, <code>beneficiary.not_allowed</code></p></div>
</div><figcaption>Read the hinted accounts from an RPC you trust right before the check, then send them in <code>accounts</code>.</figcaption></figure>`;
}

/** The three coverage figures as bars from zero to all of the sample. The widths are the figures themselves. */
export function coverageChart(linkToMeasurement = true): Html {
    const { date, sample, share, ledger, srfc39 } = COVERAGE;
    const bar = (what: string, width: string, words: string, ours = false): Html =>
        html`<li><span>${what}</span>: <b>${words}</b><svg class="${ours ? 'share ours' : 'share'}" aria-hidden="true"><rect class="all" width="100%" height="100%"/><rect width="${width}" height="100%"/></svg></li>`;
    const link = linkToMeasurement ? html`<a href="/coverage">The measurement</a>.` : html`<a href="#sample">How the sample was drawn</a>.`;
    return html`<figure class="diagram chart"><p class="what">Of ${sample} transactions ordinary users signed on Solana mainnet, the share each one covers</p>
<ul>
${bar('SignLens, fully explained', share, share, true)}
${bar("Programs Ledger's clear signing lists", ledger.share, `at most ${ledger.share}`)}
${bar('Programs with sRFC 39 display rules on chain', srfc39.share, `at most ${srfc39.share}`)}
</ul><figcaption>Measured on ${date}, all three on the same transactions. ${link}</figcaption></figure>`;
}
