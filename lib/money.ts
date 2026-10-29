function groupInr(rupees: number) {
  const sign = rupees < 0 ? "-" : "";
  const digits = Math.abs(Math.round(rupees)).toString();
  if (digits.length <= 3) return `${sign}${digits}`;
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${sign}${rest},${lastThree}`;
}

export function formatInrFromPaise(paise: number) {
  return `₹${groupInr(paise / 100)}`;
}

export function rupeesToPaise(rupees: number) {
  return Math.round(rupees * 100);
}
