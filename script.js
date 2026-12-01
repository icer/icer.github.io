/* Iván Cervantes — interacción del sitio */

(function () {
  "use strict";

  /* ---- Loader ---- */
  var loader = document.getElementById("loader");
  var counter = document.getElementById("counter");
  var value = 0;
  var tick = setInterval(function () {
    value += Math.floor(Math.random() * 9) + 3;
    if (value >= 100) {
      value = 100;
      clearInterval(tick);
      setTimeout(function () { loader.classList.add("done"); }, 320);
    }
    counter.textContent = value + "%";
  }, 90);

  /* ---- Estrellas ---- */
  var sky = document.getElementById("stars");
  var total = window.innerWidth < 700 ? 45 : 90;
  var frag = document.createDocumentFragment();
  for (var i = 0; i < total; i++) {
    var s = document.createElement("i");
    s.style.left = (Math.random() * 100).toFixed(2) + "%";
    s.style.top = (Math.random() * 62).toFixed(2) + "%";
    s.style.animationDelay = (Math.random() * 4).toFixed(2) + "s";
    s.style.transform = "scale(" + (0.6 + Math.random() * 1.2).toFixed(2) + ")";
    frag.appendChild(s);
  }
  sky.appendChild(frag);

  /* ---- Paneles ---- */
  function closeAll() {
    document.querySelectorAll(".panel.open").forEach(function (p) {
      p.classList.remove("open");
      p.setAttribute("aria-hidden", "true");
    });
    document.body.classList.remove("panel-open");
  }

  function open(id) {
    var panel = document.getElementById(id);
    if (!panel) return;
    closeAll();
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    panel.scrollTop = 0;
    document.body.classList.add("panel-open");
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

  /* ---- El auto ---- */
  var car = document.getElementById("car");
  var speech = document.getElementById("speech");
  var lines = [
    "Dieciséis años haciendo páginas web.",
    "Diseño la página y después la escribo.",
    "opel.cl y peugeot.cl los construí yo.",
    "¿Tienes una tienda que no vende? Cuéntame.",
    "Photoshop abierto todos los días.",
    "De la propuesta visual al sitio publicado.",
    "También levanto el e-commerce completo.",
    "Las luces largas son para las campañas grandes."
  ];
  var n = 0;
  var timer;

  car.addEventListener("click", function () {
    car.classList.toggle("on");
    n = (n + 1) % lines.length;
    speech.textContent = lines[n];
    speech.style.opacity = "0";
    requestAnimationFrame(function () { speech.style.opacity = "1"; });
    clearTimeout(timer);
    timer = setTimeout(function () {
      speech.textContent = "Toca el auto otra vez.";
    }, 6000);
  });
})();
