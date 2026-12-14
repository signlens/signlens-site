// The engine's list of finding codes: the copy under reference/, taken from
// the engine at the commit it names (scripts/finding-codes.ts), read once.
// The pages show it as it is, never rewritten.
import { readFileSync } from 'node:fs';

/** The only form of the list this site knows how to show. */
export const FINDING_CODES_SCHEMA = 'signlens-finding-codes/1';

const CHAINS = ['solana', 'evm'] as const;
const SEVERITIES = ['info', 'warning', 'high', 'critical'] as const;

export type Chain = (typeof CHAINS)[number];
export type Severity = (typeof SEVERITIES)[number];

export interface FindingCode {
    code: string;
    chains: Chain[];
    /** The severities the code can take, least first. */
    severities: Severity[];
    meaning: string;
}

export interface FindingCodes {
    /** The day the copy was taken, and the engine commit it was taken at. */
    copied: string;
    engine: string;
    codes: FindingCode[];
}

function among<T extends string>(values: unknown, known: readonly T[]): values is T[] {
    return Array.isArray(values) && values.length > 0 && values.every((value) => known.includes(value as T));
}

/** The list a copy holds. It refuses a copy of another schema or shape, so that a change of the engine's list is met here and not on a page. */
export function readFindingCodes(copy: unknown): FindingCodes {
    const { copied, engine, document } = copy as { copied?: unknown; engine?: unknown; document?: { schema?: unknown; codes?: unknown } };
    if (typeof copied !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(copied)) throw new Error('finding codes: the copy has no date');
    if (typeof engine !== 'string' || !/^[0-9a-f]{8,40}$/.test(engine)) throw new Error('finding codes: the copy names no engine commit');
    if (document?.schema !== FINDING_CODES_SCHEMA)
        throw new Error(`finding codes: the schema is ${String(document?.schema)}, not ${FINDING_CODES_SCHEMA}`);
    if (!Array.isArray(document.codes) || document.codes.length === 0) throw new Error('finding codes: the list is empty');
    const seen = new Set<string>();
    const codes = document.codes.map((entry: Partial<FindingCode>) => {
        const { code, chains, severities, meaning } = entry;
        if (typeof code !== 'string' || !/^[A-Z][A-Z0-9_]*$/.test(code)) throw new Error(`finding codes: ${String(code)} is not a code`);
        if (seen.has(code)) throw new Error(`finding codes: ${code} is listed twice`);
        seen.add(code);
        if (!among(chains, CHAINS)) throw new Error(`finding codes: ${code} names a chain this site does not know`);
        if (!among(severities, SEVERITIES)) throw new Error(`finding codes: ${code} names a severity this site does not know`);
        if (typeof meaning !== 'string' || meaning.trim() === '') throw new Error(`finding codes: ${code} has no meaning`);
        return { code, chains, severities, meaning };
    });
    return { copied, engine, codes };
}

let cache: FindingCodes | undefined;

export function findingCodes(): FindingCodes {
    cache ??= readFindingCodes(JSON.parse(readFileSync(new URL('../reference/finding-codes.json', import.meta.url), 'utf8')));
    return cache;
}

/** The engine's own document, as the copy holds it, for the file the site serves. */
export function findingCodesDocument(): string {
    const copy = JSON.parse(readFileSync(new URL('../reference/finding-codes.json', import.meta.url), 'utf8')) as { document: unknown };
    readFindingCodes(copy);
    return `${JSON.stringify(copy.document, null, 2)}\n`;
}
