/**
 * Timing constants: polling intervals, cache TTLs, timeouts and retry backoff.
 * All values are milliseconds unless the name says otherwise.
 */

/** Milliseconds in one second */
export const MS_PER_SECOND = 1_000

/** Milliseconds in one minute */
export const MS_PER_MINUTE = 60 * MS_PER_SECOND

/** How long a cached transaction history page stays fresh */
export const TRANSACTION_CACHE_TTL_MS = 5 * MS_PER_MINUTE

/** Idle time after a service-worker update notice before the update is applied automatically */
export const SW_UPDATE_AUTO_APPLY_IDLE_MS = 5 * MS_PER_MINUTE

/** Inactivity before a wallet session is locked */
export const SESSION_TIMEOUT_MS = 15 * MS_PER_MINUTE

/** How long the "session expiring" warning is shown before the timeout fires */
export const SESSION_WARNING_MS = MS_PER_MINUTE

/** Upper bound for exponential backoff when retrying a failed transaction */
export const TX_RETRY_MAX_DELAY_MS = 30 * MS_PER_SECOND

/** Fallback poll interval for the contract event listener when the stream is unavailable */
export const EVENT_POLL_INTERVAL_MS = 8 * MS_PER_SECOND

/** Default poll interval for fee-stat snapshots */
export const GAS_MONITOR_POLL_INTERVAL_MS = 30 * MS_PER_SECOND

/** How long to wait for the Freighter extension to inject itself (e.g. on Firefox) */
export const FREIGHTER_INJECTION_TIMEOUT_MS = 3 * MS_PER_SECOND

/** Interval between Freighter injection checks while waiting */
export const FREIGHTER_INJECTION_POLL_MS = 100

/** Default WebSocket reconnect: first delay */
export const WS_RECONNECT_INITIAL_DELAY_MS = MS_PER_SECOND

/** Default WebSocket reconnect: delay cap */
export const WS_RECONNECT_MAX_DELAY_MS = 30 * MS_PER_SECOND

/** Default WebSocket heartbeat interval */
export const WS_HEARTBEAT_INTERVAL_MS = 30 * MS_PER_SECOND

/** Default WebSocket connection timeout */
export const WS_CONNECTION_TIMEOUT_MS = 10 * MS_PER_SECOND

/** Refresh interval of the simulated DEX market feed */
export const DEX_MARKET_REFRESH_MS = 10 * MS_PER_SECOND
