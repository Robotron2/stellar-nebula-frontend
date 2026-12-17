import { describe, expect, it } from 'vitest'
import {
  stroopsToXlm,
  xlmToStroops,
  formatXlmFee,
  formatUsdFee,
  isFeeSpike,
  calculateTransactionFee,
  STROOPS_PER_XLM,
  NORMAL_BASE_FEE_STROOPS,
  DEFAULT_XLM_PRICE_USD,
} from '@/utils/stellar-utils'

describe('stroopsToXlm / xlmToStroops', () => {
  it('converts stroops to XLM', () => {
    expect(stroopsToXlm(10_000_000)).toBe(1)
    expect(stroopsToXlm(0)).toBe(0)
    expect(stroopsToXlm(NORMAL_BASE_FEE_STROOPS)).toBeCloseTo(0.00001)
  })

  it('converts XLM to stroops', () => {
    expect(xlmToStroops(1)).toBe(STROOPS_PER_XLM)
    expect(xlmToStroops(0)).toBe(0)
    expect(xlmToStroops(1.5)).toBe(Math.round(1.5 * STROOPS_PER_XLM))
  })

  it('round-trips XLM → stroops → XLM', () => {
    const xlm = 3.25
    expect(stroopsToXlm(xlmToStroops(xlm))).toBeCloseTo(xlm)
  })
})

describe('formatXlmFee', () => {
  it('formats with 7 decimal places and XLM suffix', () => {
    expect(formatXlmFee(10_000_000)).toBe('1.0000000 XLM')
    expect(formatXlmFee(NORMAL_BASE_FEE_STROOPS)).toBe('0.0000100 XLM')
    expect(formatXlmFee(0)).toBe('0.0000000 XLM')
  })
})

describe('formatUsdFee', () => {
  it('formats normal USD amounts with 4 decimals', () => {
    expect(formatUsdFee(1, 0.12)).toBe('$0.1200 USD')
    expect(formatUsdFee(10, 0.1)).toBe('$1.0000 USD')
  })

  it('collapses tiny amounts to <$0.01', () => {
    expect(formatUsdFee(0.001, DEFAULT_XLM_PRICE_USD)).toBe('<$0.01 USD')
    expect(formatUsdFee(0, 0.12)).toBe('<$0.01 USD')
  })
})

describe('isFeeSpike', () => {
  it('flags base fees above 10x normal', () => {
    expect(isFeeSpike(NORMAL_BASE_FEE_STROOPS * 10)).toBe(false)
    expect(isFeeSpike(NORMAL_BASE_FEE_STROOPS * 10 + 1)).toBe(true)
    expect(isFeeSpike(NORMAL_BASE_FEE_STROOPS)).toBe(false)
    expect(isFeeSpike(NORMAL_BASE_FEE_STROOPS * 50)).toBe(true)
  })
})

describe('calculateTransactionFee', () => {
  it('multiplies base fee by operation count', () => {
    const fee = calculateTransactionFee(100, 3)
    expect(fee.operationCount).toBe(3)
    expect(fee.baseFeeStroops).toBe(100)
    expect(fee.totalFeeStroops).toBe(300)
    expect(fee.totalFeeXlm).toBeCloseTo(stroopsToXlm(300))
    expect(fee.isSpike).toBe(false)
  })

  it('defaults to a single operation', () => {
    const fee = calculateTransactionFee(200)
    expect(fee.operationCount).toBe(1)
    expect(fee.totalFeeStroops).toBe(200)
  })

  it('clamps operation count to at least 1', () => {
    expect(calculateTransactionFee(100, 0).operationCount).toBe(1)
    expect(calculateTransactionFee(100, -5).operationCount).toBe(1)
    expect(calculateTransactionFee(100, 2.9).operationCount).toBe(2)
  })

  it('clamps base fee to at least the normal base fee', () => {
    const fee = calculateTransactionFee(1, 1)
    expect(fee.baseFeeStroops).toBe(NORMAL_BASE_FEE_STROOPS)
  })

  it('marks fee spikes', () => {
    const fee = calculateTransactionFee(NORMAL_BASE_FEE_STROOPS * 20, 1)
    expect(fee.isSpike).toBe(true)
    expect(fee.totalFeeStroops).toBe(NORMAL_BASE_FEE_STROOPS * 20)
  })

  it('formats XLM and USD totals', () => {
    const fee = calculateTransactionFee(10_000_000, 1, 1)
    expect(fee.totalFeeXlmFormatted).toBe('1.0000000 XLM')
    expect(fee.totalFeeUsdFormatted).toBe('$1.0000 USD')
    expect(fee.totalFeeUsd).toBe(1)
  })
})
