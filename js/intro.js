// ============================================================
//  INTRO CANVAS ANIMATION
// ============================================================
(function () {
  const canvas = document.getElementById("intro-canvas");
  const ctx = canvas.getContext("2d");
  let W,
    H,
    raf,
    phase = "drop",
    phaseT = 0;
  let coils = [],
    dust = [],
    done = false;

  // Colors
  const BLUE = "#155ad1";
  const ORANGE = "#f7973a";
  const STEEL = "#b8c8e0";
  const DARK = "#0b1220";

  function resize() {
    W = canvas.width = canvas.offsetWidth || window.innerWidth;
    H = canvas.height = canvas.offsetHeight || window.innerHeight;
  }

  // ---- SVG-like drawing helpers ----
  function drawRoundRect(x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // ---- CONTAINER TRUCK ----
  function drawTruck(x, y, w) {
    const h = w * 0.38;
    const cabW = w * 0.26;
    const cabH = h * 0.72;

    // Trailer
    drawRoundRect(x, y, w - cabW, h, 6, "#1e3a5f", "#2560b0");

    // Trailer side panel stripe
    ctx.fillStyle = BLUE;
    ctx.fillRect(x + 10, y + h * 0.15, w - cabW - 20, h * 0.08);
    ctx.fillRect(x + 10, y + h * 0.82, w - cabW - 20, h * 0.08);

    // Nam Kim text on trailer
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = `bold ${w * 0.065}px Barlow Condensed, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("TÔN NAM KIM", x + (w - cabW) / 2, y + h * 0.6);

    // Cab
    const cabX = x + w - cabW;
    drawRoundRect(cabX, y + (h - cabH), cabW, cabH, 5, BLUE, "#1040aa");

    // Windshield
    ctx.fillStyle = "rgba(180,220,255,0.35)";
    ctx.beginPath();
    ctx.roundRect(
      cabX + cabW * 0.12,
      y + (h - cabH) + cabH * 0.1,
      cabW * 0.76,
      cabH * 0.42,
      3,
    );
    ctx.fill();

    // Orange stripe on cab
    ctx.fillStyle = ORANGE;
    ctx.fillRect(cabX, y + (h - cabH) + cabH * 0.65, cabW, cabH * 0.1);

    // Wheels
    const wheelR = h * 0.2;
    const wheelY = y + h + wheelR * 0.4;
    const wheelXs = [
      x + w * 0.1,
      x + w * 0.3,
      x + w * 0.5,
      x + w - cabW * 0.38,
    ];
    wheelXs.forEach((wx) => {
      // shadow
      ctx.beginPath();
      ctx.ellipse(
        wx,
        wheelY + wheelR * 0.9,
        wheelR * 1.1,
        wheelR * 0.25,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fill();
      // tire
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelR, 0, Math.PI * 2);
      ctx.fillStyle = "#1a1a2e";
      ctx.fill();
      ctx.strokeStyle = "#333";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // rim
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelR * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = "#8aa0c0";
      ctx.fill();
      // hub
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelR * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = "#c0d0e0";
      ctx.fill();
    });
  }

  // ---- COIL (steel roll) ----
  function drawCoil(x, y, r, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;

    // Shadow
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.9, r * 1.1, r * 0.25, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.fill();

    // Outer ring
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = STEEL;
    ctx.fill();

    // Concentric rings (rolled steel look)
    for (let i = 1; i <= 5; i++) {
      ctx.beginPath();
      ctx.arc(x, y, r * (1 - i * 0.14), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(100,140,180,${0.5 - i * 0.05})`;
      ctx.lineWidth = r * 0.06;
      ctx.stroke();
    }

    // Center hole
    ctx.beginPath();
    ctx.arc(x, y, r * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = "#0b1220";
    ctx.fill();

    // Highlight
    ctx.beginPath();
    ctx.arc(x - r * 0.28, y - r * 0.28, r * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fill();

    ctx.restore();
  }

  // ---- DUST PARTICLES ----
  function spawnDust(x, y, count) {
    for (let i = 0; i < count; i++) {
      dust.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 4,
        vy: -(Math.random() * 3 + 1),
        r: Math.random() * 4 + 1,
        life: 1,
        color: Math.random() > 0.5 ? ORANGE : STEEL,
      });
    }
  }

  function updateDust() {
    dust = dust.filter((d) => d.life > 0);
    dust.forEach((d) => {
      d.x += d.vx;
      d.y += d.vy;
      d.vy += 0.12;
      d.life -= 0.025;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = d.color;
      ctx.globalAlpha = d.life * 0.6;
      ctx.fill();
      ctx.globalAlpha = 1;
    });
  }

  // ---- SCENE SETUP ----
  const truckW = () => Math.min(W * 0.82, 480);
  const truckH = () => truckW() * 0.38;
  const truckX = () => (W - truckW()) / 2;
  const truckY = () => H * 0.52;
  const trailerTop = () => truckY();
  const trailerRight = () => truckX() + truckW() * 0.74;

  // Drop positions on trailer (3 coils)
  function coilSlots() {
    const tw = truckW() * 0.7;
    const tx = truckX();
    const ty = trailerTop();
    const cr = truckH() * 0.28;
    return [
      { x: tx + tw * 0.18, y: ty - cr * 0.15, r: cr },
      { x: tx + tw * 0.44, y: ty - cr * 0.15, r: cr },
      { x: tx + tw * 0.7, y: ty - cr * 0.15, r: cr },
    ];
  }

  // Init coils – start above screen
  function initCoils() {
    coils = coilSlots().map((s, i) => ({
      ...s,
      sy: -s.r * 2 - i * 80, // start y (above screen)
      ey: s.y, // end y (on truck)
      cy: -s.r * 2 - i * 80, // current y
      landed: false,
      alpha: 1,
      delay: i * 18, // frame delay
    }));
    phase = "drop";
    phaseT = 0;
  }

  // ---- BACKGROUND ----
  function drawBg() {
    // Sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#060d1f");
    grad.addColorStop(0.6, "#0b1a38");
    grad.addColorStop(1, "#10203a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Road
    const roadY = truckY() + truckH() * 1.05;
    ctx.fillStyle = "#141e30";
    ctx.fillRect(0, roadY, W, H - roadY);

    // Road line
    ctx.setLineDash([W * 0.08, W * 0.06]);
    ctx.strokeStyle = "rgba(255,200,80,0.3)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, roadY + (H - roadY) * 0.45);
    ctx.lineTo(W, roadY + (H - roadY) * 0.45);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ground shadow under truck
    ctx.beginPath();
    ctx.ellipse(W / 2, roadY + 4, truckW() * 0.45, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fill();
  }

  // ---- CRANE ARM ----
  function drawCrane(coilX, coilY, coilR, progress) {
    // crane arm from top
    const armTopX = W * 0.5;
    const armTopY = 0;
    const armBotX = coilX;
    const armBotY = coilY - coilR - 4;

    // Cable
    ctx.strokeStyle = "rgba(255,200,80,0.7)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(armTopX, armTopY);
    ctx.lineTo(armBotX, armBotY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Hook
    ctx.strokeStyle = ORANGE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(armBotX, armBotY + 6, 6, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // ---- MAIN RENDER ----
  let frame = 0;
  function render() {
    raf = requestAnimationFrame(render);
    ctx.clearRect(0, 0, W, H);
    drawBg();

    const slots = coilSlots();
    const truckYv = truckY();
    const truckXv = truckX();
    const truckWv = truckW();

    // Draw truck (behind coils)
    drawTruck(truckXv, truckYv, truckWv);

    // ---- PHASE: DROP ----
    if (phase === "drop") {
      let allLanded = true;
      coils.forEach((c, i) => {
        if (frame < c.delay) {
          allLanded = false;
          return;
        }

        if (!c.landed) {
          allLanded = false;
          // Physics: accelerate down
          const t = frame - c.delay;
          const speed = 0.6 + t * 0.25;
          c.cy = Math.min(c.cy + speed, c.ey);
          if (c.cy >= c.ey) {
            c.cy = c.ey;
            c.landed = true;
            spawnDust(c.x, c.cy + c.r * 0.9, 14);
          }
          // Draw crane cable while falling
          drawCrane(c.x, c.cy, c.r, t);
        }
        drawCoil(c.x, c.cy, c.r, c.alpha);
      });

      if (allLanded) {
        phase = "hold";
        phaseT = 0;
        // Show logo
        document.getElementById("intro-logo").classList.add("show");
      }
    }

    // ---- PHASE: HOLD (coils sit on truck) ----
    else if (phase === "hold") {
      coils.forEach((c) => drawCoil(c.x, c.ey, c.r, 1));
      phaseT++;
      if (phaseT > 90) {
        // ~1.5s at 60fps
        phase = "fadeout";
        phaseT = 0;
      }
    }

    // ---- PHASE: FADE OUT ----
    else if (phase === "fadeout") {
      const progress = phaseT / 50;
      ctx.globalAlpha = Math.max(0, 1 - progress);
      coils.forEach((c) => drawCoil(c.x, c.ey, c.r, 1));
      ctx.globalAlpha = 1;
      phaseT++;
      if (phaseT > 50) {
        done = true;
        cancelAnimationFrame(raf);
        transitionToMain();
        return;
      }
    }

    updateDust();
    frame++;
  }

  function transitionToMain() {
    const intro = document.getElementById("intro");
    const main = document.getElementById("main");
    const fab = document.getElementById("fabVcard");
    intro.style.transition = "opacity 0.7s ease";
    intro.style.opacity = "0";
    main.style.display = "block";
    main.classList.add("show");
    fab.style.display = "flex";
    setTimeout(() => {
      intro.style.display = "none";
    }, 750);
  }

  // ---- INIT ----
  window.addEventListener("resize", () => {
    resize();
  });
  resize();
  initCoils();
  render();

  // Global skip
  window.skipIntro = function () {
    done = true;
    cancelAnimationFrame(raf);
    transitionToMain();
  };
})();

// Hide main and fab initially
document.getElementById("main").style.display = "none";
document.getElementById("fabVcard").style.display = "none";
