# Loan EMI Calculator

**Live demo:** https://emi-calculator-two-nu.vercel.app/
A small loan EMI calculator built with **React + Vite**. Enter a loan amount, annual interest rate and tenure, and it shows the **monthly EMI**, **total interest** and **total payment**. Invalid input shows a clear error message instead of a result.

## Run it

```bash
npm install
npm run dev     # opens at http://localhost:5173
npm test        # runs the unit tests (Vitest)
npm run build   # production build
```

## How it works

| File | Purpose |
|---|---|
| `src/emi.js` | Pure logic: `calculateEmi()` and `validate()`. No React, so it is easy to test. |
| `src/EmiCalculator.jsx` | The React component: inputs, error messages, result. |
| `src/emi.test.js` | 12 automated tests for the formula and the validation rules. |

**Formula:** `EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)`
where `P` = loan amount, `r` = annual rate / 12 / 100, `n` = number of months.
At 0% interest the formula would divide by zero, so `EMI = P / n` is used.
`Total payment = EMI × n` and `Total interest = Total payment − P`.

## Validation rules

| Field | Rule |
|---|---|
| Amount | Required, ₹1,000 to ₹10,00,00,000 |
| Interest rate | Required, 0% to 50% per year |
| Tenure | Required, a whole number of months between 1 and 360 (30 years); can be entered in years or months |

Empty, whitespace-only, non-numeric, negative and out-of-range values are rejected.

## Manual test cases

| # | Case | Input | Expected result |
|---|---|---|---|
| 1 | Normal | ₹10,00,000, 10%, 12 months | EMI ₹87,915.89, interest ₹54,990.65 |
| 2 | 0% interest | ₹1,20,000, 0%, 12 months | EMI ₹10,000, interest ₹0 |
| 3 | Years vs months | ₹5,00,000, 10%, 5 years and 60 months | Both give EMI ₹10,623.52 |
| 4 | Long loan | ₹25,00,000, 9%, 20 years | EMI ₹22,493.15, interest ₹28,98,355.74 |
| 5 | Empty field | Clear the amount | Error shown, no result |
| 6 | Negative amount | -5 | Error shown, no result |
| 7 | Amount below minimum | 999 | Error shown |
| 8 | Rate too high | 75% | Error shown |
| 9 | Fractional months | 10.5 months | Error shown |
| 10 | Tenure too long | 31 years | Error shown |
| 11 | Boundary values | ₹1,000 / 50% / 360 months | Accepted |
| 12 | Reset button | Click Reset | Defaults restored |

## Assumptions and limitations

- Fixed interest rate, compounded monthly, EMI paid at the end of each month.
- No processing fees, taxes or prepayments are included.
- The EMI is the same for every month; no month-by-month schedule is shown.

## Possible improvements

- Amortisation (payment schedule) table
- Chart of principal vs interest
- Component tests with React Testing Library
