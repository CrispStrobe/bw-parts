#!/usr/bin/env node
// PART-02 / UI-01: the 74LS193 must sit on its datasheet pinout, pin 1
// bottom-left and pin 16 top-left across the gutter, before pc115/pc116 can
// seat their stack pointer.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const sc = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'parts', '74ls193.json'), 'utf8'));
const order = ['d1', 'q1', 'q0', 'down', 'up', 'q2', 'q3', 'gnd',
    'd3', 'd2', 'loadb', 'cob', 'bob', 'clr', 'd0', 'vcc'];
assert.deepEqual(sc.terminals.map((t) => t.name), order, '74LS193 terminals in datasheet pin order');
order.forEach((name, i) => {
    const pin = i + 1;
    const bottom = pin <= 8;
    const col = bottom ? i : 16 - pin;
    assert.deepEqual(sc.footprint.leads[name], { dRow: bottom ? 5 : 0, dCol: col },
        `74LS193 pin ${pin} (${name}) sits in the expected breadboard hole`);
});
const at = Object.fromEntries(sc.terminals.map((t) => [t.name, t]));
assert.equal(at.d1.x, 10);
assert.equal(at.gnd.x, 108);
assert.equal(at.d1.y, 38, 'pin 1 (d1) is bottom-left');
assert.deepEqual([at.down.x, at.up.x], [52, 66], 'pins 4 and 5 are the two clocks');
assert.equal(at.d3.x, 108);
assert.equal(at.d3.y, 0, 'pin 9 (d3) is top-right');
assert.equal(at.loadb.x, 80, 'pin 11 is loadb');
assert.equal(at.vcc.x, 10);
assert.equal(at.vcc.y, 0, 'pin 16 (vcc) is the top-left reference');
assert.equal(sc.footprint.refTerminal, 'vcc');
console.log('74LS193 pinout verified: 16 leads on the breadboard pitch.');
