/* =====================================================================
   CONFIGURAÇÃO (preencha os TODOs)
   ===================================================================== */
const BUY_URL       = "https://flyve.com.br/";               // TODO: link exato da página do livro (a contracapa indica flyve.com.br)
const LAUNCH_DATE   = "2026-12-07T00:00:00-03:00";          // pré-venda (America/Sao_Paulo)
const GA_ID         = "G-XXXXXXXXXX";                       // TODO: ID do Google Analytics 4
const FORM_ENDPOINT = "https://formsubmit.co/ajax/jvramos2309@gmail.com"; // TODO: confirmar no FormSubmit ou trocar por https://formspree.io/f/SEU_ID

(function () {
  "use strict";
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };


  /* ---------- Céu estrelado (inspirado no fundo da capa) ---------- */
  (function starfield() {
    const host = $("#starfield"); if (!host) return;
    let seed = 2309; // determinístico: o céu é sempre o mesmo
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const W = 1600, H = 1000;
    let out = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><filter id="sf-glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3"/></filter>' +
      '<filter id="sf-soft"><feGaussianBlur stdDeviation="0.6"/></filter></defs>';
    // poeira: muitos pontos minúsculos
    out += '<g fill="var(--color-cream)">';
    for (let i = 0; i < 420; i++) {
      const r = 0.35 + rnd() * rnd() * 1.1;
      out += '<circle cx="' + (rnd() * W).toFixed(1) + '" cy="' + (rnd() * H).toFixed(1) + '" r="' + r.toFixed(2) + '" opacity="' + (0.18 + rnd() * 0.6).toFixed(2) + '"/>';
    }
    out += '</g>';
    // estrelas médias com leve desfoque
    out += '<g fill="var(--color-cream)" filter="url(#sf-soft)">';
    for (let i = 0; i < 40; i++) {
      out += '<circle cx="' + (rnd() * W).toFixed(1) + '" cy="' + (rnd() * H).toFixed(1) + '" r="' + (1.1 + rnd() * 1.1).toFixed(2) + '" opacity="' + (0.55 + rnd() * 0.4).toFixed(2) + '"/>';
    }
    out += '</g>';
    // brilhos lilás com halo (micro-acento 2: --sparkle)
    for (let i = 0; i < 22; i++) {
      const x = (rnd() * W).toFixed(1), y = (rnd() * H).toFixed(1);
      out += '<circle cx="' + x + '" cy="' + y + '" r="' + (3 + rnd() * 3).toFixed(1) + '" fill="var(--color-lilac)" opacity=".55" filter="url(#sf-glow)"/>' +
             '<circle cx="' + x + '" cy="' + y + '" r="1.3" fill="var(--color-cream)" opacity=".9"/>';
    }
    // estrelas de quatro pontas
    for (let i = 0; i < 7; i++) {
      const x = rnd() * W, y = rnd() * H, s = 4 + rnd() * 5;
      const d = 'M' + x + ' ' + (y - s) + 'Q' + x + ' ' + y + ' ' + (x + s) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + s) + 'Q' + x + ' ' + y + ' ' + (x - s) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - s) + 'z';
      out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (s * 0.9).toFixed(1) + '" fill="var(--color-cream)" opacity=".18" filter="url(#sf-glow)"/>' +
             '<path d="' + d + '" fill="var(--color-cream)" opacity=".9"/>';
    }
    host.innerHTML = out + '</svg>';
  })();

  /* ---------- Links de compra ---------- */
  $$("[data-buy]").forEach(a => {
    a.href = BUY_URL; a.target = "_blank"; a.rel = "noopener noreferrer";
  });

  /* ---------- Tema ---------- */
  const root = document.documentElement;
  const metaTheme = $("#meta-theme");
  const syncMeta = () => {
    const cs = getComputedStyle(root);
    metaTheme.setAttribute("content", cs.getPropertyValue("--bg").trim() || cs.getPropertyValue("--color-night").trim());
  };
  syncMeta();
  $(".theme-toggle").addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    store.set("jv-theme", next);
    syncMeta();
  });
  window.matchMedia("(prefers-color-scheme: light)").addEventListener?.("change", e => {
    if (!store.get("jv-theme")) { root.setAttribute("data-theme", e.matches ? "light" : "dark"); syncMeta(); }
  });

  /* ---------- Menu mobile ---------- */
  const nav = $("#site-nav"), toggle = $(".menu-toggle");
  const setMenu = open => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    setMenu(open);
    if (open) $("a", nav).focus();
  });
  $$("a", nav).forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
  });

  /* ---------- Item ativo do menu ---------- */
  const links = $$(".nav-list a");
  const sections = links.map(a => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(a => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + en.target.id));
          links.forEach(a => a.hasAttribute("aria-current") && a.setAttribute("aria-current", "true"));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- Countdown ---------- */
  const target = new Date(LAUNCH_DATE).getTime();
  const pad = n => String(n).padStart(2, "0");
  const boxes = $$("[data-countdown]");
  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      boxes.forEach(b => { b.innerHTML = '<p class="countdown-done">Já disponível</p>'; });
      clearInterval(timer); return;
    }
    const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24,
          m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
    boxes.forEach(b => {
      $("[data-d]", b).textContent = pad(d); $("[data-h]", b).textContent = pad(h);
      $("[data-m]", b).textContent = pad(m); $("[data-s]", b).textContent = pad(s);
      $(".countdown-grid", b).setAttribute("aria-label", `Faltam ${d} dias, ${h} horas e ${m} minutos para a pré-venda`);
    });
  }
  const timer = setInterval(tick, 1000); tick();

  /* ---------- Galeria ---------- */
  const slides = $$(".slide"), thumbsList = $(".thumbs");
  let current = 0;
  slides.forEach((sl, i) => {
    const li = document.createElement("li"), btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("aria-label", `Ver imagem ${i + 1} de ${slides.length}`);
    const clone = sl.querySelector("svg, img").cloneNode(true);
    clone.removeAttribute("role"); clone.setAttribute("aria-hidden", "true");
    if (clone.tagName === "IMG") { clone.alt = ""; clone.loading = "lazy"; }
    btn.appendChild(clone);
    btn.addEventListener("click", () => go(i));
    li.appendChild(btn); thumbsList.appendChild(li);
  });
  $("[data-total]").textContent = pad(slides.length);
  function go(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("is-active", k === current));
    $$("button", thumbsList).forEach((b, k) => b.setAttribute("aria-current", String(k === current)));
    $("[data-current]").textContent = pad(current + 1);
  }
  $("[data-prev]").addEventListener("click", () => go(current - 1));
  $("[data-next]").addEventListener("click", () => go(current + 1));
  $(".gallery").addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") { go(current - 1); e.preventDefault(); }
    if (e.key === "ArrowRight") { go(current + 1); e.preventDefault(); }
  });
  go(0);

  /* ---------- Abas das estações ---------- */
  const tabs = $$('[role="tab"]');
  function selectTab(tab, focus) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => selectTab(t));
    t.addEventListener("keydown", e => {
      let n = null;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft")  n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") n = 0;
      if (e.key === "End")  n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); selectTab(tabs[n], true); }
    });
  });

  /* ---------- Reveal discreto ---------- */
  const reveals = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(el => el.classList.add("is-visible"));
  } else {
    const ro = new IntersectionObserver((entries, obs) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-visible"); obs.unobserve(en.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(el => ro.observe(el));
  }

  /* ---------- Formulário ---------- */
  const form = $("#contact-form"), status = $("#form-status");
  const rules = {
    "f-nome":  v => v.trim().length >= 2 || "Escreva seu nome (pelo menos 2 letras).",
    "f-email": v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Escreva um e-mail válido, como nome@email.com.",
    "f-msg":   v => v.trim().length >= 10 || "Escreva uma mensagem com pelo menos 10 caracteres."
  };
  function validate(input) {
    const res = rules[input.id](input.value);
    const err = $("#" + input.getAttribute("aria-describedby"));
    const ok = res === true;
    input.setAttribute("aria-invalid", String(!ok));
    err.textContent = ok ? "" : res;
    return ok;
  }
  Object.keys(rules).forEach(id => $("#" + id).addEventListener("blur", e => validate(e.target)));
  function showStatus(msg, ok) {
    status.textContent = msg;
    status.className = "form-status is-visible" + (ok ? " is-success" : "");
    status.focus();
  }
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const inputs = Object.keys(rules).map(id => $("#" + id));
    const results = inputs.map(validate);
    const firstBad = inputs[results.indexOf(false)];
    if (firstBad) { firstBad.focus(); return; }
    const btn = $('button[type="submit"]', form);
    btn.disabled = true; btn.textContent = "Enviando…";
    try {
      const res = await fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      showStatus("Mensagem enviada. J. V. Ramos responde pelo e-mail que você informou.", true);
    } catch (err) {
      showStatus("A mensagem não foi enviada. Confira sua conexão e tente de novo, ou escreva direto para jvramos2309@gmail.com.", false);
    } finally {
      btn.disabled = false; btn.textContent = "Enviar mensagem";
    }
  });

  /* ---------- Cookies + GA4 (só após consentimento) ---------- */
  const banner = $("#cookie");
  function loadGA() {
    if (window.__gaLoaded || !GA_ID || GA_ID === "G-XXXXXXXXXX") return; // não carrega com ID placeholder
    window.__gaLoaded = true;
    const s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date()); gtag("config", GA_ID, { anonymize_ip: true });
  }
  const consent = store.get("jv-consent");
  if (consent === "granted") loadGA();
  else if (!consent) banner.classList.add("is-visible");
  $$("[data-consent]", banner).forEach(b => b.addEventListener("click", () => {
    store.set("jv-consent", b.dataset.consent);
    banner.classList.remove("is-visible");
    if (b.dataset.consent === "granted") loadGA();
    else if (window.__gaLoaded) location.reload(); // recusou depois de aceitar: recarrega sem GA
  }));
  $("#cookie-prefs").addEventListener("click", () => { banner.classList.add("is-visible"); $("button", banner).focus(); });


  /* ---------- Conteúdo editável pelo painel (Pages CMS: content/*.json) ---------- */

  // Aceita só caminhos do próprio site ou endereços https
  const safeSrc = s => (typeof s === "string" && /^(\/|img\/|https:\/\/)/.test(s.trim())) ? s.trim() : "";
  const getJSON = url => fetch(url, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const paragraphs = (el, text) => {
    el.textContent = "";
    String(text).split(/\n\s*\n/).map(s => s.trim()).filter(Boolean).forEach(par => {
      const p = document.createElement("p"); p.textContent = par; el.appendChild(p);
    });
  };

  getJSON("content/autor.json").then(d => {
    const foto = safeSrc(d.foto);
    if (foto) $("#autor-foto").src = foto;
    if (d.legenda) $("#autor-legenda").textContent = d.legenda;
    const bio = $("#autor-bio");
    if (d.bio && String(d.bio).trim()) { paragraphs(bio, d.bio); bio.hidden = false; }
  }).catch(() => { /* sem o arquivo, fica o conteúdo padrão da página */ });

  getJSON("content/depoimentos.json").then(d => {
    const items = (Array.isArray(d.lista) ? d.lista : []).filter(x => x && x.nome && x.texto);
    if (!items.length) return;
    const list = $("#depo-lista"), tpl = $("#avatar-padrao");
    items.forEach(x => {
      const li = document.createElement("li"); li.className = "depo-card";
      const q = document.createElement("blockquote"); q.textContent = String(x.texto).trim();
      const autor = document.createElement("p"); autor.className = "depo-autor";
      const av = document.createElement("span"); av.className = "depo-avatar";
      const foto = safeSrc(x.foto);
      if (foto) {
        const img = document.createElement("img");
        img.src = foto; img.alt = "Foto de " + x.nome; img.loading = "lazy"; img.width = 104; img.height = 104;
        img.addEventListener("error", () => { av.textContent = ""; av.appendChild(tpl.content.cloneNode(true)); });
        av.appendChild(img);
      } else {
        av.appendChild(tpl.content.cloneNode(true));
      }
      const nome = document.createElement("span"); nome.className = "depo-nome";
      const strong = document.createElement("strong"); strong.textContent = x.nome; nome.appendChild(strong);
      if (x.contexto) { const ctx = document.createElement("span"); ctx.textContent = x.contexto; nome.appendChild(ctx); }
      autor.append(av, nome); li.append(q, autor); list.appendChild(li);
    });
    list.hidden = false;
    $("#depo-head").hidden = false; $("#depo-head").classList.add("is-visible");
    $("#depo-vazio").hidden = true;
  }).catch(() => {});

  $("#year").textContent = new Date().getFullYear();
})();
