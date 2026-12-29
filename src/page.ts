// A page of the site, and the shell every page is rendered in.
import { type Html, html, raw } from './html.ts';
import { CHROME, CONTACT_EMAIL, FIREFOX, NAME, ORIGIN, REPOSITORY } from './site.ts';

export interface Page {
    /** The URL path: `/`, `/faq`, `/examples/`; a path ending in `/` is a section's index. */
    path: string;
    /** The document title, at most 60 characters with the name. */
    title: string;
    /** The meta description, at most 160 characters. */
    description: string;
    /** When the page's content last changed (YYYY-MM-DD), for the sitemap. */
    updated: string;
    body: Html;
    /** What the page cites, as label and URL, listed after the call to install. */
    sources?: [string, string][];
    /** Structured data for search engines, on the home page. */
    jsonLd?: object;
    /** A wider column, for the home page. */
    wide?: boolean;
    /** Left out of the sitemap (the 404 page). */
    hidden?: boolean;
    /** Whose part of the site the page is in, which sets its menu and what it ends with; the extension's when left out. */
    section?: Section;
    /** The menu's entry for a page the menu does not hold: the page it is read from. */
    under?: string;
    /** Lists the page's sections after its introduction, to jump to: for a long page whose body has no list of its own. */
    contents?: boolean;
}

/** The site's three readers: people with a browser wallet, teams building a wallet, teams building an agent. */
export type Section = 'extension' | 'wallets' | 'agents';

/** The file a path is written to under dist/. */
export function fileFor(path: string): string {
    if (path.endsWith('/')) return `${path.slice(1)}index.html`;
    return `${path.slice(1)}.html`;
}

/** The file a path's Markdown is written to, named as llmstxt.org names it: `/faq` is faq.md, `/examples/` is examples/index.html.md. */
export function markdownFor(path: string): string {
    if (path.endsWith('/')) return `${path.slice(1)}index.html.md`;
    return `${path.slice(1)}.md`;
}

/** The two stores' buttons, and whatever else the page puts beside them; on a phone, which cannot install it, a line that says where to. */
export function installButtons(more: Html | string = ''): Html {
    return html`<p class="note phone">SignLens runs in a browser on a computer. Open signlens.dev there to install it.</p>
<div class="actions stores"><a class="button primary" href="${CHROME}">Add to Chrome</a><a class="button primary" href="${FIREFOX}">Add to Firefox</a>${more}</div>`;
}

/** A picture of the extension, which opens at its full size: the light one and the dark one, of which the reader's theme shows one. */
export function picture(name: string, width: number, height: number, alt: string): Html {
    const one = (theme: 'light' | 'dark'): Html =>
        html`<a class="picture ${theme}" href="/images/${name}-${theme}.webp" title="Open the picture at full size"><img src="/images/${name}-${theme}.webp" width="${String(width)}" height="${String(height)}" loading="lazy" alt="${alt}"></a>`;
    return html`${one('light')}${one('dark')}`;
}

/** The three parts of the site, in the first row of every page's menu. */
const SECTIONS: [Section, string, string][] = [
    ['extension', '/', 'Browser extension'],
    ['wallets', '/for-wallets', 'For wallets'],
    ['agents', '/for-agents', 'For agents'],
];

/** Each part's own menu, and the link that stands out at its end. */
const NAV: Record<Section, { links: [string, string][]; cta: [string, string] }> = {
    extension: {
        links: [
            ['/examples/', 'Examples'],
            ['/warnings/', 'Warnings'],
            ['/incidents/', 'Incidents'],
            ['/how-it-works', 'How it works'],
            ['/faq', 'FAQ'],
        ],
        cta: ['/install', 'Install'],
    },
    wallets: {
        links: [
            ['/for-wallets', 'Overview'],
            ['/srfc-39', 'Beyond sRFC 39'],
            ['/coverage', 'Coverage'],
            ['/api', 'API'],
            ['/engine', 'Engine'],
        ],
        cta: ['/for-wallets#contact', 'Contact'],
    },
    agents: {
        links: [
            ['/for-agents', 'Overview'],
            ['/policy-check', 'Policy check'],
        ],
        cta: ['/for-agents#try', 'Try it'],
    },
};

