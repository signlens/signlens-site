// /supported: every program and app SignLens explains, by name.
import { measuredOrEdited, PROGRAMS } from '../coverage.ts';
import { html } from '../html.ts';
import type { Page } from '../page.ts';

const WORKS_WITH: [string, string][] = [
    [
        'Jupiter',
        'Aggregator v6, Order Engine, Limit Order v2, recurring buys, Perpetuals, YOLO, Lend (Earn, Borrow, Flashloan), Lock, DAO staking and governance, Genie and merkle distributors, prediction market, Doves oracle',
    ],
    ['Kamino', 'Lend, Lending Vault, Liquidity, Farms, Limit Orders, Scope'],
    ['Meteora', 'DLMM, DLMM Pro, DAMM v1 and v2, Dynamic Bonding Curve, Alpha Vault, Zap, liquidity distributor'],
    ['Raydium', 'AMM v4, CPMM, CLMM, LaunchLab, router'],
    ['Orca', 'Whirlpool'],
    ['marginfi', 'Project 0'],
    ['Pump', 'Pump.fun, PumpSwap, Pump Fees, Pump stables router'],
    ['Stake pools', "SPL Stake Pool, which Jito's JitoSOL and many others run on"],
    ['Marinade', 'liquid staking for mSOL'],
    ['Jito', 'restaking vaults'],
    ['MetaDAO', 'Futarchy, Conditional Vault'],
    ['GMX', 'positions, triggers and swaps on GMX-Solana'],
    ['Solana Mobile', 'SKR staking'],
    ['Sol Incinerator', 'closing empty token accounts'],
    ['Squads', 'v4 multisig (including decoding the transaction inside a proposal)'],
    ['Drift', "only the handover of the protocol's admin, as in the April 2026 attack"],
    [
        'Aggregators and routers',
        'DFlow, Titan, OKX DEX Router, 0x Settler, 1inch Fusion, LI.FI, Rango, Binance router and fee router, Kobayashi router, Liquid Mesh router, FLASHX router, GMGN routers, Ave router',
    ],
    ['Relay', 'bridge deposits and its forwarder'],
    ['Lighthouse', 'the checks some wallets add to a transaction'],
    [
        "Solana's own programs",
        'SOL transfers, tokens and Token-2022, associated token accounts, native staking, compute budget and fees, memos, lookup tables, program deploys and upgrades',
    ],
];

/** What the extension explains on Ethereum and Base, as its README lists it. */
const ETHEREUM: [string, string][] = [
    ['Messages and sign-ins', 'a text, and a Sign-In with Ethereum message, its site checked against the page that asks'],
    ['Permits', 'token permits, and Permit2 allowances and transfers'],
    ['Orders and authorizations', 'UniswapX orders, Seaport orders, Safe transactions, and authorizations on Morpho'],
    ['Sends and tokens', "a send of ETH; a token's or an NFT's transfer or approval; wrapping ETH into WETH and back"],
    ['Uniswap', 'swaps through its routers, and liquidity in and out of v2, v3 and v4 pools'],
    ['Aerodrome', 'on Base: swaps through its routers, and liquidity in and out of its pools'],
    ['Aave', 'v3: its pool and its gateway for ETH; on Ethereum also v4, savings GHO, and leaving v2'],
    [
        'Morpho',
        "supplying, withdrawing, borrowing and repaying through its app's contract; on Ethereum also called directly, and vaults of Steakhouse, Smokehouse, Sentora and Trezor",
    ],
    ['Savings', "on Ethereum: Sky's sUSDS, stUSDS and sDAI, Ethena's sUSDe, Spark, Fluid, USDD, sDOLA, Cap, and Compound's USDC market"],
    ['Seaport', 'taking or cancelling an order'],
    [
        'Other swaps',
        "1inch, 0x, LI.FI, KyberSwap, Sushi, CoW Swap's orders that sell ETH, Transit, Metric, and ParaSwap at the pools of one exchange; on Ethereum also Rango, Curve, OpenOcean, Fraxswap, SWFT, xyswap and zRouter",
    ],
    [
        'Bridges and deposits',
        "Relay, Across, LI.FI, Rango, Gas.zip and Circle's USDC transfers; on Ethereum also the bridges of Base, Arbitrum and Robinhood Chain, USDT's own (USDT0 and Legacy Mesh), Celer, THORChain, MAYAChain, Harbor and Aster",
    ],
    [
        'Staking',
        'on Ethereum: Lido with wstETH and its withdrawals, MetaMask pooled staking, Chorus One, Coinbase, Kiln, EigenLayer, Ethena, Convex, Zama, Spark, and deposits for a validator',
    ],
    ['Safe', 'on Ethereum: creating one, and changing its owners, approvals and modules'],
    ['NFTs', "mints through OpenSea's SeaDrop; on Ethereum also Transient Labs' auctions, and loans on Gondi"],
    ['Tokenized funds and privacy', "on Ethereum: Midas, Zama's confidential USDC, USDT and ZAMA, and making tokens private with Railgun"],
    ['Votes and claims', 'on Ethereum: voting with UMA, and claims of several token distributions'],
];

export function supportedPage(): Page {
    const body = html`<h1>What SignLens explains</h1>
<p class="lead">SignLens has reviewed descriptions of ${String(PROGRAMS)} programs on Solana, and explains the requests listed below on <a href="#ethereum">Ethereum and, early, on Base</a>. It explains a program whichever site calls it: a Jupiter swap reads the same on jup.ag as in another site's swap widget.</p>
<h2 id="solana">On Solana</h2>
<dl class="works">${WORKS_WITH.map(([project, what]) => html`<div><dt>${project}</dt><dd>${what}</dd></div>`)}</dl>
<p>A program not on the list is shown as unknown, and its transaction <a href="/warnings/unknown-program">blocked</a>.</p>
<h2 id="ethereum">On Ethereum, and early on Base</h2>
<p>SignLens explains these requests from the contracts it has reviewed, and the list is growing. In an Ethereum dapp, SignLens is in the wallet list beside MetaMask or Rabby, and explains each request before passing it, unchanged, to that wallet (<a href="/how-it-works#ethereum">how</a>).</p>
<dl class="works">${ETHEREUM.map(([what, which]) => html`<div><dt>${what}</dt><dd>${which}</dd></div>`)}</dl>
<p>A call SignLens has not reviewed, but whose app publishes its own description, is shown in the app's words with a warning. Everything else is shown and blocked.</p>
<h2 id="share">How much of what people sign that is</h2>
<p>Counted on dated samples of real transactions: <a href="/coverage">the measurement</a>. What it looks like: <a href="/examples/">the examples</a>.</p>`;
    return {
        path: '/supported',
        title: 'Programs and apps SignLens explains, on Solana and Ethereum',
        description:
            'The Solana programs and the Ethereum and Base apps SignLens explains: Jupiter, Kamino, Meteora, Raydium, Orca, Pump, Uniswap, Aave, Morpho and the rest.',
        updated: measuredOrEdited('2026-12-28'),
        wide: true,
        body,
    };
}
