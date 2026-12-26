/*
 * One product of ΑΒ's own category answer, as this catalogue stores it.
 *
 * `price.value` is the shelf price and `discountedPriceFormatted` is what the
 * customer pays: equal when there is no offer, lower when there is. `wasPrice`
 * is null on every product, so it says nothing.
 *
 * The brand is part of the name. ΑΒ sends it separately, and without it two
 * different yoghurts — ΤΟΤΑΛ at 3,88 € and ΟΛΥΜΠΟΣ at 3,98 € — are both
 * «Γιαούρτι Στραγγιστό 2% Λιπαρά 3x200g»: one record, whichever came first.
 */
const euro = (text) => {
    const m = /(\d+(?:[.,]\d+)?)/.exec(String(text ?? '').replace(/\s/g, ''));
    return m ? parseFloat(m[1].replace(',', '.')) : null;
};

const PER = { 'κιλ': 'κιλό', 'λιτ': 'λίτρο', 'τεμ': 'τεμ.' };

/** «6,47 €/ κιλ» → «6,47 €/κιλό»; anything else is not a unit price we can name. */
function unitPrice(text) {
    const m = /^\s*(\d+)(?:[.,](\d{1,2}))?\s*€\s*\/\s*(κιλ|λιτ|τεμ)/i.exec(String(text ?? ''));
    return m ? `${m[1]},${(m[2] || '').padEnd(2, '0')} €/${PER[m[3].toLowerCase()]}` : null;
}

function abProduct(p, storeName, imageBase = 'https://static.ab.gr') {
    const own = String(p?.name || '').trim();
    const brand = String(p?.manufacturerName || '').trim();
    if (!own) return null;
    /* A greengrocer's cucumber has «-» for a brand, and some names already say it. */
    const known = !/\p{L}/u.test(brand) || own.toLowerCase().split(/\s+/).join(' ').includes(brand.toLowerCase());
    const name = known ? own : `${brand} ${own}`;

    const listed = Number(p.price?.value) || 0;
    const paid = euro(p.price?.discountedPriceFormatted);
    const onOffer = paid != null && paid > 0 && listed > 0 && paid < listed - 0.001;
    const price = onOffer ? paid : listed;
    if (!price) return null;

    /* The promotion's own percentage («Κέρδος 20%») is what the shelf label says. */
    const badge = onOffer
        ? (p.potentialPromotions || []).map((x) => x?.title || x?.description || '').find((t) => /\d+\s*%/.test(t)) || null
        : null;
    const image = p.images?.[0]?.url || p.image || '';

    const key = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return {
        name,
        normalizedName: key(name),
        unbranded: known ? null : key(own),
        supermarket: storeName,
        price,
        oldPrice: onOffer ? listed : null,
        isOnSale: onOffer || Boolean(p.price?.showStrikethroughPrice),
        is1plus1: false,
        imageUrl: image ? (image.startsWith('http') ? image : imageBase + image) : null,
        discountPercent: badge,
        pricePerUnit: unitPrice(onOffer ? p.price?.discountedUnitPriceFormatted : p.price?.supplementaryPriceLabel1),
    };
}

/**
 * Names under which this run's products were stored before they carried a brand.
 *
 * A product is found by its name, so giving it a brand makes a new record and
 * leaves the old one behind, a month from being swept, as a second copy of the
 * same thing. Only names this very run has replaced are returned, and never one
 * that is still some product's whole name.
 * @param {{normalizedName: string, unbranded?: string}[]} rows
 */
function supersededNames(rows) {
    const current = new Set(rows.map((r) => r.normalizedName));
    return [...new Set(rows.map((r) => r.unbranded).filter((n) => n && !current.has(n)))];
}

module.exports = { abProduct, unitPrice, supersededNames };
