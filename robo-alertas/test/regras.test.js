import test from 'node:test';
import assert from 'node:assert/strict';
import { lerPoder, guardar, quedas, queda, limparNick, PODERES } from '../src/regras.js';
import { poder } from '../src/textos.js';

// Formato de uma resposta de user-power-data, com os números lidos em 26/12/2026.
const base = { miners: 1266414000000, hamster_expedition_bonus_percent: 105800, freon: 47408969734687.99, temp: 6333482500175 };
const ler = (mudou = {}) => lerPoder({ data: { ...base, ...mudou } });
const guardado = (l) => Object.fromEntries(PODERES.map((p) => [p, guardar(l, p)]));
const antes = guardado(ler());

test('igual ou subida não avisa', () => {
    assert.deepEqual(quedas(antes, ler()), []);
    assert.deepEqual(quedas(antes, ler({ hamster_expedition_bonus_percent: 120000, freon: 6e13, temp: 9e12 })), []);
});
test('cada queda avisa só o seu poder', () => {
    assert.deepEqual(quedas(antes, ler({ hamster_expedition_bonus_percent: 61800 })), ['hamsters']);
    assert.deepEqual(quedas(antes, ler({ freon: 31605979823125 })), ['freon']);
    assert.deepEqual(quedas(antes, ler({ temp: 1412500175 })), ['temporario']);
    assert.deepEqual(quedas(antes, ler({ hamster_expedition_bonus_percent: 0, freon: 0, temp: 0 })), PODERES);
});
test('temporário: só quando a queda passa do poder dos miners', () => {
    assert.deepEqual(quedas(antes, ler({ temp: base.temp - base.miners * 0.9 })), []);
    assert.deepEqual(quedas(antes, ler({ temp: base.temp - base.miners })), []);
    assert.deepEqual(quedas(antes, ler({ temp: base.temp - base.miners * 1.01 })), ['temporario']);
});
test('trocar miner não parece queda', () => {
    const f = 0.4; // tirou 60% dos miners: tudo que é proporcional cai junto
    const menos = { miners: base.miners * f, freon: base.freon * f, temp: 1412500175 + 5 * base.miners * f };
    assert.deepEqual(quedas(antes, ler(menos)), []);
    // e pondo miners, mesmo que o Freon e o temporário não acompanhem na hora
    assert.deepEqual(quedas(antes, ler({ miners: base.miners * 3 })), []);
});
test('leitura estranha não é queda', () => {
    for (const j of [null, {}, { data: null }, { data: {} }, { data: { miners: 0, freon: 0, temp: 0 } }, { data: { miners: 'x' } }]) assert.equal(lerPoder(j), null);
    assert.deepEqual(quedas(antes, ler({ freon: undefined, temp: NaN })), []);
});
test('tamanho da queda e unidades', () => {
    assert.equal(poder(queda('hamsters', antes.hamsters, ler({ hamster_expedition_bonus_percent: 61800 })), 'pt'), '5,57 ZH/s');
    assert.equal(poder(1412500175, 'en'), '1.41 EH/s');
    assert.equal(poder(0, 'es'), '0 GH/s');
});
test('nome ou link do perfil', () => {
    for (const s of ['RKFox', ' @RKFox ', 'https://rollercoin.com/p/RKFox', 'rollercoin.com/p/RKFox/?x=1', 'https://rollercoin.com/es/p/RKFox']) assert.equal(limparNick(s), 'RKFox');
    for (const s of ['', '   ', 'a/b', 'x'.repeat(49), null, 'https://exemplo.com/p/x']) assert.equal(limparNick(s), null);
});
