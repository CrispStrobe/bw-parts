#!/usr/bin/env node
// PART-04: the Z80 text-terminal bill of materials resolves to real
// terminals and breadboard leads. The fixture maps the Z80 bus onto the
// MC6850 ACIA, MC6845 CRTC, 74HC244 input buffer, 74HC374 output latch and
// the 9-terminal parallel keyboard interface, and rejects reversed buffer
// bit order or an undriven second buffer enable.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '..', 'parts');
const kinds = ['z80', 'mc6850', 'mc6845', '74hc244', '74hc374', 'ps2', '28c256', '62256'];
const parts = Object.fromEntries(kinds.map((kind) => {
    const sc = JSON.parse(fs.readFileSync(path.join(dir, `${kind}.json`), 'utf8'));
    return [kind, { sc, names: new Set(sc.terminals.map((t) => t.name)) }];
}));

const bits = (n, prefix) => Array.from({ length: n }, (_, i) => `${prefix}${i}`);
const mapping = {
    z80: {
        address: bits(16, 'a'),
        data: bits(8, 'd'),
        control: {
            mreqb: 'mreqb', iorqb: 'iorqb', rdb: 'rdb', wrb: 'wrb',
            resetb: 'resetb', clk: 'clk', intb: 'intb', nmib: 'nmib',
        },
    },
    acia: {
        data: bits(8, 'd'),
        control: { cs0: 'cs0', cs1: 'cs1', cs2b: 'cs2b', rs: 'rs', e: 'e', rw: 'rw' },
        serial: { rxd: 'rxd', txd: 'txd', rtsb: 'rtsb', ctsb: 'ctsb', dcdb: 'dcdb' },
    },
    crtc: {
        data: bits(8, 'd'),
        control: { csb: 'csb', rsb: 'rsb', e: 'e', rw: 'rw', resetb: 'resetb', clk: 'clk' },
        video: { hsync: 'hsync', vsync: 'vsync', de: 'de', cursor: 'cursor' },
    },
    keyboard: { data: bits(8, 'd'), da: 'da' },
    inputBuffer: {
        groups: [
            { inputs: ['1a0', '1a1', '1a2', '1a3'], outputs: ['1y0', '1y1', '1y2', '1y3'], enable: '1oeb' },
            { inputs: ['2a0', '2a1', '2a2', '2a3'], outputs: ['2y0', '2y1', '2y2', '2y3'], enable: '2oeb' },
        ],
        // Both buffer halves are enabled together for the keyboard port window.
        sharedEnable: true,
        busData: bits(8, 'd'),
        keyboardData: bits(8, 'd'),
    },
    outputLatch: {
        inputs: bits(8, 'd'),
        outputs: bits(8, 'q'),
        clock: 'clk',
        enable: 'oeb',
        busData: bits(8, 'd'),
    },
    memory: { data: bits(8, 'd'), address: bits(15, 'a'), ce: ['ceb', 'csb'] },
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
    requireTerminals('z80', [...m.z80.address, ...m.z80.data, ...Object.values(m.z80.control)]);
    requireTerminals('mc6850', [...m.acia.data, ...Object.values(m.acia.control), ...Object.values(m.acia.serial)]);
    requireTerminals('mc6845', [...m.crtc.data, ...Object.values(m.crtc.control), ...Object.values(m.crtc.video)]);
    requireTerminals('ps2', [...m.keyboard.data, m.keyboard.da]);
    requireTerminals('74hc244', [
        ...m.inputBuffer.groups.flatMap((g) => [...g.inputs, ...g.outputs, g.enable]),
    ]);
    requireTerminals('74hc374', [
        ...m.outputLatch.inputs, ...m.outputLatch.outputs, m.outputLatch.clock, m.outputLatch.enable,
    ]);
    requireTerminals('28c256', [...m.memory.data, ...m.memory.address, 'ceb']);
    requireTerminals('62256', [...m.memory.data, ...m.memory.address, 'csb']);

    // Z80 data bit i reaches the same data bit on ACIA, CRTC, RAM and ROM.
    for (const kind of ['acia', 'crtc', 'memory']) {
        m.z80.data.forEach((name, bit) => {
            assert.equal(m[kind].data[bit], name, `Z80 ${name} pairs with ${kind} ${m[kind].data[bit]}`);
        });
    }
    assert.deepEqual(m.acia.control, { cs0: 'cs0', cs1: 'cs1', cs2b: 'cs2b', rs: 'rs', e: 'e', rw: 'rw' });
    assert.deepEqual(m.crtc.control, { csb: 'csb', rsb: 'rsb', e: 'e', rw: 'rw', resetb: 'resetb', clk: 'clk' });
    assert.notEqual(m.acia.control.cs2b, m.acia.control.cs1, 'ACIA CS2B is its own chip-select pin');
    assert.notEqual(m.crtc.control.csb, m.crtc.control.rsb, 'CRTC /CS and RS are distinct pins');

    // Keyboard parallel byte bit i maps to the same CPU data bit through the
    // 74HC244: d0-d3 via half 1, d4-d7 via half 2. Both /OE pins are enabled
    // by the same keyboard-port select.
    const ib = m.inputBuffer;
    assert.equal(ib.groups.length, 2, 'the 74HC244 has two four-bit buffer halves');
    if (ib.sharedEnable) {
        assert.equal(ib.groups[0].enable, '1oeb');
        assert.equal(ib.groups[1].enable, '2oeb');
    }
    m.keyboard.data.forEach((name, bit) => {
        const group = ib.groups[bit < 4 ? 0 : 1];
        const lane = bit % 4;
        assert.equal(ib.keyboardData[bit], name, `keyboard ${name} is databit ${bit}`);
        assert.equal(ib.busData[bit], m.z80.data[bit], `buffer output bit ${bit} reaches Z80 ${m.z80.data[bit]}`);
        assert.equal(group.inputs[lane], `${bit < 4 ? 1 : 2}a${lane}`, `keyboard ${name} uses buffer input`);
        assert.equal(group.outputs[lane], `${bit < 4 ? 1 : 2}y${lane}`, `buffer output lane for ${name}`);
        // The output lane drives the CPU data bit with the same number.
        assert.equal(group.outputs[lane].slice(-1), String(bit % 4), 'buffer lane stays in bit order');
    });
    assert.equal(m.keyboard.da, 'da');
    assert.ok(!m.keyboard.data.includes(m.keyboard.da), 'DA is a separate strobe, not a data bit');

    // The 74HC374 output latch keeps D0-D7 -> Q0-Q7 lane order.
    const ol = m.outputLatch;
    m.z80.data.forEach((name, bit) => {
        assert.equal(ol.inputs[bit], name, `latch input ${bit} keeps bit order`);
        assert.equal(ol.outputs[bit], `q${bit}`, `latch output lane ${bit} keeps bit order`);
        assert.equal(ol.outputs[bit].slice(-1), String(bit), 'latch output lane stays in bit order');
    });

    // The keyboard part is the 9-terminal PARALLEL interface module, not a
    // raw PS/2 mini-DIN socket; the sidecar note must say so explicitly.
    assert.equal(parts.ps2.names.size, 9, 'keyboard module has nine parallel interface terminals');
    assert.match(parts.ps2.sc._note, /parallel/i, 'note identifies the parallel keyboard interface');
    assert.match(parts.ps2.sc._note, /not a raw PS\/2/i, 'note distinguishes it from a raw PS/2 socket');
}

checkMapping(mapping);

// Negative proofs: a missing CRTC select, a reversed input-buffer byte, a
// reversed output latch and an unshared second buffer enable all fail.
assert.throws(() => {
    const bad = JSON.parse(JSON.stringify(mapping));
    bad.crtc.control.csb = 'missing';
    checkMapping(bad);
}, /mc6845 has terminal missing/);

assert.throws(() => {
    const bad = JSON.parse(JSON.stringify(mapping));
    bad.inputBuffer.keyboardData = [...bad.inputBuffer.keyboardData].reverse();
    checkMapping(bad);
}, /keyboard|buffer|bit order/);

assert.throws(() => {
    const bad = JSON.parse(JSON.stringify(mapping));
    bad.outputLatch.outputs = [...bad.outputLatch.outputs].reverse();
    checkMapping(bad);
}, /latch|bit order/);

assert.throws(() => {
    const bad = JSON.parse(JSON.stringify(mapping));
    bad.inputBuffer.groups[1].enable = '1oeb';
    checkMapping(bad);
}, /2oeb|shared|enable/);

console.log('Z80 terminal PART-04 ACIA/CRTC selects, keyboard D0-D7/DA, buffer bit order/enables and parallel-interface distinction verified.');
