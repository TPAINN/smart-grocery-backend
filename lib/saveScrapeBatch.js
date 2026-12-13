async function saveScrapeBatch(model, operations, tally, store) {
    const result = await model.bulkWrite(operations);
    const saved = result.matchedCount + result.upsertedCount;
    tally.set(store, (tally.get(store) || 0) + saved);
    return result;
}

module.exports = saveScrapeBatch;
