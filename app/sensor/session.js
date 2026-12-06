(() => {
  "use strict";
  const consent = document.getElementById("consent");
  const start = document.getElementById("start");
  const stop = document.getElementById("stop");
  const state = document.getElementById("state");
  const result = document.getElementById("result");
  let sensor = null;

  start.addEventListener("click", () => {
    if (!consent.checked) {
      state.textContent = "Please give consent before starting.";
      return;
    }
    if (sensor) return;
    sensor = new window.DatingDongSensor();
    sensor.observe(document);
    sensor.showSeal(document.getElementById("seal"));
    start.disabled = true;
    stop.disabled = false;
    state.textContent = "Local sensor session active. Nothing is being transmitted.";
    result.textContent = "Collecting local interaction signals…";
  });

  stop.addEventListener("click", () => {
    if (!sensor) return;
    const proof = sensor.getHumanProof();
    const reading = sensor.getSensoricReading();
    sensor.destroy();
    sensor = null;
    start.disabled = false;
    stop.disabled = true;
    consent.checked = false;
    state.textContent = "Session stopped. Sensor listeners and timers were cleared.";
    result.textContent = JSON.stringify({
      classification: proof.classification ?? "insufficient_data",
      confidence: typeof proof.confidence === "number" ? proof.confidence : null,
      sensoricReading: reading,
      limitations: [
        "Experimental statistical signal, not proof of real-world identity.",
        "No raw interaction events are sent to a server.",
        "No result is saved or exported by this prototype."
      ]
    }, null, 2);
  });

  window.addEventListener("pagehide", () => {
    if (sensor) sensor.destroy();
    sensor = null;
  });
})();
