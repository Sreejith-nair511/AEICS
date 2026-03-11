/**
 * Metric Validation Utilities
 * Ensures financial metrics are within valid ranges and follow expected formulas
 */

export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

export interface RiskMetrics {
  pd: number // Probability of Default (0-100%)
  lgd: number // Loss Given Default (0-100%)
  ead: number // Exposure at Default (currency)
  expectedLoss: number // Expected Loss (currency)
  capitalUtilization?: number // Capital Utilization (0-100%)
  dscr?: number // Debt Service Coverage Ratio
  debtEquity?: number // Debt to Equity Ratio
}

/**
 * Validate Probability of Default (PD)
 */
export function validatePD(pd: number): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (typeof pd !== 'number' || isNaN(pd)) {
    errors.push('PD must be a valid number')
  } else {
    if (pd < 0) errors.push('PD cannot be negative')
    if (pd > 100) errors.push('PD cannot exceed 100%')
    if (pd > 50) warnings.push('PD exceeds 50% - extremely high risk')
  }

  return { valid: errors.length === 0, errors, warnings }
}

/**
 * Validate Loss Given Default (LGD)
 */
export function validateLGD(lgd: number): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (typeof lgd !== 'number' || isNaN(lgd)) {
    errors.push('LGD must be a valid number')
  } else {
    if (lgd < 0) errors.push('LGD cannot be negative')
    if (lgd > 100) errors.push('LGD cannot exceed 100%')
    if (lgd < 20) warnings.push('LGD below 20% - verify collateral coverage')
  }

  return { valid: errors.length === 0, errors, warnings }
}

/**
 * Validate Exposure at Default (EAD)
 */
export function validateEAD(ead: number): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (typeof ead !== 'number' || isNaN(ead)) {
    errors.push('EAD must be a valid number')
  } else {
    if (ead < 0) errors.push('EAD cannot be negative')
    if (ead === 0) warnings.push('EAD is zero - no exposure')
  }

  return { valid: errors.length === 0, errors, warnings }
}

/**
 * Validate Capital Utilization
 */
export function validateCapitalUtilization(utilization: number): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (typeof utilization !== 'number' || isNaN(utilization)) {
    errors.push('Capital utilization must be a valid number')
  } else {
    if (utilization < 0) errors.push('Capital utilization cannot be negative')
    if (utilization > 100) errors.push('Capital utilization cannot exceed 100%')
    if (utilization > 90) warnings.push('Capital utilization exceeds 90% - approaching limit')
  }

  return { valid: errors.length === 0, errors, warnings }
}

/**
 * Validate Expected Loss Formula: EL = PD × LGD × EAD
 */
export function validateExpectedLoss(
  pd: number,
  lgd: number,
  ead: number,
  expectedLoss: number,
  tolerance: number = 0.01 // 1% tolerance for rounding
): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (typeof expectedLoss !== 'number' || isNaN(expectedLoss)) {
    errors.push('Expected Loss must be a valid number')
    return { valid: false, errors, warnings }
  }

  const calculatedEL = (pd / 100) * (lgd / 100) * ead
  const difference   = Math.abs(expectedLoss - calculatedEL)
  const percentDiff  = calculatedEL > 0 ? difference / calculatedEL : 0

  if (percentDiff > tolerance) {
    errors.push(
      `Expected Loss mismatch: provided ${expectedLoss.toFixed(2)}, ` +
      `calculated ${calculatedEL.toFixed(2)} (PD: ${pd}%, LGD: ${lgd}%, EAD: ${ead})`
    )
  }

  if (expectedLoss < 0) errors.push('Expected Loss cannot be negative')

  return { valid: errors.length === 0, errors, warnings }
}

/**
 * Validate DSCR (Debt Service Coverage Ratio)
 */
export function validateDSCR(dscr: number): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  if (typeof dscr !== 'number' || isNaN(dscr)) {
    errors.push('DSCR must be a valid number')
  } else {
    if (dscr < 0)    errors.push('DSCR cannot be negative')
    if (dscr < 1.0)  warnings.push('DSCR below 1.0 - insufficient cash flow to cover debt')
    if (dscr < 1.25) warnings.push('DSCR below 1.25 - minimal coverage buffer')
  }

  return { valid: errors.length === 0, errors, warnings }
}

/**
 * Validate all risk metrics together
 * FIX: was `allWarnings.push(...allWarnings.warnings)` — should be `lgdResult.warnings`
 */
export function validateRiskMetrics(metrics: RiskMetrics): ValidationResult {
  const allErrors: string[] = []
  const allWarnings: string[] = []

  const pdResult = validatePD(metrics.pd)
  allErrors.push(...pdResult.errors)
  allWarnings.push(...pdResult.warnings)

  const lgdResult = validateLGD(metrics.lgd)
  allErrors.push(...lgdResult.errors)
  allWarnings.push(...lgdResult.warnings)   // ✅ FIXED: was allWarnings.warnings (self-reference bug)

  const eadResult = validateEAD(metrics.ead)
  allErrors.push(...eadResult.errors)
  allWarnings.push(...eadResult.warnings)

  const elResult = validateExpectedLoss(metrics.pd, metrics.lgd, metrics.ead, metrics.expectedLoss)
  allErrors.push(...elResult.errors)
  allWarnings.push(...elResult.warnings)

  if (metrics.capitalUtilization !== undefined) {
    const capResult = validateCapitalUtilization(metrics.capitalUtilization)
    allErrors.push(...capResult.errors)
    allWarnings.push(...capResult.warnings)
  }

  if (metrics.dscr !== undefined) {
    const dscrResult = validateDSCR(metrics.dscr)
    allErrors.push(...dscrResult.errors)
    allWarnings.push(...dscrResult.warnings)
  }

  return {
    valid: allErrors.length === 0,
    errors: allErrors,
    warnings: allWarnings
  }
}

/**
 * Log validation errors to console (for debugging)
 */
export function logValidationErrors(context: string, result: ValidationResult): void {
  if (!result.valid) console.error(`[Metric Validation Error] ${context}:`, result.errors)
  if (result.warnings.length > 0) console.warn(`[Metric Validation Warning] ${context}:`, result.warnings)
}

/**
 * Sanitize metric value - ensure it's a valid number
 */
export function sanitizeMetric(value: any, defaultValue: number = 0): number {
  const num = Number(value)
  return isNaN(num) ? defaultValue : num
}

/**
 * Format validation result for API response
 */
export function formatValidationError(result: ValidationResult): string {
  if (result.valid) return ''
  return result.errors.join('; ')
}
