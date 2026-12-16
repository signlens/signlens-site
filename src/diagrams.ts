// The site's diagrams: boxes and arrows in HTML, a row on a wide screen and
// a column on a narrow one, styled in static/style.css. Their words are text
// like the rest of the page. What is only drawn (the arrows, the buttons of
// a window) is hidden from a screen reader and left out of the Markdown.
import { type Html, html } from './html.ts';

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
<div class="box">${named('Your wallet', 'Holds your keys, and signs')}<p>It asks you as it always did: Phantom, Backpack, Solflare and others.</p></div>
</div><figcaption>You read the explanation before your wallet is asked. Reject, and the request never reaches your wallet.</figcaption></figure>`;
}
