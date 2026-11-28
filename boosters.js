/* Boosters du site : page « Boosters » (menu Cartes), dans le style de la maquette validée.
   On y ouvre des boosters de 3 cartes avec les points de la boutique. Le tirage est fait par le serveur (mêmes chances qu'en live).
   S'appuie sur window.lcCompte (compte Twitch). */
(function () {
  var C = function () { return window.lcCompte; };
  var g = function (i) { return document.getElementById(i); };
  function esc(t) { var d = document.createElement('div'); d.textContent = t == null ? '' : t; return d.innerHTML; }
  function n(x) { return Number(x || 0).toLocaleString('fr-FR'); }
  function api(chemin, body) { var c = C(); return c.appel(chemin, {session: c.sess(), body: body}); }
  function connecte() { var c = C(); return c && c.etat() === 'in' && c.moi(); }

  // ---- Les boosters : couleurs du paquet (mêmes thèmes que la maquette) ----
  var LOTS = {
    s1: {nom: 'Saison 1', court: 'SAISON 1', txt: 'Trois cartes de la Saison 1.', fa: '#ff8a78', fb: '#c8202a', fc: '#5a0810', fd: '#e5434a', ink: '#f6dd92', cr: '#43050b', e1: '#f4d98a', glow: '#c8202a'},
    halloween: {nom: 'Halloween', court: 'HALLOWEEN', txt: 'Trois cartes de la Saison Halloween.', fa: '#b07cff', fb: '#5a22b0', fc: '#1c0840', fd: '#8148e6', ink: '#ffb45a', cr: '#160632', e1: '#ffb45a', glow: '#7a3fe0'},
    s2: {nom: 'Saison 2', court: 'SAISON 2', txt: 'Trois cartes de la Saison 2.', fa: '#66b2ff', fb: '#1a5fd0', fc: '#071f55', fd: '#3383ec', ink: '#f6dd92', cr: '#061a44', e1: '#f4d98a', glow: '#1a5fd0'},
    arcade: {nom: 'Arcade', court: 'ARCADE', txt: 'Trois cartes Arcade différentes, d’abord parmi celles que tu n’as pas encore.', fa: '#3a3f4a', fb: '#16181d', fc: '#0a0b0e', fd: '#2a2e36', ink: '#e2b866', cr: '#000000', e1: '#e2b866', glow: '#c79a4b'}
  };
  var ORDRE = ['s1', 'halloween', 's2', 'arcade'];
  var RNOM = {commune: 'Commune', peucommune: 'Peu commune', rare: 'Rare', legendaire: 'Légendaire', speciale: 'Spéciale', tarot: 'Tarot', c: 'Commune', u: 'Peu commune', r: 'Rare', l: 'Légendaire', s: 'Secrète'};
  var RCOL = {commune: '#9aa0aa', peucommune: '#3fcf9b', rare: '#4a8aff', legendaire: '#ffb02e', speciale: '#ff5fa8', tarot: '#c8a2ff', c: '#9aa0aa', u: '#3fcf9b', r: '#4a8aff', l: '#ffb02e', s: '#ff5fa8'};
  var RANG = {commune: 0, peucommune: 1, rare: 2, legendaire: 3, speciale: 4, c: 0, u: 1, r: 2, l: 3, s: 4, tarot: 5};
  var ERR = {solde: 'Pas assez de points pour le moment.', ferme: 'Les boosters ne sont pas disponibles pour le moment.', trop_vite: 'Une seconde : ton dernier booster est encore en cours.', lot: 'Ce booster n’existe pas.', session: 'Ta connexion a expiré : reconnecte-toi.'};
  var MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace";

  var css = [
    '.bst-w{max-width:none!important;padding:0 28px}',
    '.bst-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;margin-bottom:18px}',
    '.bst-head .bst-sol{font-family:' + MONO + ';font-size:13px;color:var(--accent)}',
    '.bst-lay{display:flex;flex-wrap:wrap;align-items:stretch;border:1px solid var(--line);min-height:640px}',
    '.bst-list{flex:0 1 300px;min-width:240px;border-right:1px solid var(--line);padding:8px 0;background:var(--panel)}',
    '.bst-it{display:flex;align-items:center;gap:14px;width:100%;min-height:74px;padding:12px 24px;border:0;border-bottom:1px solid var(--line);cursor:pointer;background:transparent;color:var(--muted);text-align:left;font:inherit}',
    '.bst-it:last-child{border-bottom:0}.bst-it:hover{color:var(--text)}',
    '.bst-it[aria-pressed=true]{background:color-mix(in srgb,var(--text) 6%,transparent);color:var(--text)}',
    '.bst-it[disabled]{cursor:default}',
    '.bst-th{flex:none;width:34px;height:50px}',
    '.bst-it .tx{display:flex;flex-direction:column;gap:3px;flex:1;min-width:0}',
    '.bst-it .nm{font-family:var(--display);font-size:15px;letter-spacing:.02em;text-transform:uppercase}',
    '.bst-it .sb{font-family:' + MONO + ';font-size:11px;color:var(--muted)}',
    '.bst-it .mk{font-size:10px;color:transparent}.bst-it[aria-pressed=true] .mk{color:var(--accent)}',
    '.bst-stage{flex:999 1 640px;min-width:0;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 56px;padding:24px 28px;color:#ece8df;scroll-margin-top:84px;' +
      'background:radial-gradient(ellipse at 32% 45%,var(--glow66) 0%,transparent 50%),radial-gradient(ellipse at 85% 75%,var(--glow33) 0%,transparent 55%),#121315}',
    '.bst-pack{flex:1 1 340px;max-width:480px;min-width:0;padding:10px 0}',
    '.bst-pack.big{flex:none;width:100%;max-width:820px;margin:0 auto;padding:0}',
    '#bstpk>div{width:100%}',
    '.bst-son{align-self:flex-start;border:0;background:transparent;color:#8d8a83;font:500 12px ' + "'JetBrains Mono',ui-monospace,monospace" + ';cursor:pointer;padding:4px 0}.bst-son:hover{color:#ece8df}',
    '.bst-astuce{margin:-6px 0 0;font-size:12px;color:#8d8a83}',
    '.bst-caps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;width:100%;max-width:700px;margin:0 auto;padding:0 2%}',
    '.bst-caps .bst-cap{flex-wrap:wrap;row-gap:2px}',
    '.bst-caps .bst-fl{display:none}.bst-caps .bst-cap{margin-top:0}',
    '.bst-caps .bst-c{width:auto}.bst-caps .bst-c.bst-vu .bst-cap,.bst-caps .bst-c.bst-vu .bst-sub{opacity:1}',
    '.bst-info{flex:1 1 320px;max-width:440px;display:flex;flex-direction:column;gap:22px;padding:10px 10px 10px 0}',
    '.bst-k{margin:0;font-family:' + MONO + ';font-size:12px;letter-spacing:.04em;color:#d8d3c8;text-transform:uppercase}',
    '.bst-info h1{margin:6px 0 0;font-family:var(--display);font-weight:400;font-size:clamp(36px,5vw,54px);line-height:1;text-transform:uppercase;color:#fff}',
    '.bst-odds{border-top:1px solid rgba(236,232,223,.25)}',
    '.bst-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid rgba(236,232,223,.1);font-size:13px}',
    '.bst-row.p{padding:10px 0;border-bottom-color:rgba(236,232,223,.14)}',
    '.bst-row>span:first-child{color:#d8d3c8}.bst-row i{font-style:normal;font-size:9px;margin-right:10px}',
    '.bst-row b{font-family:' + MONO + ';font-weight:500;color:#ece8df}',
    '.bst-go{display:flex;align-items:stretch;min-height:54px;border:0;padding:0;cursor:pointer;background:#e2b866;color:#141517;font:700 14px Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;text-decoration:none;text-align:left}',
    '.bst-go>span:first-child{flex:1;display:flex;align-items:center;padding:0 20px}',
    '.bst-go>span+span{display:flex;align-items:center;padding:0 18px;border-left:1px solid rgba(20,21,23,.25);font-family:' + MONO + ';letter-spacing:0}',
    '.bst-go:hover{background:#ecc677}.bst-go[disabled]{cursor:not-allowed;background:rgba(236,232,223,.14);color:rgba(236,232,223,.6)}.bst-go[disabled]>span+span{border-left-color:rgba(236,232,223,.18)}',
    '.bst-go.sm{min-height:50px;font-size:13px}.bst-go.sm>span:first-child{flex:none}',
    '.bst-out2{display:flex;align-items:center;min-height:50px;padding:0 20px;color:#ece8df;text-decoration:none;font:600 13px Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;box-shadow:inset 0 0 0 1px #3a3c42;background:transparent;border:0;cursor:pointer}',
    '.bst-out2:hover{box-shadow:inset 0 0 0 1px #6a6c72}',
    '.bst-note{margin:0;font-size:13px;line-height:1.55;color:#c9c4b9}.bst-note .m{font-family:' + MONO + ';color:#e2b866}.bst-note a{color:#e2b866}',
    '.bst-msg{margin:0;font-size:13px;color:#ffd070;min-height:0}',
    /* ouverture */
    '.bst-res{flex:1 1 100%;display:flex;flex-direction:column;align-items:center;gap:14px;padding:16px 0 20px}',
    '.bst-res .hd{text-align:center}',
    '.bst-res h2{margin:8px 0 0;font-family:var(--display);font-weight:400;font-size:clamp(30px,4vw,42px);line-height:1;text-transform:uppercase;color:#fff}',
    '.bst-cards{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:28px 36px}',
    '.bst-c{margin:0;width:min(210px,40vw);--rc:#9aa0aa}.bst-c.top{width:min(240px,44vw)}',
    '.bst-fl{position:relative;display:block;width:100%;aspect-ratio:200/303;perspective:900px;cursor:pointer;border:0;padding:0;background:none}',
    '.bst-c.bst-tarot .bst-fl{aspect-ratio:7/12}.bst-c.bst-arc .bst-fl{aspect-ratio:2/3}',
    '.bst-in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.2,.8,.2,1)}',
    '.bst-c.bst-vu .bst-in{transform:rotateY(180deg)}',
    '.bst-f{position:absolute;inset:0;border-radius:6px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}',
    '.bst-dos{display:flex;align-items:center;justify-content:center;background:repeating-linear-gradient(45deg,#6e161d 0 5px,#7b1a22 5px 10px);box-shadow:0 22px 34px rgba(0,0,0,.55)}',
    '.bst-dos::before{content:"";position:absolute;inset:6px;border:1px solid rgba(232,181,78,.35)}',
    '.bst-dos b{display:flex;width:42%;aspect-ratio:1;border:2px solid #e8b54e;border-radius:50%;align-items:center;justify-content:center;color:#e8b54e;font-family:var(--display);font-size:clamp(20px,3vw,30px);font-weight:400;background:#16121c}',
    '.bst-recto{transform:rotateY(180deg);background:#0d0b16;box-shadow:0 0 0 var(--rw,0) var(--rc),0 0 var(--rg,0) color-mix(in srgb,var(--rc) 60%,transparent),0 22px 34px rgba(0,0,0,.55)}',
    '.bst-recto img{display:block;width:100%;height:100%;object-fit:cover}',
    '.bst-recto .ac-card{position:absolute;inset:0;aspect-ratio:auto;cursor:default;border-radius:6px;box-shadow:none}.bst-recto .ac-card:hover{transform:none}',
    '.bst-recto .bst-nf{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:10px;font:700 15px Inter,sans-serif;color:#fff;text-align:center}',
    '.bst-cap{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid #34363c;font-size:13px;opacity:0;transition:opacity .4s .35s}',
    '.bst-c.bst-vu .bst-cap{opacity:1;border-top-color:var(--rcap,#34363c)}',
    '.bst-cap .l{min-width:0}.bst-cap .nb{font-family:' + MONO + '}.bst-cap .rr{color:var(--rc)}',
    '.bst-cap .st{font-family:' + MONO + ';font-size:12px;color:#8d8a83;white-space:nowrap}.bst-cap .st.new{color:#e2b866}',
    '.bst-sub{margin:4px 0 0;font-size:12px;line-height:1.4;color:#b7b3aa;text-align:left;opacity:0;transition:opacity .4s .35s}.bst-c.bst-vu .bst-sub{opacity:1}',
    '.bst-acts{display:flex;flex-wrap:wrap;justify-content:center}.bst-acts[hidden]{display:none}',
    '.bst-pied{margin:0;font-family:' + MONO + ';font-size:12px;color:#8d8a83;text-align:center}.bst-pied[hidden]{display:none}',
    /* visiteur */
    '.bst-out{text-align:center;padding:50px 20px}.bst-out p{color:var(--muted);max-width:52ch;margin:0 auto 20px}.bst-out h1{margin:6px 0 14px;font:400 clamp(30px,5vw,44px)/1.08 var(--display);text-transform:uppercase}',
    '.bst-mini{display:flex;justify-content:center;gap:14px;margin:0 auto 26px;max-width:520px}.bst-mini svg{width:23%;height:auto;filter:drop-shadow(0 10px 16px rgba(0,0,0,.45))}',
    '@keyframes bstShake{0%,100%{transform:rotate(0) translateY(0)}20%{transform:rotate(-3deg) translateY(-2px)}50%{transform:rotate(2.5deg) translateY(1px)}80%{transform:rotate(-2deg) translateY(-1px)}}',
    '@media (prefers-reduced-motion:reduce){.bst-pack.bst-shake svg{animation:none}.bst-in{transition:none}.bst-cap,.bst-sub{transition:none}}',
    '@media (max-width:760px){.bst-w{padding:0 16px}.bst-list{flex:1 1 100%;border-right:0;border-bottom:1px solid var(--line);display:grid;grid-template-columns:1fr 1fr;padding:0}.bst-it{min-height:64px;padding:10px 14px;border-bottom:0}.bst-it .mk{display:none}.bst-stage{padding:18px 16px}.bst-pack{padding:10px}.bst-pack svg{width:200px}.bst-info{padding:0}.bst-cards{gap:18px 14px}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var ET = null, sel = 's2', msg = '', occupe = false, RES = null, vu = 0, indispo = false, ARC = null, charge = 0, timers = [];
  var B3 = null, B3h = null, B3lot = null;
  function b3() {
    if (!window.LCB3D) return null;
    if (!B3) { B3h = document.createElement('div'); B3 = LCB3D.monter(B3h); B3.onClicPaquet = function () { if (!RES && !occupe && ET && ET.ouvert && ET.solde >= ET.prix) ouvrir(); }; }
    return B3;
  }
  function poser(lot, ouverture) {      // place le booster 3D dans la page (il survit aux redessins)
    var place = g('bstpk'), m = b3(); if (!place || !m) return;
    place.appendChild(B3h);
    if (!ouverture && (B3lot !== lot || RES === null && B3lot === '@')) { B3lot = lot; m.lot(lot); }
  }

  // ---- le paquet (même dessin que la maquette) ----
  var ZIG = (function () { var a = 'M0 12', i; for (i = 0; i < 15; i++) a += ' L' + (10 + i * 20) + ' 0 L' + (20 + i * 20) + ' 12'; a += ' L300 448'; for (i = 14; i >= 0; i--) a += ' L' + (10 + i * 20) + ' 460 L' + (i * 20) + ' 448'; return a + ' Z'; })();
  function paquet(id, taille) {
    var t = LOTS[id], u = 'bst' + id + (taille || '');
    return '<svg viewBox="0 0 300 460" role="img" aria-label="Booster ' + esc(t.nom) + '"><defs>' +
      '<linearGradient id="' + u + 'f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.fa + '"/><stop offset=".42" stop-color="' + t.fb + '"/><stop offset=".66" stop-color="' + t.fc + '"/><stop offset="1" stop-color="' + t.fd + '"/></linearGradient>' +
      '<linearGradient id="' + u + 's" x1="0" y1="0" x2="1" y2="0"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".48" stop-color="#fff" stop-opacity=".45"/><stop offset=".56" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + ZIG + '" fill="url(#' + u + 'f)"/>' +
      '<rect x="0" y="12" width="300" height="20" fill="' + t.cr + '" opacity=".9"/><rect x="0" y="428" width="300" height="20" fill="' + t.cr + '" opacity=".9"/>' +
      '<line x1="12" y1="62" x2="288" y2="62" stroke="' + t.ink + '" stroke-width="1.5" stroke-dasharray="5 5" opacity=".5"/>' +
      '<text x="150" y="52" text-anchor="middle" font-family="Inter,Arial" font-size="11" font-weight="600" letter-spacing="4" fill="' + t.ink + '" opacity=".8">◂ OUVRIR ICI ▸</text>' +
      '<text x="150" y="98" text-anchor="middle" font-family="Inter,Arial" font-size="15" font-weight="600" letter-spacing="6" fill="' + t.ink + '">3 CARTES</text>' +
      '<circle cx="150" cy="220" r="78" fill="none" stroke="' + t.e1 + '" stroke-width="2" stroke-dasharray="3 8"/><circle cx="150" cy="220" r="62" fill="#0c0d0f" stroke="' + t.e1 + '" stroke-width="5"/>' +
      '<text x="150" y="250" text-anchor="middle" font-family="\'Archivo Black\',Arial" font-size="80" fill="' + t.e1 + '">?</text>' +
      '<text x="150" y="350" text-anchor="middle" font-family="\'Archivo Black\',Arial" font-size="30" letter-spacing="5" fill="' + t.ink + '">LECLUBI</text>' +
      '<text x="150" y="378" text-anchor="middle" font-family="Inter,Arial" font-size="13" font-weight="600" letter-spacing="5" fill="' + t.ink + '">' + t.court + '</text>' +
      '<rect x="0" y="0" width="300" height="460" fill="url(#' + u + 's)" opacity=".7"/></svg>';
  }
  function vignette(id) { var t = LOTS[id]; return '<span class="bst-th" style="background:linear-gradient(160deg,' + t.fa + ',' + t.fb + ' 45%,' + t.fc + ')"></span>'; }

  // ---- ce que le viewer possède déjà (les mêmes données que la page Collection) ----
  function monNom() {
    var m = connecte(); if (!m || !window.COLLECTIONS) return null;
    var l = String(m.login || '').toLowerCase(), p = String(m.pseudo || '').toLowerCase(), ks = Object.keys(window.COLLECTIONS);
    for (var i = 0; i < ks.length; i++) { var k = ks[i].toLowerCase(); if (k === l || k === p) return ks[i]; }
    return null;
  }
  function saison(id) { return id.slice(0, id.lastIndexOf('-')); }
  function possede(id) { var nm = monNom(); return !!nm && ((window.COLLECTIONS[nm] || {})[saison(id)] || []).indexOf(id) > -1; }
  function exemplaires(id) { var nm = monNom(); return nm ? ((((window.COPIES || {})[nm]) || {})[id] || 0) : 0; }
  function obtenues(id) { var nm = monNom(); return nm ? ((((window.RAW || {})[nm]) || {})[id] || 0) : 0; }
  function progression(id) {
    var lot = ET && ET.lots.filter(function (x) { return x.id === id; })[0], tot = lot ? lot.total : 0;
    if (id === 'arcade') return ET && ET.arcade ? {n: ET.arcade.n, tot: ET.arcade.total} : {n: 0, tot: tot};
    var nm = monNom(); return {n: nm ? ((window.COLLECTIONS[nm] || {})[id] || []).length : 0, tot: tot};
  }
  function nomTarot(k) { var t = (window.TAROT && window.TAROT.cartes) || [], x = t.filter(function (c) { return c.n === k; })[0]; return x ? x.nom : 'Dieu n° ' + k; }

  // ---- chargement ----
  function charger() {
    if (!connecte()) { rendre(); return; }
    var moment = Date.now(); charge = moment;
    api('/boosters').then(function (r) {
      if (charge !== moment) return;
      if (r.ok && r.d && r.d.prix && r.d.lots) { ET = r.d; indispo = false; sync(); } else if (r.status === 401) { ET = null; msg = ERR.session; } else { ET = null; indispo = true; }
      rendre();
    }).catch(function () { msg = 'Les boosters sont indisponibles pour le moment.'; indispo = true; rendre(); });
  }
  // le solde affiché en haut du site suit celui des boosters
  function sync() { var m = C().moi(); if (m && ET) { m.points = m.points || {}; m.points.solde = ET.solde; try { C().puce(); } catch (e) {} } }
  function chargerArcade() {
    if (ARC) return Promise.resolve(ARC);
    var p = window.lcArcadeData ? window.lcArcadeData() : fetch('arcade-cartes.json').then(function (r) { return r.json(); }).then(function (d) {
      var h = document.createElement('div'); h.setAttribute('aria-hidden', 'true'); h.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; h.innerHTML = d.defs; document.body.insertBefore(h, document.body.firstChild); return d;
    });
    return p.then(function (d) { ARC = d; return d; }).catch(function () { return null; });
  }

  // ---- affichage ----
  function pc(x) { return String(x).replace('.', ',') + ' %'; }
  function ligne(col, nom, val) { return '<div class="bst-row"><span><i style="color:' + col + '">◆</i>' + nom + '</span><b>' + val + '</b></div>'; }
  function chances(id) {
    var p = progression(id), h = '<div class="bst-odds"><div class="bst-row p"><span>Ta progression</span><b>' + p.n + '/' + p.tot + '</b></div>';
    if (id === 'arcade') h += ligne(RCOL.c, 'Commune', '≈ 74 %') + ligne(RCOL.u, 'Peu commune', '≈ 20 %') + ligne(RCOL.r, 'Rare', '≈ 5 %') + ligne(RCOL.l, 'Légendaire', '≈ 0,6 %') + ligne('#e2b866', 'Un double', '+50 pts');
    else { var c = ET.chances; h += ligne(RCOL.commune, 'Commune', pc(c.commune)) + ligne(RCOL.peucommune, 'Peu commune', pc(c.peucommune)) + ligne(RCOL.rare, 'Rare', pc(c.rare)) + ligne(RCOL.legendaire, 'Légendaire', pc(c.legendaire)) + ligne(RCOL.speciale, 'Spéciale', pc(c.speciale)); }
    if (ET.tarot > 0) h += ligne(RCOL.tarot, 'Bonus Tarot', pc(ET.tarot));
    return h + '</div>';
  }
  function bouton() {
    if (occupe) return '<button type="button" class="bst-go" disabled><span>Ouverture…</span><span>' + n(ET.prix) + '</span></button>';
    if (!ET.ouvert) return '<button type="button" class="bst-go" disabled><span>Bientôt disponible</span><span>' + n(ET.prix) + '</span></button>';
    return '<button type="button" class="bst-go" id="bstgo"' + (ET.solde < ET.prix ? ' disabled' : '') + '><span>Ouvrir le booster</span><span>' + n(ET.prix) + '</span></button>';
  }
  function liste() {
    return '<aside class="bst-list" aria-label="Boosters disponibles">' + ORDRE.map(function (id) {
      var p = progression(id);
      return '<button type="button" class="bst-it" data-lot="' + id + '" aria-pressed="' + (sel === id && !RES) + '"' + (occupe ? ' disabled' : '') + '>' + vignette(id) +
        '<span class="tx"><span class="nm">' + esc(LOTS[id].nom) + '</span><span class="sb">' + p.n + '/' + p.tot + ' · ' + n(ET.prix) + ' PTS</span></span><span class="mk">◆</span></button>';
    }).join('') + '</aside>';
  }
  function glow(id) { var c = LOTS[id].glow; return '--glow66:' + c + '66;--glow33:' + c + '33'; }
  function scene() {
    var t = LOTS[sel];
    return '<section class="bst-stage" style="' + glow(sel) + '" aria-label="Booster ' + esc(t.nom) + '">' +
      '<div class="bst-pack" id="bstpk">' + (window.LCB3D ? '' : paquet(sel)) + '</div>' +
      '<div class="bst-info"><div><p class="bst-k">Gros booster · ' + ET.taille + ' cartes</p><h1>' + esc(t.nom) + '</h1></div>' +
      chances(sel) + bouton() + (window.LCB3D && ET.ouvert && ET.solde >= ET.prix ? '<p class="bst-astuce">Tu peux aussi cliquer sur le paquet.</p>' : '') +
      (msg ? '<p class="bst-msg" aria-live="polite">' + esc(msg) + '</p>' : '') +
      '<p class="bst-note">Solde : <span class="m">' + n(ET.solde) + '</span> pts (les points de la boutique' + (ET.solde < ET.prix ? ', il t’en manque ' + n(ET.prix - ET.solde) + ' : <a href="#jeudujour">joue au Jeu du jour</a>' : '') + '). ' +
        (sel === 'arcade' ? t.txt + ' ' : 'Les cartes comptent comme en live : doublons, roue, ClubiGold. ') + (ET.tarot > 0 ? 'Une carte Tarot peut tomber en bonus.' : '') + '</p>' +
      (window.LCB3D ? '<button type="button" class="bst-son" id="bstson">' + (B3 && !B3.son() ? 'SON : COUPÉ' : 'SON : ACTIVÉ') + '</button>' : '') + '</div></section>';
  }
  function carteHtml(c, i, top, sansCarte) {
    var cls = 'bst-c' + (c.r === 'tarot' ? ' bst-tarot' : c.arcade ? ' bst-arc' : '') + (top ? ' top' : '') + (i < vu ? ' bst-vu' : ''), face, num, etat, sub = '';
    var fort = RANG[c.r] >= 1, tresFort = RANG[c.r] >= 2;
    if (c.arcade) {
      var a = ARC && ARC.cartes.filter(function (x) { return x.id === c.id; })[0];
      face = a ? '<div class="ac-card r-' + a.r + '"><span class="ac-n">' + RNOM[a.r].toUpperCase() + '</span>' + a.svg + '<div class="ac-pl"><b>' + esc(a.nom) + '</b><small>' + esc(a.type) + ' · ' + esc(a.theme) + '</small></div></div>' : '<div class="bst-nf">' + esc(c.id) + '</div>';
      num = a ? esc(a.nom) : esc(c.id);
      etat = c.neuve ? '<span class="st new">NOUVELLE</span>' : '<span class="st">DOUBLE · +' + (c.pts || 50) + '</span>';
    } else if (c.r === 'tarot') {
      var k = parseInt(c.id.split('-')[1], 10);
      face = '<img src="cartes/' + c.id + '-' + (c.deja >= 1 ? 'ravivee' : 'effacee') + '.png" alt="" onerror="this.outerHTML=\'<div class=&quot;bst-nf&quot;>Tarot</div>\'">';
      num = esc(nomTarot(k));
      etat = c.deja >= 1 ? '<span class="st new">' + (c.deja === 1 ? 'RAVIVÉE' : 'EN PLUS') + '</span>' : '<span class="st new">DÉCOUVERTE</span>';
      sub = c.deja >= 1 ? 'Tape !tarot dans le chat pendant un live pour ta récompense.' : 'Effacée pour l’instant : tire-la une deuxième fois pour la raviver.';
    } else {
      face = '<img src="cartes/' + c.id + '.png" alt="" onerror="this.outerHTML=\'<div class=&quot;bst-nf&quot;>' + esc(c.id) + '</div>\'">';
      var nn = c.id.split('-').pop(); num = '<span class="nb">' + (nn.length < 2 ? '0' : '') + nn + '</span>';
      etat = c.neuve ? '<span class="st new">NOUVELLE</span>' : '<span class="st">DOUBLON ×' + c.total + '</span>';
    }
    var nomLong = c.arcade ? '' : c.r === 'tarot' ? '' : (LOTS[saison(c.id)] ? LOTS[saison(c.id)].nom + ', carte ' + c.id.split('-').pop() : c.id);
    var st = '--rc:' + RCOL[c.r] + ';--rcap:' + (fort ? RCOL[c.r] : '#34363c') + ';--rw:' + (tresFort ? '2px' : fort ? '1px' : '0') + ';--rg:' + (tresFort ? '54px' : fort ? '34px' : '0');
    return '<figure class="' + cls + '" data-i="' + i + '" style="' + st + '"><button type="button" class="bst-fl" data-nom="' + esc(RNOM[c.r] + ' : ' + (nomLong || num.replace(/<[^>]+>/g, ''))) + '" aria-label="' + (i < vu ? esc(RNOM[c.r] + ' : ' + (nomLong || num.replace(/<[^>]+>/g, ''))) : 'Carte ' + (i + 1) + ', face cachée : cliquer pour la retourner') + '"' + (sansCarte ? ' hidden' : '') + '>' +
      (sansCarte ? '' : '<span class="bst-in"><span class="bst-f bst-dos"><b>?</b></span><span class="bst-f bst-recto">' + face + '</span></span>') + '</button>' +
      '<figcaption class="bst-cap"><span class="l">' + num + ' <span class="rr">' + RNOM[c.r] + '</span></span>' + etat + '</figcaption>' + (sub ? '<p class="bst-sub">' + sub + '</p>' : '') + '</figure>';
  }
  function titreRes() {
    var neuves = RES.cartes.filter(function (c) { return c.neuve || (c.r === 'tarot' && c.deja === 0); }).length;
    return vu < RES.cartes.length ? 'Retourne tes cartes' : neuves ? neuves + ' nouvelle' + (neuves > 1 ? 's' : '') + ' carte' + (neuves > 1 ? 's' : '') : 'Que des doublons';
  }
  function resultat() {
    var t = LOTS[RES.lot], fini = vu >= RES.cartes.length, k = RES.cartes.length - 1, peut = ET.ouvert && ET.solde >= ET.prix;
    return '<section class="bst-stage" style="' + glow(RES.lot) + '" aria-label="Cartes du booster"><div class="bst-res">' +
      '<div class="hd"><p class="bst-k">Booster ' + esc(t.nom) + ' · ouvert</p><h2 id="bsttitre" aria-live="polite">' + titreRes() + '</h2></div>' +
      (B3 ? '<div class="bst-pack big" id="bstpk"></div><div class="bst-caps">' + RES.cartes.map(function (c, i) { return carteHtml(c, i, false, true); }).join('') + '</div>'
          : '<div class="bst-cards">' + RES.cartes.map(function (c, i) { return carteHtml(c, i, i === k && RANG[c.r] >= 2); }).join('') + '</div>') +
      '<div class="bst-acts" id="bstfin"' + (fini ? '' : ' hidden') + '>' +
        (peut ? '<button type="button" class="bst-go sm" id="bstencore"><span>Ouvrir un autre</span><span>' + n(ET.prix) + '</span></button>' : '') +
        '<a class="bst-out2" href="' + (RES.lot === 'arcade' ? '#arcade' : '#collection') + '">Voir ma collection</a>' +
        '<button type="button" class="bst-out2" id="bstretour">Autre booster</button></div>' +
      '<p class="bst-pied" id="bstpied"' + (fini ? '' : ' hidden') + '>SOLDE ' + n(ET.solde) + ' PTS' + (peut ? '' : ' · ENCORE ' + n(ET.prix - ET.solde) + ' POUR LE PROCHAIN') + (RES.pts ? ' · +' + RES.pts + ' PTS GRÂCE AUX DOUBLES' : '') + '</p>' +
      '</div></section>';
  }
  function entete() {
    return '<div class="bst-head"><div class="cl-sw"><a href="#collection">Les cartes</a><a href="#boosters" aria-current="page">Boosters</a><a href="#collectionneurs">Collectionneurs</a></div>' +
      (ET ? '<span class="bst-sol">' + n(ET.solde) + ' PTS</span>' : '') + '</div>';
  }
  function rendre() {
    var el = g('bst'); if (!el) return;
    var c = C();
    if (!c || c.etat() === 'init') { el.innerHTML = entete() + '<div class="bst-out"><p>Chargement…</p></div>'; return; }
    var mini = '<div class="bst-mini" aria-hidden="true">' + ORDRE.map(function (id) { return paquet(id, 'm'); }).join('') + '</div>';
    if (!connecte()) {
      el.innerHTML = entete() + '<div class="bst-out"><h1>Boosters</h1>' + mini + '<p>Ouvre des boosters de 3 cartes avec les points gagnés au Jeu du jour : Saison 1, Halloween, Saison 2 et Arcade. Connecte-toi avec ton compte Twitch pour commencer.</p><button type="button" class="btn big" id="bstlog">Se connecter avec Twitch</button></div>';
      var b = g('bstlog'); if (b) b.onclick = function () { var l = g('login'); if (l) l.click(); }; return;
    }
    if (!ET) { el.innerHTML = entete() + '<div class="bst-out"><h1>Boosters</h1>' + mini + '<p>' + esc(msg || (indispo ? 'Les boosters arrivent bientôt. Reviens dans un petit moment !' : 'Chargement des boosters…')) + '</p></div>'; return; }
    el.innerHTML = entete() + '<div class="bst-lay">' + liste() + (RES ? resultat() : scene()) + '</div>';
    if (B3 || window.LCB3D) poser(sel, !!RES);
    var sn = g('bstson'); if (sn) sn.onclick = function () { var v = !B3.son(); B3.son(v); sn.textContent = v ? 'SON : ACTIVÉ' : 'SON : COUPÉ'; };
    el.querySelectorAll('[data-lot]').forEach(function (b) { b.onclick = function () { if (occupe) return; stop(); RES = null; vu = 0; sel = b.dataset.lot; msg = ''; rendre(); }; });
    var go = g('bstgo'); if (go) go.onclick = ouvrir;
    var en = g('bstencore'); if (en) en.onclick = function () { RES = null; vu = 0; rendre(); ouvrir(); };
    var re = g('bstretour'); if (re) re.onclick = function () { stop(); RES = null; vu = 0; msg = ''; rendre(); };
    el.querySelectorAll('.bst-c').forEach(function (d) { d.querySelector('.bst-fl').onclick = function () { var i = +d.dataset.i; if (i >= vu) { if (B3 && RES) { B3.retourner(i + 1); return; } stop(); retourner(i + 1); suite(); } }; });
  }
  function stop() { timers.forEach(clearTimeout); timers = []; }
  // retourne les cartes jusqu'à la k-ième (sans redessiner la page, pour que l'animation joue)
  function retourner(k) {
    if (!RES) return; vu = Math.max(vu, Math.min(k, RES.cartes.length));
    var el = g('bst'); if (!el) return;
    el.querySelectorAll('.bst-c').forEach(function (d) { if (+d.dataset.i < vu && !d.classList.contains('bst-vu')) { d.classList.add('bst-vu'); var b = d.querySelector('.bst-fl'); b.setAttribute('aria-label', b.getAttribute('data-nom')); } });
    var t = g('bsttitre'); if (t) t.textContent = titreRes();
    if (vu >= RES.cartes.length) { var f = g('bstfin'); if (f) f.hidden = false; var p = g('bstpied'); if (p) p.hidden = false; cadrer(); }
  }
  // les cartes et les boutons doivent tenir à l'écran : on fait défiler la page si besoin
  function cadrer() {
    try { var sc = g('bst').querySelector('.bst-stage'), rc = sc.getBoundingClientRect(); if (rc.bottom > window.innerHeight || rc.top < 0) sc.scrollIntoView({behavior: 'smooth', block: 'start'}); } catch (e) {}
  }
  // les cartes se retournent une à une (on peut aussi cliquer dessus)
  function suite() { if (!RES || vu >= RES.cartes.length) return; timers.push(setTimeout(function () { if (!RES) return; retourner(vu + 1); suite(); }, vu === 0 ? 900 : 1300)); }

  // recto d'une carte pour le booster 3D
  function face3d(c) {
    if (c.arcade) {
      var a = ARC && ARC.cartes.filter(function (x) { return x.id === c.id; })[0];
      return {r: LCB3D.rarete(c.r), nom: a ? a.nom : c.id, face: a ? '<div class="ac-card r-' + a.r + '"><span class="ac-n">' + RNOM[a.r].toUpperCase() + '</span>' + a.svg + '<div class="ac-pl"><b>' + esc(a.nom) + '</b><small>' + esc(a.type) + ' · ' + esc(a.theme) + '</small></div></div>' : ''};
    }
    if (c.r === 'tarot') return {r: 'tarot', tarot: true, nom: 'Tarot', face: '<img alt="" src="cartes/' + c.id + '-' + (c.deja >= 1 ? 'ravivee' : 'effacee') + '.png">'};
    return {r: c.r, nom: c.id, face: '<img alt="" src="cartes/' + c.id + '.png">'};
  }
  function ouvrir() {
    if (occupe || !ET || !connecte()) return;
    var lot = sel, t0 = Date.now(); occupe = true; msg = ''; stop(); rendre();
    Promise.all([api('/boosters', {lot: lot}), lot === 'arcade' ? chargerArcade() : Promise.resolve(null)]).then(function (res) {
      var r = res[0], attente = Math.max(0, 1300 - (Date.now() - t0));
      setTimeout(function () {
        occupe = false;
        if (r.ok && r.d && r.d.ok) {
          var d = r.d, dans = {};
          d.cartes.forEach(function (c) {
            if (c.arcade) { c.neuve = !c.avant; return; }
            var k = dans[c.id] || 0; dans[c.id] = k + 1;
            c.deja = Math.max(c.avant || 0, obtenues(c.id) + k);                 // exemplaires obtenus avant cette carte
            c.neuve = !(possede(c.id) || c.deja > 0);
            c.total = monNom() ? exemplaires(c.id) + k + 1 : (c.avant || 0) + 1;  // exemplaires en main après cette carte
          });
          ET.solde = d.solde; if (d.arcade) ET.arcade = d.arcade; sync();
          RES = {lot: lot, cartes: d.cartes, pts: d.pts || 0}; vu = 0;
          rendre();
          if (B3) { B3lot = '@'; B3.ouvrir(d.cartes.map(face3d), {onCarte: function (k) { retourner(k + 1); }, onFin: function () { retourner(RES ? RES.cartes.length : 0); }}); }
          else suite();
          cadrer();
          // la collection du site est relue (le serveur vient d'y écrire les cartes)
          setTimeout(function () { try { if (d.cartes.some(function (c) { return !c.arcade; }) && window.loadSheet) window.loadSheet(); if (window.lcArcadeMaj) window.lcArcadeMaj(); } catch (e) {} }, 1500);
        } else {
          var e = r.d && r.d.erreur; msg = ERR[r.status === 401 ? 'session' : e] || 'Ouverture impossible pour le moment.';
          if (e === 'solde' && r.d.solde != null) { ET.solde = r.d.solde; sync(); }
          rendre();
        }
      }, attente);
    }).catch(function () { occupe = false; msg = 'Serveur injoignable. Si des points ont été retirés, tes cartes sont bien dans ta collection : recharge la page.'; rendre(); charger(); });
  }

  window.lcBoosters = function () { if (!occupe && !RES) { rendre(); charger(); } else rendre(); };
})();
