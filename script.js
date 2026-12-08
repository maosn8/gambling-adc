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
    clip: 'assets/media/demo/step1_align.mp4',
    clipLabel: 'BENCH FOOTAGE • STEP 01: ALIGN TURRET',
    beam: { x2: 180, y2: 95, color: '#d4af37' },
    activeSeats: []
  },
  {
    state: 'STATE_CONFIG',
    meta: 'STEP 02 / 08 • GAME + SEAT SELECTION',
    title: 'Select Game and Player Count',
    desc: 'state_config_run() prompts for Texas Hold’em (arrow cursor 0x7E) or Euchre using Up/Down/Middle on P5.0–P5.4, then calls select_num_players() to choose 2–22 seats for Hold’em (or locks 4 seats for Euchre).',
    lcd: `Select Game:        
\u2192Texas Hold'em      
 Euchre             
                    `,
    telemetry: ['UART: 57600 8N1', 'Debounce: 20 ms edge', 'Hold’em: 2–22 seats'],
    clip: 'assets/media/demo/step2_config.mp4',
    clipLabel: 'BENCH FOOTAGE • STEP 02: 20×4 LCD MENU',
    beam: { x2: 180, y2: 95, color: '#38bdf8' },
    activeSeats: []
  },
  {
    state: 'STATE_SCAN_FOLLOW',
    meta: 'STEP 03 / 08 • MEDIAPIPE CV + THUMBS-UP',
    title: '360° Sweep and Gesture Authentication',
    desc: 'STATE_SCAN_DELAY plays SOUND_NAME_FAH ("FAHHHHHH") via 8 kHz GPDMA0/DAC0, then enables the Raspberry Pi 5 camera (115200 8E1). MediaPipe FaceDetector centers each person (FAST/SLOW step delays) and waits up to 2 s in CONFIRM for a Thumbs-Up gesture to record the seat—or skips bystanders.',
    lcd: `Player 4 found!     
                    
                    
                    `,
    telemetry: ['RPi UART: 115200 8E1', 'Face Margin: ±10%', 'Auth: Thumb_Up (>5f)'],
    clip: 'assets/media/demo/step3_scan.mp4',
    clipLabel: 'BENCH FOOTAGE • STEP 03: CV + THUMBS-UP SCAN',
    beam: { x2: 235, y2: 82, color: '#10b981' },
    activeSeats: ['seat1', 'seat2', 'seat3']
  },
  {
    state: 'STATE_MISMATCH_IN_NUM_PLAYERS',
    meta: 'STEP 04 / 08 • RECOVERY + INTERPOLATION',
    title: 'Mismatch Check and Seat Interpolation',
    desc: 'After a full 360° CCW sweep, the turret returns to 0° and sets RPi enable=0 (LOWPOWER). If CV headcount differs from expected, the user picks Expected (STATE_COMPUTE_POSITIONS evenly spaces missing seats around seat 0) or CV found, then confirms in STATE_CONFIRM_NUM_PLAYERS ("Play with 4 players?").',
    lcd: `Num players mismatch
\u2192Expected: 4        
 CV found: 3        
Select 1 of above   `,
    telemetry: ['RPi 5: LOWPOWER (cam off)', 'Turret: 259 steps/rev', 'Next: CONFIRM_NUM'],
    clip: 'assets/media/demo/step4_confirm.mp4',
    clipLabel: 'BENCH FOOTAGE • STEP 04: CONFIRMATION',
    beam: { x2: 305, y2: 145, color: '#f59e0b' },
    activeSeats: ['seat1', 'seat2', 'seat3', 'seat4']
  },
  {
    state: 'STATE_READY → STATE_DEAL',
    meta: 'STEP 05 / 08 • HOPPER + FLYWHEEL LAUNCH',
    title: 'Load Deck and Deal Hole Cards',
    desc: 'STATE_READY prompts the operator to load a shuffled deck and press Middle. STATE_DEAL ("dealing") rotates to each final_positions[i], ramps the 16 kHz CCU40.CC42 flywheel (0.30 duty Hold’em, 0.50 Euchre), and strokes the 200-step feeder stepper 0°→170°→0° per card.',
    lcd: `Load deck and press 
middle button to    
continue.           
                    `,
    telemetry: ['CCU40.CC42: 16 kHz', 'Duty: 30% / 50%', 'Feeder: 0°→170°→0°'],
    clip: 'assets/media/demo/step5_deal.mp4',
    clipLabel: 'BENCH FOOTAGE • STEP 05: TURN & DEAL CLOSE-UP',
    beam: { x2: 235, y2: 82, color: '#d4af37' },
    activeSeats: ['seat3']
  },
  {
    state: 'STATE_IDLE',
    meta: 'STEP 06 / 08 • POST-DEAL BETTING PAUSE',
    title: 'Hold’em Street and Run-Twice Menu',
    desc: 'Once hole cards are dealt, the flywheel coasts to 0% and STATE_IDLE displays the live action menu: Up advances to the next hand (STATE_NEXT_HAND), Middle deals the 3-card Flop, Down enters run-it-multiple-times states, and Misdeal (P5.6) jumps straight to STATE_EJECT_DECK.',
    lcd: `Press up for nxt hnd
Press mid to flop   
Press down to run   
more than once      `,
    telemetry: ['Flywheel PWM: 0%', 'Misdeal P5.6: EJECT', 'Board Angle: 0°'],
    clip: 'assets/media/demo/step6_idle.mp4',
    clipLabel: 'BENCH FOOTAGE • STEP 06: HOLE CARDS & IDLE',
    beam: { x2: 180, y2: 110, color: '#10b981' },
    activeSeats: ['seat1', 'seat2', 'seat3', 'seat4']
  },
  {
    state: 'STATE_FLOP → TURN → RIVER',
    meta: 'STEP 07 / 08 • COMMUNITY BOARD RUNOUT',
    title: 'Button-Triggered Flop, Turn and River',
    desc: 'Each street repositions the turret to BOARD_ANGLE_DEG (0°) and fires community cards at 50% flywheel duty: deal_flop() shoots 3 cards and prompts for Turn; deal_turn() shoots 1 card and prompts for River; deal_river() shoots the 5th street and waits for Up to start the next hand.',
    lcd: `Press up for nxt hnd
Press middle to turn
Press down to turn  
more than once      `,
    telemetry: ['Flop: 3 cards @ 50%', 'Turn/River: 1 card', 'Board Target: 0°'],
    clip: 'assets/media/demo/step7_board.mp4',
    clipLabel: 'BENCH FOOTAGE • STEP 07: FLOP / TURN / RIVER',
    beam: { x2: 180, y2: 110, color: '#38bdf8' },
    activeSeats: ['seat1', 'seat2', 'seat3', 'seat4']
  },
  {
    state: 'STATE_EJECT_DECK',
    meta: 'STEP 08 / 08 • NEXT HAND + MISDEAL RESET',
    title: 'Deck Swap and Next-Hand Reset',
    desc: 'Triggered either after a completed hand (STATE_NEXT_HAND) or anytime the Misdeal button (P5.6) is pressed, STATE_EJECT_DECK pauses 3 s and instructs the operator to clear the card holder, then returns directly to STATE_READY for the next shuffled deck.',
    lcd: `Take deck out of the
holder and press    
middle to continue  
                    `,
    telemetry: ['Delay: 3000 ms', 'Mid Button: STATE_READY', 'Positions: Saved'],
    clip: 'assets/media/demo/step8_reset.mp4',
    clipLabel: 'BENCH FOOTAGE • STEP 08: NEXT HAND RESET',
    beam: { x2: 55, y2: 145, color: '#a855f7' },
    activeSeats: ['seat1', 'seat2', 'seat3', 'seat4']
  }
];

