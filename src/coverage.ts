/** The Solana programs the live engine describes now, as its `/v1/health` counts them: 28 December 2026, build 9d2222e4. The measurement below keeps its own count. */
export const PROGRAMS = 71;

// The measurement the site's coverage claims rest on: one dated sample of
// mainnet, the engine build it was measured on, and Ledger's catalog as
// fetched that day. Change these together, from a new measurement only.
export const COVERAGE = {
    date: '27 December 2026',
    iso: '2026-12-27',
    file: '/data/coverage-2026-12-27.tsv',
    blocks: 999,
    sample: '9,962',
    /** Fully explained when the transaction's lookup tables are supplied, and from the signed bytes alone. */
    /** The engine build it was measured on, and the programs its descriptions cover. */
    build: '6016a8bf',
    programs: 70,
    explained: '9,505',
    share: '95.4%',
    bytesOnly: '9,221',
    bytesOnlyShare: '92.6%',
    unexplained: '457',
    unknownProgram: '442',
    /** By the fee payer's transactions in the hour before: fewer than, transactions, share. */
    byActivity: [
        ['5', '5,227', '96.9%'],
        ['10', '6,826', '96.6%'],
        ['20', '8,738', '95.9%'],
        ['30', '9,962', '95.4%'],
    ],
    ledger: {
        programs: 47,
        covered: '3,503',
        share: '35.2%',
        notCovered: '6,459',
        both: '3,497',
        bothShare: '99.8%',
        onlySignLens: '6,008',
        onlySignLensShare: '93.0%',
        onlyLedger: 6,
    },
    /** Transactions that call only programs with display rules on chain, as read that day. */
    srfc39: { covered: '1,874', share: '18.8%', read: '27 December 2026' },
} as const;

// The same for Ethereum mainnet: a sample drawn once, by rules written
// before it was, and measured on one build of the engine
// (docs/research/coverage/evm-explained-2026-12-24-published.md in the
// engine's repository).
export const ETHEREUM_COVERAGE = {
    date: '24 December 2026',
    iso: '2026-12-24',
    file: '/data/coverage-ethereum-2026-12-24.tsv',
    build: '043f52be',
    blocks: '1,500',
    sample: '10,153',
    explained: '9,166',
    share: '90.3%',
    /** Wallets that had sent fewer than 100 transactions. */
    newWallets: { sample: '7,956', share: '93.2%' },
    /** Calls to an app's own functions: not a send, a token standard's call or a contract's creation. */
    apps: { sample: '1,875', explained: '943', share: '50.3%' },
    unexplained: '987',
    unexplainedContracts: '555',
} as const;

/** When a page that prints these figures last changed (YYYY-MM-DD): the day it was edited, or the day a figure was measured if that is later. */
export function measuredOrEdited(edited: string): string {
    return [edited, COVERAGE.iso, ETHEREUM_COVERAGE.iso].sort().at(-1) ?? edited;
}

// Other wallets that publish their rules, held against the same samples:
// at most what each could show in words, read from its public code and
// lists. Not a test of a wallet or a device.
export const OTHER_WALLETS = {
    date: '28 December 2026',
    trezor: { solana: '18.6%', ethereum: '83.7%', apps: '17.8%', formats: '2,729', contracts: '585' },
    ambire: { version: '7.3.2', ethereum: '89.6%', apps: '45.7%' },
    /** The ERC-7730 registry of 16 December 2026 (97e60057), with every send and token call counted as read. */
    erc7730: { ethereum: '85.4%', apps: '22.1%', read: '16 December 2026' },
} as const;
