(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const scoreEl = document.getElementById("score");
  const levelEl = document.getElementById("level");
  const bestEl = document.getElementById("best");
  const comboEl = document.getElementById("combo");
  const soundBtn = document.getElementById("soundBtn");
  const powerBadges = document.getElementById("powerBadges");

  const startOverlay = document.getElementById("startOverlay");
  const overOverlay = document.getElementById("overOverlay");
  const startBtn = document.getElementById("startBtn");
  const restartBtn = document.getElementById("restartBtn");
  const finalScoreEl = document.getElementById("finalScore");
  const bestMessageEl = document.getElementById("bestMessage");

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let running = false;
  let lastTime = 0;
  let score = 0;
  let level = 1;
  let best = Number(localStorage.getItem("kibirkstis_best") || 0);
  let combo = 1;
  let comboTimer = 0;
  let spawnTimer = 0;
  let shake = 0;
  let soundOn = true;
  let audioCtx = null;

  const powerups = {
    shield: false,
    doubleTimer: 0,
    slowTimer: 0
  };

  const player = {
    x: 0,
    y: 0,
    targetX: 0,
    r: 18,
    speed: 520
  };

  const keys = { left: false, right: false };
  let items = [];
  let particles = [];
  let stars = [];

  bestEl.textContent = best;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    player.y = height - Math.max(64, height * 0.12);
    if (!running) {
      player.x = width / 2;
      player.targetX = width / 2;
    } else {
      player.x = clamp(player.x, player.r + 8, width - player.r - 8);
      player.targetX = clamp(player.targetX, player.r + 8, width - player.r - 8);
    }

    stars = Array.from({ length: 55 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.5,
      s: Math.random() * 24 + 10
    }));
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function beep(freq, duration = 0.09, type = "sine", vol = 0.08) {
    if (!soundOn) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Ignoruojame, jei naršyklė blokuoja garsą
    }
  }

  function burst(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 180;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        r: 2 + Math.random() * 3,
        color
      });
    }
  }

  function spawnItem() {
    const roll = Math.random();
    let type = "crystal";
    if (roll < 0.38 + Math.min(level * 0.025, 0.2)) {
      type = "meteor";
    } else if (roll > 0.96) {
      type = "slow";
    } else if (roll > 0.91) {
      type = "double";
    } else if (roll > 0.86) {
      type = "shield";
    }

    const r = type === "meteor" ? 16 + Math.random() * 12 : 12 + Math.random() * 4;
    const baseSpeed = 160 + level * 26 + Math.random() * 75;

    items.push({
      type,
      x: r + Math.random() * (width - r * 2),
      y: -r - 10,
      r,
      vy: baseSpeed,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 4
    });
  }

  function updateBadges() {
    const tags = [];
    if (powerups.shield) tags.push(`<span class="badge" style="border-color:#34d399;color:#34d399">Skydas aktyvus</span>`);
    if (powerups.doubleTimer > 0) tags.push(`<span class="badge" style="border-color:#fbbf24;color:#fbbf24">2x: ${powerups.doubleTimer.toFixed(1)}s</span>`);
    if (powerups.slowTimer > 0) tags.push(`<span class="badge" style="border-color:#a78bfa;color:#a78bfa">Lėtas laikas: ${powerups.slowTimer.toFixed(1)}s</span>`);
    powerBadges.innerHTML = tags.join("");
  }

  function resetGame() {
    score = 0;
    level = 1;
    combo = 1;
    comboTimer = 0;
    spawnTimer = 0;
    shake = 0;
    items = [];
    particles = [];
    powerups.shield = false;
    powerups.doubleTimer = 0;
    powerups.slowTimer = 0;
    player.x = width / 2;
    player.targetX = width / 2;

    scoreEl.textContent = "0";
    levelEl.textContent = "1";
    comboEl.textContent = "x1";
    updateBadges();
  }

  function startGame() {
    resetGame();
    running = true;
    startOverlay.classList.add("hidden");
    overOverlay.classList.add("hidden");
    lastTime = performance.now();
    beep(520, 0.1, "triangle", 0.09);
    requestAnimationFrame(loop);
  }

  function endGame() {
    running = false;
    shake = 14;
    beep(140, 0.35, "sawtooth", 0.1);
    finalScoreEl.textContent = score;
    if (score > best) {
      best = score;
      localStorage.setItem("kibirkstis_best", String(best));
      bestEl.textContent = best;
      bestMessageEl.textContent = "Naujas rekordas!";
    } else {
      bestMessageEl.textContent = `Geriausias rezultatas: ${best}`;
    }
    overOverlay.classList.remove("hidden");
  }

  function update(dt) {
    // Žaidėjo judėjimas
    if (keys.left) player.targetX -= player.speed * dt;
    if (keys.right) player.targetX += player.speed * dt;
    player.targetX = clamp(player.targetX, player.r + 8, width - player.r - 8);
    player.x += (player.targetX - player.x) * Math.min(1, dt * 16);

    // Bonusų laikmačiai
    if (powerups.doubleTimer > 0) powerups.doubleTimer = Math.max(0, powerups.doubleTimer - dt);
    if (powerups.slowTimer > 0) powerups.slowTimer = Math.max(0, powerups.slowTimer - dt);
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        combo = 1;
        comboEl.textContent = "x1";
      }
    }
    updateBadges();

    const timeScale = powerups.slowTimer > 0 ? 0.55 : 1;

    // Fono žvaigždės
    for (const st of stars) {
      st.y += st.s * dt * timeScale;
      if (st.y > height + 4) {
        st.y = -4;
        st.x = Math.random() * width;
      }
    }

    // Objektų atsiradimas
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnItem();
      spawnTimer = Math.max(0.24, 0.72 - level * 0.045);
    }

    // Susidūrimai ir judėjimas
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt * timeScale;
      it.rot += it.vrot * dt;

      const dx = it.x - player.x;
      const dy = it.y - player.y;
      const dist = Math.hypot(dx, dy);

      if (dist < it.r + player.r) {
        if (it.type === "crystal") {
          const mult = powerups.doubleTimer > 0 ? 2 : 1;
          score += 10 * combo * mult;
          combo = Math.min(5, combo + 1);
          comboTimer = 2.6;
          level = 1 + Math.floor(score / 180);
          scoreEl.textContent = score;
          levelEl.textContent = level;
          comboEl.textContent = `x${combo}`;
          burst(it.x, it.y, "#38bdf8", 12);
          beep(480 + combo * 75, 0.08, "triangle", 0.08);
        } else if (it.type === "shield") {
          powerups.shield = true;
          burst(it.x, it.y, "#34d399", 16);
          beep(680, 0.14, "sine", 0.09);
        } else if (it.type === "double") {
          powerups.doubleTimer = 7;
          burst(it.x, it.y, "#fbbf24", 16);
          beep(760, 0.14, "sine", 0.09);
        } else if (it.type === "slow") {
          powerups.slowTimer = 6;
          burst(it.x, it.y, "#a78bfa", 16);
          beep(360, 0.18, "sine", 0.09);
        } else if (it.type === "meteor") {
          if (powerups.shield) {
            powerups.shield = false;
            shake = 8;
            burst(it.x, it.y, "#34d399", 20);
            beep(260, 0.18, "square", 0.07);
          } else {
            burst(player.x, player.y, "#fb7185", 26);
            items.splice(i, 1);
            endGame();
            return;
          }
        }
        items.splice(i, 1);
        continue;
      }

      if (it.y > height + it.r + 20) {
        items.splice(i, 1);
      }
    }

    // Dalelės
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    if (shake > 0) shake = Math.max(0, shake - dt * 28);
  }

  function draw() {
    ctx.save();
    if (shake > 0) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }

    ctx.clearRect(0, 0, width, height);

    // Žvaigždės
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    for (const st of stars) {
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Objektai
    for (const it of items) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);

      if (it.type === "crystal") {
        ctx.fillStyle = "#38bdf8";
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(0, -it.r);
        ctx.lineTo(it.r * 0.78, 0);
        ctx.lineTo(0, it.r);
        ctx.lineTo(-it.r * 0.78, 0);
        ctx.closePath();
        ctx.fill();
      } else if (it.type === "meteor") {
        ctx.fillStyle = "#fb7185";
        ctx.shadowColor = "#fb7185";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        for (let k = 0; k < 7; k++) {
          const a = (Math.PI * 2 * k) / 7;
          const rad = it.r * (k % 2 === 0 ? 1 : 0.78);
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        const col = it.type === "shield" ? "#34d399" : it.type === "double" ? "#fbbf24" : "#a78bfa";
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(0, 0, it.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#0c1020";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(it.type === "shield" ? "S" : it.type === "double" ? "2x" : "L", 0, 1);
      }
      ctx.restore();
    }

    // Dalelės
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Žaidėjas („Kibirkštis“)
    ctx.save();
    ctx.translate(player.x, player.y);
    if (powerups.shield) {
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, player.r + 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(0, 0, player.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, 0, player.r * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // Valdymas pele ir pirštu
  function movePointer(clientX) {
    const rect = canvas.getBoundingClientRect();
    player.targetX = clientX - rect.left;
  }

  canvas.addEventListener("pointerdown", (e) => movePointer(e.clientX));
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" || e.buttons > 0) movePointer(e.clientX);
  });
  canvas.addEventListener("touchmove", (e) => {
    if (e.touches[0]) movePointer(e.touches[0].clientX);
  }, { passive: true });

  // Valdymas klaviatūra
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = true;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = true;
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = false;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = false;
  });

  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? "🔊" : "🔇";
  });

  startBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);
  window.addEventListener("resize", resize);

  resize();
  draw();
})();