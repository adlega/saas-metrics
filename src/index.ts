/**
 * saas-metrics: pure SaaS metric functions.
 *
 * Conventions
 * - Ratios and rates are fractions (0.03 means 3%), except `ruleOf40`, which uses percentage points.
 * - Money is in one currency; the library never converts. Amounts for "monthly" functions are per month.
 * - Invalid input throws: `TypeError` for NaN, Infinity or non-numbers, `RangeError` for values out of range.
 * - Where a result is undefined because a denominator is zero, the function returns `null`.
 *   Where the result is unbounded, it returns `Infinity`. Each function states which.
 */
import { assertFinite, assertNonNegative, assertRatio } from './internal.js';

/**
 * Annual recurring revenue from monthly recurring revenue: `mrr * 12`.
 * @param mrr Monthly recurring revenue, >= 0.
 * @returns ARR in the same currency.
 * @throws TypeError for non-finite input, RangeError for negative input.
 */
export function mrrToArr(mrr: number): number {
  assertNonNegative('mrr', mrr);
  return mrr * 12;
}

/**
 * Churn rate for one period: `lost / start`. Works for logo churn (customers) and revenue churn (MRR).
 * @param lost Customers (or MRR) lost in the period, >= 0 and <= start.
 * @param start Customers (or MRR) at the start of the period, >= 0.
 * @returns Fraction for the period (0.03 = 3%), or `null` when `start` is 0.
 * @throws TypeError for non-finite input, RangeError for negative input or lost > start.
 */
export function churnRate(lost: number, start: number): number | null {
  assertNonNegative('lost', lost);
  assertNonNegative('start', start);
  if (lost > start) {
    throw new RangeError(`lost (${lost}) cannot exceed start (${start})`);
  }
  return start > 0 ? lost / start : null;
}

/** Result of {@link revenueRetention}. Both values are fractions (1.05 = 105%). */
export interface RevenueRetention {
  /** Net revenue retention: (start + expansion - contraction - churn) / start. */
  nrr: number | null;
  /** Gross revenue retention: (start - contraction - churn) / start, floored at 0 and capped at 1. */
  grr: number | null;
  /** Ending recurring revenue of the starting cohort: start + expansion - contraction - churn. */
  ending: number;
}

/**
 * Net and gross revenue retention for one period, for the cohort that existed at the start.
 * New customers acquired during the period must not be included in any argument.
 * The result covers the period you pass; it is not annualised.
 * @param start Recurring revenue at the start of the period, >= 0.
 * @param expansion Upgrades, cross-sells and price rises from that cohort, >= 0.
 * @param contraction Downgrades from that cohort, >= 0.
 * @param churn Revenue of customers who cancelled, >= 0.
 * @returns `{ nrr, grr, ending }`; `nrr` and `grr` are `null` when `start` is 0.
 * @throws TypeError for non-finite input, RangeError for negative input or when
 *   contraction + churn exceeds start + expansion (the cohort cannot lose more than it had).
 */
export function revenueRetention(
  start: number,
  expansion: number,
  contraction: number,
  churn: number,
): RevenueRetention {
  assertNonNegative('start', start);
  assertNonNegative('expansion', expansion);
  assertNonNegative('contraction', contraction);
  assertNonNegative('churn', churn);
  if (contraction + churn > start + expansion) {
    throw new RangeError('contraction + churn cannot exceed start + expansion');
  }
  const ending = start + expansion - contraction - churn;
  if (start === 0) {
    return { nrr: null, grr: null, ending };
  }
  const grr = Math.min(1, Math.max(0, (start - contraction - churn) / start));
  return { nrr: ending / start, grr, ending };
}

/**
 * Customer lifetime value on gross margin: `arpa * grossMargin / monthlyChurn`.
 * @param arpa Average revenue per account per month, >= 0.
 * @param grossMargin Gross margin as a fraction between 0 and 1.
 * @param monthlyChurn Monthly customer churn as a fraction between 0 and 1.
 * @returns LTV in currency, or `Infinity` when `monthlyChurn` is 0.
 * @throws TypeError for non-finite input, RangeError for out-of-range input.
 */
export function ltv(arpa: number, grossMargin: number, monthlyChurn: number): number {
  assertNonNegative('arpa', arpa);
  assertRatio('grossMargin', grossMargin);
  assertRatio('monthlyChurn', monthlyChurn);
  return monthlyChurn > 0 ? (arpa * grossMargin) / monthlyChurn : Infinity;
}

/**
 * Customer acquisition cost: `acquisitionSpend / newCustomers`.
 * Pass the fully loaded sales and marketing spend for the same period as the new customers.
 * @param acquisitionSpend Spend in the period, >= 0.
 * @param newCustomers New customers won in the period, >= 0.
 * @returns Cost per new customer, or `null` when `newCustomers` is 0.
 * @throws TypeError for non-finite input, RangeError for negative input.
 */
export function cac(acquisitionSpend: number, newCustomers: number): number | null {
  assertNonNegative('acquisitionSpend', acquisitionSpend);
  assertNonNegative('newCustomers', newCustomers);
  return newCustomers > 0 ? acquisitionSpend / newCustomers : null;
}

/**
 * CAC payback in months, on gross profit: `cac / (arpa * grossMargin)`.
 * @param cacValue Cost to acquire one customer, >= 0.
 * @param arpa Average revenue per account per month, >= 0.
 * @param grossMargin Gross margin as a fraction between 0 and 1.
 * @returns Months, or `Infinity` when monthly gross profit is 0.
 * @throws TypeError for non-finite input, RangeError for out-of-range input.
 */
