import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { build } from '../src/build.ts';
import { findingCodes, readFindingCodes } from '../src/codes.ts';
import { card, readRecording, requestCard } from '../src/explanation.ts';
import { html, raw } from '../src/html.ts';
import { markdown } from '../src/markdown.ts';
import { fileFor, markdownFor } from '../src/page.ts';
import { CATEGORIES } from '../src/pages/examples.ts';
import { loadRequest } from '../src/shown.ts';
import { readTransaction } from '../src/transaction.ts';

const pages = build();
const dist = (path: string) => new URL(`../dist/${path}`, import.meta.url);
const built = pages.map((page) => ({ page, text: readFileSync(dist(fileFor(page.path)), 'utf8') }));

/** Where an internal link lands, as Workers static assets resolve it. */
function target(href: string): string | null {
    const path = href.split('#')[0] ?? '';
    if (path === '') return null;
    if (path.endsWith('/')) return `${path.slice(1)}index.html`;
    if (/\.[a-z0-9]+$/.test(path)) return path.slice(1);
    return `${path.slice(1)}.html`;
}

test('every internal link and image lands on a built file', () => {
    for (const { page, text } of built) {
        for (const match of text.matchAll(/(?:href|src|srcset)="(\/[^"]*)"/g)) {
            const file = target(match[1] ?? '');
            if (file !== null) assert.ok(existsSync(dist(file)), `${page.path} links to ${match[1]}`);
        }
    }
});

test('every page has one h1, a title, a description, and a canonical link unless hidden', () => {
    for (const { page, text } of built) {
        assert.equal(text.match(/<h1[ >]/g)?.length, 1, `${page.path}: one h1`);
        assert.match(text, /<title>[^<]+<\/title>/, page.path);
        assert.match(text, /<meta name="description" content="[^"]+">/, page.path);
        assert.equal(text.includes('<link rel="canonical"'), !page.hidden, page.path);
    }
});

