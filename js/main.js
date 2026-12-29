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

  // a linha da barra vai até a seção que está na tela; com o mouse, até o item apontado
  const topo = $('.top'), fio = $('.top__linha i'), nav = $('.top__nav'), itensNav = $$('.top__nav>a');
  let naFinal = false, andou = 0, larguraTopo = topo.clientWidth, curso = 1;
  // medidas guardadas: ler o layout a cada rolagem pesa no celular
  const mede = () => { larguraTopo = topo.clientWidth; curso = document.documentElement.scrollHeight - innerHeight; realca(); };
  const realca = alvo => {
    let ate;
    if (mobile.matches) ate = 40 + (larguraTopo - 40) * andou;
    else {
      const a = alvo || $('.top__nav>a[aria-current]');
      ate = a ? nav.offsetLeft + a.offsetLeft + a.offsetWidth - 14 : naFinal ? larguraTopo : $('.top__logo').offsetWidth - 20;
    }
    fio.style.transform = `scaleX(${clamp((ate - 26) / (larguraTopo - 26), 0, 1).toFixed(4)})`;
  };
  itensNav.forEach(a => { a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') realca(a); }); });
  nav.addEventListener('pointerleave', () => realca());
  new ResizeObserver(mede).observe(document.body);
  addEventListener('scroll', () => { if (mobile.matches) { andou = clamp(scrollY / curso, 0, 1); realca(); } }, { passive: true });
  if (document.fonts) document.fonts.ready.then(mede);

  const secObs = new IntersectionObserver(es => { es.forEach(e => {
    if (e.target.id === 'final') naFinal = e.isIntersecting;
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
  const marcaAba = $('.lug__marca');
  const poeMarca = () => { const a = $('.lug [aria-selected=true]'); marcaAba.style.width = a.offsetWidth + 'px'; marcaAba.style.translate = a.offsetLeft + 'px 0'; };
  const abreLugar = i => {
    const volta = i < abas.findIndex(a => a.getAttribute('aria-selected') === 'true');
    abas.forEach((a, k) => { a.setAttribute('aria-selected', k === i); a.tabIndex = k === i ? 0 : -1; });
    poeMarca();
    fotosLug.forEach((f, k) => { f.classList.toggle('antes', f.classList.contains('on') && k !== i); f.classList.toggle('on', k === i); });
    textos.forEach((p, k) => { p.hidden = k !== i; });
    if (move) entraLugar(i, volta);
  };
  // a foto entra do lado da aba escolhida; o cano desce pelos passos e chega no botão
  const entraLugar = (i, volta) => {
    const p = textos[i], d = { overwrite: true, ease: 'expo.out' };
    gsap.fromTo(fotosLug[i], { clipPath: volta ? 'inset(0 0% 0 100%)' : 'inset(0 100% 0 0%)', scale: 1.08 }, { clipPath: 'inset(0 0% 0 0%)', scale: 1, duration: .9, ...d, ease: 'power4.inOut' });
    desceCano(p);
  };
  const desceCano = p => {
    gsap.fromTo($('ol', p), { '--ate': '0%' }, { '--ate': '100%', duration: 1, ease: 'power2.inOut', overwrite: true });
    gsap.fromTo([$('h3', p), ...$$('li', p)], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .55, delay: k => [0, .08, .42, .6][k] || 0, ease: 'power3.out', overwrite: true });
    gsap.fromTo($('.btn', p), { opacity: 0 }, { opacity: 1, duration: .3, delay: .8, overwrite: true });
  };
  poeMarca(); addEventListener('resize', poeMarca); if (document.fonts) document.fonts.ready.then(poeMarca);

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

  /* ================= A LINHA =================
     Um cano só, com a espessura e as curvas do símbolo. Nasce quente na borda da abertura, liga o
     aparelho, passa pelo texto e chega ao ar da maquete. No fim da página, termina no WhatsApp. */
  const NS = 'http://www.w3.org/2000/svg';
  const cano = el => {
    const frio = el.appendChild(document.createElementNS(NS, 'path')), brasa = el.appendChild(document.createElementNS(NS, 'path'));
    brasa.setAttribute('class', 'brasa');
    let L = 0, q = 0, p = 0;
    const pinta = () => { frio.style.strokeDasharray = `${L * p} ${L + 9}`; brasa.style.strokeDasharray = `${Math.min(q, L * p)} ${L + 9}`; el.style.visibility = p > .001 ? '' : 'hidden'; };
    return {
      get L() { return L; },
      rota(pts, esp, quente = 0) {
        const d = caminho(pts, esp * 50 / 42); q = quente;
        [frio, brasa].forEach(x => { x.setAttribute('d', d); x.setAttribute('stroke-width', esp); });
        brasa.style.display = q ? '' : 'none'; L = frio.getTotalLength(); pinta();
      },
      vai(v) { v = clamp(v, 0, 1); if (v !== p) { p = v; pinta(); } }
    };
  };
  // liga os pontos com cotovelos redondos
  const caminho = (pts, r) => {
    let d = `M${pts[0]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i], [ax, ay] = pts[i - 1], prox = pts[i + 1];
      if (!prox) { d += `L${x} ${y}`; break; }
      const u = Math.hypot(x - ax, y - ay), v = Math.hypot(prox[0] - x, prox[1] - y), k = Math.min(r, u / 2, v / 2);
      if (k < .5) { d += `L${x} ${y}`; continue; }
      const a = [(x - ax) / u, (y - ay) / u], b = [(prox[0] - x) / v, (prox[1] - y) / v];
      d += `L${x - a[0] * k} ${y - a[1] * k}A${k} ${k} 0 0 ${a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0} ${x + b[0] * k} ${y + b[1] * k}`;
    }
    return d;
  };
  // posição dentro da seção, sem contar o que a animação deslocou
  const lugar = (e, sec) => { let x = 0, y = 0, n = e; while (n && n !== sec) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };
  const canos = { hero: cano($('#palco1 .cano')), texto: cano($('.manifesto .cano')), sala: cano($('#descida')), fim: cano($('.final>.cano')) };
  const medida = () => {
    const W = document.documentElement.clientWidth, lado = parseFloat(getComputedStyle($('.hero__copy')).paddingRight);
    return { W, esp: clamp(W * .0155, 8, 26), margem: W - lado + Math.min(lado / 2, 60) };
  };
  let ateAparelho = .3; // fração do cano da abertura em que ele encosta no aparelho
  function rotas() {
    const { W, esp, margem } = medida();
    { const hero = $('.hero'), palco = $('#palco1'), p = lugar(palco, hero), a = lugar($('#palco1 .ar'), hero), y = a.y + a.h * .46 - p.y, X = v => v - p.x;
      canos.hero.rota([[X(-2), y], [X(margem), y], [X(margem), hero.offsetHeight - p.y + 2]], esp, a.x * .56);
      ateAparelho = (a.x + a.w * .25) / canos.hero.L; }
    desenha();
    { const s = $('.manifesto'), f = lugar($('.falas'), s), H = s.offsetHeight, fim = f.y + f.h, y = fim + (H - fim) * .52, x = entradaSala();
      canos.texto.rota([[margem, -2], [margem, y], [x, y], [x, H + 2]], esp); }
    { const s = $('.final'), a = lugar($('#palco2 .ar'), s), b = lugar($('.final__pe .btn'), s), y = a.y + a.h * .46, yb = b.y + b.h / 2;
      canos.fim.rota([[a.x + a.w * .7, y], [margem, y], [margem, yb], [b.x + b.w - 1, yb]], esp); }
  }

  /* ================= SEU AMBIENTE =================
     Só coleta as informações e monta a mensagem. Quem indica o aparelho é o atendente.
     A maquete é isométrica: x = largura, y = comprimento, z = altura, tudo em metros. */
  const form = $('#form'), larg = $('#larg'), comp = $('#comp'), svg = $('#planta'), canto = $('#canto');
  const est = { pessoas: 2, eletros: 1 }, LIM = { pessoas: [1, 12], eletros: [0, 8] };
  const nf = v => v.toLocaleString('pt-BR'), PAREDE = 2.6, CX = .866, CY = .5;
  const vista = { M: 80, ox: 400, oy: 280 }; // pixels por metro e canto do fundo; se ajusta quando o tamanho muda
  const vistaIdeal = () => {
    const l = +larg.value, c = +comp.value, M = Math.min(600 / ((l + c) * CX), 520 / ((l + c) * CY + PAREDE), 104);
    return { M, ox: 400 + (c - l) * CX * M / 2, oy: 330 + (PAREDE - (l + c) * CY) * M / 2 };
  };
  const pt = (x, y, z = 0) => [vista.ox + (x - y) * CX * vista.M, vista.oy + (x + y) * CY * vista.M - z * vista.M];
  const face = (...v) => 'M' + v.map(k => pt(...k).map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
  const enquadra = () => {
    const alvo = vistaIdeal(); if (Math.abs(alvo.M - vista.M) < .3 && Math.abs(alvo.ox - vista.ox) < 1) return;
    if (!move) { Object.assign(vista, alvo); desenha(); } else gsap.to(vista, { ...alvo, duration: .7, ease: 'expo.out', overwrite: true, onUpdate: desenha });
  };
  // no computador o cano cai reto sobre o aparelho do tamanho inicial; no celular, desce pela margem
  const entradaUser = () => { if (!mobile.matches) return 528.3; const m = svg.getScreenCTM(); return (medida().margem - m.e) / m.a; };
  const entradaSala = () => { const m = svg.getScreenCTM(); return m.a * entradaUser() + m.e; };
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
    const { l, c, sol } = res, M = vista.M, d = (s, v) => $(s, svg).setAttribute('d', v), H = PAREDE;
    d('#piso', face([0, 0], [l, 0], [l, c], [0, c]));
    d('#paredeL', face([0, 0], [l, 0], [l, 0, H], [0, 0, H])); d('#paredeC', face([0, 0], [0, c], [0, c, H], [0, 0, H]));
    let g = ''; for (let x = 1; x < l; x++) g += `M${pt(x, 0)}L${pt(x, c)}`; for (let y = 1; y < c; y++) g += `M${pt(0, y)}L${pt(l, y)}`; d('#grade', g);
    // sol: janela na parede do comprimento e o claro que ela deixa no piso
    svg.classList.toggle('com-sol', sol);
    const j0 = c * .3, j1 = c * .72, sx = Math.min(l * .82, 3.2), sy = .3;
    d('#janela', face([0, j0, 1.25], [0, j1, 1.25], [0, j1, 2.1], [0, j0, 2.1]));
    d('#sol', face([sx * .45, j0 + sy], [sx * .45, Math.min(c, j1 + sy)], [sx, Math.min(c, j1 + sy)], [sx, j0 + sy]));
    d('#raio', face([0, j0, 2.1], [0, j1, 1.25], [sx * .45, Math.min(c, j1 + sy)], [sx, Math.min(c, j1 + sy)], [sx, j0 + sy]));
    // telas ligadas, em fila embaixo da janela
    const n = est.eletros, lt = Math.min(.85, (c - .3) / Math.max(1, n)); let s = '';
    for (let i = 0; i < n; i++) { const y = c / 2 + (i - n / 2) * lt + lt * .06, w = lt * .88, h = Math.min(.55, w * .72), k = Math.min(.05, w * .1);
      s += `<path d="${face([.04, y, .42], [.04, y + w, .42], [.04, y + w, .42 + h], [.04, y, .42 + h])}"/><path d="${face([.04, y + k, .42 + k], [.04, y + w - k, .42 + k], [.04, y + w - k, .42 + h - k], [.04, y + k, .42 + h - k])}" class="acesa"/>`; }
    $('#telas').innerHTML = s;
    // aparelho na parede do fundo
    const a0 = l / 2 - .52, a1 = l / 2 + .52, f = .24, z0 = 1.88, z1 = 2.2;
    d('.ap-topo', face([a0, 0, z1], [a1, 0, z1], [a1, f, z1], [a0, f, z1])); d('.ap-lado', face([a1, 0, z0], [a1, f, z0], [a1, f, z1], [a1, 0, z1]));
    d('.ap-frente', face([a0, f, z0], [a1, f, z0], [a1, f, z1], [a0, f, z1])); d('.ap-boca', `M${pt(a0 + .1, f, z0 + .07)}L${pt(a1 - .1, f, z0 + .07)}`); $('.ap-boca').setAttribute('stroke-width', .05 * M);
    // o cano entra por cima, no mesmo ponto em que saiu do texto, e desce até o aparelho
    const m = svg.getScreenCTM();
    if (m) { const k = m.a, topoSec = $('.ambiente').getBoundingClientRect().top, y0 = (topoSec - m.f) / k - 4, X = entradaUser(), [px, py] = pt(l / 2, f / 2, z1), yt = Math.min(30, pt(l / 2, 0, H)[1] - 26);
      canos.sala.rota(Math.abs(X - px) < 1 ? [[px, y0], [px, py]] : [[X, y0], [X, yt], [px, yt], [px, py]], medida().esp / k); }
    // ar: sai do aparelho, abre e pousa no piso
    let v = ''; for (let i = 0; i < 9; i++) { const k = (i - 4) / 4; v += `<path d="M${pt(l / 2 + k * .4, f, z0)}Q${pt(l / 2 + k * Math.min(l * .4, 1), c * .55 + f, z0 - .05)} ${pt(l / 2 + k * (l / 2 - .25), c * .94, .06)}"/>`; }
    $('#fluxo').innerHTML = v;
    // pessoas, do fundo para a frente
    const np = est.pessoas, col = clamp(Math.round(Math.sqrt(np * l / c)), 1, np), lin = Math.ceil(np / col), dx = Math.min(1, (l - .3) / col), dy = Math.min(1, (c - .7) / lin), z = M / 100 * Math.min(1, .55 + Math.min(dx, dy) * .5), gente = [];
    for (let i = 0; i < np; i++) { const q = Math.floor(i / col), nr = Math.min(col, np - q * col); gente.push([l / 2 + (i % col - (nr - 1) / 2) * dx, .5 + (c - .5) * .5 + (q - (lin - 1) / 2) * dy]); }
    $('#pessoas').innerHTML = gente.sort((p, q) => p[0] + p[1] - q[0] - q[1]).map(([x, y]) => `<g transform="translate(${pt(x, y)}) scale(${z})"><ellipse rx="30" ry="15"/><path d="M-21 0V-78A21 21 0 0 1 21 -78V0A21 10 0 0 1 -21 0Z"/><circle cy="-118" r="17"/></g>`).join('');
    // medidas nas bordas da frente e o puxador no canto
    const r = .32, q = .1, [xl, yl] = pt(l / 2, c + r), [xc, yc] = pt(l + r, c / 2);
    d('#cotas', `M${pt(0, c + r)}L${pt(l, c + r)}M${pt(0, c + r - q)}L${pt(0, c + r + q)}M${pt(l, c + r - q)}L${pt(l, c + r + q)}M${pt(l + r, 0)}L${pt(l + r, c)}M${pt(l + r - q, 0)}L${pt(l + r + q, 0)}M${pt(l + r - q, c)}L${pt(l + r + q, c)}`);
    const longe = mobile.matches ? 46 : 32, tl = $('#txtL'), tc = $('#txtC');
    tl.textContent = `${nf(l)} m`; tl.setAttribute('x', xl - longe); tl.setAttribute('y', yl + longe); tc.textContent = `${nf(c)} m`; tc.setAttribute('x', xc + longe); tc.setAttribute('y', yc + longe);
    canto.setAttribute('transform', `translate(${pt(l, c)})`);
    const area = $('#area'), [ax, ay] = pt(l, c); area.textContent = `${nf(l * c)} m²`; area.setAttribute('x', ax); area.setAttribute('y', ay + (mobile.matches ? 112 : 84));
  }
  form.addEventListener('input', () => { anota(); enquadra(); });
  form.addEventListener('click', e => {
    const b = e.target.closest('[data-n]'); if (!b) return;
    const [a, z] = LIM[b.dataset.n]; est[b.dataset.n] = clamp(est[b.dataset.n] + +b.dataset.d, a, z); anota();
  });
  // sem isto o celular entende o arrasto do canto como rolagem da página
  canto.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  canto.addEventListener('pointerdown', e => { e.preventDefault(); if (temGsap) gsap.killTweensOf(vista); canto.setPointerCapture(e.pointerId); canto.classList.add('drag'); });
  canto.addEventListener('pointermove', e => {
    if (!canto.hasPointerCapture(e.pointerId)) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), u = (p.x - vista.ox) / CX / vista.M, v = (p.y - vista.oy) / CY / vista.M;
    larg.value = clamp((u + v) / 2, 2, 10); comp.value = clamp((v - u) / 2, 2, 8); anota();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => canto.addEventListener(n, () => { canto.classList.remove('drag'); enquadra(); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const u = link(res.texto), w = open(u, '_blank'); if (w) w.opener = null; else location.href = u;
  });
  Object.assign(vista, vistaIdeal()); anota(); vivo.observe($('.planta'));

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
    const el = $(id), corpo = $('.ar__corpo', el), nevoa = $('.ar__nevoa', el), brilho = $('.ar__brilho', el), visor = $('.visor', el), cv = document.createElement('canvas');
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
      // n = força do ar (0 a 1), aba = quanto a aleta abre
      abre(n, aba = 1) { v = n * aba; nevoa.style.opacity = n * .7; brilho.style.opacity = n * .5; pinta(); },
      graus(n) { const g = Math.round(n) + '°'; if (visor.textContent !== g) visor.textContent = g; }
    };
  });
  const [ar1, ar2] = aparelhos;
  folha.src = 'assets/img/aparelho' + ($('.ar').clientWidth * Math.min(2, devicePixelRatio || 1) > 1100 ? '' : '-m') + '.webp';
  const carregou = (folha.decode ? folha.decode() : new Promise((ok, no) => { folha.onload = ok; folha.onerror = no; })).then(() => {
    // cada quadro vira uma imagem pequena; desenhar da folha inteira pesava na primeira rolagem
    const W = folha.naturalWidth, H = folha.naturalHeight / QUADROS;
    return Promise.all(Array.from({ length: QUADROS }, (_, i) => createImageBitmap(folha, 0, i * H, W, H)));
  }).then(q => { quadros = q; aparelhos.forEach(a => a.pronto()); }).catch(() => {});
  if (!move) { ar1.abre(1, .8); ar2.abre(1, .8); }

  /* tela de carregamento: o símbolo se desenha uma vez e pousa na barra. Sai com a fonte e o aparelho
     prontos, ou depois de 3 s. Quem volta na mesma visita não espera o desenho. */
  let jaViu = false; try { jaViu = sessionStorage.sj === '1'; sessionStorage.sj = '1'; } catch { }
  const aberto = Promise.race([
    Promise.all([carregou, document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, jaViu || calmo ? 0 : 1100))]),
    new Promise(r => setTimeout(r, 3000))
  ]).then(() => {
    const tela = $('.carregando'), s = $('svg', tela), a = $('.top__logo img').getBoundingClientRect(), b = s.getBoundingClientRect();
    tela.classList.add('foi');
    if (calmo || !s.animate) { s.style.opacity = 0; return; }
    s.animate([{ transform: 'none' }, { transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width * 266 / 1502.9 / b.width})` }], { duration: 850, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'forwards' });
  });

  /* ================= MOVIMENTO (na ordem da página) ================= */
  if (move) {
    // abertura: a linha nasce quente na borda, chega ao aparelho e só então ele liga
    const ar = { v: 0, aba: 1, graus: 31 }, sopraAr = () => { ar1.abre(ar.v, ar.aba); ar1.graus(ar.graus); };
    ar1.graus(31);
    gsap.timeline({ paused: true, id: 'entra' })
      .from('#palco1 .ar', { opacity: 0, y: -24, duration: 1, ease: 'power2.out' }, 0)
      .from('.hero .linha>span', { yPercent: 110, duration: 1.2, stagger: .1, ease: 'expo.out' }, .1)
      .from('.hero__lado>*', { y: 24, opacity: 0, duration: .9, stagger: .08, ease: 'expo.out' }, .45);
    const linha = { p: 0 }, corre = () => canos.hero.vai(linha.p);
    aberto.then(() => { gsap.getById('entra').play(); return Promise.race([carregou, new Promise(r => setTimeout(r, 1500))]); }).then(() => {
      gsap.timeline({ delay: .45 })
        .to(linha, { p: () => ateAparelho, duration: .8, ease: 'power2.in', onUpdate: corre })
        .to(ar, { v: 1, duration: 1.5, ease: 'power2.inOut', onUpdate: sopraAr })
        .to(ar, { graus: 22, duration: 2.6, ease: 'power1.out', onUpdate: sopraAr }, '<')
        .to(linha, { p: 1, duration: 1.7, ease: 'power2.out', onUpdate: corre }, '<');
    });
    // tocar no aparelho liga e desliga o ar
    const chave = $('.ar__liga');
    chave.addEventListener('click', () => {
      const on = chave.getAttribute('aria-pressed') !== 'true';
      chave.setAttribute('aria-pressed', on);
      $('#palco1').classList.toggle('desligado', !on); if (on) ar.graus = 31;
      gsap.to(ar, { v: on ? 1 : 0, graus: on ? 22 : ar.graus, duration: on ? 1.4 : .7, ease: 'power2.inOut', overwrite: true, onUpdate: sopraAr });
    });
    // no computador: o cursor aponta o ar (a aleta sobe e desce, a névoa inclina) e a abertura se desfaz ao rolar
    gsap.matchMedia().add('(min-width: 900px) and (hover: hover) and (pointer: fine)', () => {
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
        .to('#palco1', { yPercent: 26 }, 0).to('.hero .linha:first-child', { xPercent: -14 }, 0).to('.hero .linha:last-child', { xPercent: 12 }, 0);
      const o = { duration: .9, ease: 'power3.out' }, nx = gsap.quickTo('#palco1 .ar__nevoa', 'x', o), nk = gsap.quickTo('#palco1 .ar__nevoa', 'skewX', o);
      gsap.set('#palco1 .ar__nevoa', { transformOrigin: '50% 0%' });
      const segue = e => {
        const k = e.clientX / innerWidth - .5; nx(k * 40); nk(k * -26);
        gsap.to(ar, { aba: clamp(.45 + e.clientY / innerHeight * .75, .45, 1), duration: .9, ease: 'power3.out', overwrite: 'auto', onUpdate: sopraAr });
      };
      const hero = $('.hero'); hero.addEventListener('pointermove', segue, { passive: true });
      return () => hero.removeEventListener('pointermove', segue);
    });

    // manifesto, palavra por palavra
    const falas = $('.falas'), txt = falas.textContent;
    falas.innerHTML = `<span class="sr">${txt}</span><span aria-hidden="true">${txt.split(' ').map(w => `<span class="p off">${w}</span>`).join(' ')}</span>`;
    const ps = $$('.p', falas), pinta = k => ps.forEach((p, i) => p.classList.toggle('off', i >= k * ps.length));
    ScrollTrigger.create({ trigger: falas, start: 'top 82%', end: 'bottom 52%', onUpdate: s => pinta(s.progress), onRefresh: s => pinta(s.progress) });

    // a linha continua: acompanha o texto, atravessa a página e desce até o ar da maquete, que então liga
    rotas(); ScrollTrigger.addEventListener('refreshInit', rotas);
    const corrida = (alvo, trigger, start, end, fim) => gsap.to({ p: 0 }, { p: 1, ease: 'none', scrollTrigger: { trigger, start, end, scrub: .4 }, onUpdate() { const p = this.targets()[0].p; alvo.vai(p); if (fim) fim(p); } });
    corrida(canos.texto, '.manifesto', 'top 92%', 'bottom 62%');
    corrida(canos.sala, '.ambiente', 'top 62%', 'top 14%', p => svg.classList.toggle('ligado', p > .97));
  } else {
    // sem movimento: tudo desenhado e ligado
    const pronto = () => { rotas(); Object.values(canos).forEach(k => k.vai(1)); };
    pronto(); svg.classList.add('ligado'); addEventListener('resize', pronto); addEventListener('load', pronto); if (document.fonts) document.fonts.ready.then(pronto);
    $('.ar__liga').remove();
  }

  /* serviços: passam sozinhos; param com o mouse em cima e quando a pessoa escolhe um */
  { const caixa = $('.aletas'), passos = $('.passos'); let i = 0, parou = calmo, naTela = false, sobre = false, espera = 0, segue = 0;
    const seta = (nome, d, l) => `<button class="seta seta--${l}" type="button" aria-label="${nome}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
    passos.innerHTML = `<div class="passos__cano"><i></i>${aletas.map(a => `<button class="ponto" type="button" aria-label="${$('h3', a).textContent}"><i></i></button>`).join('')}</div>` + seta('Serviço anterior', 'M14.5 5.5 8 12l6.5 6.5', 'a') + seta('Próximo serviço', 'M9.5 5.5 16 12l-6.5 6.5', 'b');
    const pontos = $$('.ponto', passos), setas = $$('.seta', passos);
    // o cano enche até o serviço da vez; quando passa sozinho, segue devagar até o próximo
    const enche = (pct, tempo, curva) => { const s = $('.passos__cano>i', passos).style; s.setProperty('--tempo', tempo); s.setProperty('--curva', curva); s.setProperty('--ate', pct + '%'); };
    const no = k => (k + .5) / aletas.length * 100;
    const marca = k => { i = k; enche(no(k), '.7s', 'var(--ease)'); pontos.forEach((p, n) => { p.classList.toggle('cheio', n <= k); n === k ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current'); }); };
    const vai = k => {
      marca(k);
      if (mobile.matches) caixa.scrollTo({ left: aletas[k].offsetLeft - aletas[0].offsetLeft, behavior: calmo ? 'auto' : 'smooth' });
      else { abreAleta(k); cartoes(); }
    };
    const agenda = () => {
      clearTimeout(espera); clearTimeout(segue); enche(no(i), '.7s', 'var(--ease)');
      if (parou || !naTela || sobre || document.hidden) return;
      segue = setTimeout(() => enche(Math.min(100, no(i + 1)) - (i < aletas.length - 1 ? 1.5 : 0), '3.8s', 'linear'), 700);
      espera = setTimeout(() => { vai((i + 1) % aletas.length); agenda(); }, 4500);
    };
    const escolhe = k => { parou = true; agenda(); vai(k); };
    marca(0);
    aletas.forEach((a, k) => $('h3 button', a).addEventListener('click', () => escolhe(k)));
    pontos.forEach((p, k) => p.addEventListener('click', () => escolhe(k)));
    setas.forEach((s, k) => s.addEventListener('click', () => escolhe((i + (k ? 1 : -1) + aletas.length) % aletas.length)));
    caixa.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { sobre = true; agenda(); } });
    caixa.addEventListener('pointerleave', () => { sobre = false; agenda(); });
    caixa.addEventListener('focusin', () => { parou = true; agenda(); });
    caixa.addEventListener('touchstart', () => { parou = true; agenda(); }, { passive: true });
    caixa.addEventListener('scroll', () => {
      if (!mobile.matches) return;
      const fim = caixa.scrollLeft + caixa.clientWidth >= caixa.scrollWidth - 4, passo = aletas[1].offsetLeft - aletas[0].offsetLeft;
      if (parou) marca(fim ? aletas.length - 1 : Math.min(aletas.length - 1, Math.round(caixa.scrollLeft / passo)));
    }, { passive: true });
    document.addEventListener('visibilitychange', agenda);
    mobile.addEventListener('change', () => { caixa.scrollLeft = 0; vai(0); agenda(); });
    new IntersectionObserver(e => { naTela = e[0].isIntersecting; agenda(); }, { threshold: .45 }).observe(caixa);
  }
  if (move) ScrollTrigger.create({ trigger: '.lug', start: 'top 62%', once: true, onEnter: () => desceCano(textos[abas.findIndex(a => a.getAttribute('aria-selected') === 'true')]) });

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

  // San Juan vira SJ, enquanto a página rola (sem prender): o S e o J se encaixam, a linha acende e nasce a marca
  gsap.set('.letra .brasa', { opacity: 0 });
  gsap.timeline({ defaults: { ease: 'power2.inOut', duration: .6 }, scrollTrigger: { trigger: '.nome', start: 'top 62%', end: 'top 12%', scrub: .6, invalidateOnRefresh: true } })
    .to('.miolo', { opacity: 0, duration: .34, ease: 'power1.in' }, 0).to('.miolo', { width: 0, paddingLeft: 0 }, 0).to('.vao', { width: 0 }, 0)
    .to('.nome__palavra', { scale: () => mobile.matches ? 1.9 : 1.4 }, 0)
    .to('.nome__leg', { y: () => parseFloat(getComputedStyle($('.nome__palavra')).fontSize) * (mobile.matches ? .42 : .16) }, 0)
    .to('.letra .brasa', { opacity: 1, duration: .14 }, .54)
    .to('.leg-a', { opacity: 0, duration: .2 }, .15).to('.leg-b', { opacity: 1, duration: .2 }, .34);

  $$('[data-sobe]').forEach(e => gsap.from(e, { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 92%', once: true } }));
  // pai e filho se encontram no centro e fecham a silhueta da marca
  const [pai, filho] = $$('.duo figure');
  gsap.from(pai, { xPercent: -34, ease: 'none', scrollTrigger: { trigger: '.duo', start: 'top bottom', end: 'top 22%', scrub: .5 } });
  gsap.from(filho, { xPercent: 34, ease: 'none', scrollTrigger: { trigger: '.duo', start: 'top bottom', end: 'top 22%', scrub: .5 } });

  // encerramento: o aparelho liga, a linha sai dele, desce pela margem e termina no WhatsApp
  ar2.graus(31);
  gsap.timeline({ scrollTrigger: { trigger: '.final', start: 'top 72%', end: 'top 12%', scrub: .5, onUpdate: s => { const k = faixa(s.progress, .15, .7); ar2.abre(k); ar2.graus(31 - 9 * k); canos.fim.vai(faixa(s.progress, .3, 1)); } } })
    .from('.lin--a', { x: () => -innerWidth * .6, ease: 'power2.out', duration: .8 }, 0)
    .from('.lin--b', { x: () => innerWidth * .6, ease: 'power2.out', duration: .8 }, 0)
    .from('.final__pe', { y: 50, opacity: 0, duration: .35, ease: 'power2.out' }, .35);

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
