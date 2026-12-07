// Mobile navigation toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}

// Interactive Expo Demo / FSM Stepper
const demoSteps = [
  {
    state: 'STATE: IDLE_LOAD',
    meta: 'STEP 01 / 07 • MECHANICAL HOPPER',
    title: 'Quick-Load Bicycle Deck Hopper',
    desc: 'The operator drops a standard shuffled Bicycle deck into the spring-tensioned feed hopper in under 10 seconds and powers on the 3S LiPo rail. The XMC4700 initializes USIC UART channels, CCU4 timers, and displays the startup prompt on the 20×4 LCD.',
    lcd: `====================
  GAMBLING ADC v1.0 
 LOAD BICYCLE DECK  
  PRESS [ENTER]     
====================`,
    telemetry: ['Flywheel PWM: 0%', 'RPi 5: STANDBY', 'PAM8302 SD: LOW (Muted)'],
    beam: { x2: 180, y2: 95, color: '#d4af37' },
    activeSeats: []
  },
  {
    state: 'STATE: MENU_CONFIG',
    meta: 'STEP 02 / 07 • 20×4 LCD UI & BUTTONS',
    title: 'Select Game & Player Count',
    desc: 'Using the debounced tactile pushbuttons (UP, DOWN, ENTER on P5.0/P5.2), players choose No-Limit Texas Hold’em (or Euchre) and configure 4 seats. All UI state updates stream over 9600 baud UART to the Newhaven NHD-0420D3Z display.',
    lcd: `====================
GAME: TEXAS HOLD'EM 
PLAYERS: 4 SEATS    
[ENTER] TO SCAN     
====================`,
    telemetry: ['LCD Baud: 9600 8N1', 'Debounce: 4×5ms', 'Game Mode: HOLDEM_NL'],
    beam: { x2: 180, y2: 95, color: '#38bdf8' },
    activeSeats: []
  },
  {
    state: 'STATE: PLAYER_SCAN',
    meta: 'STEP 03 / 07 • RASPBERRY PI 5 CV + LIDAR',
    title: '360° Startup Sweep & Polar Coordinate Lock',
    desc: 'The NEMA 17 turret sweeps across the table while the Raspberry Pi 5 runs face detection on the OV5647 camera and triggers the narrow-beam LIDAR-07-100W. Polar coordinates (angle, distance) for all 4 players are sent back over 115200 baud UART, and the RPi enters low-power sleep.',
    lcd: `====================
SCANNING TABLE...   
FOUND 4/4 PLAYERS   
RPI5 -> LOW POWER   
====================`,
    telemetry: ['UART: 115200 8N1', 'LIDAR Beam: ~2° IR', 'RPi 5: SLEEP (-3.85W)'],
    beam: { x2: 235, y2: 82, color: '#10b981' },
    activeSeats: ['seat1', 'seat2', 'seat3', 'seat4']
  },
  {
    state: 'STATE: DEAL_HOLE',
    meta: 'STEP 04 / 07 • VARIABLE-SPEED FLYWHEEL',
    title: 'Hole Cards Dealt at ≤ 0.375 s/Card',
    desc: 'Starting left of the dealer button, the turret indexes to each player’s stored angle and adjusts the 16 kHz CCU40 flywheel PWM duty cycle based on LIDAR distance—launching 2 hole cards per seat within the 30-inch landing zone.',
    lcd: `====================
DEALING HOLE CARDS  
TARGET: SEAT 3 (+21)
RATE: 0.34 s/card   
====================`,
    telemetry: ['CCU40 PWM: 16 kHz', 'Rate: 0.34 s/card', 'Accuracy: < 30 in'],
    beam: { x2: 235, y2: 82, color: '#d4af37' },
    activeSeats: ['seat3']
  },
  {
    state: 'STATE: JAM_RECOVERY',
    meta: 'STEP 05 / 07 • IR BREAK-BEAM INTERLOCK',
    title: 'Mid-Deal Jam Detection & Exact Resume',
    desc: 'Blocking the exit chute interrupts the IR break-beam sensor. The FSM immediately cuts flywheel PWM, flags the jam on the LCD without losing card count or seat index, and resumes dealing to the exact interrupted player once cleared.',
    lcd: `====================
! EXIT BEAM BLOCKED 
CLEAR CHUTE TO CONT 
NEXT: SEAT 4 (+55)  
====================`,
    telemetry: ['Break-Beam: BLOCKED', 'Flywheel PWM: 0%', 'State Preserved: P4'],
    beam: { x2: 305, y2: 145, color: '#ef4444' },
    activeSeats: ['seat4']
  },
  {
    state: 'STATE: COMMUNITY_RUNOUT',
    meta: 'STEP 06 / 07 • FLOP, TURN & RIVER',
    title: 'Button-Triggered Board Runouts',
    desc: 'Each press of the advance button deals the Flop (3 cards), Turn (1 card), and River (1 card) to the center board zone—plus native support for "running it" multiple times on all-in pots.',
    lcd: `====================
BOARD: FLOP DEALT   
[ENTER] -> TURN     
[UP]    -> RUN TWICE
====================`,
    telemetry: ['Cards Dealt: 11/52', 'Board Zone: 0° Center', 'Run-It-Twice: READY'],
    beam: { x2: 180, y2: 110, color: '#10b981' },
    activeSeats: ['seat1', 'seat2', 'seat3', 'seat4']
  },
  {
    state: 'STATE: IDLE_TAUNT',
    meta: 'STEP 07 / 07 • 12-BIT DAC DMA AUDIO',
    title: 'Idle Taunt Audio & Instant Switch to Euchre',
    desc: 'If players stall during betting, the XMC4700 wakes the PAM8302 amplifier (SD HIGH) and streams 16 kHz meme taunt clips via DAC0 DMA—then switches seamlessly to Euchre’s 3-2 / 2-3 dealing pattern for the next game.',
    lcd: `====================
HURRY UP & BET!     
[MODE] -> EUCHRE 4P 
BATTERY: 3.58 HRS   
====================`,
    telemetry: ['DAC0: 12-bit 16kHz', 'PAM8302 SD: HIGH', 'Next Game: EUCHRE'],
    beam: { x2: 55, y2: 145, color: '#a855f7' },
    activeSeats: ['seat1', 'seat2', 'seat3', 'seat4']
  }
];

