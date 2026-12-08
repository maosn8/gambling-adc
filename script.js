// Mobile navigation toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}

// Interactive Expo Demo / FSM Stepper (aligned with main.c, fsm.c, deal.c, and player_scan.py)
const demoSteps = [
  {
    state: 'TURRET_ALIGN',
    meta: 'MAIN.C • STARTUP CALIBRATION',
    title: 'Manual Turret Zeroing (turret_align)',
    desc: 'Before entering the FSM, turret_align() in main.c lets the operator jog the turret CW/CCW using Up/Down and toggle 1-step or 10-step increments with Misdeal. Pressing Middle calls stepper_init() to lock position 0 as the board reference.',
    lcd: `Align turret        
Pos:0      Step:1   
Up:+ Down:- Mid:done
Misdeal: step size  `,
    telemetry: ['LCD: 57600 8N1 (P2.14)', 'Granularity: 1 / 10 steps', 'RPi 5: LOWPOWER'],
    beam: { x2: 180, y2: 95, color: '#d4af37' },
    activeSeats: []
  },
  {
    state: 'STATE_CONFIG',
    meta: 'STEP 02 / 08 • GAME & SEAT SELECTION',
    title: 'Select Game & Player Count',
    desc: 'state_config_run() prompts for Texas Hold’em (arrow cursor 0x7E) or Euchre using Up/Down/Middle on P5.0–P5.4, then calls select_num_players() to choose 2–22 seats for Hold’em (or locks 4 seats for Euchre).',
    lcd: `Select Game:        
\u2192Texas Hold'em      
 Euchre             
                    `,
    telemetry: ['UART: 57600 8N1', 'Debounce: 20 ms edge', 'Hold’em: 2–22 seats'],
    beam: { x2: 180, y2: 95, color: '#38bdf8' },
    activeSeats: []
  },
  {
    state: 'STATE_SCAN_FOLLOW',
    meta: 'STEP 03 / 08 • MEDIAPIPE CV + THUMBS-UP',
    title: '360° Sweep & Gesture Authentication',
    desc: 'STATE_SCAN_DELAY plays SOUND_NAME_FAH ("FAHHHHHH") via 8 kHz GPDMA0/DAC0, then enables the Raspberry Pi 5 camera (115200 8E1). MediaPipe FaceDetector centers each person (FAST/SLOW step delays) and waits up to 2 s in CONFIRM for a Thumbs-Up gesture to record the seat—or skips bystanders.',
    lcd: `Player 4 found!     
                    
                    
                    `,
    telemetry: ['RPi UART: 115200 8E1', 'Face Margin: ±10%', 'Auth: Thumb_Up (>5f)'],
    beam: { x2: 235, y2: 82, color: '#10b981' },
    activeSeats: ['seat1', 'seat2', 'seat3']
  },
  {
    state: 'STATE_MISMATCH_IN_NUM_PLAYERS',
    meta: 'STEP 04 / 08 • RECOVERY & INTERPOLATION',
    title: 'Mismatch Check & Seat Interpolation',
    desc: 'After a full 360° CCW sweep, the turret returns to 0° and sets RPi enable=0 (LOWPOWER). If CV headcount differs from expected, the user picks Expected (STATE_COMPUTE_POSITIONS evenly spaces missing seats around seat 0) or CV found, then confirms in STATE_CONFIRM_NUM_PLAYERS ("Play with 4 players?").',
    lcd: `Num players mismatch
\u2192Expected: 4        
 CV found: 3        
Select 1 of above   `,
    telemetry: ['RPi 5: LOWPOWER (cam off)', 'Turret: 259 steps/rev', 'Next: CONFIRM_NUM'],
    beam: { x2: 305, y2: 145, color: '#f59e0b' },
    activeSeats: ['seat1', 'seat2', 'seat3', 'seat4']
  },
  {
    state: 'STATE_READY → STATE_DEAL',
    meta: 'STEP 05 / 08 • HOPPER & FLYWHEEL LAUNCH',
    title: 'Load Deck & Deal Hole Cards',
    desc: 'STATE_READY prompts the operator to load a shuffled deck and press Middle. STATE_DEAL ("dealing") rotates to each final_positions[i], ramps the 16 kHz CCU40.CC42 flywheel (0.30 duty Hold’em, 0.50 Euchre), and strokes the 200-step feeder stepper 0°→170°→0° per card.',
    lcd: `Load deck and press 
middle button to    
continue.           
                    `,
    telemetry: ['CCU40.CC42: 16 kHz', 'Duty: 30% / 50%', 'Feeder: 0°→170°→0°'],
    beam: { x2: 235, y2: 82, color: '#d4af37' },
    activeSeats: ['seat3']
  },
  {
    state: 'STATE_IDLE',
    meta: 'STEP 06 / 08 • POST-DEAL BETTING PAUSE',
    title: 'Hold’em Street & Run-Twice Menu',
    desc: 'Once hole cards are dealt, the flywheel coasts to 0% and STATE_IDLE displays the live action menu: Up advances to the next hand (STATE_NEXT_HAND), Middle deals the 3-card Flop, Down enters run-it-multiple-times states, and Misdeal (P5.6) jumps straight to STATE_EJECT_DECK.',
    lcd: `Press up for nxt hnd
Press mid to flop   
Press down to run   
more than once      `,
    telemetry: ['Flywheel PWM: 0%', 'Misdeal P5.6: EJECT', 'Board Angle: 0°'],
    beam: { x2: 180, y2: 110, color: '#10b981' },
    activeSeats: ['seat1', 'seat2', 'seat3', 'seat4']
  },
  {
    state: 'STATE_FLOP → TURN → RIVER',
    meta: 'STEP 07 / 08 • COMMUNITY BOARD RUNOUT',
    title: 'Button-Triggered Flop, Turn & River',
    desc: 'Each street repositions the turret to BOARD_ANGLE_DEG (0°) and fires community cards at 50% flywheel duty: deal_flop() shoots 3 cards and prompts for Turn; deal_turn() shoots 1 card and prompts for River; deal_river() shoots the 5th street and waits for Up to start the next hand.',
    lcd: `Press up for nxt hnd
Press middle to turn
Press down to turn  
more than once      `,
    telemetry: ['Flop: 3 cards @ 50%', 'Turn/River: 1 card', 'Board Target: 0°'],
    beam: { x2: 180, y2: 110, color: '#38bdf8' },
    activeSeats: ['seat1', 'seat2', 'seat3', 'seat4']
  },
  {
    state: 'STATE_EJECT_DECK',
    meta: 'STEP 08 / 08 • NEXT HAND & MISDEAL RESET',
    title: 'Deck Swap & Next-Hand Reset',
    desc: 'Triggered either after a completed hand (STATE_NEXT_HAND) or anytime the Misdeal button (P5.6) is pressed, STATE_EJECT_DECK pauses 3 s and instructs the operator to clear the card holder, then returns directly to STATE_READY for the next shuffled deck.',
    lcd: `Take deck out of the
holder and press    
middle to continue  
                    `,
    telemetry: ['Delay: 3000 ms', 'Mid Button: STATE_READY', 'Positions: Saved'],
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

// Wall-Powered Rail Draw & Power-Gating Estimator
const gatePi = document.getElementById('gatePi');
const gateSteppers = document.getElementById('gateSteppers');
const gateFlywheel = document.getElementById('gateFlywheel');
const avgWattsOut = document.getElementById('avgWattsOut');
const runtimeOut = document.getElementById('runtimeOut');
const targetStatus = document.getElementById('targetStatus');

function updatePowerSim() {
  // Baseline continuous full load = 17.75 W on wall-powered DC rails
  const baseWatts = 17.75;
  let watts = baseWatts;
  if (gatePi && gatePi.checked) watts -= 3.85;
  if (gateSteppers && gateSteppers.checked) watts -= 5.80;
  if (gateFlywheel && gateFlywheel.checked) watts -= 2.65;

  const savedWatts = baseWatts - watts;
  const pctSaved = (savedWatts / baseWatts) * 100;

  if (avgWattsOut) avgWattsOut.textContent = `${watts.toFixed(2)} W`;
  if (runtimeOut) {
    runtimeOut.textContent = `${pctSaved.toFixed(1)}%`;
    runtimeOut.className = pctSaved >= 50.0 ? 'readout-num mono emerald' : 'readout-num mono';
  }
  if (targetStatus) {
    if (savedWatts > 0) {
      targetStatus.className = 'target-status pass';
      targetStatus.textContent = `WALL-POWERED & GATED: -${savedWatts.toFixed(2)} W Idle Heat Reduction`;
    } else {
      targetStatus.className = 'target-status warn';
      targetStatus.textContent = 'FULL CONTINUOUS LOAD — Enable Power Gating to Cut Idle Heat';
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
