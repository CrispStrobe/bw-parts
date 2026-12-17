# Breadboard P0 working-set inventory

Status: IMPLEMENTED, local qualification passed, 2026-12-17. Owner: VPS Claude. Base: `2480095`.
To: bw-board, bw-circuit-ui, brickwright, sb3-creator.

Recorded the PART-01 working set in `docs/BREADBOARD-WORKING-SET.md` across the
TTL stack, W65C02 music workstation and Z80 text terminal. Every required
leaded part has JSON sidecar, SVG art and unique breadboard-hole leads; supply
symbols are explicitly external and unseated. `test/breadboard-working-set.js`
checks the inventory, distinguishes absent art / absent seating / unsupported
behavior, and compares the editor's vendored copies when the sibling checkout
is present. No part geometry or terminal names changed in this handoff.
