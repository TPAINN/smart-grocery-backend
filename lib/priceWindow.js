// Keep the same policy in the Vercel and Render readers.
const MAX_PRICE_AGE_MS = 7 * 86_400_000;

function recentPrice(now = new Date()) {
  return { dateScraped: { $gte: new Date(+now - MAX_PRICE_AGE_MS), $lte: now } };
}

function currentOffer(now = new Date()) {
  const localDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Athens' }).format(now);
  return {
    ...recentPrice(now),
    $and: [{ $or: [
      { offerThrough: { $gte: localDay } },
      { offerThrough: null, validityDate: { $in: [null, ''] } },
    ] }],
  };
}

module.exports = { MAX_PRICE_AGE_MS, recentPrice, currentOffer };
