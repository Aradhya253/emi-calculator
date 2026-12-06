import { describe, it, expect } from "vitest";
import { calculateEmi, validate } from "./emi";

describe("calculateEmi", () => {
  it("matches a hand-calculated value (₹10L, 10%, 12 months)", () => {
    const { emi, totalInterest, totalPayment } = calculateEmi(1000000, 10, 12);
    expect(emi).toBeCloseTo(87915.89, 1);
    expect(totalInterest).toBeCloseTo(54990.7, 0);
    expect(totalPayment).toBeCloseTo(1054990.7, 0);
  });

  it("handles 0% interest without dividing by zero", () => {
    const { emi, totalInterest } = calculateEmi(120000, 0, 12);
    expect(emi).toBe(10000);
    expect(totalInterest).toBe(0);
  });

  it("gives the same result for 5 years and 60 months", () => {
    const a = validate({ amount: "500000", rate: "9", tenure: "5", unit: "years" });
    const b = validate({ amount: "500000", rate: "9", tenure: "60", unit: "months" });
    expect(a.values.months).toBe(60);
    expect(b.values.months).toBe(60);
  });

  it("total interest is always positive for a positive rate", () => {
    expect(calculateEmi(250000, 7.5, 36).totalInterest).toBeGreaterThan(0);
  });
});

describe("validate", () => {
  const ok = { amount: "500000", rate: "10", tenure: "5", unit: "years" };

  it("accepts valid input", () => {
    expect(validate(ok).errors).toEqual({});
  });

  it("accepts boundary values", () => {
    expect(validate({ ...ok, amount: "1000" }).errors).toEqual({});
    expect(validate({ ...ok, amount: "100000000" }).errors).toEqual({});
    expect(validate({ ...ok, rate: "0" }).errors).toEqual({});
    expect(validate({ ...ok, rate: "50" }).errors).toEqual({});
    expect(validate({ ...ok, tenure: "1", unit: "months" }).errors).toEqual({});
    expect(validate({ ...ok, tenure: "30" }).errors).toEqual({});
  });

  it("rejects empty and whitespace-only fields", () => {
    const { errors } = validate({ ...ok, amount: "", rate: "  ", tenure: "" });
    expect(Object.keys(errors).sort()).toEqual(["amount", "rate", "tenure"]);
  });

  it("rejects non-numeric text", () => {
    expect(validate({ ...ok, amount: "abc" }).errors.amount).toBeDefined();
  });

  it("rejects zero, negative and too-large amounts", () => {
    expect(validate({ ...ok, amount: "0" }).errors.amount).toBeDefined();
    expect(validate({ ...ok, amount: "-5" }).errors.amount).toBeDefined();
    expect(validate({ ...ok, amount: "999" }).errors.amount).toBeDefined();
    expect(validate({ ...ok, amount: "100000001" }).errors.amount).toBeDefined();
  });

  it("rejects negative and too-high rates", () => {
    expect(validate({ ...ok, rate: "-1" }).errors.rate).toBeDefined();
    expect(validate({ ...ok, rate: "50.01" }).errors.rate).toBeDefined();
  });

  it("rejects zero, fractional months and tenure above 30 years", () => {
    expect(validate({ ...ok, tenure: "0" }).errors.tenure).toBeDefined();
    expect(validate({ ...ok, tenure: "10.5", unit: "months" }).errors.tenure).toBeDefined();
    expect(validate({ ...ok, tenure: "31" }).errors.tenure).toBeDefined();
    expect(validate({ ...ok, tenure: "361", unit: "months" }).errors.tenure).toBeDefined();
  });

  it("allows fractional years that are whole months (0.5 year = 6 months)", () => {
    expect(validate({ ...ok, tenure: "0.5" }).errors).toEqual({});
  });
});
