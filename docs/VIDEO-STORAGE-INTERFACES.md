# Video display and storage interface contracts

These contracts accompany the parts sidecars for PART-07 (scan/display
interfaces) and PART-08 (EEPROM programmer and storage). They are
machine-readable in [`contracts/video-interfaces.json`](../contracts/video-interfaces.json)
and [`contracts/storage-interfaces.json`](../contracts/storage-interfaces.json),
and gated by `test/video-storage-interfaces.js`.

## Scan and display parts (PART-07)

- `74ls161` — synchronous binary counter; rising-edge `clk`, active-low
  `clrb`/`loadb`, outputs `q0..q3` at pins 14..11.
- `74hc138` — 3-to-8 decoder with **active-low** column outputs `y0b..y7b`
  (pins 15,14,13,12,11,10,9,7).
- `28c256` — 15-bit address (`a0..a14`) and 8-bit row data (`d0..d7`).
- `matrix8x8` — eight distinct `col0..col7` and `row0..row7` terminals and
  seating holes; polarity presets are recorded in its sidecar (`788AS`:
  col LOW / row HIGH, `788BS`: col HIGH / row LOW, default both HIGH).
- `74hc165` — parallel-in/serial-out; stages `a..h`, **H leaves `qh` first**,
  then G..A; `shldb` pin 1, `clk` pin 2, `qh` pin 9.
- `74hc595` — serial-in/parallel-out; `ser`/`data` pin 14, `srclk`/`clock`
  pin 11, `rclk`/`latch` pin 12, `qa..qh` = `q0..q7`.

### Signal-driven monitor input contract

A signal-driven monitor card exposes `r`, `g`, `b` (0–0.7 V analog into
75 Ω to return), `hsync` and `vsync` (TTL, active-low) and `gnd` (signal
return). The existing `simplevga_card` is a machine-level bus card with only
`vcc`, `gnd`, `bus` and `bank` terminals; it is kept independent and the
contract test rejects substituting its bus connector for these monitor
inputs.

## EEPROM programmer and storage (PART-08)

The 28C256 programmer socket carries every DIP-28 pin: `a0..a14`,
`d0..d7`, active-low `ceb`, `oeb`, `web`, `vcc` (5 V ±0.25 V) and `gnd`.
`web` is pin 27 and `a14` is pin 1, checked independently against the
62256 SRAM pinout (the two parts are pin-compatible; pin 20 is `ceb` on the
EEPROM and `csb` on the SRAM). A programmed image is verified through the
socket and transferred unchanged to a second circuit for boot.

Storage revisions each define a keyed connector, supply assumptions,
supported mode and pin table:

- **cassette** — 3-conductor audio jack (audio in/out/return), FSK/audio tape
  record/replay, no supply pin.
- **SD** — keyed 9-contact socket, 3.3 V supply, SPI (`cs`, `sck`, `mosi`,
  `miso`, `vcc`, `gnd`).
- **CompactFlash** — keyed 50-pin slot, 5 V carrier or 3.3 V card supply,
  8-bit memory/True IDE mode with distinct active-low chip selects.
- **floppy** — keyed 34-pin IDC ribbon (odd pins return), 5 V supply, MFM
  read/write with index, track-zero and write-protect sense.
