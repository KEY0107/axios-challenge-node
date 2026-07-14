import request from 'supertest';
import { createApp } from '../app.js';
import { Team } from '../models/index.js';
import { resetDatabase, closeDatabase, mockPokeApi } from './helpers.js';

const app = createApp();

const POKEMONS = [
  { id: 1, name: 'bulbasaur' },
  { id: 4, name: 'charmander' },
  { id: 7, name: 'squirtle' },
  { id: 25, name: 'pikachu' },
  { id: 94, name: 'gengar' },
  { id: 133, name: 'eevee' },
  { id: 143, name: 'snorlax' },
];

async function authToken() {
  const res = await request(app).post('/api/auth/register').send({
    email: 'team@axiosmobile.mx',
    name: 'Team Tester',
    password: 'secret123',
  });
  return res.body.token;
}

beforeEach(async () => {
  await resetDatabase();
  mockPokeApi(POKEMONS);
});

afterAll(async () => {
  await closeDatabase();
});

describe('Teams', () => {
  test('rechaza la creación de un equipo con más de 6 miembros (422)', async () => {
    const token = await authToken();
    const res = await request(app)
      .post('/api/teams')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Equipo principal',
        pokemons: POKEMONS.map((p) => p.name),
      });

    expect(res.status).toBe(422);

    const teamsCount = await Team.count();
    expect(teamsCount).toBe(0);
  });
});
