#!/usr/bin/env node
// PART-03: the W65C02 music-workstation bill of materials resolves to real
// terminals and breadboard leads. The fixture names the bus and control
// connections the ENG-11 circuit must make, and a mutation swapping MODE with
// a strobe fails so the check cannot pass by agreeing with itself.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '..', 'parts');
const parts = Object.fromEntries(
    ['w65c02', 'w65c22', 'ay8912', 'tms9918', '62256', '28c256'].map((kind) => {
        const sc = JSON.parse(fs.readFileSync(path.join(dir, `${kind}.json`), 'utf8'));
        return [kind, { sc, names: new Set(sc.terminals.map((t) => t.name)) }];
    }),
);

const mapping = {
    cpuData: ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'],
    ayData: ['da0', 'da1', 'da2', 'da3', 'da4', 'da5', 'da6', 'da7'],
    vdpData: ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'],
    viaData: ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'],
    ayControls: { bdir: 'bdir', bc1: 'bc1', bc2: 'bc2', a8: 'a8', reset: 'resetb', clock: 'clock' },
    ayAudio: ['analoga', 'analogb', 'analogc'],
    vdpControls: { mode: 'mode', csrb: 'csrb', cswb: 'cswb', rwb: 'rw', intb: 'intb' },
    viaControls: { selects: ['rs0', 'rs1', 'rs2', 'rs3'], cs1: 'cs1', cs2b: 'cs2b', phi2: 'phi2', rwb: 'rwb' },
    memoryData: ['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'],
};

function requireTerminals(kind, names) {
    for (const name of names) {
        assert.ok(parts[kind].names.has(name), `${kind} has terminal ${name}`);
        const lead = parts[kind].sc.footprint?.leads?.[name];
        assert.ok(lead && Number.isInteger(lead.dRow) && Number.isInteger(lead.dCol),
            `${kind}.${name} has a breadboard lead`);
    }
}

function checkMapping(m) {
    requireTerminals('w65c02', [...m.cpuData, 'a0', 'rwb', 'phi2']);
    requireTerminals('ay8912', [...m.ayData, ...Object.values(m.ayControls), ...m.ayAudio]);
    requireTerminals('tms9918', [...m.vdpData, ...Object.values(m.vdpControls)]);
    requireTerminals('w65c22', [...m.viaData, ...m.viaControls.selects, m.viaControls.cs1, m.viaControls.cs2b, m.viaControls.phi2, m.viaControls.rwb]);
    requireTerminals('62256', [...m.memoryData, 'a0', 'a1']);
    requireTerminals('28c256', [...m.memoryData, 'a0', 'a1']);
    // Every CPU data bit maps paired to the AY and video data terminals.
    m.cpuData.forEach((cpu, bit) => {
        assert.equal(m.ayData[bit], `da${bit}`, `CPU ${cpu} pairs with AY ${m.ayData[bit]}`);
        assert.equal(m.vdpData[bit], `d${bit}`, `CPU ${cpu} pairs with VDP ${m.vdpData[bit]}`);
        assert.equal(m.viaData[bit], `d${bit}`, `CPU ${cpu} pairs with VIA ${m.viaData[bit]}`);
    });
    // MODE is the A0-selected register control; the two strobes are distinct
    // select pins, not interchangeable with MODE.
    assert.equal(m.vdpControls.mode, 'mode');
    assert.notEqual(m.vdpControls.mode, m.vdpControls.csrb);
    assert.notEqual(m.vdpControls.mode, m.vdpControls.cswb);
    assert.notEqual(m.vdpControls.csrb, m.vdpControls.cswb);
}

checkMapping(mapping);

// Negative proof: swapping MODE with a strobe changes the wiring contract.
assert.throws(() => checkMapping({
    ...mapping,
    vdpControls: { ...mapping.vdpControls, mode: 'csrb' },
}), /MODE|mode/);

// The AY's three analogue outputs are the simulated audio path; the VDP's
// parallel VRAM pins are documented as machine-owned/decorative and are not
// part of the external CPU data bus mapping above.
assert.match(parts.ay8912.sc._note, /DA7-DA0/);
assert.match(parts.tms9918.sc._note, /decorative|machine owns VRAM/i);

console.log('W65C02 music-workstation PART-03 terminals, mapping, audio/VRAM distinction and MODE mutation verified.');
