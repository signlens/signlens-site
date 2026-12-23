// The measurement the site's coverage claims rest on: one dated sample of
// mainnet, the engine build the API served that day, and Ledger's catalog
// as fetched that day. Change these together, from a new measurement only.
export const COVERAGE = {
    date: '30 November 2026',
    iso: '2026-11-30',
    file: '/data/coverage-2026-11-30.tsv',
    blocks: 999,
    sample: '9,940',
    /** Fully explained when the transaction's lookup tables are supplied, and from the signed bytes alone. */
    /** The engine build the API served, and the programs its descriptions cover. */
    build: '8b4cc75e',
    programs: 62,
    explained: '9,357',
    share: '94.1%',
    bytesOnly: '9,054',
    bytesOnlyShare: '91.1%',
    unexplained: '583',
    unknownProgram: '548',
    /** By the fee payer's transactions in the hour before: fewer than, transactions, share. */
    byActivity: [
        ['5', '5,453', '96.2%'],
        ['10', '7,014', '95.5%'],
        ['20', '8,776', '94.6%'],
        ['30', '9,940', '94.1%'],
    ],
    ledger: {
        programs: 46,
        covered: '3,997',
        share: '40.2%',
        lacksProgram: '5,943',
        both: '3,993',
        bothShare: '99.9%',
        onlySignLens: '5,364',
        onlySignLensShare: '90.3%',
        onlyLedger: 4,
    },
    /** Transactions that call only the nine programs with display rules on chain, as read that day. */
    srfc39: { covered: '2,314', share: '23.3%', read: '30 November 2026' },
} as const;

// The same for Ethereum mainnet: a sample drawn once, by rules written
// before it was, and measured on the engine build the API served that day
// (docs/research/coverage/evm-explained-2026-12-23-published.md in the
// engine's repository).
export const ETHEREUM_COVERAGE = {
    date: '23 December 2026',
    iso: '2026-12-23',
    file: '/data/coverage-ethereum-2026-12-23.tsv',
    build: '9ccf7d5d',
    blocks: '1,500',
    sample: '10,241',
    explained: '9,055',
    share: '88.4%',
    /** Wallets that had sent fewer than 100 transactions. */
    newWallets: { sample: '7,839', share: '93.1%' },
    /** Calls to an app's own functions: not a send, a token standard's call or a contract's creation. */
    apps: { sample: '2,056', explained: '928', share: '45.1%' },
    unexplained: '1,186',
    unexplainedContracts: '621',
} as const;
