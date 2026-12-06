import { useState, useMemo } from "react";
import { calculateEmi, validate } from "./emi";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const DEFAULTS = { amount: "500000", rate: "10", tenure: "5", unit: "years" };

export default function EmiCalculator() {
  const [form, setForm] = useState(DEFAULTS);

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const { errors, values } = useMemo(() => validate(form), [form]);
  const isValid = Object.keys(errors).length === 0;
  const result = isValid
    ? calculateEmi(values.amount, values.rate, values.months)
    : null;

  return (
    <section className="card" aria-labelledby="title">
      <h1 id="title">Loan EMI Calculator</h1>

      <div className="field">
        <label htmlFor="amount">Loan amount (₹)</label>
        <input
          id="amount"
          type="number"
          inputMode="decimal"
          value={form.amount}
          onChange={update("amount")}
          aria-invalid={!!errors.amount}
          aria-describedby={errors.amount ? "amount-error" : undefined}
        />
        {errors.amount && (
          <p id="amount-error" className="error" role="alert">
            {errors.amount}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="rate">Interest rate (% per year)</label>
        <input
          id="rate"
          type="number"
          step="0.01"
          inputMode="decimal"
          value={form.rate}
          onChange={update("rate")}
          aria-invalid={!!errors.rate}
          aria-describedby={errors.rate ? "rate-error" : undefined}
        />
        {errors.rate && (
          <p id="rate-error" className="error" role="alert">
            {errors.rate}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="tenure">Tenure</label>
        <div className="row">
          <input
            id="tenure"
            type="number"
            inputMode="numeric"
            value={form.tenure}
            onChange={update("tenure")}
            aria-invalid={!!errors.tenure}
            aria-describedby={errors.tenure ? "tenure-error" : undefined}
          />
          <select
            value={form.unit}
            onChange={update("unit")}
            aria-label="Tenure unit"
          >
            <option value="years">Years</option>
            <option value="months">Months</option>
          </select>
        </div>
        {errors.tenure && (
          <p id="tenure-error" className="error" role="alert">
            {errors.tenure}
          </p>
        )}
      </div>

      <button type="button" className="reset" onClick={() => setForm(DEFAULTS)}>
        Reset
      </button>

      <div className="result" data-testid="result" aria-live="polite">
        {result ? (
          <>
            <div className="big">
              <span>Monthly EMI</span>
              <strong>{inr.format(result.emi)}</strong>
            </div>
            <div className="line">
              <span>Total interest</span>
              <strong>{inr.format(result.totalInterest)}</strong>
            </div>
            <div className="line">
              <span>Total payment</span>
              <strong>{inr.format(result.totalPayment)}</strong>
            </div>
          </>
        ) : (
          <p className="muted">Fix the errors above to see your EMI.</p>
        )}
      </div>
    </section>
  );
}
