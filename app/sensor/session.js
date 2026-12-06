(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const consent = $("consent"), start = $("start"), stop = $("stop");
  const state = $("state"), status = $("sensorstatus"), result = $("result");
  const target = $("target"), bunny = $("bunny"), field = $("playfield");
  let sensor = null, poll = null, points = 0, active = false, finished = false;
  const maxPoints = 10;

  function playDoorbell() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      // A soft, friendly two-note "ding-dong", synthesized locally.
      [[659.25, 0], [523.25, 0.34]].forEach(([frequency, delay]) => {
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();
        const tone = ctx.createGain();
        osc.type = "sine";
        overtone.type = "sine";
        osc.frequency.setValueAtTime(frequency, now + delay);
        overtone.frequency.setValueAtTime(frequency * 2, now + delay);
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.16, now + delay + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.72);
        tone.gain.value = 0.18;
        osc.connect(gain);
        overtone.connect(tone);
        tone.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        overtone.start(now + delay);
        osc.stop(now + delay + 0.75);
        overtone.stop(now + delay + 0.75);
      });
      window.setTimeout(() => ctx.close().catch(() => {}), 1400);
    } catch (_) {
      // Sound is decorative; the game remains usable if audio is unavailable.
    }
  }

  function placeTarget() {
    const maxX = Math.max(0, field.clientWidth - 68);
    const maxY = Math.max(0, field.clientHeight - 68);
    target.style.left = Math.round(Math.random() * maxX) + "px";
    target.style.top = Math.round(Math.random() * maxY) + "px";
    target.textContent = ["⭐","🌟","💖","✨"][Math.floor(Math.random()*4)];
  }
  function moveBunny(dx, dy) {
    const x = Math.max(0, Math.min(field.clientWidth - 76, bunny.offsetLeft + dx));
    const y = Math.max(0, Math.min(field.clientHeight - 76, bunny.offsetTop + dy));
    bunny.style.left = x + "px"; bunny.style.top = y + "px"; bunny.style.transform = "none";
  }
  function collect() {
    if (!active || finished) return;
    points++;
    $("count").textContent = points + " / " + maxPoints + " ⭐";
    if (points >= maxPoints) {
      finished = true;
      $("gamecopy").textContent = "Wundervoll! Alle Sterne gesammelt. Du kannst weiterspielen oder beenden.";
      target.hidden = true;
    } else placeTarget();
  }
  target.addEventListener("click", collect);
  field.addEventListener("keydown", (event) => {
    if (!active) return;
    const k = event.key.toLowerCase();
    const map = {arrowleft:[-18,0],a:[-18,0],arrowright:[18,0],d:[18,0],arrowup:[0,-18],w:[0,-18],arrowdown:[0,18],s:[0,18]};
    if (map[k]) { event.preventDefault(); moveBunny(...map[k]); }
    if (k === " " || k === "enter") { event.preventDefault(); collect(); }
  });

  function showResult(proof, reading, automatic) {
    $("score").textContent = Math.round((proof.confidence || 0) * 100) + " / 100";
    $("classification").textContent = "Klassifikation: " + (proof.classification || "unbekannt") + (automatic ? " · automatisch bei Human Proof 100 angezeigt" : " · Session manuell beendet");
    $("details").textContent = JSON.stringify({
      classification: proof.classification ?? "insufficient_data",
      confidence: proof.confidence ?? null,
      sensoricReading: reading,
      limitations: [
        "Experimental statistical signal, not proof of real-world identity.",
        "No raw interaction events are sent to a server.",
        "No result is saved or exported by this prototype."
      ]
    }, null, 2);
    result.classList.add("visible");
    $("gamecopy").textContent = "Deine Messung ist abgeschlossen. Danke fürs Spielen! 💗";
    $("state").textContent = "Auswertung angezeigt.";
  }
  function endSession(automatic) {
    if (!sensor) return;
    if (poll) { clearInterval(poll); poll = null; }
    const proof = sensor.getHumanProof();
    const reading = sensor.getSensoricReading();
    sensor.destroy(); sensor = null; active = false;
    start.disabled = false; stop.disabled = true; consent.checked = false;
    status.textContent = "Sensor beendet";
    showResult(proof, reading, automatic);
  }
  start.addEventListener("click", () => {
    if (!consent.checked) { state.textContent = "Bitte zuerst der lokalen Messung zustimmen."; return; }
    if (sensor) return;
    points = 0; finished = false; active = true; target.hidden = false;
    playDoorbell();
    $("count").textContent = "0 / " + maxPoints + " ⭐";
    $("gamecopy").textContent = "Sammle die Sterne mit Maus und Tastatur!";
    result.classList.remove("visible");
    sensor = new window.DatingDongSensor();
    sensor.observe(document);
    sensor.showSeal($("seal"));
    start.disabled = true; stop.disabled = false;
    status.textContent = "Sensor aktiv";
    state.textContent = "Session läuft. Spiele, bis Human Proof 100 erreicht oder du beendest.";
    placeTarget(); field.focus();
    poll = setInterval(() => {
      if (!sensor || !active) return;
      const proof = sensor.getHumanProof();
      if (Math.round((proof.confidence || 0) * 100) >= 100) endSession(true);
    }, 400);
  });
  stop.addEventListener("click", () => endSession(false));
  window.addEventListener("pagehide", () => {
    if (poll) clearInterval(poll);
    if (sensor) sensor.destroy();
    sensor = null;
  });
})();