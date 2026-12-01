const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  if (ratePerDay < 0) {
    throw new Error("Fine rate per day cannot be negative");
  }

  const elapsed = returnDate.getTime() - dueDate.getTime();
  if (elapsed <= 0) {
    return 0;
  }

  const lateDays = Math.ceil(elapsed / MILLISECONDS_PER_DAY);
  return lateDays * ratePerDay;
}
