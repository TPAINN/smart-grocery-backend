const { unitPrice } = require('./abProduct.js');

/*
 * MyMarket's own offer, read from the lines printed under its price.
 *
 * The shop writes the previous price as «Βασική τιμή» (SUPER ΤΙΜΗ) or «Αρχ. τιμή»
 * (−25%), each in its own labelled line. The selector this replaces,
 * `.diagonal-line`, matches nothing any more: 432 sampled products carried no
 * shop offer at all, on pages full of them.
 *
 * Labels are matched whole. «Αρχ. τιμή σετ» is the price of four tins in a 2+2
 * and «Αρχ. τιμή κιλού» a price per kilo; neither is what one of them used to cost.
 *
 * @param {{labels: [string, string][], note: string}} printed value and label of each line
 * @param {number} price what the product costs now
 */
function mymarketPrices(printed, price) {
    const lines = new Map((printed?.labels || []).map(([value, label]) => [String(label || '').trim(), String(value || '')]));
    const read = (label) => {
        const m = /(\d+)[.,](\d{2})/.exec(lines.get(label) || '');
        return m ? Number(`${m[1]}.${m[2]}`) : null;
    };
    const was = read('Αρχ. τιμή') ?? read('Βασική τιμή');
    const oldPrice = was != null && was > price ? was : null;
    const badge = /-\s*\d+\s*%/.exec(printed?.note || '');

    let perUnit = null;
    for (const [label, per] of [['κιλού', 'κιλ'], ['λίτρου', 'λιτ'], ['τεμαχίου', 'τεμ']]) {
        const text = lines.get(`Τελ. τιμή ${label}`) || lines.get(`Τιμή ${label}`);
        if (text) { perUnit = unitPrice(`${text.replace('€', '').trim()} €/${per}`); break; }
    }
    return {
        oldPrice,
        discountPercent: oldPrice && badge ? badge[0].replace(/\s/g, '') : null,
        isOnSale: Boolean(oldPrice),
        pricePerUnit: perUnit,
    };
}

module.exports = { mymarketPrices };
