/* SJ Climatização */
(() => {
  // Troque o número aqui se ele mudar (55 + DDD + número).
  const WHATS = '5511970421166';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 899px)');
  const temGsap = !!(window.gsap && window.ScrollTrigger);
  const move = temGsap && !calmo;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const faixa = (v, a, b) => clamp((v - a) / (b - a), 0, 1);

  /* ---------- links de WhatsApp ---------- */
  const link = t => `https://wa.me/${WHATS}?text=` + encodeURIComponent(t);
  $$('[data-wa],[data-wa-texto]').forEach(a => {
    const s = a.dataset.wa;
    a.href = link(a.dataset.waTexto || (s
      ? `Olá! Vim pelo site da SJ Climatização e preciso de ${s}. Podem me passar um orçamento?`
      : 'Olá! Vim pelo site da SJ Climatização e gostaria de solicitar um orçamento.'));
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* ---------- menu ---------- */
  const burger = $('.burger'), menu = $('#menu');
  const abre = v => {
    menu.classList.toggle('on', v);
    burger.setAttribute('aria-expanded', v);
    burger.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = v ? 'hidden' : '';
    $$('main, .pe, .barra').forEach(e => { e.inert = v; });
  };
  burger.addEventListener('click', () => abre(!menu.classList.contains('on')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) abre(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('on')) { abre(false); burger.focus(); } });
  mobile.addEventListener('change', () => abre(false));

  // realce do menu: acompanha a seção na tela e, com o mouse, o item apontado
  const nav = $('.top__nav'), itensNav = $$('.top__nav>a'), marca = document.createElement('span');
  marca.className = 'top__marca'; marca.setAttribute('aria-hidden', 'true'); nav.append(marca);
  const realca = alvo => {
    const a = alvo || $('.top__nav>a[aria-current]');
    if (!a) { marca.style.opacity = 0; return; }
    if (marca.style.opacity !== '1') marca.style.transition = 'opacity .3s ease'; // surge no lugar, sem atravessar o menu
    marca.style.width = a.offsetWidth + 'px'; marca.style.translate = `${a.offsetLeft}px ${a.offsetTop}px`;
    marca.offsetWidth; marca.style.transition = ''; marca.style.opacity = 1;
  };
  itensNav.forEach(a => { a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') realca(a); }); });
  nav.addEventListener('pointerleave', () => realca());
  addEventListener('resize', () => realca());
  if (document.fonts) document.fonts.ready.then(() => realca());

  const secObs = new IntersectionObserver(es => { es.forEach(e => {
    const a = $(`.top__nav a[href="#${e.target.id}"]`);
    if (a) e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  }); if (!nav.matches(':hover')) realca(); }, { rootMargin: '-45% 0px -54% 0px' });
  $$('main > section[id]').forEach(s => secObs.observe(s));

  /* ---------- barra fixa no celular ---------- */
  const visiveis = new Set(), barra = $('.barra');
  const bObs = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target));
    barra.classList.toggle('on', !visiveis.size);
  });
  ['.hero', '#ambiente', '#servicos', '#lugares', '#final', '.pe'].forEach(s => bObs.observe($(s)));

  /* animações contínuas só rodam enquanto aparecem na tela */
  const vivo = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('vivo', e.isIntersecting && !calmo)));

  /* ---------- itens que se alternam ---------- */
  const aletas = $$('.aleta');
  const abreAleta = i => aletas.forEach((x, k) => {
    x.classList.toggle('is-open', k === i);
    $('h3 button', x).setAttribute('aria-expanded', k === i);
  });
  // no celular os cartões já aparecem abertos e passam de lado com o dedo
  const cartoes = () => aletas.forEach(x => {
    const b = $('h3 button', x);
    if (mobile.matches) { b.tabIndex = -1; b.setAttribute('aria-expanded', 'true'); }
    else { b.removeAttribute('tabindex'); b.setAttribute('aria-expanded', x.classList.contains('is-open')); }
  });
  cartoes(); mobile.addEventListener('change', cartoes);
  const abas = $$('.lug [role=tab]'), fotosLug = $$('.lug__foto img'), textos = $$('.lug [role=tabpanel]');
  const abreLugar = i => {
    abas.forEach((a, k) => { a.setAttribute('aria-selected', k === i); a.tabIndex = k === i ? 0 : -1; });
    fotosLug.forEach((f, k) => f.classList.toggle('on', k === i));
    textos.forEach((p, k) => { p.hidden = k !== i; });
    if (move) gsap.fromTo([$('h3', textos[i]), ...$$('li', textos[i]), $('.btn', textos[i])], { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .05, ease: 'expo.out', overwrite: true });
  };

  /* ---------- rolagem suave ---------- */
  let lenis = null;
  if (move) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (window.Lenis && matchMedia('(hover: hover)').matches) {
      lenis = new Lenis({ anchors: { offset: mobile.matches ? -76 : -88 }, lerp: .14 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    }
  }
  const vaiPara = y => lenis ? lenis.scrollTo(y, { duration: .9 }) : scrollTo({ top: y, behavior: calmo ? 'auto' : 'smooth' });

  /* ================= SEU AMBIENTE =================
     Só coleta as informações e monta a mensagem. Quem indica o aparelho é o atendente. */
  const form = $('#form'), larg = $('#larg'), comp = $('#comp'), svg = $('#planta'), canto = $('#canto');
  const est = { pessoas: 2, eletros: 1 }, LIM = { pessoas: [1, 12], eletros: [0, 8] };
  const nf = v => v.toLocaleString('pt-BR'), X0 = 90, Y0 = 80;
  // M = pixels por metro; a planta se reenquadra quando o tamanho muda
  const zoom = { M: 120 }, idealM = () => Math.min(140, 660 / +larg.value, 570 / +comp.value);
  const enquadra = () => {
    const M = idealM(); if (Math.abs(M - zoom.M) < .5) return;
    if (!move) { zoom.M = M; desenha(); } else gsap.to(zoom, { M, duration: .7, ease: 'expo.out', overwrite: true, onUpdate: desenha });
  };
  let res = {};
  function anota() {
    const l = +larg.value, c = +comp.value, sol = form.elements.sol.value === '1';
    res = { l, c, sol, texto: 'Olá! Vim pelo site da SJ Climatização e quero um orçamento.\n\n' +
      `Ambiente: ${nf(l)} x ${nf(c)} m (${nf(l * c)} m²)\nPessoas: ${est.pessoas}\nEletrônicos ligados: ${est.eletros}\nSol: ${sol ? 'da tarde' : 'da manhã ou sombra'}` };
    $('#oL').textContent = `${nf(l)} m`; $('#oC').textContent = `${nf(c)} m`;
    larg.parentElement.style.setProperty('--v', (l - 2) / 8 * 100 + '%'); comp.parentElement.style.setProperty('--v', (c - 2) / 6 * 100 + '%');
    larg.setAttribute('aria-valuetext', `${nf(l)} metros`); comp.setAttribute('aria-valuetext', `${nf(c)} metros`);
    $('#nP').textContent = est.pessoas; $('#nE').textContent = est.eletros;
    $$('.conta button').forEach(b => { b.disabled = est[b.dataset.n] === LIM[b.dataset.n][b.dataset.d < 0 ? 0 : 1]; });
    desenha();
  }
  function desenha() {
    const { l, c, sol } = res, M = zoom.M, z = M / 100, w = l * M, h = c * M, x1 = X0 + w, y1 = Y0 + h, cx = X0 + w / 2;
    let g = ''; for (let x = X0 % M; x < 800; x += M) g += `M${x} 0V700`; for (let y = Y0 % M; y < 700; y += M) g += `M0 ${y}H800`; $('#grade').setAttribute('d', g);
    $$('[data-sala]', svg).forEach(x => { x.setAttribute('width', w); x.setAttribute('height', h); });
    svg.classList.toggle('com-sol', sol);
    $('#aparelho').setAttribute('transform', `translate(${cx} ${Y0 + 14})`);
    canto.setAttribute('transform', `translate(${x1} ${y1})`);
    $('#cotaL').setAttribute('d', `M${X0} 48H${x1}M${X0} 38V58M${x1} 38V58`);
    $('#cotaC').setAttribute('d', `M58 ${Y0}V${y1}M48 ${Y0}H68M48 ${y1}H68`);
    const a = $('#txtL'), b = $('#txtC'); a.textContent = `${nf(l)} m`; b.textContent = `${nf(c)} m`;
    a.setAttribute('x', cx); a.setAttribute('y', 32); b.setAttribute('transform', `translate(40 ${Y0 + h / 2}) rotate(-90)`);
    let f = ''; for (let i = 0; i < 9; i++) { const k = (i - 4) / 4; f += `<path d="M${cx + k * 42} ${Y0 + 36}C${cx + k * 60} ${Y0 + h * .4} ${cx + k * w * .46} ${Y0 + h * .45} ${cx + k * w * .47} ${y1 - 14}"/>`; }
    $('#fluxo').innerHTML = f;
    let s = ''; for (let y = Y0 + 24; y < y1 - 40; y += 40) s += `<path d="M${x1 + 16} ${y}l30 -14"/>`;
    $('#raios').innerHTML = s;
    // pessoas em planta (ombros e cabeça) e eletrônicos junto à parede
    let o = ''; const col = Math.max(1, Math.floor((w - 60 * z) / (80 * z))), lin = Math.ceil(est.pessoas / col), py = Math.min(64 * z, (h - 120 * z) / Math.max(1, lin));
    for (let i = 0; i < est.pessoas; i++) {
      const q = Math.floor(i / col), nr = Math.min(col, est.pessoas - q * col);
      const x = cx + (i % col - (nr - 1) / 2) * 80 * z, y = Y0 + h * .56 + (q - (lin - 1) / 2) * py;
      o += `<g transform="translate(${x} ${y}) scale(${z})"><rect class="ombro" x="-31" y="-11" width="62" height="26" rx="13"/><circle r="11"/></g>`;
    }
    const pe = Math.min(42, (h - 40) / Math.max(1, est.eletros));
    for (let i = 0; i < est.eletros; i++) o += `<rect x="${X0 + 8}" y="${Y0 + h / 2 + (i - est.eletros / 2) * pe + 2}" width="14" height="${pe - 6}" rx="3"/>`;
    $('#itens').innerHTML = o;
  }
  form.addEventListener('input', () => { anota(); enquadra(); });
  form.addEventListener('click', e => {
    const b = e.target.closest('[data-n]'); if (!b) return;
    const [a, z] = LIM[b.dataset.n]; est[b.dataset.n] = clamp(est[b.dataset.n] + +b.dataset.d, a, z); anota();
  });
  // sem isto o celular entende o arrasto do canto como rolagem da página
  canto.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  canto.addEventListener('pointerdown', e => { e.preventDefault(); canto.setPointerCapture(e.pointerId); canto.classList.add('drag'); });
  canto.addEventListener('pointermove', e => {
    if (!canto.hasPointerCapture(e.pointerId)) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), M = zoom.M;
    larg.value = clamp((p.x - X0) / M, 2, Math.min(10, 720 / M)); comp.value = clamp((p.y - Y0) / M, 2, Math.min(8, 640 / M)); anota();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => canto.addEventListener(n, () => { canto.classList.remove('drag'); enquadra(); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const u = link(res.texto), w = open(u, '_blank'); if (w) w.opener = null; else location.href = u;
  });
  zoom.M = idealM(); anota(); vivo.observe($('.planta'));

  /* ================= APARELHO =================
     Dez quadros prontos numa imagem só. Nada é calculado em tempo real: o canvas
     só é redesenhado enquanto as aletas se mexem. O ar e o brilho também são canvas:
     cada um é uma textura única, então o navegador não os redesenha em blocos ao rolar. */
  const QUADROS = 10;
  const folha = new Image(); folha.decoding = 'async';
  const imagem = n => { const m = new Image(); m.src = `assets/img/${n}.webp`; return m.decode ? m.decode().then(() => m) : new Promise((ok, no) => { m.onload = () => ok(m); m.onerror = no; }); };
  const ares = Promise.all(['ar-1', 'ar-2', 'ar-3', 'ar-1'].map(imagem)), luz = imagem('brilho');
  let quadros = [];
  // quatro nuvens de ar que descem, crescem e somem, uma atrás da outra
  const sopra = (tela, imgs) => {
    const c = tela.getContext('2d'), L = 560, A = 442;
    const pinta = t => {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height);
      imgs.forEach((m, n) => {
        const p = (t / 7200 + n / 4) % 1, sx = .95 + .12 * p, sy = .66 + .54 * p;
        c.globalAlpha = p < .3 ? p / .3 * .95 : p < .6 ? .95 - (p - .3) / .3 * .25 : .7 * (1 - (p - .6) / .4);
        c.setTransform(n === 3 ? -sx : sx, 0, 0, sy, tela.width / 2, A * (.04 - .03 + .12 * p));
        c.drawImage(m, -L / 2, 0, L, A);
      });
    };
    let id = 0; const roda = t => { pinta(t); id = requestAnimationFrame(roda); };
    pinta(0);
    if (!calmo) new IntersectionObserver(e => { cancelAnimationFrame(id); if (e[e.length - 1].isIntersecting) id = requestAnimationFrame(roda); }).observe(tela);
  };
  const aparelhos = ['#palco1', '#palco2'].map(id => {
    const el = $(id), corpo = $('.ar__corpo', el), nevoa = $('.ar__nevoa', el), brilho = $('.ar__brilho', el), cv = document.createElement('canvas');
    let v = 0, feito = -1, cx = null;
    ares.then(m => sopra(nevoa, m)).catch(() => {});
    luz.then(m => brilho.getContext('2d').drawImage(m, 0, 0, brilho.width, brilho.height)).catch(() => {});
    const pinta = () => {
      if (!cx) return;
      const x = Math.round(clamp(v, 0, 1) * (QUADROS - 1) * 8) / 8; if (x === feito) return; feito = x;
      const i = Math.floor(x), f = x - i, W = cv.width, H = cv.height;
      cx.globalCompositeOperation = 'copy'; cx.globalAlpha = 1 - f; cx.drawImage(quadros[i], 0, 0);
      if (f) { cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = f; cx.drawImage(quadros[i + 1], 0, 0); }
    };
    return {
      pronto() { cv.width = folha.naturalWidth; cv.height = folha.naturalHeight / QUADROS; cx = cv.getContext('2d'); feito = -1; pinta(); corpo.replaceWith(cv); },
      abre(n) { v = n; nevoa.style.opacity = n * .7; brilho.style.opacity = n * .5; pinta(); }
    };
  });
  const [ar1, ar2] = aparelhos;
  folha.src = 'assets/img/aparelho' + ($('.ar').clientWidth * Math.min(2, devicePixelRatio || 1) > 1100 ? '' : '-m') + '.webp';
  const carregou = (folha.decode ? folha.decode() : new Promise((ok, no) => { folha.onload = ok; folha.onerror = no; })).then(() => {
    // cada quadro vira uma imagem pequena; desenhar da folha inteira pesava na primeira rolagem
    const W = folha.naturalWidth, H = folha.naturalHeight / QUADROS;
    return Promise.all(Array.from({ length: QUADROS }, (_, i) => createImageBitmap(folha, 0, i * H, W, H)));
  }).then(q => { quadros = q; aparelhos.forEach(a => a.pronto()); }).catch(() => {});
  if (!move) { ar1.abre(.8); ar2.abre(.8); }

  /* tela de carregamento: sai com a fonte e o aparelho prontos, ou depois de 3 s */
  const aberto = Promise.race([
    Promise.all([carregou, document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 600))]),
    new Promise(r => setTimeout(r, 3000))
  ]).then(() => $('.carregando').classList.add('foi'));

  /* ================= MOVIMENTO (na ordem da página) ================= */
  if (move) {
    // abertura
    const entra = gsap.timeline({ paused: true })
      .from('#palco1 .ar', { opacity: 0, y: -24, duration: 1.2, ease: 'power2.out' }, 0)
      .from('.hero .linha>span', { yPercent: 110, duration: 1.3, stagger: .12, ease: 'expo.out' }, .2)
      .from('.hero__lado>*', { y: 28, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out' }, .6);
    const liga = { v: 0 };
    aberto.then(() => { entra.play(); return carregou; }).then(() => gsap.to(liga, { v: 1, duration: 1.8, delay: .4, ease: 'power2.inOut', onUpdate: () => ar1.abre(liga.v) }));
    // no computador: aparelho segue o cursor de leve e a abertura se desfaz ao rolar
    gsap.matchMedia().add('(min-width: 900px) and (hover: hover) and (pointer: fine)', () => {
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
        .to('#palco1', { yPercent: 26 }, 0).to('.hero .linha:first-child', { xPercent: -14 }, 0).to('.hero .linha:last-child', { xPercent: 12 }, 0);
      const o = { duration: .9, ease: 'power3.out' }, x = gsap.quickTo('#palco1 .ar', 'x', o), nx = gsap.quickTo('#palco1 .ar__nevoa', 'x', o);
      const segue = e => { const k = e.clientX / innerWidth - .5; x(k * 18); nx(k * 46); };
      const hero = $('.hero'); hero.addEventListener('pointermove', segue, { passive: true });
      return () => hero.removeEventListener('pointermove', segue);
    });

    // manifesto, palavra por palavra
    const falas = $('.falas'), txt = falas.textContent;
    falas.innerHTML = `<span class="sr">${txt}</span><span aria-hidden="true">${txt.split(' ').map(w => `<span class="p off">${w}</span>`).join(' ')}</span>`;
    const ps = $$('.p', falas), pinta = k => ps.forEach((p, i) => p.classList.toggle('off', i >= k * ps.length));
    ScrollTrigger.create({ trigger: falas, start: 'top 82%', end: 'bottom 52%', onUpdate: s => pinta(s.progress), onRefresh: s => pinta(s.progress) });
  }

  /* serviços: passam sozinhos; param com o mouse em cima e quando a pessoa escolhe um */
  { const caixa = $('.aletas'), passos = $('.passos'); let i = 0, parou = calmo, naTela = false, sobre = false, espera = 0;
    const seta = (nome, d) => `<button class="seta" type="button" aria-label="${nome}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
    passos.innerHTML = seta('Serviço anterior', 'M14.5 5.5 8 12l6.5 6.5') + aletas.map(a => `<button class="ponto" type="button" aria-label="${$('h3', a).textContent}"><i></i></button>`).join('') + seta('Próximo serviço', 'M9.5 5.5 16 12l-6.5 6.5');
    const pontos = $$('.ponto', passos), setas = $$('.seta', passos);
    const marca = k => { i = k; pontos.forEach((p, n) => n === k ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')); };
    const vai = k => {
      marca(k);
      if (mobile.matches) caixa.scrollTo({ left: aletas[k].offsetLeft - aletas[0].offsetLeft, behavior: calmo ? 'auto' : 'smooth' });
      else { abreAleta(k); cartoes(); }
    };
    const agenda = () => { clearTimeout(espera); if (!parou && naTela && !sobre && !document.hidden) espera = setTimeout(() => { vai((i + 1) % aletas.length); agenda(); }, 4500); };
    const escolhe = k => { parou = true; clearTimeout(espera); vai(k); };
    marca(0);
    aletas.forEach((a, k) => $('h3 button', a).addEventListener('click', () => escolhe(k)));
    pontos.forEach((p, k) => p.addEventListener('click', () => escolhe(k)));
    setas.forEach((s, k) => s.addEventListener('click', () => escolhe((i + (k ? 1 : -1) + aletas.length) % aletas.length)));
    caixa.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { sobre = true; agenda(); } });
    caixa.addEventListener('pointerleave', () => { sobre = false; agenda(); });
    caixa.addEventListener('focusin', () => { parou = true; clearTimeout(espera); });
    caixa.addEventListener('touchstart', () => { parou = true; clearTimeout(espera); }, { passive: true });
    caixa.addEventListener('scroll', () => {
      if (!mobile.matches) return;
      const fim = caixa.scrollLeft + caixa.clientWidth >= caixa.scrollWidth - 4, passo = aletas[1].offsetLeft - aletas[0].offsetLeft;
      if (parou) marca(fim ? aletas.length - 1 : Math.min(aletas.length - 1, Math.round(caixa.scrollLeft / passo)));
    }, { passive: true });
    document.addEventListener('visibilitychange', agenda);
    mobile.addEventListener('change', () => { caixa.scrollLeft = 0; vai(0); agenda(); });
    new IntersectionObserver(e => { naTela = e[0].isIntersecting; agenda(); }, { threshold: .45 }).observe(caixa);
  }
  if (move) gsap.from('.aletas', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.aletas', start: 'top 88%', once: true } });

  /* dúvidas: abre e fecha deslizando; ao abrir uma, a outra fecha junto */
  { const itens = $$('.faq details'); let espera = 0;
    const mede = () => { clearTimeout(espera); espera = setTimeout(() => temGsap && ScrollTrigger.getAll().forEach(s => { if (s.trigger.matches('.final')) s.refresh(); }), 750); };
    const fecha = d => { d.classList.remove('abre'); mede(); if (calmo) d.open = false; };
    const abreItem = d => {
      itens.forEach(o => { if (o !== d && o.open) fecha(o); });
      d.open = true; d.offsetHeight; d.classList.add('abre'); mede();
    };
    itens.forEach(d => {
      const caixa = document.createElement('div'), p = $('p', d);
      caixa.className = 'faq__r'; p.replaceWith(caixa); caixa.append(p);
      d.removeAttribute('name'); d.classList.add('suave');
      $('summary', d).addEventListener('click', e => { e.preventDefault(); d.classList.contains('abre') ? fecha(d) : abreItem(d); });
      caixa.addEventListener('transitionend', e => { if (e.target === caixa && !d.classList.contains('abre')) d.open = false; });
      // aberto pela busca do navegador (Ctrl+F)
      d.addEventListener('toggle', () => { if (d.open && !d.classList.contains('abre') && !caixa.getAnimations().length) abreItem(d); });
    });
  }

  const vaiLugar = i => { if (abas[i].getAttribute('aria-selected') !== 'true') abreLugar(i); };
  abas.forEach((a, i) => a.addEventListener('click', () => vaiLugar(i)));
  abas.forEach((a, i) => a.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const n = (i + d + abas.length) % abas.length; vaiLugar(n); abas[n].focus({ preventScroll: true });
  }));

  // no celular, deslizar a foto também troca o lugar
  { let x0 = 0, y0 = 0; const foto = $('.lug__foto');
    foto.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    foto.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      const i = abas.findIndex(a => a.getAttribute('aria-selected') === 'true'); vaiLugar(clamp(i + (dx < 0 ? 1 : -1), 0, abas.length - 1));
    }, { passive: true }); }

  if (!move) return;

  // San Juan vira SJ, enquanto a página rola (sem prender)
  gsap.timeline({ defaults: { ease: 'power2.inOut', duration: .6 }, scrollTrigger: { trigger: '.nome', start: 'top 62%', end: 'top 12%', scrub: .6, invalidateOnRefresh: true } })
    .to('.miolo', { width: 0, opacity: 0 }, 0).to('.vao', { width: 0 }, 0)
    .to('.nome__palavra', { scale: () => mobile.matches ? 2 : 1.45 }, 0)
    .to('.nome__leg', { y: () => parseFloat(getComputedStyle($('.nome__palavra')).fontSize) * (mobile.matches ? .5 : .24) }, 0)
    .to('.leg-a', { opacity: 0, duration: .2 }, .15).to('.leg-b', { opacity: 1, duration: .2 }, .3);

  $$('[data-sobe]').forEach(e => gsap.from(e, { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 92%', once: true } }));
  // pai e filho se encontram no centro
  const [pai, filho] = $$('.duo figure');
  gsap.from(pai, { xPercent: -38, rotate: -4, ease: 'none', scrollTrigger: { trigger: '.duo', start: 'top bottom', end: 'top 22%', scrub: .5 } });
  gsap.from(filho, { xPercent: 38, rotate: 4, ease: 'none', scrollTrigger: { trigger: '.duo', start: 'top bottom', end: 'top 22%', scrub: .5 } });

  // encerramento
  gsap.timeline({ scrollTrigger: { trigger: '.final', start: 'top 72%', end: 'top 14%', scrub: .5, onUpdate: s => ar2.abre(faixa(s.progress, .25, 1)) } })
    .from('.lin--a', { x: () => -innerWidth * .6, ease: 'power2.out', duration: .8 }, 0)
    .from('.lin--b', { x: () => innerWidth * .6, ease: 'power2.out', duration: .8 }, 0)
    .from('.final__pe', { y: 50, opacity: 0, duration: .4, ease: 'power2.out' }, .6);

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
