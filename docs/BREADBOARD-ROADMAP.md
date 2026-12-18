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

- [x] **PART-01 · BB-BASE · Record the working set.** Start from the stack,
  music and text-terminal bills of materials. Compare the JSON, SVG, footprint
  and engine terminal names with the editor's vendored revision.
  **Done when** each required kind has an owner and a disposition of reuse,
  repair, new part or external module. The report distinguishes absent art,
  absent seating and unsupported behavior. Removing one required footprint
  fails the check with the affected lesson and part name.

- [x] **PART-02 · BB-TTL · Seat the 74LS193.** The current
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

- [x] **PART-03 · BB-MUSIC · Check the W65C02 workstation.** Reuse the
  existing `w65c02`, `w65c22`, `ay8912`, `tms9918`, `62256` and `28c256`
  footprints from the PART-01 inventory.
  **Done when** a fixture maps every CPU data bit to the matching AY
  `da0`–`da7` and video `d0`–`d7` terminals, identifies BDIR, BC1, BC2,
  MODE, both strobes and VIA selects, and distinguishes machine audio and
  internal video RAM from externally simulated pins. Swapping MODE with a
  strobe fails the fixture.

- [x] **PART-04 · BB-Z80 · Check the text terminal.** Reuse `z80`, `mc6850`,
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

- [x] **PART-07 · BB-VIDEO · Cover scan and display interfaces.** Check
  `74ls161`, `74hc138`, `28c256`, `matrix8x8` and shift registers for the
  ROM animation and character generator. Agree the monitor input contract
  with the engine before drawing any new connector.
  **Done when** all eight rows and columns have distinct positions and
  documented polarity. A signal-driven monitor exposes RGB, horizontal and
  vertical sync and return. A test rejects substituting the existing
  `simplevga_card` bus connector for these inputs. Complete:
  `contracts/video-interfaces.json`, `docs/VIDEO-STORAGE-INTERFACES.md` and
  `test/video-storage-interfaces.js` verify distinct positions/polarity and
  shift order for the scan/display parts, define the RGB/active-low
  HSYNC/VSYNC/return monitor input contract, and reject `simplevga_card`'s
  vcc/gnd/bus/bank connector as a monitor substitution.

- [x] **PART-08 · BB-LAB · EEPROM and storage interfaces.** Start with
  the PART-03 memory pair and a programmer socket. Extend the PART-05
  connector scheme separately for cassette, SD, CompactFlash and floppy.
  **Done when** the 28C256 write enable and A14 positions are checked
  independently against the SRAM pinout. Each storage revision has a keyed
  pin table, supply assumptions and supported mode. Disk contents and
  protocol emulation remain engine concerns. Complete:
  `contracts/storage-interfaces.json`, `docs/VIDEO-STORAGE-INTERFACES.md`
  and `test/video-storage-interfaces.js` define the full 28C256 programmer
  socket, verify pin 27 `/WE` and pin 1 A14 independently against the 62256
  SRAM pinout, and record keyed pin tables, supplies and modes for cassette,
  SD, CompactFlash and floppy.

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

## Retrocomputer and console breadboards

