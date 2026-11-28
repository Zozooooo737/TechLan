const { test } = require('node:test');
const assert = require('node:assert');
const { calculerPic } = require('../src/services/availability');

// Exemple 5.2 : PC gamer, stock 5, aucun en maintenance
const capacitePc = 5 - 0;
const reservationsPc = [
  { quantite: 3, dateDebut: '2026-12-01', dateFin: '2026-12-02' },
  { quantite: 3, dateDebut: '2026-12-05', dateFin: '2026-12-06' },
];

test('5.2 : 2 PC du 1er au 6 décembre acceptés, pic de 3 et non 6', () => {
  const pic = calculerPic(reservationsPc, '2026-12-01', '2026-12-06');
  assert.strictEqual(pic, 3);
  assert.strictEqual(capacitePc - pic, 2);
  assert.ok(2 <= capacitePc - pic);
});

test('5.2 : 3 PC du 2 au 3 décembre refusés', () => {
  const pic = calculerPic(reservationsPc, '2026-12-02', '2026-12-03');
  assert.strictEqual(pic, 3);
  assert.strictEqual(capacitePc - pic, 2);
  assert.ok(3 > capacitePc - pic);
});

// Exemples 5.4 : réduction maximale du stock
test('5.4 : 5 PC dont 3 réservés, réduction maximale de 2', () => {
  const reservations = [{ quantite: 3, dateDebut: '2026-12-01', dateFin: '2026-12-03' }];
  const pic = calculerPic(reservations, '2026-12-01', '2026-12-03');
  assert.strictEqual(5 - pic, 2);
});

test('5.4 : 3 réservés cette semaine et 4 le mois prochain, réduction maximale de 1', () => {
  const reservations = [
    { quantite: 3, dateDebut: '2026-12-01', dateFin: '2026-12-04' },
    { quantite: 4, dateDebut: '2027-01-05', dateFin: '2027-01-08' },
  ];
  const pic = calculerPic(reservations, '2026-12-01', '2027-01-08');
  assert.strictEqual(pic, 4);
  assert.strictEqual(5 - pic, 1);
});

// Cas limites
test('bornes incluses : une réservation du 5 au 7 occupe le 5 et le 7', () => {
  const reservations = [{ quantite: 2, dateDebut: '2026-12-05', dateFin: '2026-12-07' }];
  assert.strictEqual(calculerPic(reservations, '2026-12-07', '2026-12-09'), 2);
  assert.strictEqual(calculerPic(reservations, '2026-12-01', '2026-12-05'), 2);
  assert.strictEqual(calculerPic(reservations, '2026-12-08', '2026-12-09'), 0);
});

test('aucune réservation : pic de 0', () => {
  assert.strictEqual(calculerPic([], '2026-12-01', '2026-12-10'), 0);
});

test('réservations superposées le même jour : les quantités s\'additionnent', () => {
  const reservations = [
    { quantite: 2, dateDebut: '2026-12-01', dateFin: '2026-12-05' },
    { quantite: 2, dateDebut: '2026-12-03', dateFin: '2026-12-04' },
    { quantite: 1, dateDebut: '2026-12-05', dateFin: '2026-12-06' },
  ];
  assert.strictEqual(calculerPic(reservations, '2026-12-01', '2026-12-06'), 4);
  assert.strictEqual(calculerPic(reservations, '2026-12-05', '2026-12-06'), 3);
});

test('période d\'un seul jour', () => {
  const reservations = [{ quantite: 1, dateDebut: '2026-12-01', dateFin: '2026-12-31' }];
  assert.strictEqual(calculerPic(reservations, '2026-12-15', '2026-12-15'), 1);
});
