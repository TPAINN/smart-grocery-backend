function offerThrough(label, observedAt) {
  const dates = [...String(label || '').matchAll(/(?<!\d)(\d{1,2})[./-](\d{1,2})(?:[./](\d{4}|\d{2})(?!\d))?(?!\d)/g)];
  const end = dates.at(-1);
  if (!end || (dates.length === 1 && /^\s*(?:\u03b1\u03c0\u03cc|\u03b1\u03c0\u03bf)\s/iu.test(label))) return null;

  const day = Number(end[1]);
  const month = Number(end[2]);
  const year = end[3] ? Number(end[3]) + (end[3].length === 2 ? 2000 : 0) : observedAt.getUTCFullYear();
  const candidates = end[3] ? [year] : [year - 1, year, year + 1];
  const nearest = candidates.map(y => new Date(Date.UTC(y, month - 1, day)))
    .filter(date => date.getUTCDate() === day && date.getUTCMonth() + 1 === month)
    .sort((a, b) => Math.abs(a - observedAt) - Math.abs(b - observedAt))[0];
  return nearest?.toISOString().slice(0, 10) ?? null;
}

module.exports = offerThrough;
