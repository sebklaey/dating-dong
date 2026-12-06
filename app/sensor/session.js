(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const consent = $("consent"), exportConsent = $("exportConsent"), start = $("start"), stop = $("stop");
  const state = $("state"), result = $("result"), bell = $("bell");
  const door = $("door"), person = $("person"), sceneTitle = $("sceneTitle");
  const sceneCopy = $("sceneCopy"), scene = document.querySelector(".scene");
  let sensor = null, poll = null, active = false, doorOpened = false;
  let points = 0, heart = null, keyMoves = 0;

  function selected(name) {
    const choice = document.querySelector('input[name="' + name + '"]:checked');
    return choice ? choice.value : "";
  }

  function playDoorbell() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [[659.25, 0], [523.25, 0.34]].forEach(([frequency, delay]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(frequency, now + delay);
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.13, now + delay + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.72);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + delay); osc.stop(now + delay + 0.75);
      });
      window.setTimeout(() => ctx.close().catch(() => {}), 1400);
    } catch (_) {}
  }

  function personFor(preference) {
    const choices = {
      "Mann": [{emoji:"🧔🏻", greeting:"Hallo! Schön, dass du da bist."},{emoji:"👨🏽‍🦱",greeting:"Hey! Was für eine schöne Überraschung."}],
      "Frau": [{emoji:"👩🏻‍🦰",greeting:"Hallo! Ich freue mich, dich zu sehen."},{emoji:"👩🏽",greeting:"Hey! Komm doch näher."}],
      "Non-binär": [{emoji:"🧑🏻‍🎤",greeting:"Hallo! Schön, dich kennenzulernen."},{emoji:"🧑🏽",greeting:"Hey! Das ist ein schöner Moment."}],
      "Offen für alle": [
        {emoji:"🧔🏻",greeting:"Hallo! Schön, dass du da bist."},
        {emoji:"👩🏻‍🦰",greeting:"Hallo! Ich freue mich, dich zu sehen."},
        {emoji:"🧑🏻‍🎤",greeting:"Hallo! Schön, dich kennenzulernen."}
      ]
    };
    const list = choices[preference] || choices["Offen für alle"];
    return list[Math.floor(Math.random() * list.length)];
  }

  function moveHeart() {
    if (!heart || !active) return;
    const bounds = scene.getBoundingClientRect();
    const maxX = Math.max(12, bounds.width - 72);
    const maxY = Math.max(130, bounds.height - 80);
    heart.style.left = Math.round(12 + Math.random() * (maxX - 12)) + "px";
    heart.style.top = Math.round(115 + Math.random() * (maxY - 115)) + "px";
  }

  function collectHeart() {
    if (!active || !doorOpened || !heart) return;
    points++;
    $("count").textContent = points + " / 8 💗";
    if (points >= 8) {
      heart.remove(); heart = null;
      $("gameHint").textContent = "Wundervoll! Du hast alle Herzen gesammelt. Du kannst weiter interagieren oder die Session beenden.";
      sceneCopy.textContent = "Ein schöner Anfang. Danke für diesen kleinen Moment. 💗";
    } else {
      moveHeart();
      heart.textContent = points % 2 ? "💖" : "💗";
    }
  }

  function showResult(proof, reading, automatic, exportEnvelope) {
    const confidence = Number(proof.confidence || 0);
    $("score").textContent = Math.round(confidence * 100) + " / 100";
    $("classification").textContent = "Klassifikation: " + (proof.classification || "unbekannt") +
      (automatic ? " · automatisch bei gerundetem Human Proof 100 angezeigt" : " · Session manuell beendet");
    $("details").textContent = JSON.stringify({
      classification: proof.classification ?? "insufficient_data",
      confidence: proof.confidence ?? null,
      sensoricReading: reading,
      limitations: [
        "Experimental statistical signal, not proof of real-world identity.",
        "Raw interaction events remain in this browser session and are not included in the export.",
        exportEnvelope ? "An export object was prepared locally after explicit export and MCP consent; it was not transmitted." : "No export was created because separate export and MCP consent was not granted."
      ],
      export: exportEnvelope || null
    }, null, 2);
    result.classList.add("visible");
    state.textContent = exportEnvelope ? "Lokale Auswertung angezeigt. Export-Objekt vorbereitet, noch nicht übertragen." : "Die lokale Sensor-Auswertung wurde angezeigt.";
    $("gameHint").textContent = "Deine Messung ist abgeschlossen. Danke fürs Ausprobieren!";
  }

  function endSession(automatic) {
    if (!sensor) return;
    if (poll) { clearInterval(poll); poll = null; }
    const proof = sensor.getHumanProof();
    const reading = sensor.getSensoricReading();
    let exportEnvelope = null;
    if (exportConsent && exportConsent.checked) {
      try {
        const exported = sensor.exportReading();
        exportEnvelope = {
          spec: "dating-dong.sensor-evaluation.v1",
          session_id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "dd-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10),
          created_at: new Date().toISOString(),
          consent: exported.consent,
          proof: exported.proof,
          reading: exported.reading,
          context: exported.context
        };
      } catch (error) {
        state.textContent = "Der Export wurde nicht erstellt: " + error.message;
      }
    }
    sensor.destroy(); sensor = null; active = false;
    if (heart) { heart.remove(); heart = null; }
    stop.disabled = true; bell.disabled = true; consent.checked = false; if (exportConsent) exportConsent.checked = false;
    $("state").textContent = "Sensor beendet.";
    showResult(proof, reading, automatic, exportEnvelope);
  }

  start.addEventListener("click", () => {
    if (!selected("identity") || !selected("preference")) {
      state.textContent = "Bitte wähle aus, wie du dich beschreibst und wen du treffen möchtest.";
      return;
    }
    if (!consent.checked) {
      state.textContent = "Bitte stimme zuerst der lokalen Sensor-Messung zu.";
      return;
    }
    if (sensor) return;
    try {
      sensor = new window.DatingDongSensor();
      if (exportConsent && exportConsent.checked) {
        sensor.setConsent(true, { export: true, mcp: true });
      } else {
        sensor.setConsent(false, {});
      }
      sensor.observe(document);
      sensor.showSeal($("seal"));
    } catch (error) {
      sensor = null;
      state.textContent = "Die Sensor-Engine konnte nicht gestartet werden. Bitte lade die Seite neu.";
      return;
    }
    active = true; doorOpened = false; points = 0; keyMoves = 0;
    $("count").textContent = "0 / 8 💗";
    result.classList.remove("visible");
    start.disabled = true; stop.disabled = false; bell.disabled = false;
    state.textContent = "Sensor aktiv. Jetzt kannst du an der Tür klingeln.";
    $("gameHint").textContent = "Bewege die Maus und spiele mit den Herzen. Tastatur: Pfeiltasten, WASD oder Leertaste.";
    poll = setInterval(() => {
      if (!sensor || !active) return;
      const proof = sensor.getHumanProof();
      if (Math.round((proof.confidence || 0) * 100) >= 100) endSession(true);
    }, 400);
  });

  bell.addEventListener("click", () => {
    if (!active || doorOpened) return;
    playDoorbell();
    bell.disabled = true;
    sceneCopy.textContent = "Ding Dong … jemand kommt!";
    state.textContent = "Die Klingel ertönt. Die Tür öffnet sich …";
    window.setTimeout(() => {
      if (!active) return;
      door.classList.add("open");
      const match = personFor(selected("preference"));
      person.textContent = match.emoji;
      person.classList.add("visible");
      sceneTitle.textContent = "Da bist du ja! 💗";
      sceneCopy.textContent = match.greeting;
      doorOpened = true;
      heart = document.createElement("button");
      heart.type = "button"; heart.className = "heart";
      heart.setAttribute("aria-label", "Herz einsammeln");
      heart.textContent = "💗";
      heart.addEventListener("click", collectHeart);
      scene.appendChild(heart);
      moveHeart();
      bell.textContent = "💞 Begegnung läuft";
      bell.disabled = true;
      state.textContent = "Begegnung gestartet. Sammle die Herzen mit einem Klick oder der Leertaste.";
    }, 650);
  });

  document.addEventListener("keydown", (event) => {
    if (!active || !doorOpened) return;
    const key = event.key.toLowerCase();
    if (["arrowleft","arrowright","arrowup","arrowdown","a","d","w","s"].includes(key)) {
      keyMoves++;
      $("gameHint").textContent = "Schön! Du bewegst dich durch die Begegnung. Drücke Leertaste oder Enter, um ein Herz zu sammeln.";
    }
    if (key === " " || key === "enter") {
      event.preventDefault();
      collectHeart();
    }
  });

  stop.addEventListener("click", () => endSession(false));
  window.addEventListener("pagehide", () => {
    if (poll) clearInterval(poll);
    if (sensor) sensor.destroy();
    sensor = null;
  });
})();