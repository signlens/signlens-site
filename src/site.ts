// What every page shares: where the site lives and where it points.

export const ORIGIN = 'https://signlens.dev';
export const NAME = 'SignLens';
/** The extension's repository, its releases, and this site's. */
export const REPOSITORY = 'https://github.com/signlens/signlens-extension';
export const RELEASES = `${REPOSITORY}/releases`;
/** The extension on the Chrome Web Store, and on Firefox Add-ons. */
export const CHROME = 'https://chromewebstore.google.com/detail/signlens-beta/anihjjfeahahigbnjonlacmboeeolnmk';
export const FIREFOX = 'https://addons.mozilla.org/firefox/addon/signlens-beta/';
export const SITE_REPOSITORY = 'https://github.com/signlens/signlens-site';
/** The extension's current release. */
export const VERSION = '0.4.0';
/** Where vulnerabilities are reported (the security page, security.txt). */
export const SECURITY_EMAIL = 'security@signlens.dev';
/** Where everything else goes: questions, and having one's feedback deleted. */
export const SUPPORT_EMAIL = 'support@signlens.dev';
/** Where wallet teams write: limits, licensing the engine, a program or a language. */
export const CONTACT_EMAIL = 'contact@signlens.dev';
/** The API the extension asks, open to try. */
export const API = 'https://api.signlens.dev';
/** What the site's content may be used for (contentsignals.org): search, AI answers, and training. */
export const CONTENT_SIGNAL = 'search=yes, ai-input=yes, ai-train=yes';
/** Explorer link for a transaction signature. */
export function explorer(signature: string): string {
    return `https://explorer.solana.com/tx/${signature}`;
}
/** Explorer link for an Ethereum transaction. */
export function etherscan(hash: string): string {
    return `https://etherscan.io/tx/${hash}`;
}
