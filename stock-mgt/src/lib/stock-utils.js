export const MONTH_READ_ONLY_MESSAGE =
  "This month's data is read-only. You can only edit the current or previous month.";
export const MONTH_NOT_ADDABLE_MESSAGE =
  "You can only add new products to the current month.";

export function isMonthEditable(
  currentYear,
  currentMonth,
  targetYear,
  targetMonth,
) {
  const cYear = Number(currentYear);
  const cMonth = Number(currentMonth);
  const tYear = Number(targetYear);
  const tMonth = Number(targetMonth);

  if (cYear === tYear && cMonth === tMonth) {
    return true;
  }

  const isPrevMonthSameYear = cYear === tYear && tMonth === cMonth - 1;

  const isDecemberPrevYear =
    cYear - tYear === 1 && cMonth === 1 && tMonth === 12;

  return isPrevMonthSameYear || isDecemberPrevYear;
}

export function isMonthAddable(
  currentYear,
  currentMonth,
  targetYear,
  targetMonth,
) {
  const cYear = Number(currentYear);
  const cMonth = Number(currentMonth);
  const tYear = Number(targetYear);
  const tMonth = Number(targetMonth);

  return cYear === tYear && cMonth === tMonth;
}
