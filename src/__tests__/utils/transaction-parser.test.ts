import { describe, expect, it } from 'vitest'
import type { Transaction } from '@stellar/stellar-sdk'
import {
  describeOperation,
  parseTransactionOperations,
  formatXdrPreview,
  type ParsedOperation,
} from '@/utils/transaction-parser'

type OpLike = { type?: string } & Record<string, unknown>

function txWithOperations(operations: OpLike[]): Transaction {
  return { operations } as unknown as Transaction
}

function op(type: string, extra: Record<string, unknown> = {}): OpLike {
  return { type, ...extra }
}

describe('describeOperation', () => {
  it('describes a payment with amount and asset', () => {
    const parsed = describeOperation(
      op('payment', {
        destination: 'GABC',
        amount: '100',
        asset: { code: 'XLM' },
      })
    )
    expect(parsed.type).toBe('payment')
    expect(parsed.title).toBe('Payment')
    expect(parsed.description).toContain('100')
    expect(parsed.description).toContain('XLM')
    expect(parsed.description).toContain('GABC')
    expect(parsed.destination).toBe('GABC')
  })

  it('describes createAccount', () => {
    const parsed = describeOperation(
      op('createAccount', { destination: 'GNEW', startingBalance: '5' })
    )
    expect(parsed.title).toBe('Create account')
    expect(parsed.description).toContain('5')
    expect(parsed.asset).toBe('XLM')
  })

  it('describes changeTrust with and without limit', () => {
    const withLimit = describeOperation(
      op('changeTrust', { asset: { code: 'DUST' }, limit: '1000' })
    )
    expect(withLimit.title).toBe('Change trustline')
    expect(withLimit.description).toContain('1000')

    const noLimit = describeOperation(
      op('changeTrust', { asset: { code: 'DUST' } })
    )
    expect(noLimit.description).toContain('DUST')
    expect(noLimit.amount).toBeUndefined()
  })

  it('describes manageSellOffer and manageBuyOffer', () => {
    const sell = describeOperation(
      op('manageSellOffer', {
        selling: { code: 'DUST' },
        buying: { code: 'XLM' },
        amount: '10',
      })
    )
    expect(sell.title).toBe('Place sell offer')
    expect(sell.description).toContain('DUST')

    const buy = describeOperation(
      op('manageBuyOffer', {
        selling: { code: 'XLM' },
        buying: { code: 'DUST' },
        buyAmount: '4',
      })
    )
    expect(buy.title).toBe('Place buy offer')
  })

  it('describes path payments', () => {
    const parsed = describeOperation(
      op('pathPaymentStrictSend', {
        sendAsset: { code: 'XLM' },
        sendAmount: '2',
        destAsset: { code: 'DUST' },
        destAmount: '20',
      })
    )
    expect(parsed.title).toBe('Path payment')
    expect(parsed.description).toContain('2')
    expect(parsed.asset).toBe('XLM')
  })

  it('describes invokeHostFunction as a contract call', () => {
    const parsed = describeOperation(op('invokeHostFunction'))
    expect(parsed.title).toBe('Contract call')
    expect(parsed.description).toMatch(/contract/i)
  })

  it('falls back for unknown operation types', () => {
    const parsed = describeOperation(op('bogusOp'))
    expect(parsed.type).toBe('bogusOp')
    expect(parsed.title).toBe('Operation')
    expect(parsed.description).toContain('bogusOp')
  })

  it('tolerates missing payment fields', () => {
    const parsed = describeOperation(op('payment'))
    expect(parsed.title).toBe('Payment')
    expect(parsed.description).toContain('account')
    expect(parsed.asset).toBe('XLM')
  })
})

describe('parseTransactionOperations', () => {
  it('maps every operation on the transaction', () => {
    const tx = txWithOperations([
      op('payment', { destination: 'GA', amount: '1', asset: { code: 'XLM' } }),
      op('invokeHostFunction'),
      op('changeTrust', { asset: { code: 'DUST' } }),
    ])
    const parsed: ParsedOperation[] = parseTransactionOperations(tx)
    expect(parsed).toHaveLength(3)
    expect(parsed.map((p) => p.type)).toEqual(['payment', 'invokeHostFunction', 'changeTrust'])
  })

  it('returns empty array for missing operations', () => {
    expect(parseTransactionOperations({} as Transaction)).toEqual([])
  })
})

describe('formatXdrPreview', () => {
  it('returns short XDR unchanged', () => {
    expect(formatXdrPreview('AAAA')).toBe('AAAA')
  })

  it('truncates long XDR with an ellipsis', () => {
    const long = 'A'.repeat(200)
    const out = formatXdrPreview(long, 50)
    expect(out).toHaveLength(51)
    expect(out.endsWith('…')).toBe(true)
  })

  it('handles empty input', () => {
    expect(formatXdrPreview('')).toBe('')
  })
})
