/* Chácara da Fonte, final prototype (Stage 04 reinvention).
   Shared components (header, menu, footer, mobile dock, Maria chat, cookie banner) + interactions.
   Prototype only: no data is sent anywhere. Not production code. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement, body = doc.body;
  var R = body.getAttribute("data-root") || "./";
  var page = body.getAttribute("data-page") || "home";
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  // Motion is ON by default (user decision, 2026-11-26), even when the OS asks for reduced motion.
  // "?motion=off" turns it off for the session; "?motion=on" turns it back on.
  if (/[?&]motion=on\b/.test(location.search)) store.set("cf-motion", "on");
  if (/[?&]motion=off\b/.test(location.search)) store.set("cf-motion", "off");
  var forceMotion = store.get("cf-motion") !== "off";
  if (forceMotion) root.classList.add("force-motion");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches && !forceMotion;
  var U = { home: R + "index.html", local: R + "o-local/index.html", eventos: R + "eventos/index.html",
            contato: R + "contato/index.html", olivia: R + "fotos-evento-olivia/index.html" };
  var MAPS = "https://www.google.com/maps/search/?api=1&query=Tv.%20S%C3%A3o%20Jo%C3%A3o%2C%2045%20-%20Almirante%20Tamandar%C3%A9%20-%20PR";
  function cur(p) { return (page === p || (p === "eventos" && page === "olivia")) ? ' aria-current="page"' : ""; }
  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10H9l-5 4z"/></svg>',
    fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M14 8h3V4.5h-3c-2.5 0-4 1.6-4 4V11H7.5v3.5H10V21h3.5v-6.5H16l.6-3.5h-3.1V8.8c0-.5.3-.8.5-.8z"/></svg>',
    tw: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M20 7.2c-.6.3-1.2.4-1.9.5.7-.4 1.2-1 1.4-1.8-.6.4-1.3.6-2.1.8a3.3 3.3 0 00-5.6 3A9.3 9.3 0 015 6.3a3.3 3.3 0 001 4.4c-.5 0-1-.2-1.5-.4 0 1.6 1.1 2.9 2.6 3.2-.5.1-1 .2-1.5.1.4 1.3 1.6 2.3 3.1 2.3A6.6 6.6 0 014 17.3 9.3 9.3 0 0019 9.4v-.4c.4-.3.8-.7 1-1.8z"/></svg>',
    yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M21 8.2a2.5 2.5 0 00-1.8-1.8C17.7 6 12 6 12 6s-5.7 0-7.2.4A2.5 2.5 0 003 8.2 26 26 0 002.6 12c0 1.3.1 2.6.4 3.8a2.5 2.5 0 001.8 1.8C6.3 18 12 18 12 18s5.7 0 7.2-.4a2.5 2.5 0 001.8-1.8c.3-1.2.4-2.5.4-3.8s-.1-2.6-.4-3.8zM10.2 14.6V9.4l4.7 2.6-4.7 2.6z"/></svg>'
  };

  /* ================= Shared components ================= */
  var header =
    '<header class="hdr" data-hdr>' +
      '<div class="hdr-in wrap">' +
        '<a class="hdr-logo" href="' + U.home + '" aria-label="Início"><span class="mono" aria-hidden="true"></span></a>' +
        '<nav class="hdr-nav" aria-label="Menu principal"><ul>' +
          '<li><a href="' + U.home + '"' + cur("home") + '>Início</a></li>' +
          '<li><a href="' + U.local + '"' + cur("local") + '>O local</a></li>' +
          '<li><a href="' + U.eventos + '"' + cur("eventos") + '>Eventos</a></li>' +
          '<li><a href="' + U.contato + '"' + cur("contato") + '>Contato</a></li>' +
        '</ul></nav>' +
        '<a class="btn btn-line hdr-cta" href="' + U.contato + '"><span>Agendar espaço</span></a>' +
        '<button class="hdr-burger" type="button" aria-expanded="false" aria-controls="menu"><span class="hdr-burger-label">Menu</span><span class="burger" aria-hidden="true"><i></i><i></i></span></button>' +
      '</div>' +
    '</header>' +
    '<div class="menu" id="menu" hidden>' +
      '<div class="menu-in wrap">' +
        '<nav aria-label="Menu"><ol class="menu-list">' +
          '<li><a href="' + U.home + '"' + cur("home") + '><span class="menu-num">01</span>Início</a></li>' +
          '<li><a href="' + U.local + '"' + cur("local") + '><span class="menu-num">02</span>O local</a></li>' +
          '<li><a href="' + U.eventos + '"' + cur("eventos") + '><span class="menu-num">03</span>Eventos</a></li>' +
          '<li><a href="' + U.contato + '"' + cur("contato") + '><span class="menu-num">04</span>Contato</a></li>' +
        '</ol></nav>' +
        '<div class="menu-aside">' +
          '<p class="label">Contato</p>' +
          '<p>Tv. São João, 45 – Almirante Tamandaré – PR</p>' +
          '<p><a href="tel:+5541998760846">(41) 99876-0846</a></p>' +
          '<a class="btn btn-solid" href="' + U.contato + '"><span>Agendar espaço</span>' + ICON.arrow + '</a>' +
        '</div>' +
      '</div>' +
    '</div>';

  var footer =
    '<footer class="ftr">' +
      '<div class="wrap">' +
        '<div class="ftr-top">' +
          '<span class="mono mono-xl" aria-hidden="true"></span>' +
          '<div class="ftr-about"><p class="label">Nossa Chácara</p>' +
            '<p class="ftr-statement">Na Chácara da Fonte, cada celebração encontra o cenário ideal para se tornar inesquecível. Em meio à natureza e com uma atmosfera elegante e acolhedora, criamos o espaço perfeito para histórias de amor começarem um novo capítulo.</p></div>' +
        '</div>' +
        '<div class="ftr-grid">' +
          '<div><p class="label">Navegação</p><ul class="ftr-links">' +
            '<li><a href="' + U.home + '">Início</a></li><li><a href="' + U.local + '">O local</a></li>' +
            '<li><a href="' + U.eventos + '">Eventos</a></li><li><a href="' + U.contato + '">Contato</a></li></ul></div>' +
          '<div><p class="label">Contato</p>' +
            '<p class="ftr-line"><span>Endereço:</span> Tv. São João, 45 – Almirante Tamandaré – PR</p>' +
            '<p class="ftr-line"><span>Telefone:</span> <a href="tel:+5541998760846">(41) 99876-0846</a></p>' +
            '<a class="link-arrow" href="' + MAPS + '" target="_blank" rel="noopener">Abrir no Maps ' + ICON.arrow + '</a></div>' +
          '<div><p class="label">Redes</p><div class="social">' +
            /* Original icons have no destination; kept as in the original (see README "Contradictions and gaps"). */
            '<span class="social-i" role="img" aria-label="Facebook">' + ICON.fb + '</span>' +
            '<span class="social-i" role="img" aria-label="Twitter">' + ICON.tw + '</span>' +
            '<span class="social-i" role="img" aria-label="Youtube">' + ICON.yt + '</span></div></div>' +
          '<div class="ftr-cta"><p class="label">Agende</p><a class="btn btn-solid" href="' + U.contato + '"><span>Agendar espaço</span>' + ICON.arrow + '</a></div>' +
        '</div>' +
        '<div class="ftr-bottom"><p>Copyright © 2026 Todos os direitos reservados CHÁCARA DA FONTE</p><p class="ftr-proto">Protótipo de design.</p></div>' +
      '</div>' +
    '</footer>';

  var chrome =
    /* Mobile action dock: persistent contact access without covering content (body reserves its height). */
    '<nav class="dock" aria-label="Ações rápidas">' +
      '<a class="dock-btn dock-primary" href="' + U.contato + '">Agendar espaço</a>' +
      '<button class="dock-btn" type="button" data-maria-open>' + ICON.chat + '<span>Conversar</span></button>' +
    '</nav>' +
    '<div class="maria" data-maria>' +
      '<div class="maria-teaser" hidden><p>Oi! 😊 me conta, o que você tá pensando em celebrar?</p><button type="button" class="maria-x" aria-label="Fechar">×</button></div>' +
      '<div class="maria-panel" role="dialog" aria-label="Conversa com Maria" hidden>' +
        '<div class="maria-head"><span class="maria-av" aria-hidden="true">M</span><div><p class="maria-name">Maria</p><p class="maria-sub">Chácara da Fonte</p></div>' +
          '<button type="button" class="maria-close" aria-label="Fechar conversa">×</button></div>' +
        '<form class="maria-body" novalidate data-maria-form><p class="maria-title">Pra começar</p>' +
          '<p class="maria-text">Deixa seu WhatsApp que, se a conversa cair, a gente te chama de volta.</p>' +
          '<label class="fld"><span>Seu nome</span><input type="text" placeholder="Como podemos te chamar?" autocomplete="name"></label>' +
          '<label class="fld"><span>Seu WhatsApp</span><input type="tel" placeholder="(41) 99999-9999" autocomplete="tel"></label>' +
          '<button class="btn btn-solid btn-block" type="submit"><span>Começar conversa</span></button>' +
          '<p class="maria-note">Só usamos pra falar do seu evento.</p><p class="maria-proto" hidden>Protótipo: a conversa real é feita pelo widget Maria no site publicado.</p></form>' +
        '<form class="maria-compose" onsubmit="return false"><input type="text" placeholder="Mensagem" aria-label="Mensagem"><button type="submit" aria-label="Enviar">' + ICON.arrow + '</button></form>' +
      '</div>' +
      '<button class="maria-launch" type="button" aria-label="Abrir conversa" aria-expanded="false" data-maria-open>' + ICON.chat + '</button>' +
    '</div>' +
    '<div class="cookie" role="region" aria-label="Controle sua privacidade" hidden>' +
      '<div class="cookie-row"><p class="cookie-t">Controle sua privacidade</p><span class="cookie-b">AdOpt</span></div>' +
      '<p class="cookie-p">Nosso site usa cookies para melhorar a navegação.</p>' +
      '<p class="cookie-box">Usamos cookies para compartilhar dados de análise, publicidade, dados de usuários e personalização de anúncios com o Google.</p>' +
      '<div class="cookie-actions"><button type="button" class="cookie-link" data-ck>Minhas opções</button><button type="button" class="btn btn-line-dark btn-sm" data-ck><span>Rejeitar</span></button><button type="button" class="btn btn-solid btn-sm" data-ck><span>Aceitar</span></button></div>' +
    '</div>' +
    '<div class="lightbox" role="dialog" aria-label="Visualizador de fotos" hidden>' +
      '<button type="button" class="lb-close" aria-label="Fechar">×</button>' +
      '<button type="button" class="lb-nav lb-prev" aria-label="Foto anterior">' + ICON.arrow + '</button>' +
      '<figure class="lb-fig"><img alt=""><figcaption class="lb-count"></figcaption></figure>' +
      '<button type="button" class="lb-nav lb-next" aria-label="Próxima foto">' + ICON.arrow + '</button>' +
    '</div>';

  var hs = doc.querySelector("[data-slot=header]"); if (hs) hs.outerHTML = header;
  var fs = doc.querySelector("[data-slot=footer]"); if (fs) fs.outerHTML = footer;
  body.insertAdjacentHTML("beforeend", chrome);

  /* ================= Header state + menu ================= */
  var hdr = doc.querySelector("[data-hdr]");
  function onScroll() { hdr.classList.toggle("is-solid", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var burger = doc.querySelector(".hdr-burger"), menu = doc.getElementById("menu");
  // FIX: keyboard focus could wander into the page hidden behind an overlay; make the background inert while open.
  function setBackgroundInert(on) {
    ["main", "footer.ftr", ".dock"].forEach(function (s) { var el = doc.querySelector(s); if (el) el.inert = on; });
  }
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open)); menu.hidden = !open;
    body.classList.toggle("menu-open", open); hdr.classList.toggle("menu-active", open);
    setBackgroundInert(open);
    if (open) { var a = menu.querySelector("a"); a && a.focus(); }
  }
  burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); } });
  // FIX: opening the menu on a tablet and then widening the window left the page locked with no visible close button.
  window.matchMedia("(min-width: 1101px)").addEventListener("change", function (m) { if (m.matches && !menu.hidden) setMenu(false); });

  /* ================= Reveal + split headings ================= */
  if (!reduce && "IntersectionObserver" in window) {
    root.classList.add("motion");
    // FIX (invisible arch photos): a fully clipped element ("clip" reveal) never counts as visible for the browser,
    // so it was never revealed. Clip reveals are now triggered by watching their parent instead.
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target.__revealTarget || e.target;
        t.classList.add("in"); io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
    doc.querySelectorAll("[data-reveal], .split").forEach(function (el) {
      if (el.getAttribute("data-reveal") === "clip" && el.parentElement) {
        var watch = doc.createElement("span");            // zero-size marker at the element's position
        watch.style.cssText = "position:absolute;width:1px;height:1px;pointer-events:none;";
        el.parentElement.style.position = el.parentElement.style.position || (getComputedStyle(el.parentElement).position === "static" ? "relative" : "");
        el.parentElement.insertBefore(watch, el);
        watch.__revealTarget = el; io.observe(watch);
      } else io.observe(el);
    });
    doc.querySelectorAll(".split").forEach(function (el) {
      // Wrap words for a staggered rise; text content is unchanged.
      var walk = function (node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = doc.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function (w) {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.appendChild(doc.createTextNode(w)); return; }
              var o = doc.createElement("span"); o.className = "w"; var i = doc.createElement("span"); i.textContent = w; o.appendChild(i); frag.appendChild(o);
            });
            n.parentNode.replaceChild(frag, n);
          } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
        });
      };
      walk(el);
      el.querySelectorAll(".w > span").forEach(function (s, k) { s.style.transitionDelay = Math.min(k * 40, 600) + "ms"; });
    });
  }

  /* ================= Hero slideshow ================= */
  doc.querySelectorAll("[data-hero]").forEach(function (h) {
    var slides = h.querySelectorAll(".hero-slide"), bars = h.querySelectorAll(".hero-bar"), num = h.querySelector(".hero-num");
    if (slides.length < 2) { slides[0] && slides[0].classList.add("on"); return; }
    var i = 0, t;
    function show(n) {
      slides[i].classList.remove("on"); bars[i] && bars[i].classList.remove("on");
      i = (n + slides.length) % slides.length;
      slides[i].classList.add("on"); if (bars[i]) { bars[i].classList.remove("on"); void bars[i].offsetWidth; bars[i].classList.add("on"); }
      if (num) num.textContent = "0" + (i + 1);
    }
    bars.forEach(function (b, n) { b.addEventListener("click", function () { show(n); restart(); }); });
    function restart() { clearInterval(t); if (!reduce) t = setInterval(function () { show(i + 1); }, 6500); }
    show(0); restart();
  });

  /* ================= Carousels (original home carousel: autoplay 3 s, pause on hover, stop on interaction,
     infinite, arrows + pagination). Also used for the per-space galleries on O local. ================= */
  doc.querySelectorAll("[data-carousel]").forEach(function (c) {
    var track = c.querySelector(".car-track"), items = Array.prototype.slice.call(track.children);
    var n = items.length, i = 0, timer = null, stopped = false;
    var auto = c.hasAttribute("data-autoplay") && !reduce;
    var dots = c.querySelector(".car-dots"), count = c.querySelector(".car-count");
    var dotEls = [];
    if (dots) items.forEach(function (_, k) {
      var b = doc.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Ir para o slide " + (k + 1));
      b.addEventListener("click", function () { stop(); go(k); }); dots.appendChild(b); dotEls.push(b);
    });
    // FIX: the last pagination dots jumped back to photo 1, and the strip could stop with an empty gap at the end.
    // Every photo index is now reachable; the strip never scrolls past its last photo; next/prev skip "dead" steps.
    var vp = c.querySelector(".car-viewport");
    function offOf(k) { return items[k].offsetLeft - items[0].offsetLeft; }
    function maxOff() { return Math.max(0, track.scrollWidth - vp.clientWidth); }
    function posOf(k) { return Math.min(offOf(k), maxOff()); }
    function go(k) {
      if (k > n - 1) k = 0; if (k < 0) k = n - 1;       // infinite wrap
      i = k;
      track.style.transform = "translateX(" + (-posOf(i)) + "px)";
      dotEls.forEach(function (d, j) { d.setAttribute("aria-current", j === i ? "true" : "false"); });
      if (count) count.textContent = String(i + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
    }
    function step(d) {
      var here = posOf(i), j = i;
      do { j += d; if (j > n - 1 || j < 0) { go(d > 0 ? 0 : n - 1); return; } } while (Math.abs(posOf(j) - here) < 1);
      go(j);
    }
    function stop() { stopped = true; clearInterval(timer); }
    function play() { clearInterval(timer); if (auto && !stopped) timer = setInterval(function () { step(1); }, 3000); }
    var p = c.querySelector(".car-prev"), nx = c.querySelector(".car-next");
    p && p.addEventListener("click", function () { stop(); step(-1); });
    nx && nx.addEventListener("click", function () { stop(); step(1); });
    c.addEventListener("mouseenter", function () { clearInterval(timer); });
    c.addEventListener("mouseleave", play);
    var x0 = null;
    track.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { stop(); step(dx < 0 ? 1 : -1); } x0 = null; });
    window.addEventListener("resize", function () { go(i); });
    go(0); play();
  });

  /* ================= Reviews (one at a time, editorial) ================= */
  doc.querySelectorAll("[data-reviews]").forEach(function (r) {
    var scope = r.closest("section") || doc;   // controls live beside the stage
    var cards = r.querySelectorAll(".rv"), n = cards.length, i = 0, cnt = scope.querySelector(".rv-count");
    function show(k) { cards[i].classList.remove("on"); i = (k + n) % n; cards[i].classList.add("on"); if (cnt) cnt.textContent = String(i + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0"); }
    var pv = scope.querySelector(".rv-prev"), nx = scope.querySelector(".rv-next");
    pv && pv.addEventListener("click", function () { show(i - 1); });
    nx && nx.addEventListener("click", function () { show(i + 1); });
    var x0 = null;
    r.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    r.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
    show(0);
  });

  /* ================= Differentials hover preview (desktop) ================= */
  doc.querySelectorAll("[data-hover-list]").forEach(function (list) {
    var old = list.querySelector(".hl-preview");
    if (!old) return;
    var rows = Array.prototype.slice.call(list.querySelectorAll(".hl-row"));
    // FIX (trails / "rastro" left behind while moving): the preview moved inside the list, among rows that have their own
    // animation layers, and Edge/Chrome left unrepainted strips where it had been. It is now a separate fixed layer on
    // <body>, moved with translate3d on its own GPU layer, so nothing underneath needs repainting.
    old.parentNode.removeChild(old);
    var pv = doc.createElement("div"); pv.className = "hl-preview"; pv.setAttribute("aria-hidden", "true");
    body.appendChild(pv);
    // Each row has its own preloaded photo; only visibility changes (no stale photo, no cross-fade ghosting).
    var imgs = rows.map(function (row) {
      var im = doc.createElement("img"); im.alt = ""; im.decoding = "async"; im.src = row.getAttribute("data-img");
      pv.appendChild(im); return im;
    });
    var place = function (e) {
      pv.style.transform = "translate3d(" + (e.clientX + 24) + "px," + (e.clientY - 120) + "px,0)";
    };
    window.addEventListener("scroll", function () { pv.classList.remove("on"); }, { passive: true });
    rows.forEach(function (row, k) {
      // The preview is positioned before it appears, so it never flashes in the top-left corner.
      var activate = function (e) {
        place(e);
        imgs.forEach(function (im, j) { im.classList.toggle("on", j === k); });
        pv.classList.add("on");
      };
      row.addEventListener("mouseenter", activate);
      row.addEventListener("mouseleave", function () { pv.classList.remove("on"); });
      // Moving the mouse brings the preview back after a scroll hid it.
      row.addEventListener("mousemove", function (e) { if (pv.classList.contains("on")) place(e); else activate(e); });
    });
  });

  /* ================= Parallax (subtle) ================= */
  var px = doc.querySelectorAll("[data-parallax]");
  if (px.length && !reduce) {
    var tick = false;
    var upd = function () {
      tick = false; var vh = window.innerHeight;
      px.forEach(function (el) {
        var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        var k = parseFloat(el.getAttribute("data-parallax")) || 0.08;
        el.style.transform = "translate3d(0," + ((r.top + r.height / 2 - vh / 2) * -k).toFixed(1) + "px,0)";
      });
    };
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ================= Lightbox (galleries) ================= */
  var lb = doc.querySelector(".lightbox"), lbImg = lb.querySelector("img"), lbCount = lb.querySelector(".lb-count");
  var group = [], gi = 0, lastFocus = null;
  function lbShow(k) { gi = (k + group.length) % group.length; lbImg.src = group[gi].getAttribute("data-full") || group[gi].querySelector("img").src; lbImg.alt = group[gi].querySelector("img").alt; lbCount.textContent = (gi + 1) + " / " + group.length; }
  function lbOpen(list, k) { group = list; lastFocus = doc.activeElement; lb.hidden = false; body.classList.add("lb-open"); setBackgroundInert(true); lbShow(k); lb.querySelector(".lb-close").focus(); }
  function lbClose() { lb.hidden = true; body.classList.remove("lb-open"); setBackgroundInert(false); lastFocus && lastFocus.focus(); }
  doc.querySelectorAll("[data-lightbox]").forEach(function (g) {
    var list = Array.prototype.slice.call(g.querySelectorAll("[data-lb-item]"));
    list.forEach(function (it, k) { it.addEventListener("click", function (e) { e.preventDefault(); lbOpen(list, k); }); });
  });
  lb.querySelector(".lb-close").addEventListener("click", lbClose);
  lb.querySelector(".lb-prev").addEventListener("click", function () { lbShow(gi - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { lbShow(gi + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lbClose(); });
  doc.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); lbClose(); } if (e.key === "ArrowRight") lbShow(gi + 1); if (e.key === "ArrowLeft") lbShow(gi - 1);
  });

  /* ================= Contact form validation (original fields + required flags) ================= */
  doc.querySelectorAll("[data-form]").forEach(function (f) {
    var status = f.querySelector(".form-status");
    function check(inp) {
      var fld = inp.closest(".fld"), msg = fld.querySelector(".fld-err"), v = inp.value.trim(), err = "";
      if (inp.required && !v) err = "Preencha este campo.";
      else if (v && inp.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) err = "Informe um e-mail válido.";
      else if (v && inp.type === "number" && !(Number(v) > 0)) err = "Informe um número válido.";
      else if (v && inp.type === "tel" && v.replace(/\D/g, "").length < 10) err = "Informe o celular com DDD.";
      fld.classList.toggle("has-err", !!err); inp.setAttribute("aria-invalid", err ? "true" : "false"); if (msg) msg.textContent = err;
      return !err;
    }
    f.querySelectorAll("input, textarea").forEach(function (inp) {
      inp.addEventListener("blur", function () { if (inp.value || inp.getAttribute("aria-invalid") === "true") check(inp); });
      inp.addEventListener("input", function () { if (inp.getAttribute("aria-invalid") === "true") check(inp); });
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = null;
      f.querySelectorAll("input, textarea").forEach(function (inp) { if (!check(inp) && !bad) bad = inp; });
      if (bad) { bad.focus(); status.className = "form-status is-err"; status.textContent = "Revise os campos destacados."; return; }
      status.className = "form-status is-ok";
      status.textContent = "Tudo certo! Protótipo: o envio está desativado. No site publicado, a solicitação segue para a equipe da chácara.";
    });
  });

  /* ================= Maria chat (preserved: launcher, closable teaser, panel) ================= */
  var maria = doc.querySelector("[data-maria]"), panel = maria.querySelector(".maria-panel"), teaser = maria.querySelector(".maria-teaser");
  var launch = maria.querySelector(".maria-launch");
  function setChat(open) {
    panel.hidden = !open; launch.setAttribute("aria-expanded", String(open)); body.classList.toggle("chat-open", open);
    if (open) { teaser.hidden = true; var i = panel.querySelector("input"); i && i.focus(); }
  }
  doc.querySelectorAll("[data-maria-open]").forEach(function (b) { b.addEventListener("click", function () { setChat(panel.hidden); }); });
  maria.querySelector(".maria-close").addEventListener("click", function () { setChat(false); });
  maria.querySelector(".maria-x").addEventListener("click", function () { teaser.hidden = true; store.set("cf-teaser", "1"); });
  maria.querySelector("[data-maria-form]").addEventListener("submit", function (e) { e.preventDefault(); maria.querySelector(".maria-proto").hidden = false; });
  // FIX: one Esc press closed the photo viewer AND the chat at the same time; now it closes only the top layer.
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !e.defaultPrevented && !panel.hidden) setChat(false); });
  if (!store.get("cf-teaser")) setTimeout(function () { if (panel.hidden) teaser.hidden = false; }, 3500);

  /* ================= Cookie banner (AdOpt) ================= */
  var ck = doc.querySelector(".cookie");
  if (!store.get("cf-cookie")) setTimeout(function () { ck.hidden = false; }, 1200);
  ck.querySelectorAll("[data-ck]").forEach(function (b) { b.addEventListener("click", function () { ck.hidden = true; store.set("cf-cookie", "1"); }); });
})();