test('no page runs a script of its own: structured data only, the analytics beacon is added at the edge', () => {
    for (const { page, text } of built) {
        for (const match of text.matchAll(/<script([^>]*)>/g)) {
            const attributes = match[1] ?? '';
            assert.equal(attributes, ' type="application/ld+json"', `${page.path}: <script${attributes}>`);
        }
        assert.doesNotMatch(text, / on[a-z]+="/, `${page.path}: an inline event handler`);
    }
});

test('no page prints an object where it meant its words', () => {
    for (const { page, text } of built) assert.ok(!text.includes('[object Object]'), page.path);
});

test('the sitemap lists every page but the hidden ones', () => {
    const sitemap = readFileSync(dist('sitemap.xml'), 'utf8');
    for (const { page } of built) assert.equal(sitemap.includes(`<loc>https://signlens.dev${page.path}</loc>`), !page.hidden, page.path);
});

test('the favicon is an icon of the three sizes, and the home-screen icon is 180 pixels square', () => {
    const ico = readFileSync(dist('favicon.ico'));
    assert.deepEqual([ico.readUInt16LE(0), ico.readUInt16LE(2), ico.readUInt16LE(4)], [0, 1, 3]);
    assert.deepEqual(
        [0, 1, 2].map((i) => ico.readUInt8(6 + 16 * i)),
        [16, 32, 48],
    );
    const touch = readFileSync(dist('apple-touch-icon.png'));
    assert.deepEqual([touch.readUInt32BE(16), touch.readUInt32BE(20)], [180, 180]);
});

test('robots.txt allows every crawler, signals search, AI input and training, and names the sitemap', () => {
    const robots = readFileSync(dist('robots.txt'), 'utf8');
    assert.match(
        robots,
        /^User-agent: \*\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: \/\n\nSitemap: https:\/\/signlens\.dev\/sitemap\.xml\n$/m,
    );
    assert.doesNotMatch(robots, /Disallow/);
});

test('a preview on workers.dev is kept out of search engines, and signlens.dev is not', () => {
    const headers = readFileSync(dist('_headers'), 'utf8');
    const rules = headers.split(/\n(?=\S)/);
    const workersDev = rules.find((rule) => rule.startsWith('https://:version.:subdomain.workers.dev/*'));
    assert.match(workersDev ?? '', /\n {2}X-Robots-Tag: noindex/);
    assert.equal(headers.match(/X-Robots-Tag/g)?.length, 1);
});

test('html escapes what it is given and keeps what is HTML already', () => {
    assert.equal(html`<p>${'<b>&"\''}</p>`.value, '<p>&lt;b&gt;&amp;&quot;&#39;</p>');
    assert.equal(html`<p>${raw('<b>x</b>')}${[html`<i>${'a<'}</i>`, 'b']}${null}${false}</p>`.value, '<p><b>x</b><i>a&lt;</i>b</p>');
});

test('a transaction file is read for its signer line, else its fee payer', () => {
    const perps = readTransaction(
        new URL('../transactions/jupiter-perps-limit-order.b64', import.meta.url).pathname,
        'jupiter-perps-limit-order',
    );
    assert.equal(perps.signer, 'AoLtF39MuvBN51nYsatNyXQmub3sHzEGpV1JffyByfvM');
    assert.equal(perps.constructed, false);
    const drift = readTransaction(new URL('../transactions/drift-signer-1.b64', import.meta.url).pathname, 'drift-signer-1');
    assert.equal(drift.signer, '39JyWrdbVdRqjzw9yyEjxNtTbTKcTPLdtdCgbz7C7Aq8');
    assert.equal(drift.signature?.slice(0, 6), '2HvMSg');
    const lookalike = readTransaction(new URL('../transactions/lookalike-recipient.b64', import.meta.url).pathname, 'lookalike-recipient');
    assert.equal(lookalike.constructed, true);
    assert.equal(lookalike.signature, null);
    assert.deepEqual(lookalike.contacts, [{ name: 'Bob', key: '6Q6wVYukhaZ3wAFzZjNWmuY3zeoykvuQRbs1X2Bvni4j' }]);
    assert.deepEqual(lookalike.accounts, []);
    const vote = readTransaction(new URL('../transactions/jupiter-dao-vote.b64', import.meta.url).pathname, 'jupiter-dao-vote');
    assert.deepEqual(
        vote.accounts.map((a) => a.address.slice(0, 4)),
        ['HpYm', 'DgNJ', '4i99'],
    );
    assert.equal(vote.accounts[0]?.owner, 'GovaE4iu227srtG2s3tZzB4RmWBzw8sTwrCLZz7kN7rY');
    assert.equal(vote.accountsRead, '2026-10-25');
});

test("every card says the engine's words, line for line", () => {
    const text = (markup: string) =>
        markup
            .replace(/<[^>]*>/g, '')
            .replace(/&#39;/g, "'")
            .replace(/&quot;/g, '"')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&');
    for (const file of readdirSync(new URL('../recordings/', import.meta.url))) {
        const slug = file.slice(0, -'.json'.length);
        const recording = readRecording(slug);
        const out = card(readTransaction(new URL(`../transactions/${slug}.b64`, import.meta.url).pathname, slug), recording).value;
        const e = recording.explanation;
        const lines = [...out.matchAll(/<li[^>]*>(.*?)<\/li>/gs)].map((m) =>
            text(m[1] ?? '').replace(/^(Info|Warning|High|Critical) /, ''),
        );
        const words = [
            ...(e.actions.length > 1 ? e.actions.map((a) => a.summary.text) : []),
            ...e.findings.map((f) => f.message.text),
            ...e.effects.map((effect) => effect.message.text),
        ];
        assert.deepEqual(lines, words, slug);
        if (e.actions.length <= 1) assert.equal(text(out.match(/<p class="summary">(.*?)<\/p>/s)?.[1] ?? ''), e.summary.text, slug);
    }
});

test("every Ethereum card says the engine's words, and its request is the transaction it links to or says it is not one", () => {
    const words = (markup: string) =>
        markup
            .replace(/<[^>]*>/g, '')
            .replace(/&#39;/g, "'")
            .replace(/&quot;/g, '"')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&');
    const slugs = [
        'bybit-hash',
        'bybit-message',
        'ethereum-poisoned-send',
        ...(CATEGORIES.find((c) => c.ethereum)?.examples.map((e) => e.slug) ?? []),
    ];
    assert.ok(slugs.length > 2);
    for (const slug of slugs) {
        const { request, recording } = loadRequest(slug);
        const e = recording.explanation;
        const out = requestCard(request, recording).value;
        const lines = [...out.matchAll(/<li[^>]*>(.*?)<\/li>/gs)].map((m) =>
            words(m[1] ?? '').replace(/^(Info|Warning|High|Critical) /, ''),
        );
        const expected = [
            ...(e.actions.length > 1 ? e.actions.map((a) => a.summary.text) : []),
            ...e.findings.map((f) => f.message.text),
            ...e.effects.map((effect) => effect.message.text),
        ];
        assert.deepEqual(lines, expected, slug);
        const known = request.transaction ?? request.part_of;
        assert.ok(known ? out.includes(`https://etherscan.io/tx/${known}`) : out.includes('A constructed request'), slug);
        assert.ok(!out.includes('undefined') && !out.includes('[object'), slug);
    }
    const signed = loadRequest('bybit-hash').request.body.params as string[];
    assert.equal(`0x${loadRequest('bybit-message').recording.explanation.raw?.digest}`, signed[0], 'the hash is that of the message');
});

test('every page but the hidden ones has its Markdown, under its title, its address and its heading', () => {
    for (const { page, text } of built) {
        const file = markdownFor(page.path);
        assert.equal(existsSync(dist(file)), !page.hidden, file);
        if (page.hidden) continue;
        const md = readFileSync(dist(file), 'utf8');
        assert.ok(md.startsWith(`---\ntitle: ${JSON.stringify(page.title)}\n`), file);
        assert.ok(md.includes(`\nurl: https://signlens.dev${page.path}\n---\n`), file);
        const h1 = (text.match(/<h1[^>]*>(.*?)<\/h1>/s)?.[1] ?? '').replace(/<[^>]*>/g, '').replace(/&#39;/g, "'");
        assert.equal(md.match(/^# (.*)$/m)?.[1]?.replace(/\\(.)/g, '$1'), h1, file);
        const prose = md.replace(/^>? ?(`{3,})[^\n]*\n[\s\S]*?\n>? ?\1$/gm, '').replace(/(`+)[^`]*?\1/g, '');
        assert.doesNotMatch(prose, /<\/?[a-z]|&(#\d+|[a-z]+);|\[object Object\]/, file);
    }
});

test('the Markdown has the forms of what the HTML shows', () => {
    const page = { path: '/how-it-works', title: 'T', description: 'D' };
    const md = markdown(
        page,
        `<main id="main"><h2>Two_words</h2><p>A <a href="#verdict">link</a>, <b>bold <b>once</b></b>, <code><abbr class="term" title="Ffz5kwUjkUNw7hV4r6iCJnUoXXsAPFHkCMCmKKDypiwg">Ffz5…piwg</abbr></code> and a badge<span class="verified-badge" role="img" aria-label="verified"><svg><path d="M0"/></svg></span>.</p>
<ol><li>One</li><li>- two</li></ol>
<table><thead><tr><th>On</th><th>Says</th></tr></thead><tbody><tr><td>a|b</td><td>c</td></tr></tbody></table>
<figure class="explanation"><div class="head"><span class="badge">OK</span><p class="summary">Send it</p></div><details><summary>Full</summary><pre>x
  y</pre></details></figure></main>`,
    );
    assert.equal(
        md,
        `---
title: "T"
description: "D"
url: https://signlens.dev/how-it-works
---

## Two\\_words

A [link](https://signlens.dev/how-it-works#verdict), **bold once**, \`Ffz5kwUjkUNw7hV4r6iCJnUoXXsAPFHkCMCmKKDypiwg\` and a badge (verified).

1. One
2. \\- two

| On | Says |
| --- | --- |
| a\\|b | c |

> **OK** Send it
>
> **Full**
>
> \`\`\`text
> x
>   y
> \`\`\`
`,
    );
});

test("the zone's rewrite rules find every page's Markdown, and every answer varies with Accept", () => {
    // As README, Deploying, has them: a path ending in / gets index.html.md, a path with no . gets .md.
    const rewrite = (path: string) => (path.endsWith('/') ? `${path}index.html.md` : path.includes('.') ? path : `${path}.md`);
    for (const { page } of built) {
        if (page.hidden) continue;
        assert.equal(rewrite(page.path), `/${markdownFor(page.path)}`, page.path);
        assert.ok(existsSync(dist(markdownFor(page.path))), page.path);
    }
    const all = readFileSync(dist('_headers'), 'utf8').split(/\n(?=\S)/)[0] ?? '';
    assert.match(all, /^\/\*\n {2}Vary: Accept\n/);
});

test("llms.txt links each page's Markdown", () => {
    const llms = readFileSync(dist('llms.txt'), 'utf8');
    const links = [...llms.matchAll(/\]\(https:\/\/signlens\.dev\/([^)]*)\)/g)].map((m) => m[1] ?? '');
    assert.equal(links.length, built.filter(({ page }) => !page.hidden && page.path !== '/').length);
    for (const link of links) assert.ok(link.endsWith('.md') && existsSync(dist(link)), link);
});

test('a diagram is a list in Markdown, without what is only drawn', () => {
    const out = markdown(
        { path: '/t', title: 'T', description: 'D' },
        '<main id="main"><figure class="diagram"><div class="lane"><div class="box"><p class="label">You</p><p class="what">Ask</p><div aria-hidden="true"><span>Reject</span></div></div><div class="arrow"><i aria-hidden="true"></i><span>it goes</span></div><div class="box"><p>End.</p></div></div><figcaption>So.</figcaption></figure></main>',
    );
    assert.ok(out.endsWith('\n\n- **You** Ask.\n- → it goes\n- End.\n\nSo.\n'), out);
});

test('llms.txt has a part for each reader, and llms-full.txt holds every page', () => {
    const llms = readFileSync(dist('llms.txt'), 'utf8');
    const parts = llms.split(/^## /m).slice(1);
    assert.deepEqual(
        parts.map((part) => part.split('\n')[0]),
        [
            'For people with a browser wallet',
            'For wallet teams, and for anyone comparing SignLens with sRFC 39',
            'For teams building an AI agent that holds a wallet',
        ],
    );
    const sections = ['extension', 'wallets', 'agents'];
    for (const { page } of built) {
        if (page.hidden || page.path === '/') continue;
        const at = sections.indexOf(page.section ?? 'extension');
        assert.ok(parts[at]?.includes(`(https://signlens.dev/${markdownFor(page.path)})`), `${page.path} is listed with its readers`);
    }
    const full = readFileSync(dist('llms-full.txt'), 'utf8');
    assert.ok(full.startsWith(llms));
    for (const { page } of built) {
        if (!page.hidden) assert.ok(full.includes(readFileSync(dist(markdownFor(page.path)), 'utf8').trimEnd()), page.path);
    }
});

test("every page says whose part of the site it is in, and that part's menu holds the page it opens on", () => {
    for (const { page, text } of built) {
        const marked = [...text.matchAll(/<div class="sections"[^>]*>(.*?)<\/div>/gs)][0]?.[1] ?? '';
        assert.equal(marked.match(/aria-current=/g)?.length, 1, page.path);
    }
});

test("the finding codes are the engine's list as copied, and a copy of another form is refused", () => {
    const copy = JSON.parse(readFileSync(new URL('../reference/finding-codes.json', import.meta.url), 'utf8'));
    const { codes, engine } = findingCodes();
    assert.equal(codes.length, copy.document.codes.length);
    const page = readFileSync(dist('finding-codes.html'), 'utf8');
    for (const { code } of codes) assert.ok(page.includes(`<code>${code}</code>`), code);
    assert.ok(page.includes(`<code>${engine}</code>`));
    assert.deepEqual(JSON.parse(readFileSync(dist('finding-codes.json'), 'utf8')), copy.document);
    assert.throws(() => readFindingCodes({ ...copy, document: { ...copy.document, schema: 'signlens-finding-codes/2' } }), /schema/);
    assert.throws(() => readFindingCodes({ ...copy, engine: undefined }), /engine commit/);
    assert.throws(
        () => readFindingCodes({ ...copy, document: { ...copy.document, codes: [...copy.document.codes, copy.document.codes[0]] } }),
        /twice/,
    );
    assert.throws(
        () => readFindingCodes({ ...copy, document: { ...copy.document, codes: [{ ...copy.document.codes[0], severities: ['grave'] }] } }),
        /severity/,
    );
});