const stepButtons = document.querySelectorAll('.step-btn');
const fsmBadge = document.getElementById('fsmBadge');
const lcdScreen = document.getElementById('lcdScreen');
const stepMeta = document.getElementById('stepMeta');
const stepTitle = document.getElementById('stepTitle');
const stepDesc = document.getElementById('stepDesc');
const stepTelemetry = document.getElementById('stepTelemetry');
const turretBeam = document.getElementById('turretBeam');

function renderDemoStep(index) {
  const s = demoSteps[index];
  if (!s) return;

  stepButtons.forEach((btn, i) => btn.classList.toggle('active', i === index));
  fsmBadge.textContent = s.state;
  lcdScreen.textContent = s.lcd;
  stepMeta.textContent = s.meta;
  stepTitle.textContent = s.title;
  stepDesc.textContent = s.desc;
  stepTelemetry.innerHTML = s.telemetry.map(t => `<span>${t}</span>`).join('');

  if (turretBeam) {
    turretBeam.setAttribute('x2', s.beam.x2);
    turretBeam.setAttribute('y2', s.beam.y2);
    turretBeam.setAttribute('stroke', s.beam.color);
  }

  ['seat1', 'seat2', 'seat3', 'seat4'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const circle = el.querySelector('circle');
    const isActive = s.activeSeats.includes(id);
    circle.setAttribute('stroke', isActive ? s.beam.color : '#64748b');
    circle.setAttribute('fill', isActive ? '#1e293b' : '#16212e');
  });
}

stepButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    renderDemoStep(Number(btn.dataset.step));
  });
});

// Pinout Table Filter
const pinoutFilters = document.querySelectorAll('#pinoutFilters .filter-chip');
const pinoutRows = document.querySelectorAll('#pinoutTable tbody tr');

pinoutFilters.forEach(chip => {
  chip.addEventListener('click', () => {
    pinoutFilters.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const filter = chip.dataset.filter;
    pinoutRows.forEach(row => {
      const match = filter === 'all' || row.dataset.cat === filter;
      row.classList.toggle('hidden-row', !match);
    });
  });
});

// Power Budget & Runtime Estimator
const gatePi = document.getElementById('gatePi');
const gateSteppers = document.getElementById('gateSteppers');
const gateFlywheel = document.getElementById('gateFlywheel');
const avgWattsOut = document.getElementById('avgWattsOut');
const runtimeOut = document.getElementById('runtimeOut');
const targetStatus = document.getElementById('targetStatus');

function updatePowerSim() {
  // Baseline continuous draw = 17.75 W; usable 3S 2200mAh LiPo energy (80%) = 19.536 Wh
  let watts = 17.75;
  if (gatePi && gatePi.checked) watts -= 3.85;
  if (gateSteppers && gateSteppers.checked) watts -= 5.80;
  if (gateFlywheel && gateFlywheel.checked) watts -= 2.65;

  const usableWh = 11.1 * 2.2 * 0.80;
  const hours = usableWh / watts;

  if (avgWattsOut) avgWattsOut.textContent = `${watts.toFixed(2)} W`;
  if (runtimeOut) {
    runtimeOut.textContent = `${hours.toFixed(2)} hrs`;
    runtimeOut.className = hours >= 3.0 ? 'readout-num mono emerald' : 'readout-num mono';
  }
  if (targetStatus) {
    if (hours >= 3.0) {
      targetStatus.className = 'target-status pass';
      targetStatus.textContent = 'PASS: Exceeds 3.0 hr EECS 373 Requirement';
    } else {
      targetStatus.className = 'target-status warn';
      targetStatus.textContent = 'BELOW 3.0 HR TARGET — Enable Power Gating Above';
    }
  }
}

[gatePi, gateSteppers, gateFlywheel].forEach(el => {
  if (el) el.addEventListener('change', updatePowerSim);
});
updatePowerSim();

// Media Gallery Filter
const mediaFilters = document.querySelectorAll('#mediaFilters .filter-chip');
const mediaCards = document.querySelectorAll('#mediaGrid .media-card');

mediaFilters.forEach(chip => {
  chip.addEventListener('click', () => {
    mediaFilters.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const type = chip.dataset.media;
    mediaCards.forEach(card => {
      const match = type === 'all' || card.dataset.type === type;
      card.classList.toggle('hidden-media', !match);
    });
  });
});

// Auto-size horizontal vs vertical media cards based on natural aspect ratio
mediaCards.forEach(card => {
  const video = card.querySelector('video');
  const img = card.querySelector('img');

  if (video) {
    const syncVideoAspect = () => {
      if (video.videoWidth && video.videoHeight) {
        card.classList.toggle('media-landscape', video.videoWidth > video.videoHeight);
      }
    };
    if (video.readyState >= 1) syncVideoAspect();
    video.addEventListener('loadedmetadata', syncVideoAspect);
  }

  if (img) {
    const syncImgAspect = () => {
      if (img.naturalWidth && img.naturalHeight) {
        card.classList.toggle('media-landscape', img.naturalWidth > img.naturalHeight);
      }
    };
    if (img.complete) syncImgAspect();
    img.addEventListener('load', syncImgAspect);
  }
});
