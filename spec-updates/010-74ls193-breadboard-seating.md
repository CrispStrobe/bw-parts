# 74LS193 breadboard seating

Status: IMPLEMENTED, local qualification passed, 2026-12-17. Owner: VPS Claude. Base: `eef252d`.
To: bw-circuit-ui, sb3-creator, brickwright.

The 74LS193 sidecar was still on the original upright drawing with no
footprint, and its old right-hand column had VCC at the bottom. Re-laid the
sidecar on the breadboard pitch with the TI SN74LS193 DIP-16 pin order:

- pins 1..8 (bottom row, left to right): `d1 q1 q0 down up q2 q3 gnd`
- pins 9..16 (top row, right to left): `d3 d2 loadb cob bob clr d0 vcc`

Pin 1 is bottom-left; pin 16 (`vcc`) is the top-left reference. Added the
footprint leads for all 16 terminals and regenerated `parts/74ls193.svg` from
the sidecar. `scripts/fix-dip-pinouts.js` now carries the order, and
`test/74ls193-pinout.js` asserts the exact pin map.

Consumers: `bw-circuit-ui` synced the sidecar/art and unblocked
`pc115-the-stack` / `pc116-call-and-return` with seated regression tests;
`sb3-creator` enrolled both examples. No terminal names changed, so existing
saved circuits keep their terminal identities.
