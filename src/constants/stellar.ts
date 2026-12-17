/**
 * Stellar network constants.
 */

/** Stellar testnet Horizon URL */
export const STELLAR_TESTNET_HORIZON_URL = 'https://horizon-testnet.stellar.org'

/** Stellar mainnet Horizon URL */
export const STELLAR_MAINNET_HORIZON_URL = 'https://horizon.stellar.org'

/** Stellar testnet RPC URL */
export const STELLAR_TESTNET_RPC_URL = 'https://soroban-testnet.stellar.org'

/** Stellar mainnet RPC URL */
export const STELLAR_MAINNET_RPC_URL = 'https://soroban.stellar.org'

/** Stellar futurenet Horizon URL */
export const STELLAR_FUTURENET_HORIZON_URL = 'https://horizon-futurenet.stellar.org'

/** Stellar futurenet RPC URL */
export const STELLAR_FUTURENET_RPC_URL = 'https://rpc-futurenet.stellar.org'

/** Testnet network passphrase */
export const STELLAR_TESTNET_PASSPHRASE = 'Test SDF Network ; September 2015'

/** Mainnet network passphrase */
export const STELLAR_MAINNET_PASSPHRASE = 'Public Global Stellar Network ; September 2015'

/** Futurenet network passphrase */
export const STELLAR_FUTURENET_PASSPHRASE = 'Test SDF Future Network ; October 2022'

/** Minimum XLM balance required to keep an account active */
export const STELLAR_MIN_BALANCE_XLM = 1

/** Number of decimal places for XLM (stroops) */
export const STELLAR_STROOPS_PER_XLM = 10_000_000

/** Default transaction timeout in seconds */
export const STELLAR_TX_TIMEOUT_SECONDS = 30

/** Decimal places XLM amounts are displayed with (1 stroop = 1e-7 XLM) */
export const STELLAR_XLM_DECIMALS = 7

/** Standard base fee per operation, in stroops (0.00001 XLM) */
export const STELLAR_BASE_FEE_STROOPS = 100

/** Standard base fee per operation, in XLM */
export const STELLAR_BASE_FEE_XLM = 0.00001

/** Smallest tradable amount on the Stellar DEX (1 stroop, in XLM) */
export const STELLAR_MIN_TRADE_AMOUNT = 0.0000001

/** p95 network fee (stroops) at which gas is classed as "watch" / "busy" */
export const GAS_FEE_WATCH_STROOPS = 1_000

/** p95 network fee (stroops) at which gas is classed as "high" / "congested" */
export const GAS_FEE_HIGH_STROOPS = 5_000

/** p95 network fee (stroops) at which users are strongly advised to wait */
export const GAS_FEE_CRITICAL_STROOPS = 10_000

/** Fee change ratio (vs. previous snapshot) at or above which the trend is "up" */
export const GAS_TREND_UP_RATIO = 1.1

/** Fee change ratio (vs. previous snapshot) at or below which the trend is "down" */
export const GAS_TREND_DOWN_RATIO = 0.9
