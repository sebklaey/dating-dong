(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const consent = $("consent"), exportConsent = $("exportConsent"), start = $("start"), stop = $("stop");
  const state = $("state"), result = $("result"), bell = $("bell");
  const door = $("door"), person = $("person"), sceneTitle = $("sceneTitle");
  const sceneCopy = $("sceneCopy"), scene = document.querySelector(".scene");
  let sensor = null, active = false, doorOpened = false;
  let points = 0, heart = null, keyMoves = 0;


  // Browser-only validation for the Dating Dong sensor-evaluation.v1 envelope.
  // No network request or third-party validation library is used.
  function validateSensorEvaluationV1(data) {
    const errors = [];
    const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
    const isNumber = (value) => typeof value === "number" && Number.isFinite(value);
    const isNonNegative = (value) => isNumber(value) && value >= 0;
    const required = (object, keys, label) => {
      keys.forEach((key) => {
        if (!Object.prototype.hasOwnProperty.call(object, key)) errors.push(label + "." + key + " fehlt");
      });
    };

    if (!isObject(data)) return { valid: false, errors: ["Export ist kein Objekt"] };
    required(data, ["spec", "session_id", "created_at", "consent", "proof", "reading", "context"], "export");
    if (data.spec !== "dating-dong.sensor-evaluation.v1") errors.push("spec ist ungültig");
    if (typeof data.session_id !== "string" || !data.session_id.length || data.session_id.length > 128) errors.push("session_id ist ungültig");
    if (typeof data.created_at !== "string" || !Number.isFinite(Date.parse(data.created_at))) errors.push("created_at ist kein gültiges Datum");

    const c = data.consent;
    if (!isObject(c)) errors.push("consent muss ein Objekt sein");
    else {
      required(c, ["granted", "scope", "at"], "consent");
      if (c.granted !== true) errors.push("consent.granted muss true sein");
      if (!isObject(c.scope) || c.scope.export !== true || c.scope.mcp !== true) errors.push("consent.scope muss export und mcp bestätigen");
      if (!Number.isInteger(c.at) || c.at < 1) errors.push("consent.at muss ein positiver Zeitstempel sein");
      if (Object.keys(c).some((key) => !["granted", "scope", "at"].includes(key))) errors.push("consent enthält unbekannte Felder");
    }

    const p = data.proof;
    if (!isObject(p)) errors.push("proof muss ein Objekt sein");
    else {
      required(p, ["classification", "confidence"], "proof");
      if (typeof p.classification !== "string") errors.push("proof.classification muss Text sein");
      if (!(p.confidence === null || (isNumber(p.confidence) && p.confidence >= 0 && p.confidence <= 1))) errors.push("proof.confidence muss null oder zwischen 0 und 1 liegen");
      if (p.eventCount !== undefined && (!Number.isInteger(p.eventCount) || p.eventCount < 0)) errors.push("proof.eventCount ist ungültig");
      if (p.elapsed !== undefined && !isNonNegative(p.elapsed)) errors.push("proof.elapsed ist ungültig");
      if (p.signals !== undefined && !isObject(p.signals)) errors.push("proof.signals muss ein Objekt sein");
    }

    const r = data.reading;
    if (!isObject(r)) errors.push("reading muss ein Objekt sein");
    else {
      required(r, ["kind", "elapsed", "eventCount", "measurements", "samples"], "reading");
      if (r.kind !== "sensoric_reading") errors.push("reading.kind ist ungültig");
      if (!isNonNegative(r.elapsed)) errors.push("reading.elapsed ist ungültig");
      if (!Number.isInteger(r.eventCount) || r.eventCount < 0) errors.push("reading.eventCount ist ungültig");
      if (!isObject(r.measurements)) errors.push("reading.measurements muss ein Objekt sein");
      else {
        const numeric = ["meanGapMs", "medianGapMs", "longestGapMs", "pausesOver2s", "totalPauseMs", "longestPauseMs", "keysTyped", "corrections", "moveEvents", "scrollEvents", "touchEvents", "meanBurstLength"];
        const integerMeasurements = ["pausesOver2s", "keysTyped", "corrections", "moveEvents", "scrollEvents", "touchEvents"];
        numeric.forEach((key) => {
          const value = r.measurements[key];
          if (value !== undefined && (!isNonNegative(value) || (integerMeasurements.includes(key) && !Number.isInteger(value)))) errors.push("reading.measurements." + key + " ist ungültig");
        });
        if (r.measurements.hasGyro !== undefined && typeof r.measurements.hasGyro !== "boolean") errors.push("reading.measurements.hasGyro ist ungültig");
        const allowed = numeric.concat(["hasGyro"]);
        if (Object.keys(r.measurements).some((key) => !allowed.includes(key))) errors.push("reading.measurements enthält unbekannte Felder");
      }
      if (!isObject(r.samples)) errors.push("reading.samples muss ein Objekt sein");
      else Object.keys(r.samples).forEach((key) => {
        if (!Number.isInteger(r.samples[key]) || r.samples[key] < 0) errors.push("reading.samples." + key + " ist ungültig");
      });
      if (r.note !== undefined && typeof r.note !== "string") errors.push("reading.note muss Text sein");
      if (Object.keys(r).some((key) => !["kind", "elapsed", "eventCount", "measurements", "samples", "note"].includes(key))) errors.push("reading enthält unbekannte Felder");
    }

    const x = data.context;
    if (!isObject(x)) errors.push("context muss ein Objekt sein");
    else {
      required(x, ["kind", "generatedAt", "dataQuality", "sensoric", "interactionDynamics", "indicators", "limitations"], "context");
      if (x.kind !== "human_context") errors.push("context.kind ist ungültig");
      if (typeof x.generatedAt !== "string" || !Number.isFinite(Date.parse(x.generatedAt))) errors.push("context.generatedAt ist ungültig");
      ["dataQuality", "sensoric", "interactionDynamics"].forEach((key) => { if (!isObject(x[key])) errors.push("context." + key + " muss ein Objekt sein"); });
      if (!Array.isArray(x.indicators) || x.indicators.some((item) => !isObject(item))) errors.push("context.indicators ist ungültig");
      if (!Array.isArray(x.limitations) || x.limitations.some((item) => typeof item !== "string")) errors.push("context.limitations ist ungültig");
    }

    const allowedTop = ["spec", "session_id", "created_at", "consent", "proof", "reading", "context"];
    if (Object.keys(data).some((key) => !allowedTop.includes(key))) errors.push("Export enthält unbekannte Felder");
    return { valid: errors.length === 0, errors };
  }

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
      $("gameHint").textContent = "Wundervoll! Alle 8 Herzen sind gesammelt. Deine Session wird jetzt beendet.";
      sceneCopy.textContent = "Ein schöner Anfang. Danke für diesen kleinen Moment. 💗";
      endSession("completed");
    } else {
      moveHeart();
      heart.textContent = points % 2 ? "💖" : "💗";
    }
  }

  function showResult(proof, reading, endReason, exportEnvelope, validationErrors) {
    const confidence = Number(proof.confidence || 0);
    $("score").textContent = Math.round(confidence * 100) + " / 100";
    $("classification").textContent = "Klassifikation: " + (proof.classification || "unbekannt") +
      (endReason === "completed" ? " · automatisch nach 8 gesammelten Herzen beendet" : " · manuell beendet");
    $("details").textContent = JSON.stringify({
      classification: proof.classification ?? "insufficient_data",
      confidence: proof.confidence ?? null,
      sensoricReading: reading,
      limitations: [
        "Experimental statistical signal, not proof of real-world identity.",
        "Raw interaction events remain in this browser session and are not included in the export.",
        exportEnvelope ? "An export object was prepared locally after explicit export and MCP consent; it was not transmitted." : "No export was created because separate export and MCP consent was not granted."
      ],
      export: exportEnvelope || null,
      exportValidation: exportEnvelope ? { valid: true, errors: [] } : (validationErrors ? { valid: false, errors: validationErrors } : null)
    }, null, 2);
    result.classList.add("visible");
    state.textContent = validationErrors ? "Lokale Auswertung angezeigt. Schema-Prüfung fehlgeschlagen; Export wurde blockiert." : (exportEnvelope ? "Lokale Auswertung angezeigt. Export-Objekt vorbereitet, noch nicht übertragen." : "Die lokale Sensor-Auswertung wurde angezeigt.");
    $("gameHint").textContent = "Deine Messung ist abgeschlossen. Danke fürs Ausprobieren!";
  }

  function endSession(endReason) {
    if (!sensor) return;
    const proof = sensor.getHumanProof();
    const reading = sensor.getSensoricReading();
    let exportEnvelope = null, validationErrors = null;
    if (exportConsent && exportConsent.checked) {
      try {
        const exported = sensor.exportReading();
        const candidate = {
          spec: "dating-dong.sensor-evaluation.v1",
          session_id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "dd-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10),
          created_at: new Date().toISOString(),
          consent: exported.consent,
          proof: exported.proof,
          reading: exported.reading,
          context: exported.context
        };
        const validation = validateSensorEvaluationV1(candidate);
        if (validation.valid) {
          exportEnvelope = candidate;
        } else {
          validationErrors = validation.errors;
          state.textContent = "Die lokale Schema-Prüfung hat den Export gestoppt. Es wurde kein Export-Objekt freigegeben.";
        }
      } catch (error) {
        validationErrors = [error.message];
        state.textContent = "Der Export wurde nicht erstellt: " + error.message;
      }
    }
    sensor.destroy(); sensor = null; active = false;
    if (heart) { heart.remove(); heart = null; }
    stop.disabled = true; bell.disabled = true; consent.checked = false; if (exportConsent) exportConsent.checked = false;
    if (!validationErrors) $("state").textContent = "Sensor beendet.";
    showResult(proof, reading, endReason, exportEnvelope, validationErrors);
  }

  if (exportConsent) {
    exportConsent.addEventListener("change", () => {
      if (sensor) sensor.setConsent(exportConsent.checked, exportConsent.checked ? { export: true, mcp: true } : {});
    });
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

  stop.addEventListener("click", () => endSession("manual"));
  window.addEventListener("pagehide", () => {
    if (sensor) sensor.destroy();
    sensor = null;
  });
})();