This extension of the [Brickwright retrocomputer and console lane](https://github.com/CrispStrobe/brickwright/blob/main/docs/BREADBOARD-ROADMAP.md#retrocomputer-and-console-breadboards)
covers the physical and teaching interfaces. All tasks are open. Phase
numbers order this lane only. Each machine task depends on RB-PART-01,
RB-PART-02 and agreement on the corresponding engine adapter's terminal
contract. The existing parts definition of done above applies in addition
to the checks in each task. Reuse an existing part only after checking its
license, exact revision and suitability for the selected machine.

The initial goal is an editable simulated machine. Publish a machine bill
of materials identifying independently wired components, internal functions,
unmodeled pins and any idealized timing or supply assumptions. A real package
must have its own audited pinout and seating. A simplified teaching part
or FPGA carrier needs a distinct kind and an explicit header map. Do not
draw internal SoC signals as available physical pins. Datasheets and hardware
references are sources for factual pin information, not artwork to copy.
Consumer-facing drawings, symbols, cartridge shells and displays use original
designs with no vendor graphics, brand logos or game assets.

### P0 — Common interfaces and license closure

- [ ] **RB-PART-01 · License and provenance inventory.** Coordinate with
  Brickwright RB-LIC-02. The current [repository license](../LICENSE) is
  MPL-2.0. Original provenance in [ART-PROVENANCE.md](../ART-PROVENANCE.md)
  does not establish a separate permissive grant. Inventory every SVG,
  sidecar, footprint, pin table, rating, fixture, generator, build/test tool
  and imported dependency needed by the permissive retrocomputer profile,
  including the editor's vendored copies. Record source, author/rightsholder,
  pinned revision or hash, SPDX identifier, required notices and derivation.
  **Done when** the consuming profile has a machine-readable allowlist
  and a reproducible manifest checked in CI, with positive and negative
  fixtures. Each included artifact has a verified permissive grant (for
  example MIT, BSD-2/3-Clause, Apache-2.0 or Zlib); exclude unknown terms,
  MPL, other copyleft, share-alike and noncommercial material from that
  profile. Obtain documented authorization for any separate permissive
  grant or provide independently authored alternatives. Preserve existing
  licenses and notices, and never rely on a filename rename or omission of
  a license header to change rights. An unresolved artifact blocks release
  of the affected permissive configuration, with the remaining tasks
  independently implementable.

- [ ] **RB-PART-02 · Shared CPU, memory, clock and connector contracts.**
  Extend PART-01, PART-05, PART-07 and PART-08. Inventory existing Z80,
  6502-family, SRAM/ROM, logic, PSG, video, matrix and controller interface
  parts. Agree stable address/data numbering, active levels, clock/reset,
  read/write and select signals, IRQ/NMI, tri-state and arbitration. Define
  keyed module/card pairs and their power domains. Distinguish SRAM teaching
  substitutions from actual multiplexed DRAM interfaces and parallel
  teaching keyboards from raw matrix switches.
  **Done when** a coverage table and pin-mapping fixture resolve every
  terminal in the initial board BOMs, including explicit unsupported pins;
  tests catch swapped A/D bits, inverted strobes, reversed connector views,
  missing grounds and incompatible supply assumptions. No physical
  seating is implied by a logical port.

### P1 — Spectrum and Z80 cartridge systems

- [ ] **RB-PART-03 · ZX Spectrum 48K and 128K.** Specify the selected 48K
  ULA revision or a labeled ULA teaching module. Reuse Z80, RAM/ROM,
  clock, reset, keyboard contacts, cassette/audio and video interfaces.
  Expose the eight matrix row selects at A8–A15, five active-low keyboard
  return bits, ULA port decode, IRQ, beeper and shared screen-memory path
  to the extent supported by the adapter. Add a separate 128K BOM and
  banking/AY interface after 48K.
  **Done when** independent fixtures map every matrix coordinate, verify
  the two representative memory-select paths and ULA clock/interrupt
  directions, and detect a missing keyboard row or transposed bank-select
  line. 128K banking art and wiring remain absent or explicitly unsupported
  until their own checks pass.

- [ ] **RB-PART-04 · MSX1-style machine.** Use PART-03/04/05 as applicable
  and reuse existing `z80`, `tms9918`, `i8255` and memory parts.
  Verify the chosen PSG variant (AY-3-8910 or compatible) separately from
  `ay8912`. Specify the primary-slot decoder, keyboard row/return,
  joystick and cartridge interface. Choose one supported VDP package and
  document the internal-VRAM teaching variant versus external VRAM.
  **Done when** a pin table checks data/control strobes, VDP interrupt,
  cassette and PSG connections and every cartridge slot address, data and
  select bit used by the board. A wrong slot-select or VDP strobe mapping
  fails the fixture. The BOM boots original firmware supplied by the
  consuming app, with no copied BIOS in the parts bundle.

- [ ] **RB-PART-05 · Sega SG-1000-style machine.** Reuse the Z80 and
  TMS9918-family contract from RB-PART-04. Add the selected SN76489-family
  sound part, cartridge carrier and digital controller breakout. Distinguish
  the selected PSG variant's ready/strobe and audio pins and VDP variants.
  **Done when** the cartridge pin table resolves address/data, read/select
  and rail orientation, PSG and VDP selects are distinct, and the controller
  switches map to their correct signals. A reversed cartridge connector
  and mismapped PSG or controller terminal fail the fixture.

### P2 — Classic desktop chipsets

- [ ] **RB-PART-06 · Amstrad CPC 464/6128.** Reuse Z80, `mc6845`,
  `i8255` and `ay8912` after auditing the exact variants. Define the
  Gate Array and RAM/ROM-select interface, keyboard matrix, RGB/sync
  monitor and cassette connector. Add the 6128 memory-bank logic and
  uPD765-compatible FDC/drive interface in a second BOM. Keep internal
  disk/media behavior in bw-board and Brickwright.
  **Done when** all 6845 register-select, memory-address, raster-address,
  display enable and sync connections, PPI-to-PSG keyboard path, Gate
  Array clock/interrupt and ROM/RAM selects are explicitly mapped. A
  mismatched sync, PPI register or bank-select terminal fails validation;
  the 6128 disk adapter separately verifies control/data direction.

- [ ] **RB-PART-07 · Commodore 64.** For one chosen revision, add or audit
  the 6510 instead of relabeling the W65C02, VIC-II, SID, both 6526 CIAs,
  PLA, memory/color RAM and address/arbitration logic. Identify keyboard
  matrix, joystick, composite/video, audio and cartridge/expansion
  connectors. Treat PAL/NTSC and 6581/8580 packages and supply requirements
  separately. Gate later serial-bus and tape accessories on their
  engine contracts.
  **Done when** a checked terminal map includes the 6510 I/O port lines
  that select banking, PLA inputs and memory selects, VIC-II BA/AEC and
  address ownership, SID select, CIA interrupts and keyboard directions.
  Negative fixtures catch a swapped LORAM/HIRAM/CHAREN mapping, SID select
  or incorrectly reversed bus-direction signal. Distinct voltage
  requirements stay visible.

- [ ] **RB-PART-08 · VIC-20.** Reuse a verified NMOS 6502 interface, add
  or audit both 6522 VIA packages separately from CMOS variants, and
  specify VIC-I 6560/6561, memory and color RAM. Reuse suitable keyboard,
  joystick, audio/video and expansion-card concepts from RB-PART-07.
  **Done when** the BOM identifies the selected VIC-I region, video-memory
  data and address path, VIA control/interrupt and keyboard lines, and
  expansion select mapping. A swapped VIA control pin and incompatible
  VIC region mapping fail independent fixtures.

### P3 — Eight-bit cartridge consoles

- [ ] **RB-PART-09 · NES/Famicom and NROM.** Define separate 2A03
  CPU/APU/DMA and 2C02 PPU teaching or physical packages, CPU work RAM,
  CIRAM, clock/reset, controller shift registers, and one selected NES
  or Famicom cartridge connector. Use the existing NMOS 6502 model
  only through a compatible engine variant, without implying an
  interchangeable package. Add original NROM-128 (16 KiB PRG mirrored)
  and NROM-256 (32 KiB PRG) with 8 KiB CHR ROM interfaces; defer additional
  mappers to their own pin and banking contracts. No stock lockout
  firmware or proprietary game material.
  **Done when** the two buses, PPU register select, PPU-to-CPU NMI and
  controller latch/clock/data paths are checked. The cartridge exposes
  CIRAM A10 selection between PPU A10 and A11 with a verified connection
  table independent of mirroring terminology. A shorted select, missing
  NMI or reversed controller pin is represented in fixture input and
  detected by the relevant mapping tests. DMA remains inside the
  CPU/APU device rather than inventing package pins.

- [ ] **RB-PART-10 · Atari 2600.** Reuse `r6507` and `mos6532`;
  specify one TIA revision, cartridge ROM and decode, joystick/paddle
  interface and video/audio breakout with signal directions. Verify the
  real R6507 A0–A12 subset and exposed RDY, without adding IRQ/NMI pins
  that are absent from this package.
  **Done when** the pin fixture checks RIOT memory/register select,
  clock, TIA CS/RDY/video timing interface and input lines, and distinguishes
  original fixed-ROM and later banked cartridge layouts. A swapped
  cartridge select or RDY direction fails validation.

- [ ] **RB-PART-11 · Sega Master System.** Extend RB-PART-05 only after
  the engine defines the selected Master System variant (including its
  VDP, PSG and mapper). Expose the cartridge bank-selection and controller
  interfaces with internally integrated functions correctly labeled.
  **Done when** separate SG-1000 and Master System BOMs and connector
  revisions exist, the VDP mode and cartridge bank paths are covered by
  mapping tests, and an incompatible cartridge or VDP wiring map fails.
  Do not assume slot or VDP compatibility from visual similarity.

### P4 — Handheld and serial-link builds

- [ ] **RB-PART-12 · Game Boy DMG.** Define one SM83/PPU/APU SoC carrier
  with external WRAM and VRAM (8 KiB each for DMG), ROM-only cartridge
  (up to 32 KiB), buttons, LCD, audio, clock/reset, and serial link. Add
  MBC1 as a separately versioned cartridge variant with ROM/RAM bank
  and save-RAM interface. Treat internal CPU, graphics and sound blocks
  as optional labeled teaching views. Establish a distinct logical
  boot-profile identifier for original, logo-free ROMs.
  **Done when** package or carrier maps separately identify work-memory,
  video-memory, cartridge address/data/control, LCD and button signals.
  Two mating serial endpoints have correct input/output and clock
  directions plus common reference. A missing cartridge read/select,
  swapped RAM bus bit, or incompatible link wiring fails the relevant
  mapping test. Neither stock startup graphics nor proprietary cartridge
  header assets are copied.

- [ ] **RB-PART-13 · Game Boy Color.** Extend RB-PART-12 after the
  selected CGB engine profile has explicit color VRAM/WRAM banking,
  timing and hardware-revision rules. Audit CGB SoC carrier, LCD and
  cartridge/link compatibility separately; do not treat them as DMG
  pin-compatible by default.
  **Done when** distinct DMG and CGB fixtures resolve the supported
  memory banks, pin directions and power/clock assumptions, and the
  applicable external ports remain usable with the agreed original
  diagnostic cartridges. Unsupported modes and unsafe physical device
  combinations are clearly marked.

### P5 — Wider systems and physical handoff

- [ ] **RB-PART-14 · Apple II-style computer.** Select one model and
  original diagnostic boot image with the engine/app. Audit NMOS 6502,
  RAM/ROM decode, memory-video timing logic, keyboard input, speaker,
  display and one expansion-slot connector. Treat later variants and
  peripheral cards separately.
  **Done when** independent fixtures map the chosen CPU, video memory
  arbitration path and peripheral-slot selects/rails. A reversed slot,
  swapped select and incorrect video-memory interface are each detected.
  The BOM excludes vendor firmware and copied character-ROM artwork.

- [ ] **RB-PART-15 · Amiga 500 OCS.** Extend PART-12's 68000 work with
  selected Agnus, Denise, Paula and CIAs, chip-RAM arbitration, bus
  handshakes, video/audio, controller and storage connectors. Record
  physical package variants and carrier requirements. Add advanced
  peripherals only after their behavioral contract and source-license
  gate are established.
  **Done when** the BOM traces both byte strobes, DTACK and bus
  arbitration, DMA-visible memory, display/audio paths and CIA interrupt
  and I/O signals. A wrong byte lane or arbitration/interrupt assignment
  fails independent tests. Use only a permitted chipset implementation
  and original boot material in the permissive profile.

- [ ] **RB-PART-16 · Three construction levels and physical export.**
  For every enabled machine, supply a preassembled editable circuit
  BOM, an intermediate modular BOM and an advanced IC-oriented BOM
  where supported. Specify reusable modules and explicit abstraction
  boundaries. For selected actual hardware candidates, reconcile real
  package sourcing, breadboard span/pitch, breakout/FPGA pin mapping,
  voltage/level translation, clocking, decoupling and supported load
  before publishing a physical reference design.
  **Done when** every supported level has a versioned bill of materials
  and validated terminal maps, the consuming editor has the matching
  revisions and no undisclosed fixed-machine wiring, and a negative
  fixture fails on a wrong adapter orientation, unsupported pin or
  voltage-domain substitution. A physical-ready marker requires actual
  hardware evidence recorded separately; simulated tests alone never
  qualify a physical build.
