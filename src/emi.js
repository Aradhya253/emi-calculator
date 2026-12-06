// Pure logic: no React here, so it is easy to unit test.

export const LIMITS = {
  amount: { min: 1000, max: 100000000 }, // Rs 1,000 to Rs 10 crore
  rate: { min: 0, max: 50 }, // % per year
  months: { min: 1, max: 360 }, // up to 30 years
};

/**
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 *  P = principal, r = monthly rate (annual / 12 / 100), n = months.
 * With 0% interest the formula divides by zero, so use P / n instead.
 */
export function calculateEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) /
        (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

const toNumber = (value) =>
  String(value).trim() === "" ? NaN : Number(value);

const inrPlain = (n) => n.toLocaleString("en-IN");

/**
 * Validates raw form strings.
 * Returns { errors, values } where values holds parsed numbers (months is
 * already converted from years if needed).
 */
export function validate({ amount, rate, tenure, unit }) {
  const errors = {};
  const a = toNumber(amount);
  const r = toNumber(rate);
  const t = toNumber(tenure);

  if (Number.isNaN(a) || !Number.isFinite(a)) {
    errors.amount = "Enter a loan amount.";
  } else if (a < LIMITS.amount.min || a > LIMITS.amount.max) {
    errors.amount = `Amount must be between ₹${inrPlain(LIMITS.amount.min)} and ₹${inrPlain(LIMITS.amount.max)}.`;
  }

  if (Number.isNaN(r) || !Number.isFinite(r)) {
    errors.rate = "Enter an interest rate.";
  } else if (r < LIMITS.rate.min || r > LIMITS.rate.max) {
    errors.rate = `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%.`;
  }

  const months = unit === "years" ? t * 12 : t;
  if (Number.isNaN(t) || !Number.isFinite(t)) {
    errors.tenure = "Enter a tenure.";
  } else if (!Number.isInteger(months)) {
    errors.tenure = "Tenure must be a whole number of months.";
  } else if (months < LIMITS.months.min || months > LIMITS.months.max) {
    errors.tenure = `Tenure must be between 1 and ${LIMITS.months.max} months (30 years).`;
  }

  return { errors, values: { amount: a, rate: r, months } };
}
