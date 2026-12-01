import { calculateFine } from "./fine-calculator";

describe("calculateFine", () => {
  it("returns zero for an on-time return", () => {
    const dueDate = new Date("2026-12-10T12:00:00Z");
    const returnDate = new Date("2026-12-10T10:00:00Z");

    expect(calculateFine(dueDate, returnDate, 25)).toBe(0);
  });

  it("charges for each late day", () => {
    const dueDate = new Date("2026-12-10T12:00:00Z");
    const returnDate = new Date("2026-12-13T12:00:00Z");

    expect(calculateFine(dueDate, returnDate, 25)).toBe(75);
  });
});
