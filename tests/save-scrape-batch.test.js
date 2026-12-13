const test = require('node:test');
const assert = require('node:assert/strict');
const saveScrapeBatch = require('../lib/saveScrapeBatch');

test('failed writes never increase the saved count', async () => {
    const tally = new Map([['Store', 2]]);
    const model = { bulkWrite: async () => { throw new Error('write failed'); } };
    await assert.rejects(saveScrapeBatch(model, [{}], tally, 'Store'), /write failed/);
    assert.equal(tally.get('Store'), 2);
});

test('confirmed matches and inserts count as saved, including unchanged matches', async () => {
    const tally = new Map();
    const model = { bulkWrite: async () => ({ matchedCount: 2, upsertedCount: 1, modifiedCount: 0 }) };
    await saveScrapeBatch(model, [{}, {}, {}], tally, 'Store');
    assert.equal(tally.get('Store'), 3);
});
