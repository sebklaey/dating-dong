# Dating Dong app prototype

## Local sensor session

The first browser proof of concept is at `app/sensor/index.html`. It loads the bundled engine from `app/src/sensor/dating-dong-sensor.js`; it does not load an npm EDNA package or contact the EDNA service.

Run a static local server from the repository root:

    python3 -m http.server 8000

Then open:

    http://localhost:8000/app/sensor/

The page requires explicit consent before starting, processes interaction events in the browser tab, and displays the result only locally. Stopping the session destroys listeners and timers. The prototype does not save, export, or transmit the result.

This is an experimental proof of concept, not a production-ready identity or anti-fraud system. Browser sensor availability and result quality vary by device and interaction sample.
