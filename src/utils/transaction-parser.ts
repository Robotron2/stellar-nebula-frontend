import type { Transaction } from '@stellar/stellar-sdk'

export interface ParsedOperation {
  type: string
  title: string
  description: string
  amount?: string
  asset?: string
  destination?: string
}

type OpLike = { type?: string } & Record<string, unknown>

function formatAsset(asset: unknown): string {
  if (asset == null) return 'XLM'
  if (typeof asset === 'string') return asset
  if (typeof asset === 'object') {
    const a = asset as { code?: string; toString?: () => string }
    if (a.code) return a.code
    if (typeof a.toString === 'function') {
      const s = a.toString()
      if (s && s !== '[object Object]') return s
    }
  }
  return 'XLM'
}

function formatAmount(amount: unknown): string {
  if (amount == null) return ''
  return String(amount)
}

/** Map a single Stellar operation to a human-readable description. */
export function describeOperation(op: OpLike): ParsedOperation {
  const type = String(op.type ?? 'unknown')

  switch (type) {
    case 'payment': {
      const payment = op as {
        destination?: string
        amount?: unknown
        asset?: unknown
      }
      const amount = formatAmount(payment.amount)
      const asset = formatAsset(payment.asset)
      return {
        type,
        title: 'Payment',
        description: `Send ${amount} ${asset} to ${payment.destination ?? 'account'}`,
        amount,
        asset,
        destination: payment.destination,
      }
    }
    case 'createAccount': {
      const create = op as { startingBalance?: unknown; destination?: string }
      const amount = formatAmount(create.startingBalance)
      return {
        type,
        title: 'Create account',
        description: `Fund new account ${create.destination ?? ''} with ${amount} XLM`.trim(),
        amount,
        asset: 'XLM',
        destination: create.destination,
      }
    }
    case 'changeTrust': {
      const trust = op as { asset?: unknown; limit?: unknown }
      const asset = formatAsset(trust.asset)
      const limit = formatAmount(trust.limit)
      return {
        type,
        title: 'Change trustline',
        description: limit
          ? `Update ${asset} trustline limit to ${limit}`
          : `Update ${asset} trustline`,
        asset,
      }
    }
    case 'manageSellOffer': {
      const offer = op as {
        selling?: unknown
        buying?: unknown
        amount?: unknown
        price?: unknown
      }
      const selling = formatAsset(offer.selling)
      const buying = formatAsset(offer.buying)
      const amount = formatAmount(offer.amount)
      return {
        type,
        title: 'Place sell offer',
        description: `Sell ${amount} ${selling} for ${buying}`,
        amount,
        asset: selling,
      }
    }
    case 'manageBuyOffer': {
      const offer = op as {
        selling?: unknown
        buying?: unknown
        buyAmount?: unknown
      }
      const selling = formatAsset(offer.selling)
      const buying = formatAsset(offer.buying)
      const amount = formatAmount(offer.buyAmount)
      return {
        type,
        title: 'Place buy offer',
        description: `Buy ${amount} ${buying} with ${selling}`,
        amount,
        asset: buying,
      }
    }
    case 'pathPaymentStrictSend':
    case 'pathPaymentStrictReceive': {
      const path = op as {
        sendAsset?: unknown
        sendAmount?: unknown
        destAsset?: unknown
        destAmount?: unknown
        destination?: string
      }
      const sendAsset = formatAsset(path.sendAsset)
      const destAsset = formatAsset(path.destAsset)
      const sendAmount = formatAmount(path.sendAmount ?? path.destAmount)
      return {
        type,
        title: 'Path payment',
        description: `Swap ${sendAmount} ${sendAsset} for ${destAsset}`,
        amount: sendAmount,
        asset: sendAsset,
        destination: path.destination,
      }
    }
    case 'invokeHostFunction': {
      return {
        type,
        title: 'Contract call',
        description: 'Invoke a smart contract on Soroban',
      }
    }
    case 'setOptions': {
      return {
        type,
        title: 'Account options',
        description: 'Update account options (thresholds, signers, flags)',
      }
    }
    case 'accountMerge': {
      const merge = op as { destination?: string }
      return {
        type,
        title: 'Merge account',
        description: `Merge account into ${merge.destination ?? 'destination'}`,
        destination: merge.destination,
      }
    }
    default:
      return {
        type,
        title: 'Operation',
        description: `Stellar operation: ${type}`,
      }
  }
}

/** Parse all operations on a transaction into human-readable details. */
export function parseTransactionOperations(transaction: Transaction): ParsedOperation[] {
  if (!transaction?.operations) return []
  return transaction.operations.map((op) => describeOperation(op as OpLike))
}

/** Shorten an XDR string for compact display. */
export function formatXdrPreview(xdr: string, maxLength = 120): string {
  if (!xdr) return ''
  const clean = xdr.trim()
  if (clean.length <= maxLength) return clean
  return `${clean.slice(0, maxLength)}…`
}
