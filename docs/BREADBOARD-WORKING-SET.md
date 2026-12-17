# Breadboard working set (PART-01)

Recorded 2026-12-17. This is the ownership and disposition inventory for the
three P0 builds: the TTL stack (`pc115-the-stack` / `pc116-call-and-return`),
the W65C02 music workstation and the Z80 text terminal.

| Kind | Lessons | JSON | SVG | Footprint | Engine | Disposition | Owner |
|---|---|---|---|---|---|---|---|
| `74ls193` | TTL stack | present | present | DIP-16 breadboard leads | modeled counter | repaired in PART-02 (DIP pin order) | bw-parts / bw-board / bw-circuit-ui |
| `74ls189` | TTL stack | present | present | DIP-16 breadboard leads | modeled RAM | reuse | bw-parts / bw-board |
| `74hc04` | TTL stack | present | present | DIP-14 breadboard leads | modeled inverter | reuse | bw-parts / bw-board |
| `74ls161` | TTL stack | present | present | DIP-16 breadboard leads | modeled counter | reuse | bw-parts / bw-board |
| `28c256` | all three | present | present | DIP-28 breadboard leads | modeled EEPROM | reuse | bw-parts / bw-board |
| `74hc00` | all three | present | present | DIP-14 breadboard leads | modeled NAND | reuse | bw-parts / bw-board |
| `dip_switch_spst` | TTL stack | present | present | DIP switch leads | modeled switch | reuse | bw-parts / bw-board |
| `led` | TTL stack | present | present | two-pin element leads | modeled LED | reuse | bw-parts / bw-board |
| `resistor` | TTL stack | present | present | two-pin element leads | modeled resistor | reuse | bw-parts / bw-board |
| `w65c02` | music | present | present | DIP-40 breadboard leads | modeled CPU | reuse | bw-parts / bw-board |
| `w65c22` | music | present | present | DIP-40 breadboard leads | modeled VIA | reuse | bw-parts / bw-board |
| `ay8912` | music | present | present | DIP-28 breadboard leads | modeled PSG | reuse | bw-parts / bw-board |
| `tms9918` | music | present | present | DIP-40 breadboard leads | modeled VDP (VRAM pins machine-owned) | reuse | bw-parts / bw-board |
| `62256` | all three | present | present | DIP-28 breadboard leads | modeled SRAM | reuse | bw-parts / bw-board |
| `z80` | text terminal | present | present | DIP-40 breadboard leads | modeled CPU | reuse | bw-parts / bw-board |
| `mc6850` | text terminal | present | present | DIP-24 breadboard leads | modeled ACIA | reuse | bw-parts / bw-board |
| `mc6845` | text terminal | present | present | DIP-40 breadboard leads | modeled CRTC (shared-RAM framebuffer) | reuse | bw-parts / bw-board |
| `74hc244` | text terminal | present | present | DIP-20 breadboard leads | modeled IN buffer | reuse; bit order checked in PART-04 | bw-parts / bw-board |
| `74hc374` | text terminal | present | present | DIP-20 breadboard leads | modeled OUT latch | reuse; bit order checked in PART-04 | bw-parts / bw-board |
| `ps2` | text terminal | present | present | 9-pin module leads | machine-side PS/2 capture device | external module (parallel keyboard interface, not raw PS/2 socket) | bw-parts / bw-board |
| `vcc` | all three | present | present | no leads (supply symbol) | solver supply rail | external supply symbol | bw-parts / bw-circuit-ui |
| `gnd` | all three | present | present | no leads (supply symbol) | solver ground rail | external supply symbol | bw-parts / bw-circuit-ui |

The breadboard substrate itself is a designer primitive
(`breadboard_full`/`breadboard_half`/`breadboard_mini` in
`bw-circuit-ui/src/parts-data`) rather than a `bw-parts` component.

## Comparison summary

- JSON, SVG and breadboard footprints are present for every leaded part.
- The editor's vendored copies in `bw-circuit-ui/src/parts-data/` match the
  upstream `bw-parts/parts/` files byte-for-byte for every row above.
- Engine support is modeled for the P0 working set; the MC6845 row and the
  TMS9918 VRAM row keep their stated approximations (shared-RAM framebuffer;
  machine-owned VRAM pins), and `ps2` remains a machine-side parallel keyboard
  capture module.
- `test/breadboard-working-set.js` fails if a required JSON, SVG or footprint
  disappears, naming the affected lesson and part kind.

## Fail categories distinguished by the check

| Category | Meaning | Example |
|---|---|---|
| absent art | sidecar SVG missing or empty | `74ls193.svg` removed |
| absent seating | footprint or lead map missing for a leaded kind | `mc6850.footprint` removed |
| unsupported behavior | engine has no registered kind/model | not present in this P0 set; a new kind must be registered in bw-board before enrollment |
