#!/usr/bin/env node
// PART-07 / PART-08: video scan/display interfaces and EEPROM/storage contracts.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const part = (kind) => readJson(`parts/${kind}.json`);
const video = readJson('contracts/video-interfaces.json');
const storage = readJson('contracts/storage-interfaces.json');

function uniqueTerminalPositions(kind) {
  const sc = part(kind);
  const points = new Set();
  for (const t of sc.terminals) {
    const key = `${t.x},${t.y}`;
    assert.ok(!points.has(key), `${kind}: duplicate terminal position ${key}`);
    points.add(key);
  }
  assert.ok(sc.footprint && sc.footprint.leads, `${kind}: footprint`);
  const holes = new Set();
  for (const [name, lead] of Object.entries(sc.footprint.leads)) {
    const key = `${lead.dRow},${lead.dCol}`;
    assert.ok(!holes.has(key), `${kind}: duplicate footprint hole ${key} (${name})`);
    holes.add(key);
  }
  return sc;
}

// ── PART-07 · monitor + scan/display parts ─────────────────────────────
const monitorNames = video.monitor.terminals.map((t) => t.name);
assert.deepEqual([...monitorNames].sort(), [...video.monitor.required].sort(),
  'monitor contract lists exactly its required RGB, sync and return terminals');
assert.equal(new Set(monitorNames).size, monitorNames.length);
for (const name of ['r', 'g', 'b', 'hsync', 'vsync', 'gnd']) {
  assert.ok(monitorNames.includes(name), `monitor exposes ${name}`);
}
assert.equal(video.monitor.terminals.find((t) => t.name === 'hsync').polarity, 'active-low');
assert.equal(video.monitor.terminals.find((t) => t.name === 'vsync').polarity, 'active-low');
assert.equal(video.monitor.terminals.find((t) => t.name === 'gnd').direction, 'return');

function validateMonitorSubstitution(candidateKind) {
  const sc = part(candidateKind);
  const names = new Set(sc.terminals.map((t) => t.name));
  const missing = video.monitor.required.filter((name) => !names.has(name));
  if (missing.length) {
    throw new Error(`${candidateKind}: not a signal-driven monitor input; missing ${missing.join(', ')}`);
  }
  return true;
}
assert.throws(() => validateMonitorSubstitution('simplevga_card'),
  /not a signal-driven monitor input; missing r, g, b, hsync, vsync/,
  'the SimpleVGA card bus connector cannot substitute for monitor RGB/sync inputs');
assert.match(part('simplevga_card')._note, /bus terminal is a placeholder/,
  'SimpleVGA stays a machine-level bus card with its own connector');

// 74LS161 counter, 74HC138 active-low decoder, 28C256 glyph ROM, matrix and
// shift registers all have distinct positions and documented polarity/order.
for (const kind of ['74ls161', '74hc138', '28c256', 'matrix8x8', '74hc165', '74hc595']) {
  uniqueTerminalPositions(kind);
}
for (const [kind, entry] of Object.entries(video.scanParts)) {
  const sc = part(kind);
  const byName = new Map(sc.terminals.map((t) => [t.name, t]));
  if (entry.pins) {
    for (const [name, pin] of Object.entries(entry.pins)) {
      const t = byName.get(name);
      assert.ok(t, `${kind}: terminal ${name} exists`);
      // DIP-16/28 footprint pin numbering: bottom row pins 1..N/2, top N..N/2+1.
      const n = sc.terminals.length;
      const expected = pin <= n / 2
        ? { dRow: 5, dCol: pin - 1 }
        : { dRow: 0, dCol: n - pin };
      assert.deepEqual(sc.footprint.leads[name], expected, `${kind}: ${name} is pin ${pin}`);
    }
  }
  if (kind === '74ls161') {
    assert.match(entry.clock, /rising/);
    assert.deepEqual(entry.activeLow, ['clrb', 'loadb']);
    for (let i = 0; i < 4; i++) assert.ok(byName.has(`q${i}`));
  }
  if (kind === '74hc138') {
    assert.equal(entry.columnPolarity, 'active-low');
    for (let i = 0; i < 8; i++) assert.ok(byName.has(`y${i}b`), `74hc138 y${i}b output`);
  }
  if (kind === '28c256') {
    assert.equal(entry.addressBits, 15);
    for (let i = 0; i < 15; i++) assert.ok(byName.has(`a${i}`));
    for (const row of entry.rowBits) assert.ok(byName.has(row));
  }
  if (kind === 'matrix8x8') {
    for (let c = 0; c < 8; c++) assert.ok(byName.has(`col${c}`));
    for (let r = 0; r < 8; r++) assert.ok(byName.has(`row${r}`));
    assert.deepEqual(sc.variants.find((v) => v.param === 'polarity').values, entry.variants,
      'matrix polarity presets are documented in the sidecar');
  }
  if (kind === '74hc165') {
    for (const pin of entry.parallelOrder) assert.ok(byName.has(pin));
    assert.equal(entry.serialFirstOut, 'h');
    assert.equal(entry.serialLastOut, 'a');
    assert.match(sc._note, /parallel-in\/serial-out/);
  }
  if (kind === '74hc595') {
    for (const pin of entry.parallelOrder) assert.ok(byName.has(pin));
    const ser = byName.get('ser');
    assert.ok(ser.aliases.includes('data'), '74hc595 ser carries the data alias');
    assert.ok(byName.get('srclk').aliases.includes('clock'));
    assert.ok(byName.get('rclk').aliases.includes('latch'));
  }
}

