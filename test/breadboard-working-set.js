#!/usr/bin/env node
// PART-01: record and gate the P0 breadboard working set. Every required kind
// has a sidecar JSON, SVG art, breadboard seating (except supply symbols) and
// a disposition documented in docs/BREADBOARD-WORKING-SET.md. Missing files
// name the affected lesson and part kind.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const partsDir = path.join(root, 'parts');
const doc = fs.readFileSync(path.join(root, 'docs', 'BREADBOARD-WORKING-SET.md'), 'utf8');

const WORKING_SET = {
    'TTL stack': ['74ls193', '74ls189', '74hc04', '74ls161', '28c256', '74hc00', 'dip_switch_spst', 'led', 'resistor', 'vcc', 'gnd'],
    'music workstation': ['w65c02', 'w65c22', 'ay8912', 'tms9918', '62256', '28c256', '74hc00', 'vcc', 'gnd'],
    'Z80 text terminal': ['z80', 'mc6850', 'mc6845', '74hc244', '74hc374', '28c256', '62256', '74hc00', 'ps2', 'vcc', 'gnd'],
};
const SUPPLY_SYMBOLS = new Set(['vcc', 'gnd']);

function checkPart(kind, lesson, { json, hasSvg }) {
    const where = `${lesson} / ${kind}`;
    if (!json) throw new Error(`${where}: absent art/JSON sidecar`);
    if (!hasSvg) throw new Error(`${where}: absent art SVG`);
    const terminals = Array.isArray(json.terminals) ? json.terminals : [];
    if (terminals.length === 0) throw new Error(`${where}: unsupported behavior / no terminals`);
    if (SUPPLY_SYMBOLS.has(kind)) {
        if (json.footprint) throw new Error(`${where}: supply symbol unexpectedly claims seating`);
        return;
    }
    const fp = json.footprint;
    if (!fp || !fp.leads || typeof fp.leads !== 'object') {
        throw new Error(`${where}: absent seating (footprint/leads missing)`);
    }
    const names = new Set(terminals.map((t) => t.name));
    const holes = new Set();
    for (const t of terminals) {
        if (t.internal) continue;
        const lead = fp.leads[t.name];
        if (!lead || !Number.isInteger(lead.dRow) || !Number.isInteger(lead.dCol)) {
            throw new Error(`${where}: absent seating for terminal ${t.name}`);
        }
        const hole = `${lead.dRow},${lead.dCol}`;
        if (holes.has(hole)) throw new Error(`${where}: duplicate breadboard hole ${hole}`);
        holes.add(hole);
    }
    for (const leadName of Object.keys(fp.leads)) {
        if (!names.has(leadName)) {
            throw new Error(`${where}: seating lead ${leadName} has no engine terminal`);
        }
    }
    if (fp.refTerminal && !names.has(fp.refTerminal)) {
        throw new Error(`${where}: seating refTerminal ${fp.refTerminal} is not a terminal`);
    }
}

const seen = new Set();
for (const [lesson, kinds] of Object.entries(WORKING_SET)) {
    for (const kind of kinds) {
        if (!seen.has(kind)) {
            seen.add(kind);
            const row = new RegExp(`^\\| \`${kind}\` \\|.*\\|`, 'm');
            assert.match(doc, row, `${kind}: working-set disposition row in docs/BREADBOARD-WORKING-SET.md`);
        }
        const jsonPath = path.join(partsDir, `${kind}.json`);
        const svgPath = path.join(partsDir, `${kind}.svg`);
        const json = fs.existsSync(jsonPath) ? JSON.parse(fs.readFileSync(jsonPath, 'utf8')) : null;
        const hasSvg = fs.existsSync(svgPath) && fs.statSync(svgPath).size > 0;
        checkPart(kind, lesson, { json, hasSvg });
    }
}

// The editor's vendored copies must match upstream when the sibling checkout
// is present (CI for bw-parts alone still runs the checks above).
const vendored = path.resolve(root, '..', 'bw-circuit-ui', 'src', 'parts-data');
if (fs.existsSync(vendored)) {
    for (const kind of seen) {
        for (const ext of ['json', 'svg']) {
            const src = path.join(partsDir, `${kind}.${ext}`);
            const dst = path.join(vendored, `${kind}.${ext}`);
            assert.ok(fs.existsSync(dst), `${kind}.${ext}: editor vendored copy exists`);
            assert.ok(fs.readFileSync(src).equals(fs.readFileSync(dst)),
                `${kind}.${ext}: editor vendored copy matches bw-parts upstream`);
        }
    }
}

// Negative proofs for the three failure categories.
const goodJson = { terminals: [{ name: 'a' }, { name: 'b' }], footprint: { leads: { a: { dRow: 0, dCol: 0 }, b: { dRow: 0, dCol: 1 } } } };
assert.throws(() => checkPart('74ls193', 'TTL stack', { json: goodJson, hasSvg: false }),
    /TTL stack \/ 74ls193: absent art SVG/);
assert.throws(() => checkPart('mc6850', 'Z80 text terminal', {
    json: { ...goodJson, footprint: undefined }, hasSvg: true,
}), /Z80 text terminal \/ mc6850: absent seating/);
assert.throws(() => checkPart('74hc244', 'Z80 text terminal', {
    json: { terminals: [], footprint: undefined }, hasSvg: true,
}), /Z80 text terminal \/ 74hc244: unsupported behavior/);

console.log(`PART-01 working set verified: ${seen.size} kinds across TTL stack, music workstation and Z80 text terminal.`);