const stepButtons = document.querySelectorAll('.step-btn');
const runAllBtn = document.getElementById('runAllBtn');
const runStatus = document.getElementById('runStatus');
const fsmBadge = document.getElementById('fsmBadge');
const lcdScreen = document.getElementById('lcdScreen');
const stepMeta = document.getElementById('stepMeta');
const stepTitle = document.getElementById('stepTitle');
const stepDesc = document.getElementById('stepDesc');
const stepTelemetry = document.getElementById('stepTelemetry');
const turretGroup = document.getElementById('turretGroup');
const turretBeam = document.getElementById('turretBeam');
const fovCone = document.getElementById('fovCone');
const bystanderNode = document.getElementById('bystanderNode');
const boardZone = document.getElementById('boardZone');
const cardLayer = document.getElementById('cardLayer');
const radarHud = document.getElementById('radarHud');

const SVG_NS = 'http://www.w3.org/2000/svg';
const SEATS = [
  { id: 'seat1', x: 55, y: 145, angle: -68.2, label: '-68°', landX: 84, landY: 148 },
  { id: 'seat2', x: 125, y: 82, angle: -26.0, label: '-26°', landX: 135, landY: 105 },
  { id: 'seat3', x: 235, y: 82, angle: 26.0, label: '+26°', landX: 225, landY: 105 },
  { id: 'seat4', x: 305, y: 145, angle: 68.2, label: '+68°', landX: 276, landY: 148 }
];
const BOARD_SLOTS = [
  { x: 146, y: 122 },
  { x: 163, y: 122 },
  { x: 180, y: 122 },
  { x: 197, y: 122 },
  { x: 214, y: 122 }
];
const STEP_DURATIONS = [3.6, 3.2, 13.0, 5.6, 9.2, 2.8, 7.5, 4.2];

