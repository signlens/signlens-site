// An explanation document (`signlens-explanation/2`) as the SignLens window
// shows it, in HTML that needs no script: the verdict and the summary, or
// each action, the findings, what the transaction does, and the engine's
// full text. Every sentence is the engine's words; the amounts and
// addresses they name are laid out as the extension's `src/ui/render.ts`
// lays them out, with a badge on what SignLens verified.
import { readFileSync } from 'node:fs';
import type { Asked } from './asked.ts';
import { type Html, html } from './html.ts';
import { day } from './page.ts';
import { etherscan, explorer } from './site.ts';
import type { TransactionFile } from './transaction.ts';

type Trust = 'fact' | 'verified' | 'claimed';
type Bound = 'exact' | 'at_least' | 'at_most' | 'unlimited' | 'unknown';
export type Verdict = 'ok' | 'warn' | 'block';
type Severity = 'info' | 'warning' | 'high' | 'critical';

/** The engine's words: the text, and the values it names, part by part. */
interface Message {
    id: string;
    text: string;
    parts: Part[];
}
interface Part {
    text: string;
    value?: Value;
    /** An address written short. */
    short?: Address;
    /** Words the engine emphasises ("UNLIMITED", "NO TIME LIMIT"). */
    emphasis?: boolean;
}
type Value =
    | { type: 'amount'; value: Amount }
    | { type: 'address'; value: Address }
    | { type: 'words'; value: Message }
    | { type: 'text' | 'integer'; value: string };
/** What a section's field can hold beside what a sentence names. */
type FieldValue = Value | { type: 'timestamp'; value: number } | { type: 'bytes'; value: string };
interface Amount {
    units: string;
    asset: { id: string | null; symbol: string | null; decimals: number | null; trust: Trust };
    bound: Bound;
    note: Message | null;
    /** The note in the explanation's language's brackets. */
    note_words: Message | null;
    words: Message;
}
interface Address {
    /** Null where words stand in for an address the engine does not know. */
    address: string | null;
    label: Message | null;
    label_trust: Trust;
    is_self: boolean;
    stand_in: Message | null;
    /** The label and the short address, in the language's order and brackets. */
    words: Message | null;
}

export interface Explanation {
    schema: string;
    summary: Message;
    actions: { instruction: number | null; summary: Message }[];
    verdict: Verdict;
    findings: { severity: Severity; code: string; message: Message; instruction: number | null }[];
    effects: { type: string; message: Message }[];
    raw: { format: string; digest: string | null } | null;
    /** The engine's full text, which it prints for a Solana transaction. */
    text?: string;
    /** What the window lists field by field: an Ethereum request's card shows these where the other has the text. */
    sections?: { title: Message; subtitle: Message | null; fields: { label: Message; value: FieldValue }[] }[];
}

/** A recording: what the API answered for a transaction, and when. */
export interface Recording {
    recorded: string;
    engine: string;
    explanation: Explanation;
}

export function readRecording(slug: string): Recording {
    return JSON.parse(readFileSync(new URL(`../recordings/${slug}.json`, import.meta.url), 'utf8')) as Recording;
}

export const VERDICT_WORD: Record<Verdict, string> = { ok: 'OK', warn: 'Warning', block: 'Blocked' };
const SEVERITY_WORD: Record<Severity, string> = { info: 'Info', warning: 'Warning', high: 'High', critical: 'Critical' };

/** What a marker on a card means, for a reader who hovers it, in the window's words; /how-it-works#reading says it at length. */
const HELP = {
    verified:
        'This name comes from SignLens or from you: its reviewed descriptors, its verified token list, your addresses in its settings, or your address book. The site could not have supplied it.',
    claimed:
        'This came from the site or from the RPC the extension asked, not from the transaction itself. SignLens could not check it, so do not rely on it.',
} as const;

function term(text: string, help: string, className = 'term'): Html {
    return html`<abbr class="${className}" title="${help}">${text}</abbr>`;
}

/** A verified value's badge: a check in a ring, drawn rather than written, so that no name can carry it. */
export const VERIFIED_BADGE = html`<span class="verified-badge" role="img" aria-label="verified" title="${HELP.verified}"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M5 8.2 7.1 10.3 11 6"/></svg></span>`;

/** The marker after a name or an amount: the badge for what SignLens verified, a claim's warning in words, nothing for a fact. */
function marker(trust: Trust): Html | string {
    if (trust === 'verified') return VERIFIED_BADGE;
    if (trust === 'claimed') return html` ${term('(claimed, unverified)', HELP.claimed, 'term unverified')}`;
    return '';
}

