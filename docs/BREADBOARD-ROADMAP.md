# Breadboard parts and connector roadmap

The [Brickwright roadmap](https://github.com/CrispStrobe/brickwright/blob/main/docs/BREADBOARD-ROADMAP.md)
defines the builds and lessons. This backlog covers their part names, drawings,
pin assignments and seating. [bw-board](https://github.com/CrispStrobe/bw-board/blob/master/docs/BREADBOARD-ROADMAP.md)
owns electrical and machine behavior. [bw-circuit-ui](https://github.com/CrispStrobe/bw-circuit-ui/blob/master/docs/BREADBOARD-ROADMAP.md)
owns placement, connectors in the editor and the vendored copy of the parts.

## Definition of done for every parts change

Use the [catalog](../PARTS-CATALOG.md) and actual files under [parts](../parts)
together. Record the engine kind, exact package or teaching interface, source
document and revision, pin names, polarity and any unused or decorative pins.
Use original art and record provenance. For each changed rating follow
[the current budget method](../CURRENT-RATINGS.md). Leave unknown ratings
explicit. A picture alone provides no evidence of simulation or hardware operation.

Run `npm test` and `npm run test:seating` on Node 22. Check each promised
footprint explicitly, because [seating validation](../test/verify-seating.js)
can skip a part with no footprint. Include a failing example for a swapped
pin, duplicate hole or missing terminal. Verify generated drawings reproduce
byte for byte. Preserve saved terminal names and list any changed hole mappings
for migration. Publish the exact revision and affected kinds in a handoff under
[spec-updates](../spec-updates). Track adoption separately in the editor and app.

Each task below adds its own pass condition to these checks. Split lists of
packages into independently reviewable changes. A reuse decision is complete
when the existing part passes the same pin and seating checks for the named build.

## P0 — Prepare the first three builds

- [ ] **PART-01 · BB-BASE · Record the working set.** Start from the stack,
  music and text-terminal bills of materials. Compare the JSON, SVG, footprint
  and engine terminal names with the editor's vendored revision.
  **Done when** each required kind has an owner and a disposition of reuse,
  repair, new part or external module. The report distinguishes absent art,
  absent seating and unsupported behavior. Removing one required footprint
  fails the check with the affected lesson and part name.

- [ ] **PART-02 · BB-TTL · Seat the 74LS193.** The current
  [sidecar](../parts/74ls193.json) has 16 terminals and no footprint. Use
  the [TI SN74LS193 N-package top view](https://www.ti.com/lit/ds/symlink/sn74ls193.pdf)
  to establish pin order before regenerating the drawing. The old right-hand
  column puts VCC at the bottom. Deriving placement directly from that geometry
  would reverse pins 9–16.
  **Done when** a pin-by-pin regression covers all 16 leads across the gutter.
  With the notch left, pin 1 (`d1`) sits bottom left and pin 16 (`vcc`) is
  the top-left reference. Pins 4 and 5 are `down` and `up`, pin 8 is ground,
  pin 9 is `d3` and pin 11 is `loadb`. [DIP art](../generate-dip-art.js)
  matches the lead tips. The handoff identifies both c14/pc115 and c15/pc116.

- [ ] **PART-03 · BB-MUSIC · Check the W65C02 workstation.** Reuse the
  existing `w65c02`, `w65c22`, `ay8912`, `tms9918`, `62256` and `28c256`
  footprints from the PART-01 inventory.
  **Done when** a fixture maps every CPU data bit to the matching AY
  `da0`–`da7` and video `d0`–`d7` terminals, identifies BDIR, BC1, BC2,
  MODE, both strobes and VIA selects, and distinguishes machine audio and
  internal video RAM from externally simulated pins. Swapping MODE with a
  strobe fails the fixture.

- [ ] **PART-04 · BB-Z80 · Check the text terminal.** Reuse `z80`, `mc6850`,
  `mc6845`, `74hc244`, `74hc374` and the nine-terminal `ps2` interface.
  **Done when** the PART-01 table resolves ACIA `cs2b`, CRTC `csb` and
  `rsb`, keyboard D0–D7 and data available, and both buffer enables.
  The diagram identifies the parallel keyboard interface separately from
  a raw PS/2 socket. A test detects reversed buffer bit order.

## P1 — Modular expansion, display and programming

- [ ] **PART-05 · BB-BASE · Define keyed connector pairs.** Agree a first
  Z80 backplane with the engine and editor using PART-04. Record connector
  view, pitch, key, pin one, rails, address, data and control line order.
  **Done when** two independently drawn mating halves resolve every pin to
  the intended signal, including repeated grounds. A mirrored, shifted or
  incompatible plug fails. A card-edge connector has a separate breadboard
  adapter when its own geometry cannot seat.

- [ ] **PART-06 · BB-Z80 · Populate the card inventory.** Apply PART-05 to
  CPU, memory, serial, timer, video, sound and storage cards. Reuse PART-03
  for the sound and display chips. Audit timer and bank-latch needs against
  the selected design.
  **Done when** each card has a connector map and a list of reusable parts
  or missing packages. The video card exposes its interrupt and select inputs.
  The serial jumper table can distinguish ground from A4 on ACIA `cs2b`.

- [ ] **PART-07 · BB-VIDEO · Cover scan and display interfaces.** Check
  `74ls161`, `74hc138`, `28c256`, `matrix8x8` and shift registers for the
  ROM animation and character generator. Agree the monitor input contract
  with the engine before drawing any new connector.
  **Done when** all eight rows and columns have distinct positions and
  documented polarity. A signal-driven monitor exposes RGB, horizontal and
  vertical sync and return. A test rejects substituting the existing
  `simplevga_card` bus connector for these inputs.

- [ ] **PART-08 · BB-LAB · EEPROM and storage interfaces.** Start with
  the PART-03 memory pair and a programmer socket. Extend the PART-05
  connector scheme separately for cassette, SD, CompactFlash and floppy.
  **Done when** the 28C256 write enable and A14 positions are checked
  independently against the SRAM pinout. Each storage revision has a keyed
  pin table, supply assumptions and supported mode. Disk contents and
  protocol emulation remain engine concerns.

## P2 and the parallel wired PC work

- [ ] **PART-09 · BB-PC · Separate teaching and physical x86 packages.**
  The [8088](../parts/i8088.json) and [8086](../parts/i8086.json) expose
  simplified, demultiplexed buses. Keep their saved interfaces stable.
  Audit `i8255`, `i8254` and `i8259` for missing seating.
  **Done when** every support DIP passes a pin-number and footprint test.
  The simplified CPUs are labeled explicitly. Any physical CPU variant
  has its own audited multiplexed pins, ALE and latch connections. Legacy
  wires continue to address the same terminals.

- [ ] **PART-10 · BB-PC · Support the wired 386DX in parallel.** Reconcile
  the existing PGA-132 face and fixture blocks with their current owner
  before adding catalog entries. Follow the timer, interrupt and ISA work.
  **Done when** the mapping identifies pin locations for data lanes, byte
  enables, READY, interrupt request and acknowledge. A carrier or breakout
  specifies its header mapping separately from the PGA. Swapped byte lanes
  and a reversed ISA connector are caught by mapping tests.

- [ ] **PART-11 · BB-PC · Add measurement and network cards.** After
  PART-09 and agreement on the exposed engine terminals, cover ADC0809,
  DAC0832 and an NE2000-compatible board.
  **Done when** each interface lists its actual signals. Test all eight ADC
  channels and the conversion handshake. Distinguish a DAC current output
  from a buffered voltage output. Represent the network interface as a card
  with a defined link endpoint.

- [ ] **PART-12 · BB-CPU · Prepare 68000 and COSMAC ELF builds.** Agree
  the selected MC68000 and CDP1802 packages with the engine. Reuse the
  MC6850, ROM, RAM, switches and displays.
  **Done when** independent fixtures identify both 68000 byte strobes,
  DTACK and even/odd memory connections, and the 1802 LOAD controls,
  DMA input, Q and eight switch bits. Check the physical row span and use a
  carrier for any package that cannot straddle the selected board.

- [ ] **PART-13 · BB-LAB · Inventory connected experiments.** Use PART-05
  for serial, parallel, optical, FSK and radio links. Reuse existing audio,
  optical, motor, sensor, relay and instrument parts.
  **Done when** each lab family has a coverage table for source, receiver,
  reference and probes. Check transducer polarity, motor encoder channels,
  driver enables and the chosen LEGO connector pinout. An instrument panel,
  tracker, vocoder, PID algorithm or mechanical animation needs no new chip
  drawing unless it introduces a distinct physical interface.

## P3 and P4 — Wider machines and hardware export

- [ ] **PART-14 · P3 · BB-TTL · Expand the trainer.** Build on PART-02
  and PART-08. Check counters, registers, adders, buffers and memory for
  the 256-byte and 16-bit address variants.
  **Done when** the parts list traces A0–A15 and D0–D7 including latch and
  enable pins. Stack, flags, interrupts and display expansions identify
  each additional IC. Microcode and assembler changes require no new part.

- [ ] **PART-15 · P3 · BB-CPU · Verify new 8-bit and banked buses.**
  After PART-05, audit the selected 6809, 8085 and 65C816 packages separately.
  **Done when** fixtures distinguish 6809 clock variants, trace the 8085
  multiplexed bus through ALE and map the 65C816 bank latch to A16–A23.
  For the Apple-1-style lesson, verify the chosen 6502 variant and PIA
  handshake pins against the terminal design. Keep NMOS and CMOS differences
  visible when reusing an existing drawing.

- [ ] **PART-16 · P4 · BB-CPU · Document historical expansions.** Scope
  the 8080 front panel, 4004 chipset, PDP-8, PDP-11 and 68020 individually
  after selection of each reference design.
  **Done when** each build names its real packages or educational modules,
  bus width, control signals and connector orientation. Check one complete
  front-panel or memory transfer mapping per build. A computer assembled
  from gates uses its constituent parts.

- [ ] **PART-17 · P4 · BB-VIDEO and BB-FPGA · Reconcile discrete designs.**
  Extend PART-07 and PART-14 for writable video RAM, sprites, a blitter,
  Gigatron-style logic, alternative CPUs and RV32I. Reuse standard parts
  for relay, transistor, one-bit, bit-serial and stack designs.
  **Done when** each bill of materials resolves every package and documents
  any external module. One selected FPGA board has a verified header-to-pad
  table with clock, reset, voltage domains and reserved pins. Duplicate or
  reserved assignments fail validation. Synthesis and timing evidence belong
  to the consuming toolchain.