let activeStep = 0;
let stepStartMs = performance.now();
let isAutoPlaying = false;
let step4MatchMode = false;
let lastBadgeText = '';
let lastLcdText = '';

function lerp(a, b, t) {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * c;
}

function easeInOut(t) {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function makeCardEl(x, y, rotDeg, opacity = 1, goldBorder = false) {
  const rect = document.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('x', -5);
  rect.setAttribute('y', -7);
  rect.setAttribute('width', '10');
  rect.setAttribute('height', '14');
  rect.setAttribute('rx', '1.8');
  rect.setAttribute('fill', '#f8fafc');
  rect.setAttribute('stroke', goldBorder ? '#d4af37' : '#94a3b8');
  rect.setAttribute('stroke-width', '1');
  rect.setAttribute('opacity', String(opacity));
  rect.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)})`);
  return rect;
}

function setSeatVisual(index, stroke, fill, subText, dashed = false) {
  const seat = SEATS[index];
  const el = document.getElementById(seat.id);
  if (!el) return;
  const circle = el.querySelector('circle');
  const sub = el.querySelector('.seat-sub');
  if (circle) {
    circle.setAttribute('stroke', stroke);
    circle.setAttribute('fill', fill);
    circle.setAttribute('stroke-dasharray', dashed ? '4 3' : '');
  }
  if (sub && subText !== undefined) {
    sub.textContent = subText;
  }
}

function setLcdDisplay(badge, lcd) {
  if (fsmBadge && badge !== lastBadgeText) {
    fsmBadge.textContent = badge;
    lastBadgeText = badge;
  }
  if (lcdScreen && lcd !== lastLcdText) {
    lcdScreen.textContent = lcd;
    lastLcdText = lcd;
  }
}

function syncRunButtonUI() {
  if (runAllBtn) {
    runAllBtn.classList.toggle('playing', isAutoPlaying);
    runAllBtn.innerHTML = isAutoPlaying ? '&#9632; Stop Sequence' : '&#9654; Run Full Sequence';
  }
  if (runStatus) {
    runStatus.textContent = isAutoPlaying
      ? `Running Step ${activeStep + 1} / ${demoSteps.length} (${demoSteps[activeStep].state})`
      : 'Click any state or run the full FSM end-to-end';
  }
}

function stopAutoRun() {
  if (!isAutoPlaying) return;
  isAutoPlaying = false;
  syncRunButtonUI();
}

function getCurrentStepDuration() {
  if (activeStep === 3 && step4MatchMode) return 2.8;
  return STEP_DURATIONS[activeStep];
}

function renderDemoStep(index) {
  const s = demoSteps[index];
  if (!s) return;

  activeStep = index;
  stepStartMs = performance.now();
  step4MatchMode = (index === 3 && isAutoPlaying);

  stepButtons.forEach((btn, i) => btn.classList.toggle('active', i === index));

  if (step4MatchMode) {
    setLcdDisplay('STATE_CONFIRM_NUM_PLAYERS', `Play with 4 players?\n\u2192Y-let's run it!    \n N-change # players \n                    `);
    stepMeta.textContent = 'STEP 04 / 08 • 4/4 SEATS CONFIRMED';
    stepTitle.textContent = 'Confirm Detected Players (STATE_CONFIRM_NUM_PLAYERS)';
    stepDesc.textContent = 'Because CV found all 4 expected players, the FSM skips mismatch recovery, returns the turret to 0°, sets RPi enable=0 (LOWPOWER), copies raw_positions into final_positions, and asks the operator to confirm "Play with 4 players?".';
    stepTelemetry.innerHTML = ['CV Match: 4 / 4', 'RPi 5: LOWPOWER', 'Next: STATE_READY'].map(t => `<span>${t}</span>`).join('');
  } else {
    setLcdDisplay(s.state, s.lcd);
    stepMeta.textContent = s.meta;
    stepTitle.textContent = s.title;
    stepDesc.textContent = s.desc;
    stepTelemetry.innerHTML = s.telemetry.map(t => `<span>${t}</span>`).join('');
  }
  syncRunButtonUI();
}

