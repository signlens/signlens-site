// For teams building an agent that holds a wallet: the policy check, what
// its owner can say in a policy, and the reference of the request and the
// answer. Every request and answer shown is a recording (src/asked.ts).

import { asked } from '../asked.ts';
import { COVERAGE, measuredOrEdited, PROGRAMS } from '../coverage.ts';
import { agentDiagram, positionDiagram } from '../diagrams.ts';
import { type Html, html } from '../html.ts';
import type { Page } from '../page.ts';
import { API, CONTACT_EMAIL } from '../site.ts';

/** A transfer to an address that imitates an allowed recipient: denied. */
const DENIED = 'agent-check-denied';
/** A swap on Jupiter inside its policy: allowed. */
const ALLOWED = 'agent-check-allowed';
/** A deposit into Kamino Lend under a policy with a token cap: allowed. */
const LENDING = 'agent-check-lending';

/** A repayment on Kamino Lend, asked about without the obligation's account and with it. */
const REPAY = 'agent-check-repay';
const REPAY_ACCOUNT = 'agent-check-repay-account';

/** Liquidity added to a Meteora DLMM position that already existed, asked about without the position's account and with it. */
const LIQUIDITY = 'agent-check-liquidity';
const LIQUIDITY_ACCOUNT = 'agent-check-liquidity-account';

/** What the explanation of that instruction says of the position, which the page quotes. */
const UNSEEN = 'SignLens cannot see who owns that position';

