/* Iván Cervantes — interacción del sitio */

(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Loader ---- */
  var loader = document.getElementById("loader");
  var counter = document.getElementById("counter");
  var value = 0;
  var tick = setInterval(function () {
    value += Math.floor(Math.random() * 9) + 4;
    if (value >= 100) {
      value = 100;
      clearInterval(tick);
      setTimeout(function () { loader.classList.add("done"); }, 300);
    }
    counter.textContent = value + "%";
  }, 85);

  /* ---- Puntos de fondo ---- */
  var field = document.getElementById("dots");
  var total = window.innerWidth < 700 ? 28 : 60;
  var frag = document.createDocumentFragment();
  for (var i = 0; i < total; i++) {
    var d = document.createElement("i");
    d.style.left = (Math.random() * 100).toFixed(2) + "%";
    d.style.top = (Math.random() * 100).toFixed(2) + "%";
    d.style.animationDelay = (Math.random() * 5).toFixed(2) + "s";
    frag.appendChild(d);
  }
  field.appendChild(frag);

  /* ---- Paneles ---- */
  function closeAll() {
    document.querySelectorAll(".panel.open").forEach(function (p) {
      p.classList.remove("open");
      p.setAttribute("aria-hidden", "true");
    });
  }

  function open(id) {
    var panel = document.getElementById(id);
    if (!panel) return;
    closeAll();
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    panel.scrollTop = 0;
  }

  document.querySelectorAll("[data-panel]").forEach(function (b) {
    b.addEventListener("click", function () { open(b.dataset.panel); });
  });
  document.querySelectorAll(".close-panel").forEach(function (b) {
    b.addEventListener("click", closeAll);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeAll();
  });

  /* ---- Pipeline ---- */
  var runBtn = document.getElementById("run");
  var status = document.getElementById("status");
  var nodes = Array.prototype.slice.call(document.querySelectorAll(".node"));
  var wires = Array.prototype.slice.call(document.querySelectorAll(".wire"));

  var steps = [
    "evento recibido · pedido #4821",
    "datos validados · stock y dirección OK",
    "agente redactó la respuesta · 0,8 s",
    "entregado · correo enviado y panel actualizado"
  ];

  var running = false;

  function reset() {
    nodes.forEach(function (n) { n.classList.remove("active", "done"); });
    wires.forEach(function (w) { w.classList.remove("firing", "filled"); });
    status.classList.remove("ok");
  }

  function run() {
    if (running) return;
    running = true;
    runBtn.disabled = true;
    reset();
    status.textContent = "ejecutando…";

    var delay = reduced ? 0 : 700;
    var i = 0;

    function step() {
      if (i > 0) {
        nodes[i - 1].classList.remove("active");
        nodes[i - 1].classList.add("done");
        var w = wires[i - 1];
        if (w) { w.classList.add("firing", "filled"); }
      }
      if (i >= nodes.length) {
        status.textContent = "ejecutado · 4 pasos · sin intervención humana";
        status.classList.add("ok");
        running = false;
        runBtn.disabled = false;
        return;
      }
      nodes[i].classList.add("active");
      status.textContent = steps[i];
      i++;
      setTimeout(step, delay);
    }

    step();
  }

  runBtn.addEventListener("click", run);
  document.getElementById("console").addEventListener("click", function (e) {
    if (e.target.closest(".run")) return;
    if (!running) run();
  });
})();