function animateRadar(now) {
  let sec = Math.max(0, (now - stepStartMs) / 1000);

  if (isAutoPlaying && sec >= getCurrentStepDuration()) {
    if (activeStep < demoSteps.length - 1) {
      renderDemoStep(activeStep + 1);
      sec = 0;
    } else {
      isAutoPlaying = false;
      syncRunButtonUI();
      if (runStatus) runStatus.textContent = 'Full FSM run complete — click Run Full Sequence to replay';
    }
  }

  let angle = 0;
  let beamColor = '#d4af37';
  let beamOpacity = 0.75;
  let fovOpacity = 0;
  let bystanderOp = 0;
  let boardOp = 0.35;
  let hudText = 'TURRET: 0° | READY';
  let liveBadge = demoSteps[activeStep].state;
  let liveLcd = demoSteps[activeStep].lcd;

  if (cardLayer) cardLayer.replaceChildren();

  if (activeStep === 0) {
    // TURRET_ALIGN: stepped manual jog left/right then lock 0
    const cycle = sec % STEP_DURATIONS[0];
    const jogSteps = [-2, -4, -6, -4, -2, 0, 5, 10, 5, 0, 0, 0];
    const idx = Math.max(0, Math.min(jogSteps.length - 1, Math.floor((cycle / STEP_DURATIONS[0]) * jogSteps.length)));
    angle = jogSteps[idx];
    const posStr = String(angle).padEnd(6, ' ');
    liveBadge = 'TURRET_ALIGN';
    liveLcd = `Align turret        \nPos:${posStr} Step:1   \nUp:+ Down:- Mid:done\nMisdeal: step size  `;
    beamColor = '#d4af37';
    hudText = `ALIGN: ${angle >= 0 ? '+' : ''}${angle}° | ZERO=MID`;
    SEATS.forEach((s, i) => setSeatVisual(i, '#64748b', '#16212e', `${s.label} | WAIT`));
  } else if (activeStep === 1) {
    // STATE_CONFIG: Select Game -> Select # of Players
    const t = sec % STEP_DURATIONS[1];
    angle = 0;
    beamColor = '#38bdf8';
    beamOpacity = 0.4 + 0.25 * Math.sin(sec * 4);
    liveBadge = 'STATE_CONFIG';
    if (t < 1.6) {
      liveLcd = `Select Game:        \n\u2192Texas Hold'em      \n Euchre             \n                    `;
      hudText = 'CONFIG: HOLDEM';
    } else {
      liveLcd = `Select # of Players:\n 4                  \n                    \n                    `;
      hudText = 'CONFIG: 4 PLAYERS';
    }
    SEATS.forEach((s, i) => setSeatVisual(i, '#38bdf8', '#16212e', `${s.label} | SEAT ${i + 1}`));
  } else if (activeStep === 2) {
    // STATE_SCAN_DELAY -> STATE_SCAN_IDLE -> STATE_SCAN_FOLLOW starting at Player 1
    const t = sec % STEP_DURATIONS[2];
    let s1 = ['#64748b', '#16212e', '-68° | WAIT'];
    let s2 = ['#64748b', '#16212e', '-26° | WAIT'];
    let s3 = ['#64748b', '#16212e', '+26° | WAIT'];
    let s4 = ['#64748b', '#16212e', '+68° | WAIT'];

    if (t < 1.0) {
      angle = 0;
      beamColor = '#a855f7';
      fovOpacity = 0;
      bystanderOp = 0;
      liveBadge = 'STATE_SCAN_DELAY';
      liveLcd = `FAHHHHHH            \n                    \n                    \n                    `;
      hudText = 'AUDIO: SOUND_NAME_FAH';
    } else if (t < 2.0) {
      angle = lerp(0, -68.2, easeInOut((t - 1.0) / 1.0));
      beamColor = '#10b981';
      fovOpacity = 0.85;
      bystanderOp = 1;
      liveBadge = 'STATE_SCAN_IDLE';
      liveLcd = `Scanning players... \n                    \n                    \n                    `;
      hudText = `SCAN START: ${Math.round(angle)}°`;
    } else if (t < 3.3) {
      angle = -68.2;
      beamColor = '#10b981';
      fovOpacity = 0.9;
      bystanderOp = 1;
      s1 = ['#10b981', '#132a24', '-68° | THUMB 👍'];
      liveBadge = 'STATE_SCAN_FOLLOW';
      liveLcd = `Player 1 found!     \n                    \n                    \n                    `;
      hudText = 'P1 LOCKED (THUMB_UP)';
    } else if (t < 4.2) {
      angle = lerp(-68.2, -26.0, easeInOut((t - 3.3) / 0.9));
      beamColor = '#10b981';
      fovOpacity = 0.9;
      bystanderOp = 1;
      s1 = ['#10b981', '#132a24', '-68° | LOCKED'];
      liveBadge = 'STATE_SCAN_FOLLOW';
      liveLcd = `Scanning players... \n                    \n                    \n                    `;
      hudText = `SCANNING: ${Math.round(angle)}°`;
    } else if (t < 5.5) {
      angle = -26.0;
      beamColor = '#10b981';
      fovOpacity = 0.9;
      bystanderOp = 1;
      s1 = ['#10b981', '#132a24', '-68° | LOCKED'];
      s2 = ['#10b981', '#132a24', '-26° | THUMB 👍'];
      liveBadge = 'STATE_SCAN_FOLLOW';
      liveLcd = `Player 2 found!     \n                    \n                    \n                    `;
      hudText = 'P2 LOCKED (THUMB_UP)';
    } else if (t < 6.4) {
      angle = lerp(-26.0, 3.3, easeInOut((t - 5.5) / 0.9));
      beamColor = '#10b981';
      fovOpacity = 0.9;
      bystanderOp = 1;
      s1 = ['#10b981', '#132a24', '-68° | LOCKED'];
      s2 = ['#10b981', '#132a24', '-26° | LOCKED'];
      liveBadge = 'STATE_SCAN_FOLLOW';
      liveLcd = `Scanning players... \n                    \n                    \n                    `;
      hudText = 'SCANNING TABLE...';
    } else if (t < 7.4) {
      angle = 3.3;
      beamColor = '#f59e0b';
      fovOpacity = 0.9;
      bystanderOp = 1;
      s1 = ['#10b981', '#132a24', '-68° | LOCKED'];
      s2 = ['#10b981', '#132a24', '-26° | LOCKED'];
      liveBadge = 'STATE_SCAN_ADVANCE';
      liveLcd = `Skipping...         \n                    \n                    \n                    `;
      hudText = 'BYSTANDER: SKIPPING';
    } else if (t < 8.2) {
      angle = lerp(3.3, 26.0, easeInOut((t - 7.4) / 0.8));
      beamColor = '#10b981';
      fovOpacity = 0.9;
      bystanderOp = 1;
      s1 = ['#10b981', '#132a24', '-68° | LOCKED'];
      s2 = ['#10b981', '#132a24', '-26° | LOCKED'];
      liveBadge = 'STATE_SCAN_FOLLOW';
      liveLcd = `Scanning players... \n                    \n                    \n                    `;
      hudText = `SCANNING: +${Math.round(angle)}°`;
    } else if (t < 9.5) {
      angle = 26.0;
      beamColor = '#10b981';
      fovOpacity = 0.9;
      bystanderOp = 1;
      s1 = ['#10b981', '#132a24', '-68° | LOCKED'];
      s2 = ['#10b981', '#132a24', '-26° | LOCKED'];
      s3 = ['#10b981', '#132a24', '+26° | THUMB 👍'];
      liveBadge = 'STATE_SCAN_FOLLOW';
      liveLcd = `Player 3 found!     \n                    \n                    \n                    `;
      hudText = 'P3 LOCKED (THUMB_UP)';
    } else if (t < 10.4) {
      angle = lerp(26.0, 68.2, easeInOut((t - 9.5) / 0.9));
      beamColor = '#10b981';
      fovOpacity = 0.9;
      bystanderOp = 1;
      s1 = ['#10b981', '#132a24', '-68° | LOCKED'];
      s2 = ['#10b981', '#132a24', '-26° | LOCKED'];
      s3 = ['#10b981', '#132a24', '+26° | LOCKED'];
      liveBadge = 'STATE_SCAN_FOLLOW';
      liveLcd = `Scanning players... \n                    \n                    \n                    `;
      hudText = `SCANNING: +${Math.round(angle)}°`;
    } else if (t < 11.7) {
      angle = 68.2;
      beamColor = '#10b981';
      fovOpacity = 0.9;
      bystanderOp = 1;
      s1 = ['#10b981', '#132a24', '-68° | LOCKED'];
      s2 = ['#10b981', '#132a24', '-26° | LOCKED'];
      s3 = ['#10b981', '#132a24', '+26° | LOCKED'];
      s4 = ['#10b981', '#132a24', '+68° | THUMB 👍'];
      liveBadge = 'STATE_SCAN_FOLLOW';
      liveLcd = `Player 4 found!     \n                    \n                    \n                    `;
      hudText = 'P4 LOCKED (THUMB_UP)';
    } else {
      angle = lerp(68.2, 0, easeInOut((t - 11.7) / 1.3));
      beamColor = '#10b981';
      fovOpacity = lerp(0.9, 0, (t - 11.7) / 1.3);
      bystanderOp = 0;
      s1 = ['#10b981', '#132a24', '-68° | LOCKED'];
      s2 = ['#10b981', '#132a24', '-26° | LOCKED'];
      s3 = ['#10b981', '#132a24', '+26° | LOCKED'];
      s4 = ['#10b981', '#132a24', '+68° | LOCKED'];
      liveBadge = 'STATE_SCAN_FOLLOW';
      liveLcd = `Player 4 found!     \n                    \n                    \n                    `;
      hudText = 'SCAN DONE (4/4) -> 0°';
    }

    [s1, s2, s3, s4].forEach((cfg, idx) => setSeatVisual(idx, cfg[0], cfg[1], cfg[2]));
  } else if (activeStep === 3) {
    if (step4MatchMode) {
      // 4/4 matched path during full sequence -> STATE_CONFIRM_NUM_PLAYERS
      angle = 0;
      beamColor = '#10b981';
      beamOpacity = 0.45;
      SEATS.forEach((s, i) => setSeatVisual(i, '#10b981', '#132a24', `${s.label} | 4/4 OK`));
      liveBadge = 'STATE_CONFIRM_NUM_PLAYERS';
      liveLcd = `Play with 4 players?\n\u2192Y-let's run it!    \n N-change # players \n                    `;
      hudText = 'CONFIRM: 4/4 MATCHED';
    } else {
      // Standalone recovery demo: STATE_MISMATCH_IN_NUM_PLAYERS -> STATE_COMPUTE_POSITIONS -> STATE_CONFIRM_NUM_PLAYERS
      const t = sec % STEP_DURATIONS[3];
      [0, 1, 2].forEach(i => setSeatVisual(i, '#10b981', '#132a24', `${SEATS[i].label} | CV OK`));
      if (t < 1.8) {
        angle = 0;
        beamColor = '#f59e0b';
        const blink = Math.sin(t * 9) > 0;
        setSeatVisual(3, blink ? '#f59e0b' : '#ef4444', '#1f1615', '+68° | MISSED?', true);
        liveBadge = 'STATE_MISMATCH_IN_NUM_PLAYERS';
        liveLcd = `Num players mismatch\n\u2192Expected: 4        \n CV found: 3        \nSelect 1 of above   `;
        hudText = 'MISMATCH: CV 3 / EXP 4';
      } else if (t < 3.6) {
        angle = lerp(0, 68.2, easeInOut((t - 1.8) / 1.8));
        beamColor = '#f59e0b';
        setSeatVisual(3, '#f59e0b', '#221c12', '+68° | COMPUTING...', true);
        liveBadge = 'STATE_COMPUTE_POSITIONS';
        liveLcd = `Computing estimated \nplayer positions... \n                    \n                    `;
        hudText = 'COMPUTE_POSITIONS';
      } else {
        angle = lerp(68.2, 0, easeInOut((t - 3.6) / 1.2));
        beamColor = '#10b981';
        setSeatVisual(3, '#d4af37', '#1e241b', '+68° | INTERPOLATED', false);
        liveBadge = 'STATE_CONFIRM_NUM_PLAYERS';
        liveLcd = `Play with 4 players?\n\u2192Y-let's run it!    \n N-change # players \n                    `;
        hudText = 'CONFIRM: 4/4 READY';
      }
    }
  } else if (activeStep === 4) {
    // STATE_READY (0..1.2s) -> STATE_DEAL (1.2..9.2s): 2 rounds = 8 cards
    const t = sec % STEP_DURATIONS[4];
    if (t < 1.2) {
      angle = 0;
      beamColor = '#38bdf8';
      liveBadge = 'STATE_READY';
      liveLcd = `Load deck and press \nmiddle button to    \ncontinue.           \n                    `;
      hudText = 'READY: LOAD DECK';
      SEATS.forEach(s => setSeatVisual(SEATS.indexOf(s), '#38bdf8', '#16212e', `${s.label} | READY`));
    } else {
      const dealT = t - 1.2; // 0..8.0
      const slot = Math.floor(dealT / 1.0); // 0..7
      const sub = dealT - slot; // 0..1 within slot
      const targetSeatIdx = slot % 4;
      const prevSeatIdx = slot === 0 ? -1 : (slot - 1) % 4;
      const fromAngle = prevSeatIdx === -1 ? 0 : SEATS[prevSeatIdx].angle;
      const toAngle = SEATS[targetSeatIdx].angle;

      if (sub < 0.45) {
        angle = lerp(fromAngle, toAngle, easeInOut(sub / 0.45));
      } else {
        angle = toAngle;
      }

      beamColor = '#d4af37';
      liveBadge = 'STATE_DEAL';
      liveLcd = `dealing             \n                    \n                    \n                    `;
      hudText = `DEAL R${slot < 4 ? 1 : 2} -> P${targetSeatIdx + 1} (${SEATS[targetSeatIdx].label})`;

      SEATS.forEach((s, i) => {
        const isTarget = i === targetSeatIdx;
        setSeatVisual(i, isTarget ? '#d4af37' : '#10b981', isTarget ? '#222114' : '#132a24', `${s.label} | ${isTarget ? 'DEALING' : 'READY'}`);
        const landed = (i < targetSeatIdx ? 1 : 0) + (slot >= 4 ? (i < targetSeatIdx ? 1 : 0) : 0) + (slot >= 4 && i >= targetSeatIdx ? 1 : 0);
        for (let c = 0; c < landed; c++) {
          cardLayer.appendChild(makeCardEl(s.landX + c * 5, s.landY + c * 2, s.angle * 0.4 + c * 8, 0.95));
        }
      });

      if (sub >= 0.45 && sub < 0.95) {
        const flyP = easeInOut((sub - 0.45) / 0.5);
        const target = SEATS[targetSeatIdx];
        const rad = (toAngle * Math.PI) / 180;
        const startX = 180 + Math.sin(rad) * 28;
        const startY = 195 - Math.cos(rad) * 28;
        const cx = lerp(startX, target.landX, flyP);
        const cy = lerp(startY, target.landY, flyP);
        cardLayer.appendChild(makeCardEl(cx, cy, toAngle + flyP * 180, 1, true));
      }
    }
  } else if (activeStep === 5) {
    // STATE_IDLE: all 4 seats have 2 hole cards, turret coasts at 0°
    angle = 0;
    beamColor = '#10b981';
    beamOpacity = 0.22;
    boardOp = 0.7;
    liveBadge = 'STATE_IDLE';
    liveLcd = `Press up for nxt hnd\nPress mid to flop   \nPress down to run   \nmore than once      `;
    hudText = 'IDLE: HOLE CARDS DEALT';
    SEATS.forEach((s, i) => {
      setSeatVisual(i, '#10b981', '#132a24', `${s.label} | 2 CARDS`);
      for (let c = 0; c < 2; c++) {
        cardLayer.appendChild(makeCardEl(s.landX + c * 5, s.landY + c * 2, s.angle * 0.4 + c * 8, 0.95));
      }
    });
  } else if (activeStep === 6) {
    // STATE_FLOP -> TURN -> RIVER: turret aims at 0° board and updates LCD after each street
    const t = sec % STEP_DURATIONS[6];
    angle = 0;
    beamColor = '#38bdf8';
    boardOp = 1;
    SEATS.forEach((s, i) => {
      setSeatVisual(i, '#10b981', '#132a24', `${s.label} | IN HAND`);
      for (let c = 0; c < 2; c++) {
        cardLayer.appendChild(makeCardEl(s.landX + c * 5, s.landY + c * 2, s.angle * 0.4 + c * 8, 0.85));
      }
    });

    const fireTimes = [0.4, 1.0, 1.6, 2.8, 4.2];
    if (t < 2.6) {
      liveBadge = 'STATE_FLOP';
      liveLcd = `Press up for nxt hnd\nPress middle to turn\nPress down to turn  \nmore than once      `;
      hudText = 'BOARD 0°: DEALING FLOP (3)';
    } else if (t < 4.1) {
      liveBadge = 'STATE_TURN';
      liveLcd = `Press up for nxt hnd\nPress mid for river \nPress down to river \nmore than once      `;
      hudText = 'BOARD 0°: DEALING TURN (1)';
    } else {
      liveBadge = 'STATE_RIVER';
      liveLcd = `Press up for next   \nhand                \n                    \n                    `;
      hudText = t < 5.0 ? 'BOARD 0°: DEALING RIVER (1)' : 'BOARD COMPLETE (5)';
    }

    fireTimes.forEach((ft, idx) => {
      const slot = BOARD_SLOTS[idx];
      if (t >= ft + 0.45) {
        cardLayer.appendChild(makeCardEl(slot.x, slot.y, 0, 1, idx >= 3));
      } else if (t >= ft) {
        const flyP = easeInOut((t - ft) / 0.45);
        cardLayer.appendChild(makeCardEl(lerp(180, slot.x, flyP), lerp(168, slot.y, flyP), flyP * 180, 1, true));
      }
    });
  } else if (activeStep === 7) {
    // STATE_NEXT_HAND -> STATE_EJECT_DECK: cards clear out & turret resets to 0°
    const t = sec % STEP_DURATIONS[7];
    angle = 0;
    beamColor = '#a855f7';
    beamOpacity = 0.35;
    boardOp = 0.3;
    const fade = t < 1.8 ? Math.max(0, 1 - t / 1.8) : 0;
    if (t < 1.3) {
      liveBadge = 'STATE_NEXT_HAND';
      liveLcd = `in next hand state  \n                    \n                    \n                    `;
      hudText = 'NEXT HAND -> EJECT';
    } else {
      liveBadge = 'STATE_EJECT_DECK';
      liveLcd = `Take deck out of the\nholder and press    \nmiddle to continue  \n                    `;
      hudText = t < 2.2 ? 'CLEARING DECK...' : 'READY FOR NEW DECK';
    }
    SEATS.forEach((s, i) => {
      setSeatVisual(i, '#a855f7', '#16212e', `${s.label} | RESET`);
      if (fade > 0.05) {
        for (let c = 0; c < 2; c++) {
          cardLayer.appendChild(makeCardEl(s.landX + c * 5, s.landY + c * 2 - (1 - fade) * 18, s.angle * 0.4, fade));
        }
      }
    });
    if (fade > 0.05) {
      BOARD_SLOTS.forEach(slot => cardLayer.appendChild(makeCardEl(slot.x, slot.y - (1 - fade) * 18, 0, fade)));
    }
  }

  setLcdDisplay(liveBadge, liveLcd);
  if (turretGroup) turretGroup.setAttribute('transform', `translate(180, 195) rotate(${angle.toFixed(2)})`);
  if (turretBeam) {
    turretBeam.setAttribute('stroke', beamColor);
    turretBeam.setAttribute('opacity', String(beamOpacity));
  }
  if (fovCone) fovCone.setAttribute('opacity', String(fovOpacity));
  if (bystanderNode) bystanderNode.setAttribute('opacity', String(bystanderOp));
  if (boardZone) boardZone.setAttribute('opacity', String(boardOp));
  if (radarHud) {
    radarHud.textContent = hudText;
    radarHud.setAttribute('fill', beamColor);
  }

  requestAnimationFrame(animateRadar);
}

stepButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    stopAutoRun();
    renderDemoStep(Number(btn.dataset.step));
  });
});

if (runAllBtn) {
  runAllBtn.addEventListener('click', () => {
    if (isAutoPlaying) {
      stopAutoRun();
    } else {
      isAutoPlaying = true;
      renderDemoStep(0);
    }
  });
}

renderDemoStep(0);
requestAnimationFrame(animateRadar);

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
      targetStatus.textContent = `WALL-POWERED + GATED: -${savedWatts.toFixed(2)} W Idle Heat Reduction`;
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