export function cacPayback(cacValue: number, arpa: number, grossMargin: number): number {
  assertNonNegative('cacValue', cacValue);
  assertNonNegative('arpa', arpa);
  assertRatio('grossMargin', grossMargin);
  const grossProfit = arpa * grossMargin;
  return grossProfit > 0 ? cacValue / grossProfit : Infinity;
}

/** Result of {@link burnRate}. Both values are per month, in currency. */
export interface BurnRate {
  /** Gross burn: total monthly cash spent. */
  gross: number;
  /** Net burn: expenses minus revenue. Positive means burning cash, negative means cash generative. */
  net: number;
}

/**
 * Monthly gross and net burn: gross = expenses, net = expenses - revenue.
 * @param monthlyExpenses Total monthly cash expenses, >= 0.
 * @param monthlyRevenue Monthly cash revenue, >= 0.
 * @throws TypeError for non-finite input, RangeError for negative input.
 */
export function burnRate(monthlyExpenses: number, monthlyRevenue: number): BurnRate {
  assertNonNegative('monthlyExpenses', monthlyExpenses);
  assertNonNegative('monthlyRevenue', monthlyRevenue);
  return { gross: monthlyExpenses, net: monthlyExpenses - monthlyRevenue };
}

/**
 * Static runway in months at a constant net burn: `cash / netBurn`.
 * This is the flat version; it does not model growth or changing costs.
 * @param cash Cash on hand, >= 0.
 * @param netBurn Monthly net burn (see {@link burnRate}); may be zero or negative.
 * @returns Months, or `Infinity` when `netBurn` is 0 or negative (not burning cash).
 * @throws TypeError for non-finite input, RangeError for negative cash.
 */
export function runway(cash: number, netBurn: number): number {
  assertNonNegative('cash', cash);
  assertFinite('netBurn', netBurn);
  return netBurn > 0 ? cash / netBurn : Infinity;
}

/**
 * Burn multiple: `netBurn / netNewArr`, both for the same period.
 * For one month, use `mrrToArr(netNewMrr)` as `netNewArr`.
 * @param netBurn Net burn for the period (negative or 0 means not burning).
 * @param netNewArr Net new ARR for the same period (<= 0 means no growth).
 * @returns The multiple (lower is better), or `null` when the company did not burn
 *   cash or ARR did not grow, because the ratio is not meaningful then.
 * @throws TypeError for non-finite input.
 */
export function burnMultiple(netBurn: number, netNewArr: number): number | null {
  assertFinite('netBurn', netBurn);
  assertFinite('netNewArr', netNewArr);
  if (netBurn <= 0 || netNewArr <= 0) {
    return null;
  }
  return netBurn / netNewArr;
}

/**
 * SaaS magic number: annualised quarter-over-quarter revenue growth divided by the
 * prior quarter's sales and marketing spend: `(current - prior) * 4 / priorQuarterSalesMarketing`.
 * Pass `grossMargin` for the gross-margin-adjusted variant.
 * @param currentQuarterRevenue Recurring revenue this quarter, >= 0.
 * @param priorQuarterRevenue Recurring revenue last quarter, >= 0.
 * @param priorQuarterSalesMarketing Sales and marketing spend last quarter, >= 0.
 * @param grossMargin Optional gross margin fraction between 0 and 1. Default 1 (no adjustment).
 * @returns The ratio (negative if revenue shrank), or `null` when spend is 0.
 * @throws TypeError for non-finite input, RangeError for out-of-range input.
 */
export function magicNumber(
  currentQuarterRevenue: number,
  priorQuarterRevenue: number,
  priorQuarterSalesMarketing: number,
  grossMargin = 1,
): number | null {
  assertNonNegative('currentQuarterRevenue', currentQuarterRevenue);
  assertNonNegative('priorQuarterRevenue', priorQuarterRevenue);
  assertNonNegative('priorQuarterSalesMarketing', priorQuarterSalesMarketing);
  assertRatio('grossMargin', grossMargin);
  if (priorQuarterSalesMarketing === 0) {
    return null;
  }
  const netNewArr = (currentQuarterRevenue - priorQuarterRevenue) * 4;
  return (netNewArr * grossMargin) / priorQuarterSalesMarketing;
}

/**
 * SaaS quick ratio: `(newArr + expansion) / (contraction + churn)`. All four values
 * are recurring revenue for the same period and the same unit (for example ARR).
 * @param newArr Revenue from new customers, >= 0.
 * @param expansion Revenue added from existing customers, >= 0.
 * @param contraction Revenue lost to downgrades, >= 0.
 * @param churn Revenue lost to cancellations, >= 0.
 * @returns The ratio, or `null` when there are no losses (contraction + churn is 0).
 * @throws TypeError for non-finite input, RangeError for negative input.
 */
export function quickRatio(
  newArr: number,
  expansion: number,
  contraction: number,
  churn: number,
): number | null {
  assertNonNegative('newArr', newArr);
  assertNonNegative('expansion', expansion);
  assertNonNegative('contraction', contraction);
  assertNonNegative('churn', churn);
  const lost = contraction + churn;
  return lost > 0 ? (newArr + expansion) / lost : null;
}

/**
 * Rule of 40 score: `growthPercent + marginPercent`, in percentage points.
 * The score passes the rule at 40 or more. Use the same margin definition every time
 * (EBITDA, free cash flow or operating margin).
 * @param growthPercent Year-over-year growth in percent (30 means 30%); may be negative.
 * @param marginPercent Profit margin in percent (15 means 15%); may be negative.
 * @returns The score in percentage points.
 * @throws TypeError for non-finite input.
 */
export function ruleOf40(growthPercent: number, marginPercent: number): number {
  assertFinite('growthPercent', growthPercent);
  assertFinite('marginPercent', marginPercent);
  return growthPercent + marginPercent;
}