function group(digits: string): string {
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function short(address: string): string {
    // As the engine writes them: four characters each side, after the 0x of an Ethereum address.
    if (address.startsWith('0x') && address.length > 14) return `${address.slice(0, 6)}…${address.slice(-4)}`;
    return address.length > 12 ? `${address.slice(0, 4)}…${address.slice(-4)}` : address;
}

/** A message: its words as text, and each value it names laid out as that value is. */
function messageHtml(message: Message | null): Html {
    return html`${(message?.parts ?? []).map(partHtml)}`;
}

function partHtml(part: Part): Html | string {
    if (part.value) return valueHtml(part.value);
    if (part.short) return keyHtml(part.short, true);
    if (part.emphasis) return html`<strong class="emphasis">${part.text}</strong>`;
    return part.text;
}

function valueHtml(value: Value): Html | string {
    switch (value.type) {
        case 'amount':
            return amountHtml(value.value);
        case 'address':
            return addressHtml(value.value);
        case 'words':
            return messageHtml(value.value);
        case 'text':
        case 'integer':
            return value.value;
    }
}

/** An amount as the engine words it, with its marker, and its note after it. */
function amountHtml(amount: Amount): Html {
    const parts = amount.words?.parts ?? [];
    const last = parts.at(-1);
    // The token's name and its badge stay on one line.
    const words =
        amount.asset.trust === 'verified' && last
            ? html`${parts.slice(0, -1).map(partHtml)}<span class="whole">${partHtml(last)}${VERIFIED_BADGE}</span>`
            : html`${messageHtml(amount.words)}${marker(amount.asset.trust)}`;
    return html`<b class="amount">${words}</b>${messageHtml(amount.note_words)}`;
}

/** An address: its label in bold and its short form, or the address itself; the signer's own label is green. */
function addressHtml(address: Address): Html {
    const self = address.is_self ? ' self' : '';
    if (!address.label || !address.words) return html`<span class="address${self}">${keyHtml(address, false)}</span>`;
    const parts = address.words.parts.map((part) => {
        if (part.value?.type === 'words') return html`<b>${part.value.value.text}</b>`;
        if (part.short) return keyHtml(address, true);
        return part.text;
    });
    const at = address.words.parts.findIndex((part) => part.short);
    const before = parts[at - 1];
    if (address.address === null || address.label_trust !== 'verified' || typeof before !== 'string' || !before.endsWith('('))
        return html`<span class="address${self}">${parts}${marker(address.label_trust)}</span>`;
    // The short address, the brackets around it and its badge stay on one line.
    return html`<span class="address${self}">${parts.slice(0, at - 1)}${before.slice(0, -1)}<span class="whole">(${parts.slice(at)}${VERIFIED_BADGE}</span></span>`;
}

/** The address itself, shortened with its whole on hover when `shorten`; or the words that stand in for it. */
function keyHtml(address: Address, shorten: boolean): Html {
    if (address.address === null) return messageHtml(address.stand_in);
    const whole = address.address;
    if (!shorten || short(whole) === whole) return html`<code>${whole}</code>`;
    return html`<code>${term(short(whole), whole)}</code>`;
}

/** A recording's summary, as the window's band shows it: the engine's words, with what they name laid out. */
export function summaryHtml(recording: Recording): Html {
    return messageHtml(recording.explanation.summary);
}

/** The verdict's band and what SignLens found: the top of a card. */
function top(e: Explanation): Html {
    const several = e.actions.length > 1;
    return html`<div class="head"><span class="badge">${VERDICT_WORD[e.verdict]}</span><p class="summary">${several ? `${e.actions.length} actions` : messageHtml(e.summary)}</p></div>
${several ? html`<ol class="actions">${e.actions.map((action) => html`<li>${messageHtml(action.summary)}</li>`)}</ol>` : ''}
${
    e.findings.length > 0
        ? html`<p class="label">What SignLens found</p>
<ul class="findings">${e.findings.map((f) => html`<li class="finding ${f.severity}"><span class="severity">${SEVERITY_WORD[f.severity]}</span> ${messageHtml(f.message)}</li>`)}</ul>`
        : ''
}`;
}

/** The top of a card alone, the verdict and the findings, over a caption of the page's: for the home page, which links to the whole card. */
export function verdictCard(recording: Recording, caption: Html): Html {
    const e = recording.explanation;
    return html`<figure class="explanation verdict-${e.verdict}">
${top(e)}
<figcaption>${caption}</figcaption>
</figure>`;
}

const SEVERITY_RANK: Record<Severity, number> = { info: 0, warning: 1, high: 2, critical: 3 };

/** The colour a severity takes in the window: a high finding is red like a critical one. */
const SEVERITY_COLOUR: Record<Severity, Verdict> = { info: 'ok', warning: 'warn', high: 'block', critical: 'block' };

/** A recording's gravest finding under its severity, in the engine's words, on one line: what SignLens says of a pattern, for a list of them. */
export function findingLine(recording: Recording): Html {
    const e = recording.explanation;
    const finding = e.findings.reduce<(typeof e.findings)[number] | null>(
        (worst, f) => (worst === null || SEVERITY_RANK[f.severity] > SEVERITY_RANK[worst.severity] ? f : worst),
        null,
    );
    if (finding === null)
        return html`<p class="says verdict-${e.verdict}"><span class="badge">${VERDICT_WORD[e.verdict]}</span> ${messageHtml(e.summary)}</p>`;
    return html`<p class="says verdict-${SEVERITY_COLOUR[finding.severity]}"><span class="badge">${SEVERITY_WORD[finding.severity]}</span> ${messageHtml(finding.message)}</p>`;
}

/** The line under a card: where the transaction comes from, and for whom it was explained. */
function caption(tx: TransactionFile, recording: Recording): Html {
    const origin = tx.signature
        ? html`Mainnet transaction <a href="${explorer(tx.signature)}"><code>${short(tx.signature)}</code></a>${tx.slot === null ? '' : html`, slot ${group(String(tx.slot))}`}`
        : html`A constructed transaction, built to show this case; it was never sent`;
    const read =
        tx.accounts.length === 0
            ? ''
            : html`, with the ${tx.accounts.length === 1 ? 'account' : `${tx.accounts.length} accounts`} the explanation asked for, as an RPC returned them on ${tx.accountsRead && day(tx.accountsRead)}`;
    return html`${origin}. Explained for <code>${short(tx.signer)}</code> as the signer, by ${recording.engine}, on ${day(recording.recorded)}${read}.`;
}

/** A value's words alone, for the list of fields. */
function valueText(value: FieldValue): string {
    switch (value.type) {
        case 'amount':
            return value.value.words.text + (value.value.note_words?.text ?? '');
        case 'address':
            return value.value.words?.text ?? value.value.address ?? value.value.stand_in?.text ?? '';
        case 'words':
            return value.value.text;
        case 'timestamp':
            return `${new Date(value.value * 1000).toISOString().slice(0, 19).replace('T', ' ')} UTC`;
        case 'bytes':
            return `0x${value.value}`;
        case 'text':
        case 'integer':
            return value.value;
        default:
            throw new Error(`a field holds a value of a kind this card cannot draw: ${JSON.stringify(value)}`);
    }
}

/** An explanation's sections as text: each one's title, then its fields, a line each. */
function sectionsText(e: Explanation): string {
    return (e.sections ?? [])
        .map((s) =>
            [
                `== ${s.title.text}${s.subtitle ? ` | ${s.subtitle.text}` : ''}`,
                ...s.fields.map((f) => `  ${f.label.text}: ${valueText(f.value)}`),
            ].join('\n'),
        )
        .join('\n\n');
}

/** An Ethereum account in the capitals the explanation writes it in, which are its checksum; as it came when the explanation does not name it. */
function asWritten(account: string, e: Explanation): string {
    const named = JSON.stringify(e).match(/0x[0-9a-fA-F]{40}(?![0-9a-fA-F])/g) ?? [];
    return named.find((address) => address !== account && address.toLowerCase() === account.toLowerCase()) ?? account;
}

/** The card for an Ethereum request, as the window shows it. */
export function requestCard(request: Asked, recording: Recording): Html {
    const e = recording.explanation;
    const link = (hash: string): Html => html`<a href="${etherscan(hash)}"><code>${short(hash)}</code></a>`;
    const origin = request.transaction
        ? html`Mainnet transaction ${link(request.transaction)}${request.block ? html`, block ${group(String(request.block))}` : ''}`
        : request.part_of
          ? html`Taken from the mainnet transaction ${link(request.part_of)}`
          : html`A constructed request, built to show this case; it was never signed`;
    return html`<figure class="explanation verdict-${e.verdict}">
${top(e)}
${
    e.effects.length > 0
        ? html`<p class="label">What this does</p>
<ul class="effects">${e.effects.map((effect) => html`<li>${messageHtml(effect.message)}</li>`)}</ul>`
        : ''
}
<details class="full"><summary>Every field, as the window lists it</summary><pre tabindex="0" aria-label="Every field">${sectionsText(e)}</pre></details>
<figcaption>${origin}. Explained for <code>${short(asWritten(String(request.body.account), e))}</code>, by ${recording.engine}, on ${day(recording.recorded)}. <a href="/how-it-works#reading">How to read this</a>.</figcaption>
</figure>`;
}

/** The card for one transaction, as the window shows it: several actions are counted at the top and listed one a line. */
export function card(tx: TransactionFile, recording: Recording): Html {
    const e = recording.explanation;
    return html`<figure class="explanation verdict-${e.verdict}">
${top(e)}
<p class="label">What this does</p>
<ul class="effects">${e.effects.map((effect) => html`<li>${messageHtml(effect.message)}</li>`)}</ul>
<details class="full"><summary>Full text, as the engine prints it</summary><pre tabindex="0" aria-label="The full text">${e.text ?? ''}</pre></details>
<figcaption>${caption(tx, recording)} <a href="/how-it-works#reading">How to read this</a>.</figcaption>
</figure>`;
}
