/* Boosters du site : page « Boosters » (menu Cartes). On y ouvre des boosters de 3 cartes avec les points de la boutique.
   Le tirage est fait par le serveur (mêmes chances qu'en live). S'appuie sur window.lcCompte (compte Twitch). */
(function () {
  var C = function () { return window.lcCompte; };
  var g = function (i) { return document.getElementById(i); };
  function esc(t) { var d = document.createElement('div'); d.textContent = t == null ? '' : t; return d.innerHTML; }
  function n(x) { return Number(x || 0).toLocaleString('fr-FR'); }
  function api(chemin, body) { var c = C(); return c.appel(chemin, {session: c.sess(), body: body}); }
  function connecte() { var c = C(); return c && c.etat() === 'in' && c.moi(); }

  // ---- Les boosters : couleurs du paquet et texte ----
  var LOTS = {
    s1: {nom: 'Saison 1', court: 'SAISON 1', txt: 'Trois cartes de la Saison 1.', fa: '#ff8a78', fb: '#c8202a', fc: '#5a0810', fd: '#e5434a', ink: '#f6dd92', cr: '#43050b', glow: '200,32,42'},
    halloween: {nom: 'Saison Halloween', court: 'HALLOWEEN', txt: 'Trois cartes de la Saison Halloween.', fa: '#b07cff', fb: '#5a22b0', fc: '#1c0840', fd: '#8148e6', ink: '#ffb45a', cr: '#160632', glow: '122,63,224'},
    s2: {nom: 'Saison 2', court: 'SAISON 2', txt: 'Trois cartes de la Saison 2.', fa: '#66b2ff', fb: '#1a5fd0', fc: '#071f55', fd: '#3383ec', ink: '#f6dd92', cr: '#061a44', glow: '26,95,208'},
    arcade: {nom: 'Arcade', court: 'ARCADE', txt: 'Trois cartes Arcade différentes, d’abord parmi celles que tu n’as pas encore.', fa: '#3a3f4a', fb: '#16181d', fc: '#0a0b0e', fd: '#2a2e36', ink: '#e2b866', cr: '#000', glow: '199,154,75'}
  };
  var ORDRE = ['s1', 'halloween', 's2', 'arcade'];
  var RNOM = {commune: 'Commune', peucommune: 'Peu commune', rare: 'Rare', legendaire: 'Légendaire', speciale: 'Spéciale', tarot: 'Tarot', c: 'Commune', u: 'Peu commune', r: 'Rare', l: 'Légendaire', s: 'Secrète'};
  var RCOL = {commune: 'var(--rc-c)', peucommune: 'var(--rc-u)', rare: 'var(--rc-r)', legendaire: 'var(--rc-l)', speciale: 'var(--rc-s)', tarot: '#c8a2ff', c: 'var(--rc-c)', u: 'var(--rc-u)', r: 'var(--rc-r)', l: 'var(--rc-l)', s: 'var(--rc-s)'};
  var ERR = {solde: 'Pas assez de points pour le moment.', ferme: 'Les boosters ne sont pas disponibles pour le moment.', trop_vite: 'Une seconde : ton dernier booster est encore en cours.', lot: 'Ce booster n’existe pas.', session: 'Ta connexion a expiré : reconnecte-toi.'};

  var css = [
    '.bst-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:18px;margin-bottom:22px}',
    '.bst-eye{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);font-weight:600}',
    '.bst-top h1{margin:6px 0 0;font:800 clamp(30px,5vw,44px)/1.08 \'Archivo\',sans-serif;text-transform:uppercase}',
    '.bst-top>div:first-child{flex:1 1 340px;min-width:0}',
    '.bst-lead{margin:8px 0 0;color:var(--muted);max-width:46ch;font-size:15px;line-height:1.55}',
    '.bst-bal{display:flex;flex-wrap:wrap;gap:12px 22px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px 22px}',
    '.bst-bal small{display:block;font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}',
    '.bst-bal b{font:800 30px/1.1 var(--display);color:var(--accent)}',
    '.bst-bal p{margin:0;font-size:13px;color:var(--muted);line-height:1.5}.bst-bal p a{color:var(--accent)}',
    '.bst-sep{width:1px;align-self:stretch;background:var(--line)}',
    '.bst-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}',
    '.bst-tabs button{cursor:pointer;border-radius:999px;padding:9px 18px;font:600 14px Inter,sans-serif;border:1px solid var(--line);background:transparent;color:var(--muted);display:inline-flex;align-items:center;gap:8px}',
    '.bst-tabs button i{width:10px;height:14px;border-radius:2px;display:block}',
    '.bst-tabs button small{font:500 12px Inter,sans-serif;opacity:.8}',
    '.bst-tabs button[aria-selected=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}',
    '.bst-msg{min-height:22px;margin:0 0 14px;font-size:14px;color:var(--accent)}',
    '.bst-stage{scroll-margin-top:84px;position:relative;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:24px 56px;border:1px solid var(--line);border-radius:20px;padding:34px 28px;color:#f3ecdc;overflow:hidden;background:radial-gradient(ellipse at 28% 45%,rgba(var(--bg1),.55) 0,transparent 55%),radial-gradient(ellipse at 88% 80%,rgba(var(--bg1),.28) 0,transparent 55%),#121315}',
    '.bst-pack{flex:0 1 250px;display:flex;justify-content:center}',
    '.bst-pack svg{display:block;width:100%;max-width:250px;height:auto;filter:drop-shadow(0 26px 34px rgba(0,0,0,.6))}',
    '.bst-pack.bst-shake svg{animation:bstShake .5s ease-in-out infinite}',
    '.bst-info{flex:1 1 320px;max-width:470px;display:flex;flex-direction:column;gap:16px}',
    '.bst-info h2{margin:0;font:800 clamp(28px,4.4vw,44px)/1.02 var(--display);text-transform:uppercase;color:#fff}',
    '.bst-k{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#e8d9b8;font-weight:600}',
    '.bst-info p{margin:0;font-size:15px;line-height:1.55;color:#ded5c2}',
    '.bst-prog{display:flex;align-items:center;gap:12px;font-size:14px;color:#ded5c2}',
    '.bst-jauge{display:block;flex:1;height:6px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}.bst-jauge i{display:block;height:100%;border-radius:99px;background:#f4d98a}',
    '.bst-odds{margin:0;padding:0;list-style:none;border:1px solid rgba(255,255,255,.14);border-radius:14px;overflow:hidden;background:rgba(0,0,0,.22);display:grid;grid-template-columns:1fr 1fr}',
    '.bst-odds li{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 14px;font-size:14px;border-bottom:1px solid rgba(255,255,255,.08)}',
    '.bst-odds li:nth-child(odd){border-right:1px solid rgba(255,255,255,.08)}',
    '.bst-odds li:last-child,.bst-odds li:nth-last-child(2):nth-child(odd){border-bottom:0}',
    '.bst-odds li:last-child:nth-child(odd){grid-column:1 / -1;border-right:0}',
    '.bst-odds li span:first-child{display:inline-flex;align-items:center;gap:9px}.bst-odds li i{width:9px;height:9px;border-radius:50%;display:block;flex:none}',
    '.bst-odds li b{font-weight:600;color:#fff;white-space:nowrap}',
    '.bst-cta{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px}',
    '.bst-b{cursor:pointer;border:2px solid #fff0b8;border-radius:12px;padding:13px 26px;font:700 16px Inter,sans-serif;color:#3a0a10;background:linear-gradient(#ffe9a0,#e7b94a 55%,#c08a28);white-space:nowrap;text-decoration:none;display:inline-flex;align-items:center;gap:10px}',
    '.bst-b small{font:700 14px Inter,sans-serif;opacity:.75}',
    '.bst-b[disabled]{cursor:not-allowed;background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.2);color:#e8d9b8}',
    '.bst-b.bst-g{border:1px solid rgba(255,255,255,.3);background:transparent;color:#f3ecdc;font-weight:600}',
    '.bst-cta[hidden]{display:none}',
    '.bst-h{font-size:13px;color:#ded5c2}.bst-h a{color:#ffe08a}',
    '.bst-note{margin:16px 0 0;font-size:14px;color:var(--muted);line-height:1.6}.bst-note b{color:var(--text)}',
    /* cartes révélées */
    '.bst-res{flex:1 1 100%;display:flex;flex-direction:column;align-items:center;gap:26px}',
    '.bst-res h2{margin:0;font:800 clamp(24px,4vw,36px)/1.05 var(--display);text-transform:uppercase;color:#fff;text-align:center}',
    '.bst-res .bst-k{text-align:center}',
    '.bst-cards{display:flex;flex-wrap:wrap;justify-content:center;gap:22px 30px;width:100%}',
    '.bst-c{width:min(200px,27vw);min-width:96px;text-align:center;--rc:var(--rc-c)}',
    '.bst-fl{position:relative;aspect-ratio:200/303;perspective:900px;cursor:pointer;border:0;padding:0;background:none;width:100%;display:block}',
    '.bst-c.bst-tarot .bst-fl{aspect-ratio:7/12}.bst-c.bst-arc .bst-fl{aspect-ratio:2/3}',
    '.bst-in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.2,.8,.2,1)}',
    '.bst-c.bst-vu .bst-in{transform:rotateY(180deg)}',
    '.bst-f{position:absolute;inset:0;border-radius:10px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}',
    '.bst-dos{display:flex;align-items:center;justify-content:center;border:2px solid #c79a4b;background:linear-gradient(160deg,#6e161d,#2b060c);box-shadow:0 14px 26px rgba(0,0,0,.5)}',
    '.bst-dos::before{content:"";position:absolute;inset:9px;border:1px solid rgba(199,154,75,.4);border-radius:6px}',
    '.bst-dos b{font:500 clamp(40px,7vw,64px)/1 Inter,Arial,sans-serif;color:#c79a4b}',
    '.bst-recto{transform:rotateY(180deg);background:#0d0b16;box-shadow:0 0 0 2px var(--rc),0 0 30px color-mix(in srgb,var(--rc) 55%,transparent),0 16px 28px rgba(0,0,0,.5)}',
    '.bst-recto img{display:block;width:100%;height:100%;object-fit:cover}',
    '.bst-recto .ac-card{position:absolute;inset:0;aspect-ratio:auto;cursor:default;border-radius:10px;box-shadow:none}.bst-recto .ac-card:hover{transform:none}',
    '.bst-recto .bst-nf{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:10px;font:700 15px Inter,sans-serif;color:#fff;text-align:center}',
    '.bst-cap{margin-top:12px;min-height:66px;opacity:0;transform:translateY(6px);transition:opacity .4s .35s,transform .4s .35s}',
    '.bst-c.bst-vu .bst-cap{opacity:1;transform:none}',
    '.bst-r{display:block;font:700 13px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--rc)}',
    '.bst-nm{display:block;font-size:14px;color:#fff;margin-top:2px}',
    '.bst-st{display:inline-block;margin-top:6px;font:700 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;border-radius:6px;padding:3px 9px;background:rgba(255,255,255,.1);color:#ded5c2}',
    '.bst-st.bst-new{background:#ffd070;color:#17181a}',
    '.bst-x{display:block;margin-top:5px;font-size:12.5px;color:#ded5c2;line-height:1.4}',
    '.bst-out{text-align:center;padding:50px 0}.bst-out p{color:var(--muted);max-width:52ch;margin:0 auto 20px}.bst-out h1{margin:6px 0 14px;font:800 clamp(30px,5vw,44px)/1.08 \'Archivo\',sans-serif;text-transform:uppercase}',
    '.bst-mini{display:flex;justify-content:center;gap:14px;margin:0 auto 26px;max-width:520px}.bst-mini svg{width:23%;height:auto;filter:drop-shadow(0 10px 16px rgba(0,0,0,.45))}',
    '@keyframes bstShake{0%,100%{transform:rotate(0) translateY(0)}20%{transform:rotate(-3deg) translateY(-2px)}50%{transform:rotate(2.5deg) translateY(1px)}80%{transform:rotate(-2deg) translateY(-1px)}}',
    '@media (prefers-reduced-motion:reduce){.bst-pack.bst-shake svg{animation:none}.bst-in{transition:none}.bst-cap{transition:none}}',
    '@media (max-width:680px){.bst-stage{padding:22px 16px;gap:18px}.bst-top{align-items:stretch}.bst-sep{display:none}.bst-pack{flex-basis:150px}.bst-pack svg{max-width:150px}.bst-cards{gap:16px 12px}.bst-nm{font-size:13px}.bst-odds{grid-template-columns:1fr}.bst-odds li{border-right:0!important;border-bottom:1px solid rgba(255,255,255,.08)!important}.bst-odds li:last-child{border-bottom:0!important}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var ET = null, sel = 's2', msg = '', occupe = false, RES = null, vu = 0, indispo = false, ARC = null, charge = 0, timers = [];

  // ---- le paquet (dessin) ----
  var ZIG = (function () { var a = 'M0 12', i; for (i = 0; i < 15; i++) a += ' L' + (10 + i * 20) + ' 0 L' + (20 + i * 20) + ' 12'; a += ' L300 448'; for (i = 14; i >= 0; i--) a += ' L' + (10 + i * 20) + ' 460 L' + (i * 20) + ' 448'; return a + ' Z'; })();
  function paquet(id, taille) {
    var t = LOTS[id], u = 'bst' + id + (taille || '');
    return '<svg viewBox="0 0 300 460" role="img" aria-label="Booster ' + esc(t.nom) + '"><defs>' +
      '<linearGradient id="' + u + 'f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + t.fa + '"/><stop offset=".42" stop-color="' + t.fb + '"/><stop offset=".66" stop-color="' + t.fc + '"/><stop offset="1" stop-color="' + t.fd + '"/></linearGradient>' +
      '<linearGradient id="' + u + 's" x1="0" y1="0" x2="1" y2="0"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".48" stop-color="#fff" stop-opacity=".42"/><stop offset=".56" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + ZIG + '" fill="url(#' + u + 'f)"/>' +
      '<rect x="0" y="12" width="300" height="20" fill="' + t.cr + '" opacity=".9"/><rect x="0" y="428" width="300" height="20" fill="' + t.cr + '" opacity=".9"/>' +
      '<text x="150" y="98" text-anchor="middle" font-family="Inter,Arial" font-size="15" font-weight="600" letter-spacing="6" fill="' + t.ink + '">3 CARTES</text>' +
      '<circle cx="150" cy="222" r="78" fill="none" stroke="' + t.ink + '" stroke-width="2" stroke-dasharray="3 8"/><circle cx="150" cy="222" r="62" fill="#0c0d0f" stroke="' + t.ink + '" stroke-width="5"/>' +
      '<text x="150" y="250" text-anchor="middle" font-family="\'Archivo Black\',Arial" font-size="80" fill="' + t.ink + '">?</text>' +
      '<text x="150" y="350" text-anchor="middle" font-family="\'Archivo Black\',Arial" font-size="30" letter-spacing="5" fill="' + t.ink + '">LECLUBI</text>' +
      '<text x="150" y="378" text-anchor="middle" font-family="Inter,Arial" font-size="13" font-weight="600" letter-spacing="5" fill="' + t.ink + '">' + t.court + '</text>' +
      '<rect x="0" y="0" width="300" height="460" fill="url(#' + u + 's)" opacity=".7"/></svg>';
  }

  // ---- ce que le viewer possède déjà (lu dans les données du site, les mêmes que la page Collection) ----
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
  function ligne(col, nom, val) { return '<li><span><i style="background:' + col + '"></i>' + nom + '</span><b>' + val + '</b></li>'; }
  function pc(x) { return String(x).replace('.', ',') + ' %'; }
  function chances(id) {
    if (id === 'arcade') return '<ul class="bst-odds">' + ligne(RCOL.l, 'Tirage', 'comme à la Pioche') + ligne('#f4d98a', 'Un double', '+50 pts') + (ET.tarot > 0 ? ligne(RCOL.tarot, 'Tarot', pc(ET.tarot) + ' par carte') : '') + '</ul>';
    var c = ET.chances;
    return '<ul class="bst-odds">' + ligne(RCOL.commune, 'Commune', pc(c.commune)) + ligne(RCOL.peucommune, 'Peu commune', pc(c.peucommune)) + ligne(RCOL.rare, 'Rare', pc(c.rare)) + ligne(RCOL.legendaire, 'Légendaire', pc(c.legendaire)) + ligne(RCOL.speciale, 'Spéciale', pc(c.speciale)) +
      (ET.tarot > 0 ? ligne(RCOL.tarot, 'Tarot', pc(ET.tarot) + ' par carte') : '') + '</ul>';
  }
  function bouton() {
    if (!ET.ouvert) return '<button type="button" class="bst-b" disabled>Bientôt disponible</button>';
    if (ET.solde < ET.prix) return '<button type="button" class="bst-b" disabled>Ouvrir le booster <small>' + n(ET.prix) + ' pts</small></button><span class="bst-h">Il te manque ' + n(ET.prix - ET.solde) + ' pts. <a href="#jeudujour">Jouer au Jeu du jour</a></span>';
    return '<button type="button" class="bst-b" id="bstgo"' + (occupe ? ' disabled' : '') + '>Ouvrir le booster <small>' + n(ET.prix) + ' pts</small></button>';
  }
  function scene() {
    var t = LOTS[sel], p = progression(sel), pct = p.tot ? Math.round(100 * p.n / p.tot) : 0;
    return '<section class="bst-stage" style="--bg1:' + t.glow + '" aria-label="Booster ' + esc(t.nom) + '">' +
      '<div class="bst-pack' + (occupe ? ' bst-shake' : '') + '">' + paquet(sel) + '</div>' +
      '<div class="bst-info"><div><div class="bst-k">Booster · ' + ET.taille + ' cartes</div><h2>' + esc(t.nom) + '</h2></div>' +
      '<p>' + t.txt + (sel === 'arcade' ? '' : ' Mêmes chances qu’en live : chaque carte est tirée au hasard, un doublon est possible.') + '</p>' +
      '<div class="bst-prog"><span>Ta collection</span><span class="bst-jauge"><i style="width:' + pct + '%"></i></span><b>' + p.n + ' / ' + p.tot + '</b></div>' +
      '<div class="bst-cta">' + (occupe ? '<button type="button" class="bst-b" disabled>Ouverture…</button>' : bouton()) + '</div>' +
      chances(sel) + '</div></section>';
  }
  function carteHtml(c, i) {
    var cls = 'bst-c' + (c.r === 'tarot' ? ' bst-tarot' : c.arcade ? ' bst-arc' : ''), face, nom = '', etat, extra = '';
    if (c.arcade) {
      var a = ARC && ARC.cartes.filter(function (x) { return x.id === c.id; })[0];
      face = a ? '<div class="ac-card r-' + a.r + '"><span class="ac-n">' + RNOM[a.r].toUpperCase() + '</span>' + a.svg + '<div class="ac-pl"><b>' + esc(a.nom) + '</b><small>' + esc(a.type) + ' · ' + esc(a.theme) + '</small></div></div>' : '<div class="bst-nf">' + esc(c.id) + '</div>';
      nom = a ? a.nom : c.id;
      etat = c.neuve ? '<span class="bst-st bst-new">Nouvelle carte</span>' : '<span class="bst-st">Double</span>';
      if (c.pts) extra = '+' + c.pts + ' points pour la boutique';
    } else if (c.r === 'tarot') {
      var k = parseInt(c.id.split('-')[1], 10);
      face = '<img src="cartes/' + c.id + '-' + (c.deja >= 1 ? 'ravivee' : 'effacee') + '.png" alt="" onerror="this.outerHTML=\'<div class=&quot;bst-nf&quot;>Tarot</div>\'">';
      nom = nomTarot(k);
      etat = c.deja >= 1 ? '<span class="bst-st bst-new">' + (c.deja === 1 ? 'Dieu ravivé !' : 'Exemplaire en plus') + '</span>' : '<span class="bst-st bst-new">Dieu découvert</span>';
      extra = c.deja >= 1 ? 'Tape !tarot dans le chat pendant un live pour ta récompense.' : 'Effacée pour l’instant : tire-la une deuxième fois pour la raviver.';
    } else {
      face = '<img src="cartes/' + c.id + '.png" alt="" onerror="this.outerHTML=\'<div class=&quot;bst-nf&quot;>' + esc(c.id) + '</div>\'">';
      nom = (LOTS[saison(c.id)] ? LOTS[saison(c.id)].nom : '') + ' · n° ' + c.id.split('-').pop();
      etat = c.neuve ? '<span class="bst-st bst-new">Nouvelle carte</span>' : '<span class="bst-st">Doublon · tu en as ' + c.total + '</span>';
    }
    return '<div class="' + cls + (i < vu ? ' bst-vu' : '') + '" data-i="' + i + '" style="--rc:' + RCOL[c.r] + '"><button type="button" class="bst-fl" data-nom="' + esc(RNOM[c.r] + ' : ' + nom) + '" aria-label="' + (i < vu ? esc(RNOM[c.r] + ' : ' + nom) : 'Carte ' + (i + 1) + ', face cachée : cliquer pour la retourner') + '"><span class="bst-in"><span class="bst-f bst-dos"><b>?</b></span><span class="bst-f bst-recto">' + face + '</span></span></button>' +
      '<div class="bst-cap"><span class="bst-r">' + RNOM[c.r] + '</span><span class="bst-nm">' + esc(nom) + '</span>' + etat + (extra ? '<span class="bst-x">' + extra + '</span>' : '') + '</div></div>';
  }
  function titreRes() {
    var neuves = RES.cartes.filter(function (c) { return c.neuve || (c.r === 'tarot' && c.deja === 0); }).length;
    return vu < RES.cartes.length ? 'Retourne tes cartes' : neuves ? neuves + ' nouvelle' + (neuves > 1 ? 's' : '') + ' carte' + (neuves > 1 ? 's' : '') : 'Que des doublons cette fois';
  }
  function resultat() {
    var t = LOTS[RES.lot], fini = vu >= RES.cartes.length;
    return '<section class="bst-stage" style="--bg1:' + t.glow + '" aria-label="Cartes du booster"><div class="bst-res"><div><div class="bst-k">Booster ' + esc(t.nom) + ' · ouvert</div><h2 id="bsttitre" aria-live="polite">' + titreRes() + '</h2></div>' +
      '<div class="bst-cards">' + RES.cartes.map(carteHtml).join('') + '</div>' +
      '<div class="bst-cta" id="bstfin" style="justify-content:center"' + (fini ? '' : ' hidden') + '>' +
        (ET.ouvert && ET.solde >= ET.prix ? '<button type="button" class="bst-b" id="bstencore">Ouvrir un autre <small>' + n(ET.prix) + ' pts</small></button>' : '') +
        '<a class="bst-b bst-g" href="' + (RES.lot === 'arcade' ? '#arcade' : '#collection') + '">Voir ma collection</a><button type="button" class="bst-b bst-g" id="bstretour">Choisir un autre booster</button></div>' +
      (RES.pts ? '<p id="bstpts" style="margin:0;font-size:14px;color:#ded5c2"' + (fini ? '' : ' hidden') + '>+' + RES.pts + ' points pour la boutique grâce à tes doubles.</p>' : '') + '</div></section>';
  }
  function rendre() {
    var el = g('bst'); if (!el) return;
    var c = C();
    if (!c || c.etat() === 'init') { el.innerHTML = '<div class="bst-out"><p>Chargement…</p></div>'; return; }
    var mini = '<div class="bst-mini" aria-hidden="true">' + ORDRE.map(function (id) { return paquet(id, 'm'); }).join('') + '</div>';
    if (!connecte()) {
      el.innerHTML = '<div class="bst-out"><div class="bst-eye">Cartes à collectionner</div><h1>Boosters</h1>' + mini + '<p>Ouvre des boosters de 3 cartes avec les points gagnés au Jeu du jour : Saison 1, Halloween, Saison 2 et Arcade. Connecte-toi avec ton compte Twitch pour commencer.</p><button type="button" class="btn big" id="bstlog">Se connecter avec Twitch</button></div>';
      var b = g('bstlog'); if (b) b.onclick = function () { var l = g('login'); if (l) l.click(); }; return;
    }
    if (!ET) { el.innerHTML = '<div class="bst-out"><div class="bst-eye">Cartes à collectionner</div><h1>Boosters</h1>' + mini + '<p>' + esc(msg || (indispo ? 'Les boosters arrivent bientôt. Reviens dans un petit moment !' : 'Chargement des boosters…')) + '</p></div>'; return; }
    var h = [];
    h.push('<div class="bst-top"><div><div class="bst-eye">Cartes à collectionner</div><h1>Boosters</h1><p class="bst-lead">Dépense tes points de la boutique pour ouvrir des boosters de ' + ET.taille + ' cartes, comme pendant les lives.</p></div>' +
      '<div class="bst-bal"><div><small>Ton solde</small><b>' + n(ET.solde) + ' pts</b></div><div class="bst-sep"></div><p>Un booster : <b style="font:600 13px Inter,sans-serif;color:var(--text)">' + n(ET.prix) + ' pts</b><br>Les points se gagnent au <a href="#jeudujour">Jeu du jour</a>.</p></div></div>');
    if (!RES) h.push('<div class="bst-tabs" role="tablist" aria-label="Choix du booster">' + ORDRE.map(function (id) { var p = progression(id); return '<button type="button" role="tab" data-lot="' + id + '" aria-selected="' + (sel === id) + '"' + (occupe ? ' disabled' : '') + '><i style="background:linear-gradient(160deg,' + LOTS[id].fa + ',' + LOTS[id].fb + ' 45%,' + LOTS[id].fc + ')"></i>' + esc(LOTS[id].nom) + ' <small>' + p.n + '/' + p.tot + '</small></button>'; }).join('') + '</div>');
    h.push('<p class="bst-msg" aria-live="polite">' + esc(msg) + '</p>');
    h.push(RES ? resultat() : scene());
    h.push('<p class="bst-note">Les cartes des boosters comptent comme celles gagnées en live : collection, doublons, <b>!roue</b>, <b>!gold</b> et lignes complètes. ' + (ET.tarot > 0 ? 'Les <b>Dieux Oubliés</b> (Tarot) ne s’achètent pas, mais chaque carte d’un booster a ' + pc(ET.tarot) + ' de chance d’en être un. ' : '') + 'Il peut falloir quelques minutes pour que le chat du live voie une nouvelle carte.</p>');
    el.innerHTML = h.join('');
    el.querySelectorAll('[data-lot]').forEach(function (b) { b.onclick = function () { if (occupe) return; sel = b.dataset.lot; msg = ''; rendre(); }; });
    var go = g('bstgo'); if (go) go.onclick = ouvrir;
    var en = g('bstencore'); if (en) en.onclick = function () { RES = null; vu = 0; rendre(); ouvrir(); };
    var re = g('bstretour'); if (re) re.onclick = function () { RES = null; vu = 0; msg = ''; rendre(); };
    el.querySelectorAll('.bst-c').forEach(function (d) { d.querySelector('.bst-fl').onclick = function () { var i = +d.dataset.i; if (i >= vu) { stop(); retourner(i + 1); suite(); } }; });
  }
  function stop() { timers.forEach(clearTimeout); timers = []; }
  // retourne les cartes jusqu'à la k-ième (sans redessiner la page, pour que l'animation joue)
  function retourner(k) {
    if (!RES) return; vu = Math.max(vu, Math.min(k, RES.cartes.length));
    var el = g('bst'); if (!el) return;
    el.querySelectorAll('.bst-c').forEach(function (d) { if (+d.dataset.i < vu && !d.classList.contains('bst-vu')) { d.classList.add('bst-vu'); var b = d.querySelector('.bst-fl'); b.setAttribute('aria-label', b.getAttribute('data-nom')); } });
    var t = g('bsttitre'); if (t) t.textContent = titreRes();
    if (vu >= RES.cartes.length) { var f = g('bstfin'); if (f) f.hidden = false; var p = g('bstpts'); if (p) p.hidden = false; cadrer(); }
  }
  // les cartes et les boutons doivent tenir à l'écran : on fait défiler la page si besoin
  function cadrer() {
    try { var sc = g('bst').querySelector('.bst-stage'), rc = sc.getBoundingClientRect(); if (rc.bottom > window.innerHeight || rc.top < 0) sc.scrollIntoView({behavior: 'smooth', block: 'start'}); } catch (e) {}
  }
  // les cartes se retournent une à une (on peut aussi cliquer dessus)
  function suite() { if (!RES || vu >= RES.cartes.length) return; timers.push(setTimeout(function () { if (!RES) return; retourner(vu + 1); suite(); }, vu === 0 ? 900 : 1300)); }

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
            c.total = monNom() ? exemplaires(c.id) + k + 1 : (c.avant || 0) + 1;                // exemplaires en main après cette carte
          });
          ET.solde = d.solde; if (d.arcade) ET.arcade = d.arcade; sync();
          RES = {lot: lot, cartes: d.cartes, pts: d.pts || 0}; vu = 0;
          rendre(); suite();
          cadrer();
          // la collection du site est relue (le serveur vient d'y écrire les cartes)
          setTimeout(function () { try { if (lot !== 'arcade' || d.cartes.some(function (c) { return !c.arcade; })) { if (window.loadSheet) window.loadSheet(); } if (window.lcArcadeMaj) window.lcArcadeMaj(); } catch (e) {} }, 1500);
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
