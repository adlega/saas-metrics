<a href="https://adlega.com/"><img src="https://raw.githubusercontent.com/adlega/saas-metrics/main/.github/logo.png" alt="Adlega" width="72" height="72" align="right"></a>

# @adlega/saas-metrics

Pure, typed SaaS metric functions with zero runtime dependencies: churn, NRR and GRR, LTV, CAC, CAC payback,
burn, runway, burn multiple, magic number, quick ratio and Rule of 40.

```sh
npm install @adlega/saas-metrics
```

Works in Node 18+ and bundlers, as ESM or CommonJS, with TypeScript declarations included.

## Quick start

```ts
import { burnRate, runway, cacPayback, revenueRetention } from '@adlega/saas-metrics';

const { net } = burnRate(80_000, 30_000); // 50000 per month
runway(400_000, net); // 8 months
cacPayback(1200, 120, 0.8); // 12.5 months
revenueRetention(100_000, 10_000, 3_000, 2_000); // { nrr: 1.05, grr: 0.95, ending: 105000 }
```

```js
const { runway } = require('@adlega/saas-metrics');
```

## Conventions

- Rates and ratios are fractions: `0.03` is 3%. The one exception is `ruleOf40`, which uses percentage points.
- "Monthly" arguments are per month. Money is in any one currency; nothing is converted.
- Invalid input throws: `TypeError` for `NaN`, `Infinity` or non-numbers, `RangeError` for out-of-range values.
- A result that is undefined because a denominator is 0 returns `null`. A result that is unbounded returns `Infinity`.

## API

Each function links to the matching free calculator, which uses the same formula.

| Function                                                          | Formula                                                                                      | Worked example                                                                             | Live calculator                                                   |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `mrrToArr(mrr)`                                                   | `mrr * 12`                                                                                   | `mrrToArr(50000)` = `600000`                                                               | [ARR waterfall](https://adlega.com/blog/tools/arr-waterfall/)     |
| `churnRate(lost, start)`                                          | `lost / start` (customers or MRR). `null` if start is 0                                      | `churnRate(15, 500)` = `0.03`                                                              | [Churn rate](https://adlega.com/blog/tools/churn-rate/)           |
| `revenueRetention(start, expansion, contraction, churn)`          | NRR `(start + exp - con - churn) / start`; GRR `(start - con - churn) / start`, floored at 0 | `revenueRetention(100000, 10000, 3000, 2000)` = `{ nrr: 1.05, grr: 0.95, ending: 105000 }` | [NRR and GRR](https://adlega.com/blog/tools/nrr-grr/)             |
| `ltv(arpa, grossMargin, monthlyChurn)`                            | `arpa * grossMargin / monthlyChurn`. `Infinity` if churn is 0                                | `ltv(120, 0.8, 0.02)` = `4800`                                                             | [LTV:CAC](https://adlega.com/blog/tools/ltv-cac/)                 |
| `cac(acquisitionSpend, newCustomers)`                             | `spend / newCustomers`. `null` if no new customers                                           | `cac(60000, 50)` = `1200`                                                                  | [LTV:CAC](https://adlega.com/blog/tools/ltv-cac/)                 |
| `cacPayback(cac, arpa, grossMargin)`                              | `cac / (arpa * grossMargin)` months                                                          | `cacPayback(1200, 120, 0.8)` = `12.5`                                                      | [CAC payback](https://adlega.com/blog/tools/cac-payback/)         |
| `burnRate(monthlyExpenses, monthlyRevenue)`                       | gross = expenses; net = expenses - revenue                                                   | `burnRate(80000, 30000)` = `{ gross: 80000, net: 50000 }`                                  | [Runway](https://adlega.com/blog/tools/runway/)                   |
| `runway(cash, netBurn)`                                           | `cash / netBurn` months. `Infinity` if not burning                                           | `runway(400000, 50000)` = `8`                                                              | [Runway](https://adlega.com/blog/tools/runway/)                   |
| `burnMultiple(netBurn, netNewArr)`                                | `netBurn / netNewArr`, same period. `null` if not burning or not growing                     | `burnMultiple(90000, mrrToArr(5000))` = `1.5`                                              | [Investor update](https://adlega.com/blog/tools/investor-update/) |
| `magicNumber(currentRev, priorRev, priorSalesMarketing, margin?)` | `(current - prior) * 4 / priorSalesMarketing`, times optional margin. `null` if spend is 0   | `magicNumber(1200000, 1000000, 800000)` = `1`                                              | [Magic number](https://adlega.com/blog/tools/magic-number/)       |
| `quickRatio(newArr, expansion, contraction, churn)`               | `(new + expansion) / (contraction + churn)`. `null` if no losses                             | `quickRatio(100, 50, 20, 30)` = `3`                                                        | [ARR waterfall](https://adlega.com/blog/tools/arr-waterfall/)     |
| `ruleOf40(growthPercent, marginPercent)`                          | `growth + margin`, percentage points                                                         | `ruleOf40(30, 15)` = `45`                                                                  | [Rule of 40](https://adlega.com/blog/tools/rule-of-40/)           |

### Notes per function

- `revenueRetention` covers the period you pass and is not annualised. Leave new-customer revenue out of every argument. It throws if `contraction + churn` exceeds `start + expansion`.
- `churnRate` throws if `lost > start`. Monthly figures are monthly; to annualise, use `1 - (1 - monthly) ** 12`.
- `runway` is the flat version: constant burn, no growth model.
- `burnMultiple` takes ARR. For a month, pass `mrrToArr(netNewMrr)`; for a quarter, pass the quarter's net new ARR with the quarter's net burn.
- `magicNumber` uses recurring revenue for the two quarters and the prior quarter's sales and marketing spend.

## Limits

- Formulas only. No benchmarks, no forecasts, no advice. Check the definitions against how your investors or auditors define each metric.
- Floating point arithmetic: results such as `0.03` may differ in the last digit. Round for display.
- Not included in v1: a command line tool, an MCP server, web components.

## Built by Adlega

[![npm](https://img.shields.io/npm/v/@adlega/saas-metrics)](https://www.npmjs.com/package/@adlega/saas-metrics)

saas-metrics is maintained by [Adlega](https://adlega.com/?utm_source=github), financial planning for SaaS founders, without the spreadsheets.
The churn, retention, LTV, CAC payback, burn, runway, burn multiple, magic number, quick ratio and Rule of 40 functions use the same formulas as the free calculators on [adlega.com](https://adlega.com/blog/tools/?utm_source=github), so you can check a result in the browser.
Questions or a metric you want added: open an issue.

## Development

```sh
npm ci
npm run lint && npm run typecheck && npm test
```

See [CONTRIBUTING.md](CONTRIBUTING.md). Source and issues: [github.com/adlega/saas-metrics](https://github.com/adlega/saas-metrics). Licensed under the [MIT license](LICENSE).