/** The footer's columns: every page a reader may look for. */
const FOOTER: [string, [string, string][]][] = [
    [
        'Browser extension',
        [
            ['/install', 'Install'],
            ['/how-it-works', 'How it works'],
            ['/supported', 'What it explains'],
            ['/faq', 'FAQ'],
            ['/privacy', 'Privacy'],
            ['/security', 'Security'],
            [REPOSITORY, 'Source on GitHub'],
        ],
    ],
    [
        'Learn',
        [
            ['/examples/', 'Examples'],
            ['/warnings/', 'Warnings'],
            ['/incidents/', 'Incidents'],
            ['/clear-signing', 'Clear signing on Solana'],
            ['/compare', 'Compared with wallet previews'],
        ],
    ],
    [
        'For wallets',
        [
            ['/for-wallets', 'SignLens for wallets'],
            ['/srfc-39', 'Beyond sRFC 39'],
            ['/coverage', 'Coverage'],
            ['/api', 'API'],
            ['/engine', 'The engine in a wallet'],
            ['/finding-codes', 'Finding codes'],
        ],
    ],
    [
        'For agents',
        [
            ['/for-agents', 'SignLens for agents'],
            ['/policy-check', 'The policy check'],
        ],
    ],
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** A date as the site writes it: "25 October 2026". */
export function day(date: string): Html {
    const [year, month, of] = date.split('-').map(Number);
    return html`<time datetime="${date}">${of} ${MONTHS[(month ?? 1) - 1]} ${year}</time>`;
}

/** "Published 25 October 2026", under the heading of an article, and when it was updated if the page says so. */
export function published(date: string, updated?: string): Html {
    return html`<p class="dated">Published ${day(date)}${updated ? html`, updated ${day(updated)}` : ''}</p>`;
}

/** Structured data for an article: its headline and when it was published and last changed. */
export function article(headline: string, publishedOn: string, updated: string): object {
    const organization = { '@type': 'Organization', name: NAME, url: `${ORIGIN}/` };
    return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline,
        datePublished: publishedOn,
        dateModified: updated,
        author: organization,
        publisher: organization,
    };
}

function current(path: string, href: string): string | null {
    return path === href || (href.endsWith('/') && path.startsWith(href)) ? 'page' : null;
}

/** How the menu marks an entry: the page itself, the page this one is read from, or not at all. */
function mark(page: Page, href: string): Html | string {
    if (current(page.path, href)) return raw(' aria-current="page"');
    return page.under === href ? raw(' aria-current="true"') : '';
}

/** A body with its sections listed after the lead and the paragraphs that go on from it: each subheading outside a list, and each heading that has none. A heading without an id is given one from its words. */
function withContents(page: Page): Html {
    const steps = /<ol[^>]*>[\s\S]*?<\/ol>/g;
    const inSteps = [...page.body.value.matchAll(steps)].map((m) => [m.index, m.index + m[0].length] as const);
    const found: { level: string; id: string; words: string }[] = [];
    const body = page.body.value.replace(
        /<h([23])(?: id="([^"]*)")?>(.*?)<\/h\1>/g,
        (heading, level: string, id: string | undefined, words: string, at: number) => {
            if (inSteps.some(([from, to]) => at > from && at < to)) return heading;
            const named =
                id ??
                words
                    .toLowerCase()
                    .replace(/&[^;]*;/g, '')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, '');
            found.push({ level, id: named, words });
            return `<h${level} id="${named}">${words}</h${level}>`;
        },
    );
    const entries = found.filter(({ level }, i) => level === '3' || found[i + 1]?.level !== '3');
    const list = `<ul class="contents plain">${entries.map(({ id, words }) => `<li><a href="#${id}">${words}</a></li>`).join('')}</ul>`;
    const lead = /<p class="lead">[\s\S]*?<\/p>(?:\s*<p>[\s\S]*?<\/p>)*/.exec(body);
    if (lead === null) throw new Error(`${page.path}: no lead to list the sections after`);
    const end = lead.index + lead[0].length;
    return raw(`${body.slice(0, end)}\n${list}${body.slice(end)}`);
}