/** The programs the fuller policy lists, by name. */
const LISTED_PROGRAMS: [string, string][] = [
    ['System', '11111111111111111111111111111111'],
    ['Compute Budget', 'ComputeBudget111111111111111111111111111111'],
    ['Token', 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'],
    ['Associated Token', 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL'],
    ['Jupiter', 'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4'],
    ['Kamino Lend', 'KLend2g3cP87fffoy8q1mQqGKjrxjC8boSyAYavgmjD'],
];

const UPDATED = '2026-12-29';

interface Check {
    schema: string;
    decision: string;
    reasons: Record<string, unknown>[];
    unjudged: unknown[];
    program_accounts: unknown[];
    policy: { schema: string; hash: string };
    explanation: { schema: string; verdict: string; summary?: { text: string }; effects?: { message: { text: string } }[] };
}

function check(slug: string): Check {
    return asked(slug).answer as unknown as Check;
}

/** The request for a shell, as it was sent. */
function curl(slug: string): string {
    const { path, body } = asked(slug);
    const { policy, ...rest } = body;
    const lines = Object.entries(rest).map(([name, value]) => `"${name}": ${JSON.stringify(value)}`);
    const indented = JSON.stringify(policy, null, 2).replace(/\n/g, '\n       ');
    return `curl ${API}${path} \\\n  -H 'Content-Type: application/json' \\\n  -d '{${lines.join(',\n       ')},\n       "policy": ${indented}}'`;
}

/** The accounts a request sent, each with its data cut to its first characters. */
function accountsOf(slug: string): string {
    const accounts = asked(slug).body.accounts as { address: string; owner: string; slot: number; data: string }[];
    return `"accounts": ${JSON.stringify(
        accounts.map(({ address, owner, slot, data }) => ({ address, owner, slot, data: `${data.slice(0, 44)}…` })),
        null,
        2,
    )}`;
}

/** A request's policy, as it was sent. */
function policyOf(slug: string): string {
    return JSON.stringify(asked(slug).body.policy, null, 2);
}

/** The answer with its explanation cut down to the verdict and the summary; the rest as it came, in the order the reference gives. */
function answerOf(slug: string): string {
    const { schema, decision, reasons, unjudged, program_accounts, policy, explanation } = check(slug);
    return JSON.stringify(
        {
            schema,
            decision,
            reasons: reasons.map(({ code, rule, ...what }) => ({ code, rule, ...what })),
            unjudged,
            program_accounts,
            policy: { schema: policy.schema, hash: policy.hash },
            explanation: { schema: explanation.schema, verdict: explanation.verdict, summary: { text: explanation.summary?.text } },
        },
        null,
        2,
    );
}

const POLICY_FIELDS: [string, string][] = [
    ['schema', '<code>"signlens-policy/1"</code>. Required.'],
    ['chain', '<code>"solana"</code>. Required.'],
    ['wallets', "The agent's own wallets, 1 to 8. Required. One of them must sign, and what moves between them is not spending."],
    [
        'programs',
        "Every program an instruction of the transaction may invoke, at most 64. The programs that carry any transaction (System, Compute Budget, the token programs, Associated Token) are listed like the others. The list is of the programs the transaction's own instructions invoke; what a reviewed program calls inside, as a router calls its venues, is covered by SignLens's review of that program.",
    ],
    ['recipients', "Wallets that may receive besides the agent's own, at most 64. A token account is judged by the wallet that owns it."],
    [
        'spend.native',
        "The lamports one transaction may spend, as SOL or as wrapped SOL, as a decimal string: transfers out, the fee, and the rent of accounts created for others. It is one total for the transaction, over all the policy's wallets together. Left out, no SOL may leave, wrapped or not, the fee included.",
    ],
    [
        'spend.tokens',
        "For each mint, the base units one transaction may spend, as a decimal string, over all the policy's wallets together; at most 64 mints. A token with no cap may not leave. The wrapped-SOL mint is never listed here: wrapped SOL is SOL, spent under <code>spend.native</code>, and a policy that caps it as a token is refused.",
    ],
    [
        'allow.delegations',
        'Whether the agent may approve a spender. Off unless set to <code>true</code>; an approval is then held to the recipients and the caps.',
    ],
    [
        'allow.authority_changes',
        'Whether the agent may change an owner or an authority. Off unless set to <code>true</code>; the new one must then be an allowed recipient.',
    ],
    ['allow.durable_nonce', 'Whether a transaction may be kept valid by a durable nonce. Off unless set to <code>true</code>.'],
    ['max_slippage_bps', 'The most slippage a swap may state, in basis points. Left out, it sets no maximum; the caps still hold.'],
    [
        'max_jito_tip',
        'The lamports one transaction may tip Jito, all its tips together, as a decimal string. Tips count under <code>spend.native</code> too. Left out, no tip is allowed.',
    ],
];

const RULES: [string, string, string][] = [
    [
        'engine',
        'SignLens blocks the transaction, could not explain part of it, or raises a high or critical finding that no switch of the policy permits.',
        'explanation.blocked, explanation.incomplete, finding.high, effect.not_judged',
    ],
    ['lookup_tables', 'The transaction loads addresses from lookup tables and the request did not give them.', 'lookup_tables.unresolved'],
    ['signer', "None of the transaction's signers is one of the policy's wallets.", 'signer.not_a_wallet'],
    ['programs', 'An instruction invokes a program the policy does not list.', 'program.not_allowed'],
    [
        'recipients',
        "A transfer, or a closed account's balance, goes somewhere that is not the agent's own, an allowed recipient's, a program the transaction invokes, or (a transfer only) a listed program's own account; or to an account whose owner cannot be shown.",
        'recipient.not_allowed, destination.unresolved, recipient.unresolved',
    ],
    [
        'beneficiary',
        'An instruction pays from the agent\'s accounts into a program and credits a position there, a loan, a liquidity position or a stake, and the position is not shown to belong to one of the policy\'s wallets or recipients. <a href="#position">How the owner is shown</a>.',
        'beneficiary.unproven, beneficiary.not_allowed',
    ],
    [
        'spend',
        "What leaves the agent's accounts in one asset is over its cap, the asset has no cap, or the amount has no upper bound.",
        'spend.over_cap, spend.not_capped, spend.asset_unknown, spend.unbounded',
    ],
    [
        'delegations',
        'An approval of a spender while the switch is off; with it on, one with no upper bound, over the cap, or to a spender that is not an allowed recipient.',
        'delegation.not_allowed, delegation.unbounded, delegation.delegate_not_allowed',
    ],
    [
        'authority_changes',
        'A change of owner or authority while the switch is off; with it on, one to an address that is not an allowed recipient.',
        'authority.change_not_allowed, authority.new_authority_not_allowed',
    ],
    ['durable_nonce', 'The transaction is bound to a durable nonce while the switch is off.', 'nonce.durable_not_allowed'],
    [
        'tips',
        "A tip to Jito with no <code>max_jito_tip</code>, or the transaction's tips to Jito together over it.",
        'tip.not_allowed, tip.over_max',
    ],
    [
        'slippage',
        'With <code>max_slippage_bps</code> set: a swap states more slippage than that, or has no minimum output.',
        'slippage.over_max, slippage.no_minimum, slippage.unknown',
    ],
];

/** The accounts the check takes for a program's own today, as the engine's reference lists them. */
const PROVEN: [string, string][] = [
    ['Relay depository', 'The vault a deposit of SOL is paid into'],
    ['marginfi', "A bank's liquidity vault, which a deposit and a repayment are paid into"],
    ['Kamino Lending Vault', "A vault's token account, which an investment's rounding unit is paid into"],
    ['Jupiter Lend Borrow', 'The vaults a deposit of collateral and a repayment are paid into'],
    ['Kamino Lend', "The queue vault a queued withdrawal's collateral tokens wait in"],
];

function codes(list: string): Html[] {
    return list.split(', ').map((code, i) => html`${i > 0 ? ', ' : ''}<code>${code}</code>`);
}

export function forAgentsPage(): Page {
    const denied = check(DENIED);
    const imitates = denied.reasons.find((reason) => reason.rule === 'recipients')?.code;
    if (typeof imitates !== 'string') throw new Error('agents: the example is no longer denied for its recipient');
    const body = html`<h1>SignLens for agents</h1>
<p class="lead">Before an AI agent signs a Solana transaction, SignLens checks it against a policy the wallet's owner wrote and answers allow or deny, with the reasons. Your code signs on allow and stops on deny. One request to an API, open to try with no key.</p>
<div class="actions"><a class="button primary" href="#try">Try the check</a><a class="button" href="#contact">Contact</a></div>
${agentDiagram(denied.explanation.summary?.text ?? '', imitates)}
<p>The API keeps neither the policy nor the transaction, and holds no key of the wallet's.</p>
<h2 id="policy">What the owner says in a policy</h2>
<p>An agent signs with nobody reading the wallet's window. Its owner says beforehand what it may do, in a small JSON document that travels with each request:</p>
<ul>
<li><b>Which programs</b> its transactions may call. A program SignLens has no reviewed description of is denied whatever the policy lists.</li>
<li><b>Who may receive</b>: the agent's own wallets, and the recipients the owner names. A token account is judged by the wallet that owns it, worked out from the addresses and not taken on the transaction's word. A deposit, a repayment or added liquidity must credit a position of the agent's own or of a recipient: a payment into a position whose owner is not shown is denied.</li>
<li><b>How much</b> of SOL and of each token one transaction may spend, in the token's own units. An amount with no upper bound is denied.</li>
<li><b>What it may never do</b> unless the owner turns it on: approve a spender, change an account's owner or authority, sign a transaction that a durable nonce keeps valid.</li>
<li><b>How much slippage</b> a swap may state, and how much it may tip Jito.</li>
</ul>
<p><a href="/policy-check#policy">Every field of the policy</a>.</p>
<h2 id="try">Try it</h2>
<p>Open to try with no key, at ten requests a minute for each client IP address. This policy lets an agent send up to 1 SOL in a transaction, to one recipient. The transaction it is asked about sends 0.1 SOL to an address that shares its first and last four characters with that recipient and is a different address: <a href="/warnings/address-poisoning">address poisoning</a>.</p>
<pre tabindex="0" aria-label="The request">${curl(DENIED)}</pre>
<p>The answer, with its explanation cut down to the verdict and the summary:</p>
<pre tabindex="0" aria-label="The answer">${answerOf(DENIED)}</pre>
<p>The decision is <code>${denied.decision}</code>, and <code>decision</code> is the field your code acts on. The explanation's <code>verdict</code> is what SignLens would tell a person reading the window: here <code>${denied.explanation.verdict}</code>, a finding to read before approving. An agent's wallet has nobody to read it, so the check turns it into a decision: a verdict of <code>block</code> always denies, a high or critical finding denies unless a switch of the policy permits it, and a transaction with a verdict of <code>ok</code> is still denied when it breaks one of the policy's rules. Each reason has a stable <code>code</code> (<code>finding.high</code> points at a finding of the explanation, which has <a href="/finding-codes">a code of its own</a>), the <code>rule</code> of the policy it comes from, and what in the transaction caused it. The <code>explanation</code> is the whole document SignLens gives for the transaction, the same one <a href="/api#answer">a wallet shows a person</a>, so a log of the agent's decisions can say in words what was refused. The <code>policy.hash</code> identifies the policy that was judged, so the owner can tell that it was theirs.</p>
<p>A swap on Jupiter that stays inside its policy is <a href="/policy-check#allowed">allowed</a>.</p>
<h2 id="reads">What the check reads</h2>
<p>The check judges what the transaction does, not the fields it carries. It rests on the engine that explains transactions in the SignLens extension and for wallets:</p>
<ul>
<li><b>Reviewed descriptions of ${String(PROGRAMS)} Solana programs</b>, among them Jupiter, Kamino, Meteora, Raydium, Orca and Pump: <a href="/supported#solana">the list</a>. On ${COVERAGE.date} SignLens fully explained ${COVERAGE.share} of ${COVERAGE.sample} transactions ordinary users signed (<a href="/coverage">the measurement</a>).</li>
<li><b>Who receives what inside a program</b>: a swap's output, a deposit, a withdrawal, each with the bound the signed bytes guarantee: at most, at least, or exactly.</li>
<li><b>Owners, not token accounts</b>: an account is the agent's, or a recipient's, when its address follows from that wallet's address and the token.</li>
<li><b>The addresses lookup tables load</b>, which you send with the request, so that no account of the transaction goes unread.</li>
<li><b>The findings</b>: an <a href="/warnings/token-account-owner-change">account given away</a>, an <a href="/warnings/unlimited-token-approval">unlimited approval</a>, a <a href="/warnings/durable-nonce">signature that never expires</a>, a <a href="/warnings/address-poisoning">lookalike</a> of a recipient, a <a href="/warnings/swap-output-elsewhere">swap paid to someone else</a>.</li>
</ul>
<p>The decision is reproducible: the same request gives the same answer from the same build of the engine, and every reason points at what it rests on.</p>
<h2 id="integrate">Put it before the signature</h2>
<p>The check answers at <code>POST ${API}/v2/check</code>. Call it just before the signature: from the code that signs, or, when a wallet provider holds the agent's key, from the code that asks the provider for one.</p>
<ol>
<li>Build the transaction as you do now, and read the addresses its lookup tables load from your RPC.</li>
<li>Send it with the owner's policy.</li>
<li>Sign when the <code>decision</code> is <code>allow</code>. On <code>deny</code>, on anything but a <code>200</code>, and when the request times out or cannot reach the API, do not sign; the reasons of a deny say what to tell the owner.</li>
</ol>
<p id="where">Keep that code, and the policy the owner writes, in a service of your own that the model cannot change. The <code>policy.hash</code> in each answer says which policy was judged.</p>
<p><a href="/policy-check">The reference</a> has the request's fields, the policy, the answer, every rule and its reason codes.</p>
<h2 id="contact">Contact</h2>
<p>Write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> about a program your agent needs or how the check fits your wallet. For production, an agent team gets a dedicated API, with limits and availability by agreement.</p>`;
    return {
        path: '/for-agents',
        title: 'SignLens for agents: a policy check before an agent signs',
        description:
            "Send a Solana transaction and the wallet owner's policy; get allow or deny, with reasons, from the engine that explains transactions. Open to try, no key.",
        updated: measuredOrEdited(UPDATED),
        section: 'agents',
        body,
    };
}

export function policyCheckPage(): Page {
    const allowed = check(ALLOWED);
    const lending = check(LENDING);
    const repay = check(REPAY);
    const repayAccount = check(REPAY_ACCOUNT);
    const obligation = repay.reasons[0]?.address ?? '';
    const { code: unproven, hint } = repay.reasons[0] ?? {};
    const hinted = Array.isArray(hint) ? hint[0] : undefined;
    if (typeof unproven !== 'string' || typeof hinted !== 'string') {
        throw new Error('policy check: the repayment example is no longer denied with a hint');
    }
    const liquidity = check(LIQUIDITY);
    const liquidityAccount = check(LIQUIDITY_ACCOUNT);
    const position = liquidity.reasons[0]?.address ?? '';
    for (const answer of [liquidity, liquidityAccount]) {
        if (!answer.explanation.effects?.some((effect) => effect.message.text.includes(UNSEEN))) {
            throw new Error('policy check: the explanation no longer says what the page quotes of the position');
        }
    }
    const body = html`<h1>The SignLens policy check</h1>
<p class="lead">The policy check answers one question for the owner of a wallet an AI agent holds: does this Solana transaction, as SignLens explains it, stay inside the policy I wrote? Send the transaction and the policy to <code>POST ${API}/v2/check</code>; the answer is <code>allow</code> or <code>deny</code>, with reasons as stable codes and the explanation they rest on. <a href="/for-agents">What it is for</a>.</p>
<ul class="contents">
<li><a href="#request">Asking</a><ul><li><a href="#request">The request</a></li><li><a href="#answer">The answer</a></li><li><a href="#fields">The request's fields</a></li></ul></li>
<li><a href="#policy">The policy</a><ul><li><a href="#policy">Its fields</a></li><li><a href="#token-caps">A policy with a token cap</a></li><li><a href="#sol">SOL and wrapped SOL</a></li><li><a href="#tips">A tip to Jito</a></li><li><a href="#allowed">An allowed transaction</a></li></ul></li>
<li><a href="#rules">The rules</a><ul><li><a href="#rules">The rules and their reason codes</a></li><li><a href="#program-accounts">A program's own account</a></li><li><a href="#position">A position that is credited</a></li></ul></li>
<li><a href="#limits">Using it</a><ul><li><a href="#limits">Limits</a></li><li><a href="#kept">What is kept</a></li></ul></li>
</ul>
<h2 id="request">The request</h2>
<p>A JSON body with <code>Content-Type: application/json</code>: what <a href="/api#explain">an explanation's request</a> takes, and the policy.</p>
<pre tabindex="0" aria-label="The request">${curl(DENIED)}</pre>
<h2 id="answer">The answer</h2>
<p>A document with <code>"schema": "signlens-check/1"</code>, with status <code>200</code> for either decision. For the transfer above, with its explanation cut down to the verdict and the summary:</p>
<pre tabindex="0" aria-label="The answer to the transfer">${answerOf(DENIED)}</pre>
<dl class="facts">
<dt><code>decision</code></dt><dd><code>allow</code> or <code>deny</code>: <code>allow</code> when <code>reasons</code> is empty. Act on this field, not on the explanation's <code>verdict</code>, which is what a person would be shown: a verdict of <code>block</code> always denies, a <code>high</code> or <code>critical</code> finding denies unless a switch of the policy permits it, and a verdict of <code>ok</code> is denied when the transaction breaks a rule.</dd>
<dt><code>reasons</code></dt><dd>Why it was denied; empty when it is allowed. Each has a <code>code</code>, the <code>rule</code> it comes from, and what caused it, by reference into the explanation: the <code>effect</code>, the <code>finding</code> (its own code is one of <a href="/finding-codes">the finding codes</a>) or the <code>instruction</code>, and where they apply the <code>program</code>, the <code>address</code> and the wallet that is its <code>owner</code>, the <code>asset</code> that moved (<code>native</code> or a mint), the <code>amount</code> and the <code>cap</code> in base units (for <code>tip.over_max</code> the tips' total and the maximum), on <code>spend.over_cap</code> and <code>spend.not_capped</code> for SOL how much of the amount left as <code>wrapped</code> SOL when some of it did (when all of it did, <code>asset</code> is the wrapped-SOL mint; a reason about one effect never carries <code>wrapped</code>), the slippage in <code>bps</code>, and on <code>beneficiary.unproven</code> a <code>hint</code>: the addresses of the accounts whose data, sent in the request's <code>accounts</code>, would show whose the position is.</dd>
<dt><code>unjudged</code></dt><dd>The effects no rule judged, by their place in the explanation's <code>effects</code>: what a reviewed program does that the engine describes in words and that moves nothing it states as a transfer. They are allowed with the program that makes them, and listed so that an allow is never silent about them.</dd>
<dt><code>program_accounts</code></dt><dd>The transfers allowed because they pay into a listed program's own account, each as the <code>effect</code>, the <code>program</code> whose account it is, and the account's <code>address</code>. <a href="#program-accounts">When an account counts as a program's own</a>.</dd>
<dt><code>policy</code></dt><dd>The policy's <code>schema</code> and its <code>hash</code>: the SHA-256 of the policy in one canonical form, so that two documents that say the same have the same hash.</dd>
<dt><code>explanation</code></dt><dd>The <a href="/api#answer"><code>signlens-explanation/2</code></a> document that was judged, in full.</dd>
</dl>
<h2 id="fields">The request's fields</h2>
<dl class="facts">
<dt><code>transaction</code></dt><dd>The transaction the agent would sign, in base64, signed or not.</dd>
<dt><code>policy</code></dt><dd>The owner's policy, below.</dd>
<dt><code>loaded_writable</code>, <code>loaded_readonly</code></dt><dd>The addresses the transaction's lookup tables load, in the message's order, as you read them from your RPC. A transaction that loads addresses is denied without them.</dd>
<dt><code>accounts</code></dt><dd>The data of accounts as your RPC returned them, each as its <code>address</code>, the <code>owner</code> program, the <code>slot</code> of the reply and the <code>data</code> in base64; at most 16, of 16 KiB each. It is how you show whose position a payment credits: a repayment or a deposit into a position whose data names its owner is allowed when you send that position's account. <a href="#position">A position that is credited</a>.</dd>
<dt><code>token_accounts</code>, <code>simulation</code>, <code>locale</code></dt><dd>As for <a href="/api#explain">an explanation</a>.</dd>
</dl>
<p>The agent's wallets and the recipients are the policy's, so <code>own_keys</code> and <code>contacts</code> are not sent.</p>
<p><a href="#token-caps">A policy with a token cap</a>, below, has the request for a transaction that uses lookup tables, with the addresses they load.</p>
<h2 id="policy">The policy</h2>
<pre tabindex="0" aria-label="A policy">${policyOf(ALLOWED)}</pre>
<div class="table stack named"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Field</th><th scope="col" role="columnheader">What it says</th></tr></thead>
<tbody role="rowgroup">${POLICY_FIELDS.map(([name, what]) => html`<tr role="row"><td role="cell" data-label="Field"><code>${name}</code></td><td role="cell" data-label="What it says">${html([what] as unknown as TemplateStringsArray)}</td></tr>`)}</tbody>
</table></div>
<p>What a policy does not name is not allowed: a list left out is empty, a cap left out is no allowance, a switch left out is off. A field the check does not know, or an address listed twice, refuses the policy, so that a misspelt rule is never silently dropped.</p>
<h3 id="token-caps">A policy with a token cap</h3>
<p>A policy for an agent that swaps on Jupiter and lends on Kamino, with a cap of 5,000 USDC a transaction. <code>spend.tokens</code> is a list, one entry for each mint, with the mint and its <code>max</code> in base units. It is at the end of this request, whose transaction uses lookup tables, so that the addresses they load go with it:</p>
<pre tabindex="0" aria-label="A request with loaded addresses and a token cap">${curl(LENDING)}</pre>
<p>Its programs are ${LISTED_PROGRAMS.map(([name, address], i) => html`${i === 0 ? '' : i === LISTED_PROGRAMS.length - 1 ? ' and ' : ', '}${name} (<code>${address}</code>)`)}, and the mint is USDC's. Asked about <a href="/examples/lending">a deposit of 4,635.28675 USDC into Kamino Lend</a> that its wallet signed on mainnet, the answer is <code>${lending.decision}</code>.</p>
<h3 id="sol">SOL and wrapped SOL</h3>
<p>SOL has one budget, <code>spend.native</code>, in lamports, whichever way it leaves:</p>
<div class="table stack"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">What leaves</th><th scope="col" role="columnheader">Counts under</th></tr></thead>
<tbody role="rowgroup">
<tr role="row"><td role="cell" data-label="What leaves">Lamports from the wallet itself: a System transfer, an instruction that takes lamports from the wallet, the fee, rent for an account that is not the agent's</td><td role="cell" data-label="Counts under"><code>spend.native</code></td></tr>
<tr role="row"><td role="cell" data-label="What leaves">Wrapped SOL from a token account of the agent's</td><td role="cell" data-label="Counts under"><code>spend.native</code>, unit for lamport</td></tr>
<tr role="row"><td role="cell" data-label="What leaves">Lamports the transaction moves into the agent's own wrapped-SOL account (wrapping), or back out of it on closing</td><td role="cell" data-label="Counts under">Nothing: they stay the agent's</td></tr>
</tbody></table></div>
<p>A swap worded "You send 4.22143 SOL" spends 4,221,430,000 of <code>spend.native</code> whether the app takes lamports or wraps them first and pays from the wrapped-SOL account. The sum of both forms in one transaction is held to the one cap. A policy that lists the wrapped-SOL mint, <code>So11111111111111111111111111111111111111112</code>, in <code>spend.tokens</code> is refused with the error code <code>policy</code>.</p>
<h3 id="tips">A tip to Jito</h3>
<p>A tip is a plain System transfer to one of Jito's eight tip accounts, which the explanation shows as "Jito tip" to a "Jito tip account". <code>max_jito_tip</code> allows such tips up to its lamports, all of one transaction's together, without the tip accounts being recipients: a recipient may be paid anything the caps allow, a tip account only a tip. A tip is SOL spent, so it counts under <code>spend.native</code> as well. Listing a tip account in <code>recipients</code> does not allow a tip. A payment to any other account is judged as a transfer to a recipient.</p>
<p>A tip is also an ordinary transfer in the explanation's <code>effects</code>, and the reasons point at it there. <code>tip.not_allowed</code> comes once for each tip, with that transfer's index in <code>effect</code>, the tip account in <code>address</code> and <code>native</code> in <code>asset</code>. <code>tip.over_max</code> comes once for the transaction, with the first tip's index in <code>effect</code>, the tips' total in <code>amount</code> and the maximum in <code>cap</code>. When the policy has neither <code>max_jito_tip</code> nor <code>spend.native</code>, a tip gets both codes: <code>tip.not_allowed</code> for the tip, and <code>spend.not_capped</code> for the SOL the transaction spends.</p>
<h2 id="allowed">An allowed transaction</h2>
<p>The first policy under <a href="#policy">The policy</a>, asked about <a href="/examples/trading">a swap of SOL for JUP on Jupiter</a> that its wallet signed on mainnet:</p>
<pre tabindex="0" aria-label="The answer to the swap">${answerOf(ALLOWED)}</pre>
<p>The decision is <code>${allowed.decision}</code>: the signer is the policy's wallet, the one program the transaction invokes is listed, the 4.22143 SOL the swap sells and the fee are together under <code>spend.native</code>, the swap has a minimum output, and the JUP arrives in the wallet.</p>
<h2 id="rules">The rules and their reason codes</h2>
<p>Everything is denied that is not shown to be allowed. The rules, in the order they are judged:</p>
<div class="table stack rules"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Rule</th><th scope="col" role="columnheader">Denies when</th><th scope="col" role="columnheader">Reason codes</th></tr></thead>
<tbody role="rowgroup">${RULES.map(([rule, when, list]) => html`<tr role="row"><td role="cell" data-label="Rule"><code>${rule}</code></td><td role="cell" data-label="Denies when">${html([when] as unknown as TemplateStringsArray)}</td><td role="cell" data-label="Reason codes">${codes(list)}</td></tr>`)}</tbody>
</table></div>
<h3 id="program-accounts">A program's own account</h3>
<p>A transfer may go to a listed program's own account as it may go to the program: a pool, a vault, a reserve that only the program can sign for. The check takes an account for the program's own when all of this holds, and lists every transfer it allowed so in <code>program_accounts</code>:</p>
<ul>
<li>the transfer is an effect of an instruction of a program the policy lists;</li>
<li>the reviewed description of that instruction proves the account, in that instruction, to be the program's (the explanation shows such an account with a verified label, as "Relay's vault"), in one of two ways: the account derives from that program's own seeds; or it is the associated token account of an owner that the same instruction proves to derive from that program's seeds, or from the seeds of a program the description names by its address and its source (Jupiter Lend's Liquidity program);</li>
<li>the effect is not one a proposal carries for later.</li>
</ul>
<p>Everything else is judged as a recipient: an account the caller chooses, such as a swap's output account, a recipient the instruction is given, or a referral or platform-fee account a front end adds; an associated token account whose owner the instruction does not prove; an account another instruction proves; and whatever a program pays whose description carries no such proof. The amount counts under the <code>spend</code> caps either way.</p>
<p>The accounts proven today:</p>
<div class="table stack named"><table role="table">
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Program</th><th scope="col" role="columnheader">Account</th></tr></thead>
<tbody role="rowgroup">${PROVEN.map(([program, account]) => html`<tr role="row"><td role="cell" data-label="Program">${program}</td><td role="cell" data-label="Account">${account}</td></tr>`)}</tbody>
</table></div>
<h3 id="position">A position that is credited</h3>
<p>A deposit, a repayment or added liquidity is paid to the program, and the program credits a position: a loan, a liquidity position, a stake. Where the tokens go is the <code>recipients</code> rule's question. Whose position gains is the <code>beneficiary</code> rule's, and the answer has to be one of the policy's wallets or recipients: an agent talked into repaying a stranger's loan, inside its caps and through a listed program, is denied.</p>
<p>The rule judges an instruction that takes from one of the agent's accounts and whose reviewed description says which account holds the position credited. The description also says how the position's owner is known:</p>
<ul>
<li><b>The program requires the owner to sign</b>, as a Kamino Lend deposit does. The owner is the account that signs, and nothing is asked of you.</li>
<li><b>The position's address derives from its owner's.</b> The check derives it from the addresses in the transaction.</li>
<li><b>The position's data names its owner</b>, as a Kamino Lend obligation's does (the program accepts a repayment of anyone's obligation) and a Meteora DLMM position's does, or the position belongs to whoever holds a token, as a Jupiter Lend position does. You read the accounts and send them in <code>accounts</code>. Without them the answer is <code>beneficiary.unproven</code>, with the position in <code>address</code> and the addresses to read in <code>hint</code>.</li>
</ul>
${positionDiagram(hinted, unproven)}
<p>On <code>beneficiary.unproven</code> with a <code>hint</code>, read each address with <code>getAccountInfo</code>, or all of them with <code>getMultipleAccounts</code>, and ask again with <code>accounts</code>. Read it from an RPC you trust, at the time of the check.</p>
<p id="account-data">What the check requires of each entry of <code>accounts</code>:</p>
<ul>
<li><code>address</code>, <code>owner</code>, <code>data</code> and <code>slot</code> are all present. <code>owner</code> is the program that owns the account and <code>slot</code> is the slot your RPC answered at (<code>context.slot</code> of the reply), as a number.</li>
<li>The <code>owner</code> is the program whose position it is, the data is of the position's account type, and it decodes to its last byte. Data that fails one of these is not used: the explanation carries the finding <code>ACCOUNT_DATA_REFUSED</code> and the answer stays <code>beneficiary.unproven</code>.</li>
</ul>
<p>The check reads nothing from the chain itself: it judges the data you send, and <code>slot</code> says which state of the account that was. "At the time of the check" means the read is part of the same step as the check: read the account, ask, and sign on <code>allow</code>, one after the other, and read it again for every new check.</p>
<h4 id="without-account">Asked without the position's account</h4>
<p>A repayment of at most 5,062.69419 USDC of a Kamino Lend obligation's debt, which its wallet signed on mainnet, under a policy that lists Kamino Lend and caps USDC at 6,000 a transaction:</p>
<details class="full"><summary>The request, and the answer</summary><pre tabindex="0" aria-label="The request for the repayment">${curl(REPAY)}</pre>
<pre tabindex="0" aria-label="The answer without the position's account">${answerOf(REPAY)}</pre></details>
<p>The decision is <code>${repay.decision}</code>. The repayment is inside the cap and Kamino Lend is listed; what is not shown is whose obligation it repays. The <code>hint</code> names the obligation, <code>${obligation}</code>.</p>
<h4 id="with-account">Asked with it</h4>
<p>The same request with the obligation's account, as an RPC returned it (the <code>data</code> is cut short here):</p>
<details class="full"><summary>The accounts sent, and the answer</summary><pre tabindex="0" aria-label="The accounts field">${accountsOf(REPAY_ACCOUNT)}</pre>
<pre tabindex="0" aria-label="The answer with the position's account">${answerOf(REPAY_ACCOUNT)}</pre></details>
<p>The decision is <code>${repayAccount.decision}</code>: the obligation's data names the policy's wallet as its owner.</p>
<h4 id="liquidity-without-account">Adding liquidity, asked without the position's account</h4>
<p>At most 1.146455857 SOL added to a Meteora DLMM position that already existed, which its wallet signed on mainnet, under a policy that lists Meteora DLMM and caps SOL at 2 a transaction:</p>
<details class="full"><summary>The request, and the answer</summary><pre tabindex="0" aria-label="The request for the added liquidity">${curl(LIQUIDITY)}</pre>
<pre tabindex="0" aria-label="The answer without the position's account">${answerOf(LIQUIDITY)}</pre></details>
<p>The decision is <code>${liquidity.decision}</code>. Meteora DLMM is listed and the SOL is inside the cap; what is not shown is whose position the liquidity is credited to. The <code>hint</code> names the position, <code>${position}</code>.</p>
<h4 id="liquidity-with-account">Asked with it</h4>
<p>The same request with the position's account, as an RPC returned it (the <code>data</code> is cut short here):</p>
<details class="full"><summary>The accounts sent, and the answer</summary><pre tabindex="0" aria-label="The accounts field">${accountsOf(LIQUIDITY_ACCOUNT)}</pre>
<pre tabindex="0" aria-label="The answer with the position's account">${answerOf(LIQUIDITY_ACCOUNT)}</pre></details>
<p>The decision is <code>${liquidityAccount.decision}</code>: the position's data names the policy's wallet as its owner.</p>
<p id="explanation-and-check">The explanation inside both of these answers says of the liquidity "${UNSEEN}", as the explanation of <a href="/examples/liquidity#meteora-dlmm-add-liquidity">the same instruction among the examples</a> does. That sentence words the transaction's bytes, which name the position and not its owner, and it is the same whatever accounts are sent. The owner is the check's to settle: it reads the position's account when you send it, and allows the payment when the owner that account names is one of the policy's wallets or recipients.</p>
<p>A position's owner that is neither a wallet nor a recipient of the policy is <code>beneficiary.not_allowed</code>, with the position in <code>address</code> and whose it is in <code>owner</code>. To let an agent pay into someone's position on purpose, list that owner in <code>recipients</code>.</p>
<p>A position that the same transaction creates has no data yet, so a payment into it is <code>beneficiary.unproven</code> whatever is sent: a new Meteora DLMM position funded in the transaction that opens it. Open the position in one transaction and fund it in the next. Where nothing in the transaction or in an account establishes the owner, the answer is <code>beneficiary.unproven</code> with no <code>hint</code>.</p>
<p>Taking out of a position, and an instruction that pays nothing in, are not judged by this rule.</p>
<p>An effect that no rule judges, because a reviewed program describes it in words and it moves nothing stated as a transfer, is allowed when its program is allowed, and is listed in <code>unjudged</code>. What moves between two of the agent's own accounts is not spending.</p>
<p>Act on the <code>code</code>. The codes, the policy's fields and the answer's shape are a contract: a change that is not an addition comes as <code>signlens-policy/2</code> or <code>signlens-check/2</code>.</p>
<h2 id="limits">Limits</h2>
<ul>
<li>Ten requests a minute for each client IP address, counted together with explanations. Past that the answer is <code>429</code> with <code>Retry-After</code>. On a <code>429</code> or a <code>503</code>, wait the seconds <code>Retry-After</code> names, then send the same request again: a <code>429</code> names the wait until the limit admits the next request, a <code>503</code> names one second. The agent does not sign while it waits; it signs when a later answer is a <code>200</code> with <code>"decision": "allow"</code>. For production use, write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</li>
<li>A request is at most 64 KiB.</li>
<li>An error is <code>{"schema": "signlens-api-error/1", "error": {"code": "…", "message": "…"}}</code>, with status <code>400</code> for a request or a policy the check refuses. Treat anything but a <code>200</code> with <code>"decision": "allow"</code> as a deny, a request that times out or cannot reach the API included: the agent does not sign.</li>
</ul>
<h2 id="kept">What is kept</h2>
<p>The API keeps no policy and no transaction: the policy travels with each request, and there is no account to hold one. What is kept is one log line for each request: the time, the decision, the reason codes, a hash of the policy as judged, the verdict, the finding codes, the program names and a hash of the transaction's message. It holds nothing the policy says, no wallet, recipient, program list or cap, and never the transaction's bytes or an address. <a href="/privacy#policy-check">The privacy page</a> has the rest.</p>`;
    return {
        path: '/policy-check',
        title: 'The SignLens policy check: request, policy and reasons',
        description:
            'POST a Solana transaction and a policy to /v2/check; get allow or deny with reason codes. The policy fields, the answer, every rule, limits and what is kept.',
        updated: UPDATED,
        section: 'agents',
        body,
    };
}
