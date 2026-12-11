import assert from 'node:assert/strict';
import { test } from 'node:test';
import { urlBandera } from './banderes.js';

test('construye la URL de la bandera en minúsculas', () => {
  assert.equal(urlBandera('ES'), 'https://flagcdn.com/w80/es.png');
  assert.equal(urlBandera('fr', 40), 'https://flagcdn.com/w40/fr.png');
});

test('ignora códigos ausentes o inválidos', () => {
  assert.equal(urlBandera(undefined), null);
  assert.equal(urlBandera('ESP'), null);
  assert.equal(urlBandera('../x'), null);
});