// ── PART-08 · EEPROM programmer + storage interfaces ───────────────────
const eeprom = part('28c256');
const sram = part('62256');
const eepromNames = eeprom.terminals.map((t) => t.name);
const sramNames = new Set(sram.terminals.map((t) => t.name));
assert.deepEqual([...storage.eepromProgrammer.socketPins].sort(), [...eepromNames].sort(),
  'programmer socket covers every 28C256 pin');
const pinNumber = (sc, name) => {
  const lead = sc.footprint.leads[name];
  const n = sc.terminals.length;
  return lead.dRow === 5 ? lead.dCol + 1 : n - lead.dCol;
};
for (const check of storage.eepromProgrammer.checks) {
  assert.ok(eepromNames.includes(check.signal), `28C256 has ${check.signal}`);
  assert.equal(pinNumber(eeprom, check.signal), check.pin,
    `28C256 ${check.signal} is pin ${check.pin}`);
  if (sramNames.has(check.signal)) {
    assert.equal(pinNumber(sram, check.signal), check.pin,
      `62256 ${check.signal} independently matches pin ${check.pin}`);
    assert.deepEqual(eeprom.footprint.leads[check.signal], sram.footprint.leads[check.signal],
      `${check.signal} footprint agrees with SRAM`);
  }
}
assert.equal(pinNumber(eeprom, 'a14'), 1, 'A14 is pin 1 on 28C256');
assert.equal(pinNumber(eeprom, 'web'), 27, 'write enable is pin 27 on 28C256 (distinct from A14)');
assert.equal(sramNames.has('a14'), true);
assert.equal(sramNames.has('web'), true);
assert.notEqual(pinNumber(eeprom, 'a14'), pinNumber(eeprom, 'web'));

const storageNames = new Set(Object.keys(storage.storageRevisions));
for (const required of ['cassette', 'sd', 'compactflash', 'floppy']) {
  assert.ok(storageNames.has(required), `storage revision ${required} has a keyed contract`);
}
for (const [revision, entry] of Object.entries(storage.storageRevisions)) {
  assert.ok(entry.connector && entry.key, `${revision}: connector and keying documented`);
  assert.ok(entry.supply, `${revision}: supply assumptions documented`);
  assert.ok(entry.mode, `${revision}: supported mode documented`);
  assert.ok(Array.isArray(entry.pins) && entry.pins.length >= 3, `${revision}: pin table`);
  const names = entry.pins.map((p) => p.name);
  assert.equal(new Set(names).size, names.length, `${revision}: no duplicate pin names`);
  for (const pin of entry.pins) assert.ok(pin.role, `${revision}.${pin.name}: role documented`);
  if (revision !== 'cassette') {
    assert.ok(names.includes('gnd'), `${revision}: return pin named`);
  }
}

console.log('Video/storage interfaces verified: monitor RGB/sync contract, scan parts, 28C256 programmer and 4 storage revisions.');
