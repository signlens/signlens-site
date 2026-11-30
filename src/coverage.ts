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
    /** Transactions that call only the programs with display rules on chain (read 24 November 2026). */
    srfc39: { covered: '2,313', share: '23.3%', read: '24 November 2026' },
} as const;
