/* Creamos · comportamiento del sitio. JavaScript sin librerías. */
(function () {
  'use strict';

  // --- Menú en móvil y submenús ---
  var botonMenu = document.querySelector('.menu-boton');
  var menu = document.getElementById('menu-principal');
  if (botonMenu && menu) {
    botonMenu.addEventListener('click', function () {
      var abierto = menu.classList.toggle('abierto');
      botonMenu.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
  }
  document.querySelectorAll('.menu-desplegar').forEach(function (boton) {
    boton.addEventListener('click', function () {
      var abierto = boton.parentNode.classList.toggle('abierto');
      boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
  });

  // --- Filtros de la portada ---
  var filtros = document.querySelector('[data-filtros]');
  var rejilla = document.querySelector('[data-tarjetas]');
  if (filtros && rejilla) {
    var cantidad = parseInt(rejilla.getAttribute('data-cantidad'), 10) || 4;
    filtros.addEventListener('click', function (e) {
      var boton = e.target.closest('button[data-filtro]');
      if (!boton) return;
      var tipo = boton.getAttribute('data-filtro');
      var vistas = 0;
      filtros.querySelectorAll('button').forEach(function (b) {
        b.setAttribute('aria-pressed', b === boton ? 'true' : 'false');
      });
      rejilla.querySelectorAll('.tarjeta').forEach(function (t) {
        var entra = (tipo === 'todo' || t.getAttribute('data-tipo') === tipo) && vistas < cantidad;
        if (entra) vistas += 1;
        t.hidden = !entra;
      });
    });
  }

  // --- Compartir: copiar enlace e imprimir ---
  document.querySelectorAll('[data-copiar]').forEach(function (boton) {
    boton.addEventListener('click', function () {
      var texto = boton.textContent;
      var listo = function () {
        boton.textContent = 'Enlace copiado';
        setTimeout(function () { boton.textContent = texto; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(boton.getAttribute('data-copiar')).then(listo, function () {});
      }
    });
  });
  document.querySelectorAll('[data-imprimir]').forEach(function (boton) {
    boton.addEventListener('click', function () { window.print(); });
  });

  // --- Reproductor de audio con onda ---
  function tiempo(seg) {
    if (!isFinite(seg)) return '0:00';
    var m = Math.floor(seg / 60);
    var s = Math.floor(seg % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  document.querySelectorAll('[data-reproductor]').forEach(function (caja) {
    var audio = caja.querySelector('audio');
    var play = caja.querySelector('.rp-play');
    var onda = caja.querySelector('.rp-onda');
    var reloj = caja.querySelector('.rp-tiempo');
    if (!audio || !play || !onda) return;
    var barras = onda.querySelectorAll('span');
    caja.classList.add('listo');

    function pintar() {
      var parte = audio.duration ? audio.currentTime / audio.duration : 0;
      var hasta = Math.round(parte * barras.length);
      barras.forEach(function (b, i) { b.classList.toggle('pasada', i < hasta); });
      onda.setAttribute('aria-valuenow', String(Math.round(parte * 100)));
      reloj.textContent = tiempo(audio.currentTime) + (audio.duration ? ' / ' + tiempo(audio.duration) : '');
    }
    function saltar(x) {
      if (!audio.duration) return;
      var caja = onda.getBoundingClientRect();
      var parte = Math.min(1, Math.max(0, (x - caja.left) / caja.width));
      audio.currentTime = parte * audio.duration;
      pintar();
    }
    play.addEventListener('click', function () {
      if (audio.paused) { audio.play(); } else { audio.pause(); }
    });
    audio.addEventListener('play', function () { caja.classList.add('sonando'); play.setAttribute('aria-label', 'Pausar'); });
    audio.addEventListener('pause', function () { caja.classList.remove('sonando'); play.setAttribute('aria-label', 'Escuchar'); });
    audio.addEventListener('timeupdate', pintar);
    audio.addEventListener('loadedmetadata', pintar);
    onda.addEventListener('click', function (e) { saltar(e.clientX); });
    onda.addEventListener('keydown', function (e) {
      if (!audio.duration) return;
      if (e.key === 'ArrowRight') { audio.currentTime = Math.min(audio.duration, audio.currentTime + 10); pintar(); }
      if (e.key === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 10); pintar(); }
    });
    pintar();
  });

  // --- Súmate: elegir equipos y armar el mensaje de WhatsApp ---
  var formulario = document.querySelector('[data-sumate]');
  if (formulario) {
    var elegidos = [];
    var resumen = formulario.querySelector('[data-resumen]');
    var vacio = resumen ? resumen.textContent : '';
    document.querySelectorAll('[data-equipo]').forEach(function (boton) {
      boton.addEventListener('click', function () {
        var nombre = boton.getAttribute('data-equipo');
        var i = elegidos.indexOf(nombre);
        if (i === -1) { elegidos.push(nombre); } else { elegidos.splice(i, 1); }
        var marcado = i === -1;
        boton.setAttribute('aria-pressed', marcado ? 'true' : 'false');
        boton.textContent = marcado ? 'Marcado' : 'Me interesa';
        if (resumen) resumen.textContent = elegidos.length ? elegidos.join(', ') : vacio;
      });
    });
    formulario.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = formulario.elements.nombre.value.trim();
      var aviso = formulario.querySelector('[data-error]');
      if (!nombre) {
        if (aviso) aviso.hidden = false;
        formulario.elements.nombre.focus();
        return;
      }
      if (aviso) aviso.hidden = true;
      var lineas = ['Hola, Creamos. Quiero sumarme.', 'Nombre: ' + nombre];
      var territorio = formulario.elements.territorio.value.trim();
      var aporte = formulario.elements.aporte.value.trim();
      if (territorio) lineas.push('Territorio: ' + territorio);
      if (elegidos.length) lineas.push('Equipos que me interesan: ' + elegidos.join(', '));
      if (aporte) lineas.push('Qué sé hacer o quiero aprender: ' + aporte);
      var numero = formulario.getAttribute('data-sumate');
      window.open('https://wa.me/' + numero + '?text=' + encodeURIComponent(lineas.join('\n')), '_blank', 'noopener');
    });
  }
})();
