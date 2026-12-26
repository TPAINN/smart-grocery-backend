const test = require('node:test');
const assert = require('node:assert/strict');
const { abProduct, unitPrice, supersededNames } = require('../lib/abProduct.js');
const { mymarketPrices } = require('../lib/mymarketPrices.js');

/* Every figure below was read from the shops' own pages on 2026-12-26. */

test('ΑΒ: two brands with the same product name stay two products', () => {
  const row = (manufacturerName, value) => abProduct({ manufacturerName, name: 'Γιαούρτι Στραγγιστό 2% Λιπαρά 3x200g',
    price: { value, discountedPriceFormatted: '€' + String(value).replace('.', ','), supplementaryPriceLabel1: '6,47 €/ κιλ' } }, 'ΑΒ');
  assert.notEqual(row('TOTAL', 3.88).normalizedName, row('ΟΛΥΜΠΟΣ', 3.98).normalizedName);
  assert.equal(row('TOTAL', 3.88).name, 'TOTAL Γιαούρτι Στραγγιστό 2% Λιπαρά 3x200g');
  const named = (manufacturerName, name) => abProduct({ manufacturerName, name, price: { value: 1 } }, 'ΑΒ').name;
  assert.equal(named('-', 'Αγγούρια Τεμάχιο'), 'Αγγούρια Τεμάχιο');
  assert.equal(named('DOLE', 'Μπανάνες Dole Εισαγωγής'), 'Μπανάνες Dole Εισαγωγής');
  assert.equal(row('TOTAL', 3.88).pricePerUnit, '6,47 €/κιλό');
});

test('ΑΒ: what is paid is the price, what is listed is the old price', () => {
  const p = abProduct({ name: 'Χ', price: { value: 5, discountedPriceFormatted: '€4,00', discountedUnitPriceFormatted: '8 €/ κιλ' },
    potentialPromotions: [{ title: 'Κέρδος 20%' }] }, 'ΑΒ');
  assert.deepEqual([p.price, p.oldPrice, p.discountPercent, p.isOnSale, p.pricePerUnit], [4, 5, 'Κέρδος 20%', true, '8,00 €/κιλό']);
  const none = abProduct({ name: 'Χ', price: { value: 1.05, discountedPriceFormatted: '€1,05' }, potentialPromotions: [{ title: 'Μόνο' }] }, 'ΑΒ');
  assert.deepEqual([none.price, none.oldPrice, none.discountPercent, none.isOnSale], [1.05, null, null, false]);
  assert.equal(abProduct({ name: '', price: { value: 1 } }, 'ΑΒ'), null);
  assert.equal(abProduct({ name: 'Χ', price: { value: 0 } }, 'ΑΒ'), null);
});

test('a unit price is rewritten, never guessed', () => {
  assert.equal(unitPrice('2,6 €/ λιτ'), '2,60 €/λίτρο');
  assert.equal(unitPrice('10 €/ κιλ'), '10,00 €/κιλό');
  assert.equal(unitPrice('0,26 €/ τεμ'), '0,26 €/τεμ.');
  assert.equal(unitPrice('1 λιτ'), null);
  assert.equal(unitPrice(null), null);
});

test('MyMarket: the shop\'s previous price in both of its spellings', () => {
  const superPrice = mymarketPrices({ note: 'SUPER ΤΙΜΗ', labels: [['3,98€', 'Βασική τιμή'], ['11,16€', 'Τιμή κιλού'], ['2,99€', 'Χαμηλότερη τιμή 30 ημερών']] }, 2.79);
  assert.deepEqual(superPrice, { oldPrice: 3.98, discountPercent: null, isOnSale: true, pricePerUnit: '11,16 €/κιλό' });
  const cut = mymarketPrices({ note: '-25%', labels: [['1,97€', 'Αρχ. τιμή λίτρου'], ['1,47€', 'Τελ. τιμή λίτρου'], ['2,95€', 'Αρχ. τιμή'], ['2,21€', 'Τελ. τιμή']] }, 2.21);
  assert.deepEqual(cut, { oldPrice: 2.95, discountPercent: '-25%', isOnSale: true, pricePerUnit: '1,47 €/λίτρο' });
});

test('MyMarket: the price of a set is not the old price of one', () => {
  const set = mymarketPrices({ note: '2+2', labels: [['3,00€', 'Αρχ. τιμή κιλού'], ['1,50€', 'Τελ. τιμή κιλού'], ['2,04€', 'Αρχ. τιμή σετ'], ['1,02€', 'Τελ. τιμή σετ']] }, 0.51);
  assert.equal(set.oldPrice, null);
  assert.equal(set.isOnSale, false);
  assert.deepEqual(mymarketPrices({ note: 'SUPER ΤΙΜΗ', labels: [['1,69€', 'Τιμή κιλού']] }, 1.69).oldPrice, null);
  assert.deepEqual(mymarketPrices(undefined, 1).oldPrice, null);
});

test('ΑΒ: a branded record replaces its old self and nothing else', () => {
  const rows = [
    { normalizedName: 'total γιαουρτι', unbranded: 'γιαουρτι' },
    { normalizedName: 'ολυμποσ γιαουρτι', unbranded: 'γιαουρτι' },
    { normalizedName: 'dole μπανανεσ', unbranded: 'μπανανεσ' },
    { normalizedName: 'μπανανεσ', unbranded: null },
  ];
  assert.deepEqual(supersededNames(rows), ['γιαουρτι']);
});
