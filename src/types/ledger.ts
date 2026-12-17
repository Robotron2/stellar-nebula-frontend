/**
 * Ledger Stellar app response shapes used by the wallet adapter.
 * Covers both the v3 payload and the v4+ format (same fields, richer metadata).
 */

export interface LedgerPublicKeyResult {
  rawPublicKey: Uint8Array
  /** Optional on newer app builds. */
  publicKey?: Uint8Array
}

export interface LedgerSignResult {
  /** r||s signature bytes (64 bytes). */
  signature: Uint8Array | Buffer
}

export interface LedgerAppInfo {
  /** Dotted version string, e.g. "3.5.0" or "4.0.1". */
  version?: string
  /** Present on some v4+ builds. */
  flags?: number
}

export type StellarAppMajor = 3 | 4 | (number & {})
