# Z80 text-terminal pin mapping and parallel keyboard interface

Status: IMPLEMENTED, local qualification passed, 2026-12-17. Owner: VPS Claude. Base: `0a308d0`.
To: bw-board, bw-circuit-ui, brickwright.

Verified the PART-04 Z80 text-terminal working set against the existing DIP
sidecars and breadboard footprints:

- `z80`, `mc6850` (ACIA), `mc6845` (CRTC), `74hc244` input buffer,
  `74hc374` output latch and the 9-terminal `ps2` keyboard module all have
  terminal entries and breadboard leads.
- `test/z80-terminal-pinouts.js` maps Z80 D0-D7 to ACIA, CRTC, RAM and ROM;
  resolves ACIA `cs0`/`cs1`/`cs2b`/`rs`, CRTC `csb`/`rsb`, and both 74HC244
  `/OE` pins (`1oeb`, `2oeb`) shared by the keyboard port window.
- Keyboard parallel byte `d0-d3` maps through buffer half 1 and `d4-d7`
  through half 2; `da` is a separate data-available strobe. The negative
  fixture rejects reversed buffer/latch bit order, a missing CRTC select and
  an unshared second buffer enable.
- Clarified the `ps2` sidecar note and diagram label as a 9-pin parallel
  keyboard interface module, not a raw PS/2 mini-DIN socket.

No terminal names or hole mappings changed; existing saved circuits keep
their identities.