/** What a page ends with: the way in for its reader. */
function next(page: Page, section: Section): Html | string {
    if (page.hidden || page.path === '/' || page.path === '/install' || page.path === '/for-wallets' || page.path === '/for-agents')
        return '';
    if (section === 'wallets')
        return html`<p class="next">Building a wallet? <a href="/for-wallets">What SignLens gives a wallet</a>, or write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>`;
    if (section === 'agents')
        return html`<p class="next">Building an agent? <a href="/for-agents#try">Try the check</a>, or write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>`;
    return html`<p class="next">Try it: <a href="/install">install SignLens</a> for Chrome or Firefox.</p>`;
}

export function render(page: Page): string {
    const url = `${ORIGIN}${page.path}`;
    const section = page.section ?? 'extension';
    const menu = NAV[section];
    const doc = html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${page.title}</title>
<meta name="description" content="${page.description}">
${page.hidden ? html`<meta name="robots" content="noindex">` : html`<link rel="canonical" href="${url}">`}
<meta name="color-scheme" content="light dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${page.title}">
<meta property="og:description" content="${page.description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ORIGIN}/images/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/style.css">
${page.jsonLd ? raw(`<script type="application/ld+json">${JSON.stringify(page.jsonLd).replace(/</g, '\\u003c')}</script>`) : ''}
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<header class="site"><div class="bar">
<a class="brand" href="/"><picture><source media="(prefers-color-scheme: dark)" srcset="/icon.svg"><img src="/icon-light.svg" alt="" width="28" height="28"></picture>${NAME}</a>
<div class="sections" role="navigation" aria-label="SignLens for">${SECTIONS.map(([name, href, label]) => html`<a href="${href}" data-label="${label}"${name === section ? raw(page.path === href ? ' aria-current="page"' : ' aria-current="true"') : ''}>${label}</a>`)}</div>
</div>
<div class="bar sub">
<nav aria-label="${SECTIONS.find(([name]) => name === section)?.[2] ?? ''}">${menu.links.map(([href, label]) => html`<a href="${href}"${mark(page, href)}>${label}</a>`)}<a class="cta" href="${menu.cta[0]}"${current(page.path, menu.cta[0]) ? raw(' aria-current="page"') : ''}>${menu.cta[1]}</a></nav>
</div></header>
<main id="main"${page.wide ? raw(' class="wide"') : ''}>
${page.contents ? withContents(page) : page.body}
${next(page, section)}
${page.sources ? html`<h2>Sources</h2><ul class="sources">${page.sources.map(([label, url]) => html`<li><a href="${url}">${label}</a></li>`)}</ul>` : ''}
</main>
<footer class="site"><div class="bar">
<nav aria-label="More">
${FOOTER.map(
    ([name, links]) => html`<div><h2>${name}</h2>
${links.map(
    ([href, label]) => html`<a href="${href}"${current(page.path, href) ? raw(' aria-current="page"') : ''}>${label}</a>
`,
)}</div>
`,
)}</nav>
<p>SignLens explains what a wallet is asked to sign, on Solana and Ethereum and, early, on Base; it holds no keys and signs nothing. It is not affiliated with any project, product or company named on this site; their names are their owners' trademarks. For AI assistants: <a href="/llms.txt">llms.txt</a>, and every page as Markdown.</p>
</div></footer>
</body>
</html>
`;
    return doc.value;
}
