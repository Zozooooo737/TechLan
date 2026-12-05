const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
require('dotenv').config({ quiet: true });

const app = require('../src/app');
const { sequelize, User, Equipment, Reservation } = require('../src/models');
const { aujourdhui, ajouterJours } = require('../src/utils/dates');

let server;
let baseUrl;
let tokenLea;
let tokenTom;
let tokenAdmin;
let leaUser;
let tomUser;
let equipmentPc;

async function requete(method, path, body, token) {
  const payload = body !== undefined ? JSON.stringify(body) : null;
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (payload) headers['Content-Length'] = Buffer.byteLength(payload);

  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const req = http.request(
      url,
      { method, headers },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => { raw += chunk; });
        res.on('end', () => {
          let data = null;
          if (raw) {
            try { data = JSON.parse(raw); } catch { data = raw; }
          }
          resolve({ status: res.statusCode, data });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

describe('API /api/events', () => {
  before(async () => {
    await sequelize.sync({ force: true });

    await User.create({
      nom: 'Admin',
      prenom: 'TechLAN',
      email: 'admin@techlan.fr',
      password: 'Admin1234',
      role: 'admin',
    });
    leaUser = await User.create({
      nom: 'Dupont',
      prenom: 'Léa',
      email: 'lea.dupont@mail.com',
      password: 'User1234',
    });
    tomUser = await User.create({
      nom: 'Martin',
      prenom: 'Tom',
      email: 'tom.martin@mail.com',
      password: 'User1234',
    });

    [equipmentPc] = await Equipment.bulkCreate([
      {
        nom: 'PC Gamer Test',
        categorie: 'pc',
        description: 'PC de test pour les réservations liées.',
        stock: 5,
      },
    ], { validate: true });

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;

    const resAdmin = await requete('POST', '/api/auth/login', {
      email: 'admin@techlan.fr',
      password: 'Admin1234',
    });
    tokenAdmin = resAdmin.data.token;

    const resLea = await requete('POST', '/api/auth/login', {
      email: 'lea.dupont@mail.com',
      password: 'User1234',
    });
    tokenLea = resLea.data.token;

    const resTom = await requete('POST', '/api/auth/login', {
      email: 'tom.martin@mail.com',
      password: 'User1234',
    });
    tokenTom = resTom.data.token;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await sequelize.close();
  });

  it('refuse l accès sans token (401)', async () => {
    const res = await requete('GET', '/api/events');
    assert.equal(res.status, 401);
  });

  it('rejette un :id non numérique (400)', async () => {
    const res = await requete('GET', '/api/events/abc', undefined, tokenLea);
    assert.equal(res.status, 400);
  });

  it('crée, liste et récupère un event pour son organisateur', async () => {
    const dateDebut = ajouterJours(aujourdhui(), 3);
    const dateFin = ajouterJours(aujourdhui(), 5);

    const created = await requete('POST', '/api/events', {
      nom: 'LAN Test',
      description: 'Session de test',
      dateDebut,
      dateFin,
      lieu: 'Paris',
      nbParticipants: 10,
      organisateurId: tomUser.id,
      statut: 'annule',
    }, tokenLea);

    assert.equal(created.status, 201);
    assert.equal(created.data.event.organisateurId, leaUser.id);
    assert.equal(created.data.event.statut, 'a_venir');

    const listeLea = await requete('GET', '/api/events', undefined, tokenLea);
    assert.equal(listeLea.status, 200);
    assert.equal(listeLea.data.events.length, 1);

    const listeTom = await requete('GET', '/api/events', undefined, tokenTom);
    assert.equal(listeTom.status, 200);
    assert.equal(listeTom.data.events.length, 0);

    const detailAutre = await requete('GET', `/api/events/${created.data.event.id}`, undefined, tokenTom);
    assert.equal(detailAutre.status, 404);
  });

  it('refuse ?all=true à un non-admin (403) et l autorise à l admin (200)', async () => {
    const interdit = await requete('GET', '/api/events?all=true', undefined, tokenLea);
    assert.equal(interdit.status, 403);

    const autorise = await requete('GET', '/api/events?all=true', undefined, tokenAdmin);
    assert.equal(autorise.status, 200);
    assert.ok(Array.isArray(autorise.data.events));
  });

  it('bloque la modification des dates si une réservation confirmée est liée (409)', async () => {
    const dateDebut = ajouterJours(aujourdhui(), 6);
    const dateFin = ajouterJours(aujourdhui(), 7);

    const created = await requete('POST', '/api/events', {
      nom: 'Event Verrouillé',
      dateDebut,
      dateFin,
    }, tokenLea);
    const eventId = created.data.event.id;

    await Reservation.create({
      userId: leaUser.id,
      equipmentId: equipmentPc.id,
      eventId,
      quantite: 1,
      dateDebut,
      dateFin,
      statut: 'confirmee',
    });

    const modifDates = await requete('PUT', `/api/events/${eventId}`, {
      dateFin: ajouterJours(aujourdhui(), 8),
    }, tokenLea);
    assert.equal(modifDates.status, 409);

    const modifLieu = await requete('PUT', `/api/events/${eventId}`, {
      lieu: 'Salle B',
    }, tokenLea);
    assert.equal(modifLieu.status, 200);
    assert.equal(modifLieu.data.event.lieu, 'Salle B');
  });

  it('annule l event et les réservations confirmées liées, puis interdit la suppression si des réservations existent', async () => {
    const dateDebut = ajouterJours(aujourdhui(), 10);
    const dateFin = ajouterJours(aujourdhui(), 11);

    const created = await requete('POST', '/api/events', {
      nom: 'Event À Annuler',
      dateDebut,
      dateFin,
    }, tokenLea);
    const eventId = created.data.event.id;

    const resa = await Reservation.create({
      userId: leaUser.id,
      equipmentId: equipmentPc.id,
      eventId,
      quantite: 2,
      dateDebut,
      dateFin,
      statut: 'confirmee',
    });

    const cancelRes = await requete('PATCH', `/api/events/${eventId}/cancel`, undefined, tokenLea);
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.data.event.statut, 'annule');

    const resaRechargee = await Reservation.findByPk(resa.id);
    assert.equal(resaRechargee.statut, 'annulee');

    const deleteInterdit = await requete('DELETE', `/api/events/${eventId}`, undefined, tokenLea);
    assert.equal(deleteInterdit.status, 409);
  });

  it('supprime un event sans réservation liée (204)', async () => {
    const created = await requete('POST', '/api/events', {
      nom: 'Event Vide',
      dateDebut: ajouterJours(aujourdhui(), 12),
      dateFin: ajouterJours(aujourdhui(), 13),
    }, tokenLea);

    const delRes = await requete('DELETE', `/api/events/${created.data.event.id}`, undefined, tokenLea);
    assert.equal(delRes.status, 204);
  });
});