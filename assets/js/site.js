/* Chácara da Fonte, final prototype (Stage 04 reinvention).
   Shared components (header, menu, footer, mobile dock, Maria chat, cookie banner) + interactions.
   Data sent: only the Maria chat, to the existing Chácara da Fonte CRM (same API contract as the original
   widget https://chacara-crm.vercel.app/widget.js). The contact form does not send anything in the static prototype. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement, body = doc.body;
  var R = body.getAttribute("data-root") || "./";
  var page = body.getAttribute("data-page") || "home";
  /* Site settings. The WordPress theme prints window.CF_SITE from the Customizer; the static prototype uses these defaults. */
  var CF = window.CF_SITE || {};
  var TEL = CF.tel || "+5541998760846", TEL_TXT = CF.telText || "(41) 99876-0846";
  var WA = "https://wa.me/" + (CF.whatsapp || "5541998760846");   // WhatsApp confirmed by the user, 2026-11-27
  var ADDR = CF.address || "Tv. São João, 45 – Almirante Tamandaré – PR";
  var MARIA = { api: String(CF.mariaApi || "https://chacara-crm.vercel.app").replace(/\/+$/, ""),
                org: CF.mariaOrg || "chacara-da-fonte-5488c6" };
  var SUF = CF.wp ? "" : "index.html";   // WordPress uses pretty permalinks (/o-local/)
  var store = { get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  // Motion is ON by default (user decision, 2026-11-26), even when the OS asks for reduced motion.
  // "?motion=off" turns it off for the session; "?motion=on" turns it back on.
  if (/[?&]motion=on\b/.test(location.search)) store.set("cf-motion", "on");
  if (/[?&]motion=off\b/.test(location.search)) store.set("cf-motion", "off");
  var forceMotion = store.get("cf-motion") !== "off";
  if (forceMotion) root.classList.add("force-motion");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches && !forceMotion;
  var U = { home: R + SUF, local: R + "o-local/" + SUF, eventos: R + "eventos/" + SUF,
            contato: R + "contato/" + SUF, olivia: R + "fotos-evento-olivia/" + SUF };
  var MAPS = "https://www.google.com/maps/search/?api=1&query=Tv.%20S%C3%A3o%20Jo%C3%A3o%2C%2045%20-%20Almirante%20Tamandar%C3%A9%20-%20PR";
  function cur(p) { return (page === p || (p === "eventos" && page === "olivia")) ? ' aria-current="page"' : ""; }
  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10H9l-5 4z"/></svg>',
  };
  var waLink = function (cls) { return '<a class="' + cls + '" href="' + WA + '" target="_blank" rel="noopener">WhatsApp ' + ICON.arrow + '</a>'; };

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
          '<p>' + ADDR + '</p>' +
          '<p><a href="tel:' + TEL + '">' + TEL_TXT + '</a></p>' +
          '<p>' + waLink("link-arrow") + '</p>' +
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
            '<p class="ftr-line"><span>Endereço:</span> ' + ADDR + '</p>' +
            '<p class="ftr-line"><span>Telefone:</span> <a href="tel:' + TEL + '">' + TEL_TXT + '</a></p>' +
            '<p class="ftr-line">' + waLink("link-arrow") + '</p>' +
            '<a class="link-arrow" href="' + MAPS + '" target="_blank" rel="noopener">Abrir no Maps ' + ICON.arrow + '</a></div>' +
          '<div class="ftr-cta"><p class="label">Agende</p><a class="btn btn-solid" href="' + U.contato + '"><span>Agendar espaço</span>' + ICON.arrow + '</a></div>' +
        '</div>' +
        '<div class="ftr-bottom"><p>Copyright © 2026 Todos os direitos reservados CHÁCARA DA FONTE</p>' + (CF.wp ? '' : '<p class="ftr-proto">Protótipo de design.</p>') + '</div>' +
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
          '<p class="maria-err" role="alert"></p>' +
          '<p class="maria-note">Só usamos pra falar do seu evento.</p></form>' +
        '<div class="maria-log" aria-live="polite" hidden><div class="maria-typing" hidden><i></i><i></i><i></i></div></div>' +
        '<form class="maria-compose" hidden><input type="text" placeholder="Mensagem" aria-label="Mensagem" autocomplete="off"><button type="submit" aria-label="Enviar">' + ICON.arrow + '</button></form>' +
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
      // WordPress theme: the form has a real action (admin-post.php), so submit it after validation.
      if (f.getAttribute("action")) { status.className = "form-status"; status.textContent = "Enviando…"; f.submit(); return; }
      status.className = "form-status is-ok";
      status.textContent = "Tudo certo! Protótipo: o envio está desativado. No site publicado, a solicitação segue para a equipe da chácara.";
    });
  });

  /* ================= Maria chat (preserved: launcher, closable teaser, panel) ================= */
  var maria = doc.querySelector("[data-maria]"), panel = maria.querySelector(".maria-panel"), teaser = maria.querySelector(".maria-teaser");
  var launch = maria.querySelector(".maria-launch");
  function setChat(open) {
    panel.hidden = !open; launch.setAttribute("aria-expanded", String(open)); body.classList.toggle("chat-open", open);
    if (open) { teaser.hidden = true; chatLoad(); focusChat(); }
  }
  // Contact links follow the config (CF_SITE), so changing the phone in WordPress updates them all.
  doc.querySelectorAll("[data-tel]").forEach(function (a) { a.setAttribute("href", "tel:" + TEL); });
  doc.querySelectorAll("[data-wa]").forEach(function (a) { a.setAttribute("href", WA); });
  doc.querySelectorAll("[data-maria-open]").forEach(function (b) { b.addEventListener("click", function () { setChat(panel.hidden); }); });
  maria.querySelector(".maria-close").addEventListener("click", function () { setChat(false); });
  maria.querySelector(".maria-x").addEventListener("click", function () { teaser.hidden = true; store.set("cf-teaser", "1"); });

  /* Live conversation. Mirrors the original widget: POST /api/chat/session (session + history) and
     POST /api/chat/enviar (synchronous reply). Same localStorage keys, so a conversation started on the
     original widget continues here on the same domain. Texts below are the original widget's texts. */
  var GREETING = "Oi! 😊 me conta, o que você tá pensando em celebrar?";
  var KEY = "chacara_session_" + MARIA.org;
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
             set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var chat = { id: ls.get(KEY), nome: ls.get(KEY + "_nome"), tel: ls.get(KEY + "_tel"), loaded: false };
  var reg = maria.querySelector("[data-maria-form]"), regErr = reg.querySelector(".maria-err");
  var regName = reg.querySelector("input[type=text]"), regTel = reg.querySelector("input[type=tel]");
  var log = maria.querySelector(".maria-log"), typing = log.querySelector(".maria-typing");
  var compose = maria.querySelector(".maria-compose"), msgIn = compose.querySelector("input"), sendBtn = compose.querySelector("button");
  var sub = maria.querySelector(".maria-sub"), SUB = sub.textContent;
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = (Math.random() * 16) | 0; return (c === "x" ? r : (r & 3) | 8).toString(16); });
  }
  function normTel(v) { var d = String(v || "").replace(/\D/g, ""); if (d.indexOf("55") === 0 && d.length > 11) d = d.slice(2); return (d.length < 10 || d.length > 11) ? null : "55" + d; }
  function mask(v) {
    var d = String(v).replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }
  function hhmm(d) { return (d ? new Date(d) : new Date()).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }); }
  function bubble(who, text, time) {
    var m = doc.createElement("div"); m.className = "maria-msg is-" + who; m.textContent = text;
    if (who !== "note") { var t = doc.createElement("span"); t.className = "maria-time"; t.textContent = time || hhmm(); m.appendChild(t); }
    log.insertBefore(m, typing); log.scrollTop = log.scrollHeight;
  }
  function showChat() { reg.hidden = true; log.hidden = false; compose.hidden = false; }
  function offlineNote() {
    var m = doc.createElement("div"); m.className = "maria-msg is-note";
    m.appendChild(doc.createTextNode("No momento não consigo responder por aqui. Fale com a gente no WhatsApp: "));
    var a = doc.createElement("a"); a.href = WA; a.target = "_blank"; a.rel = "noopener"; a.textContent = TEL_TXT;
    m.appendChild(a);
    log.insertBefore(m, typing); log.scrollTop = log.scrollHeight;
  }
  function focusChat() { setTimeout(function () { (reg.hidden ? msgIn : regName).focus(); }, 60); }
  function lock(on) { msgIn.disabled = on; sendBtn.disabled = on; }
  function dots(on) { typing.hidden = !on; sub.textContent = on ? "digitando…" : SUB; if (on) log.scrollTop = log.scrollHeight; }
  function post(path, data) {
    return fetch(MARIA.api + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.erro || r.status); return d; }); });
  }
  function chatLoad() {
    if (chat.loaded) return; chat.loaded = true;
    post("/api/chat/session", { org: MARIA.org, sessionId: chat.id || undefined })
      .then(function (d) {
        if (d.sessionId) { chat.id = d.sessionId; ls.set(KEY, chat.id); }
        var h = d.history || [];
        h.forEach(function (m) { bubble(m.autor === "lead" ? "lead" : "agent", m.conteudo, m.enviada_em ? hhmm(m.enviada_em) : undefined); });
        return h.length;
      })
      .catch(function (e) { console.error("[maria] sessão", e); chat.offline = true; return 0; })
      .then(function (n) {
        // Without an id, every network failure would orphan the previous conversation (original widget behaviour).
        if (!chat.id) { chat.id = uuid(); ls.set(KEY, chat.id); }
        if (chat.offline) { showChat(); if (!n) bubble("agent", GREETING); offlineNote(); lock(true); }
        else if (n) { showChat(); } else if (chat.tel) { showChat(); bubble("agent", GREETING); }
        if (!panel.hidden) focusChat();
      });
  }
  function reply(text) {
    var parts = String(text).split(/\n{2,}/).map(function (p) { return p.trim(); }).filter(Boolean);
    (function next(i) {
      if (i >= parts.length) { dots(false); lock(false); msgIn.focus(); return; }
      bubble("agent", parts[i]);
      if (i + 1 < parts.length) { dots(true); setTimeout(function () { next(i + 1); }, 700); } else next(i + 1);
    })(0);
  }
  function send(text) {
    bubble("lead", text); lock(true); dots(true);
    post("/api/chat/enviar", { org: MARIA.org, sessionId: chat.id, conteudo: text, nome: chat.nome || undefined, telefone: chat.tel || undefined })
      .then(function (d) {
        if (d.pausada || (d.handoff && !d.resposta)) { dots(false); lock(false); bubble("note", "Uma pessoa do nosso time continua daqui com você. Já já respondem 🙂"); return; }
        dots(false); reply(d.resposta || "");
      })
      .catch(function (e) { console.error("[maria] envio", e); dots(false); lock(false); bubble("note", "Não consegui enviar agora. Tenta de novo em instantes, por favor 🙏"); });
  }
  regTel.addEventListener("input", function () { regTel.value = mask(regTel.value); });
  reg.addEventListener("submit", function (e) {
    e.preventDefault();
    var nome = regName.value.trim(), tel = normTel(regTel.value);
    if (!nome) { regErr.textContent = "Como podemos te chamar?"; regName.focus(); return; }
    if (!tel) { regErr.textContent = "Confere o WhatsApp com o DDD, por favor."; regTel.focus(); return; }
    regErr.textContent = ""; chat.nome = nome; chat.tel = tel;
    ls.set(KEY + "_nome", nome); ls.set(KEY + "_tel", tel);
    showChat(); bubble("agent", GREETING); focusChat();
  });
  compose.addEventListener("submit", function (e) {
    e.preventDefault();
    var t = msgIn.value.trim(); if (!t || msgIn.disabled) return;
    msgIn.value = ""; send(t);
  });
  // FIX: one Esc press closed the photo viewer AND the chat at the same time; now it closes only the top layer.
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !e.defaultPrevented && !panel.hidden) setChat(false); });
  if (!store.get("cf-teaser")) setTimeout(function () { if (panel.hidden) teaser.hidden = false; }, 3500);

  /* ================= Cookie banner (AdOpt) ================= */
  var ck = doc.querySelector(".cookie");
  if (!store.get("cf-cookie")) setTimeout(function () { ck.hidden = false; }, 1200);
  ck.querySelectorAll("[data-ck]").forEach(function (b) { b.addEventListener("click", function () { ck.hidden = true; store.set("cf-cookie", "1"); }); });
})();
