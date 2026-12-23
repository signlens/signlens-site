// A request to the API that is not a Solana transaction to explain (an
// Ethereum request, a policy check), and what the API answered: the
// committed request under requests/ and its recording under answers/,
// read once. The pages show both as they are, cut down, never rewritten.
import { readFileSync } from 'node:fs';

export interface Asked {
    /** The API path the request goes to, such as `/v2/explain/evm`. */
    path: string;
    /** The request's body, as it is sent. */
    body: Record<string, unknown>;
    /** The transaction a request became on chain, and its block; or, for a signature, the transaction it was used in. */
    transaction?: string;
    block?: number;
    part_of?: string;
    /** The day it was recorded, the engine that answered, and the answer as it came. */
    recorded: string;
    engine: string;
    answer: Record<string, unknown>;
}

const cache = new Map<string, Asked>();

export function asked(slug: string): Asked {
    let entry = cache.get(slug);
    if (!entry) {
        const request = JSON.parse(readFileSync(new URL(`../requests/${slug}.json`, import.meta.url), 'utf8')) as Pick<
            Asked,
            'path' | 'body' | 'transaction' | 'block' | 'part_of'
        >;
        const recording = JSON.parse(readFileSync(new URL(`../answers/${slug}.json`, import.meta.url), 'utf8')) as Pick<
            Asked,
            'recorded' | 'engine' | 'answer'
        >;
        entry = { ...request, ...recording };
        cache.set(slug, entry);
    }
    return entry;
}

/** Every request a page showed, so the build can check that each one is used. */
export function usedRequests(): string[] {
    return [...cache.keys()];
}
