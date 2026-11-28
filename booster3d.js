/* Booster 3D de LeClubi (repris de l'alerte WizeBot) pour la page Boosters du site.
   LCB3D.monter(hote) renvoie un contrôleur :
     .lot(id)              change le paquet affiché (il fait un tour sur lui-même)
     .ouvrir(cartes, o)    joue l'ouverture : le paquet arrive en tournant, tremble, se déchire, les 3 cartes sortent et se retournent.
                           o.onCarte(k) : la carte k vient d'être retournée · o.onFin() : tout est retourné
     .retourner(k)         retourne tout de suite les cartes jusqu'à la k-ième (clic du joueur)
     .arreter()            arrête les animations
   Au repos, le paquet flotte, se balance, suit la souris et brille ; au survol, de la lumière fuit par la déchirure. */
(function () {
  var RF = {commune: '#e6e2d8', peucommune: '#9fd19a', rare: '#ff6f61', legendaire: '#f5c062', speciale: '#5fe0e2', tarot: '#c8a2ff'};
  var FORCE = {commune: 0, peucommune: 1, rare: 2, legendaire: 3, speciale: 4, tarot: 3};
  var ARC2 = {c: 'commune', u: 'peucommune', r: 'rare', l: 'legendaire', s: 'speciale'};
  var THEMES = {
    s1: {fa: '#ff8a78', fb: '#c8202a', fc: '#5a0810', fd: '#e5434a', ink: '#f6dd92', cr: '#43050b', e1: '#f4d98a', e2: '#d4a53c', lb: 'SAISON 1'},
    halloween: {fa: '#b07cff', fb: '#5a22b0', fc: '#1c0840', fd: '#8148e6', ink: '#ffb45a', cr: '#160632', e1: '#ffb45a', e2: '#ff8a2a', lb: 'HALLOWEEN'},
    s2: {fa: '#66b2ff', fb: '#1a5fd0', fc: '#071f55', fd: '#3383ec', ink: '#f6dd92', cr: '#061a44', e1: '#f4d98a', e2: '#d4a53c', lb: 'SAISON 2'},
    arcade: {fa: '#4a505c', fb: '#1c1f25', fc: '#0a0b0e', fd: '#30343d', ink: '#e2b866', cr: '#000000', e1: '#e2b866', e2: '#c79a4b', lb: 'ARCADE'}
  };
  var SONS = {debut: 'sons/debut.mp3.mp3', secousse: 'sons/ouverture.mp3.mp3', dechire: 'sons/d%C3%A9chirement.mp3', revelation: 'sons/revelation.mp3.mp3', rare: 'sons/rare.mp3', speciale: 'sons/speciale.mp3'};
  var calme = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var PW = 200, PH = 320, SEAM = 50, CRIMP = 9;

  var css = [
    '.b3{position:relative;width:100%;touch-action:pan-y;overflow:hidden;transition:height .7s cubic-bezier(.3,.7,.2,1)}',
    '.b3z{position:absolute;left:0;top:0;transform-origin:0 0;perspective:1000px;perspective-origin:50% 44%;overflow:hidden;font-family:Inter,Arial,sans-serif;' +
      '-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 30px,#000 calc(100% - 30px),transparent 100%),linear-gradient(180deg,transparent 0,#000 16px,#000 calc(100% - 16px),transparent 100%);-webkit-mask-composite:source-in;' +
      'mask-image:linear-gradient(90deg,transparent 0,#000 30px,#000 calc(100% - 30px),transparent 100%),linear-gradient(180deg,transparent 0,#000 16px,#000 calc(100% - 16px),transparent 100%);mask-composite:intersect}',
    '.b3 .bz-scene{position:absolute;width:0;height:0;transform-style:preserve-3d;z-index:2}',
    '.b3 .bz-rig,.b3 .bz-pack,.b3 .bz-body,.b3 .bz-top,.b3 .bz-card{position:absolute;transform-style:preserve-3d}',
    '.b3 .bz-rig{left:0;top:0;width:0;height:0}',
    '.b3 .bz-pack{left:-100px;top:-160px;width:200px;height:320px;cursor:pointer}',
    '.b3 .bz-body,.b3 .bz-top{left:0;top:0;width:200px;height:320px}',
    '.b3 .bz-top{transform-origin:200px 50px}',
    '.b3 .bz-face{position:absolute;left:0;top:0;width:200px;height:320px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}',
    '.b3 .bz-front{transform:translateZ(5px)}.b3 .bz-top .bz-front{transform:translateZ(5.4px)}.b3 .bz-top .bz-back{transform:rotateY(180deg) translateZ(5.4px)}.b3 .bz-back{transform:rotateY(180deg) translateZ(5px)}',
    '.b3 .bz-art{position:absolute;inset:0;background:var(--emb) 50% 49%/122px 122px no-repeat,repeating-linear-gradient(90deg,rgba(0,0,0,.3) 0 2px,rgba(255,255,255,.12) 2px 3px,transparent 3px 6px) top/100% 15px no-repeat,repeating-linear-gradient(90deg,rgba(0,0,0,.3) 0 2px,rgba(255,255,255,.12) 2px 3px,transparent 3px 6px) bottom/100% 15px no-repeat,linear-gradient(180deg,var(--cr) 0 15px,transparent 15px calc(100% - 15px),var(--cr) calc(100% - 15px)),linear-gradient(90deg,rgba(255,255,255,.55) 0 2px,rgba(255,255,255,.12) 2px 14px,transparent 14px calc(100% - 14px),rgba(0,0,0,.22) calc(100% - 14px),rgba(0,0,0,.35) calc(100% - 2px)),radial-gradient(ellipse 70% 45% at 45% 38%,rgba(255,255,255,.34),transparent 70%),linear-gradient(160deg,var(--fa),var(--fb) 42%,var(--fc) 64%,var(--fd))}',
    '.b3 .bz-art::after{content:"";position:absolute;inset:0;opacity:.32;mix-blend-mode:overlay;background:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'320\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.018 .07\' numOctaves=\'2\' seed=\'7\'/%3E%3CfeColorMatrix values=\'1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1\'/%3E%3C/filter%3E%3Crect width=\'200\' height=\'320\' filter=\'url(%23n)\'/%3E%3C/svg%3E")}',
    '.b3 .bz-art::before{content:"";position:absolute;left:10px;right:10px;top:49px;border-top:1.5px dashed rgba(0,0,0,.32)}.b3 .bz-dos::before{display:none}',
    '.b3 .bz-ici{position:absolute;left:0;right:0;top:25px;text-align:center;font:700 8px/1 Inter,Arial,sans-serif;letter-spacing:.32em;text-indent:.32em;color:var(--ink);opacity:.75}',
    '.b3 .bz-nb{position:absolute;left:0;right:0;top:66px;text-align:center;font:700 10px/1 Inter,Arial,sans-serif;letter-spacing:.36em;text-indent:.36em;color:var(--ink);opacity:.85}',
    '.b3 .bz-logo{position:absolute;left:0;right:0;top:240px;text-align:center;font:700 18px/1 Inter,Arial,sans-serif;letter-spacing:.36em;text-indent:.36em;color:var(--ink);text-shadow:0 1px 0 rgba(255,255,255,.28),0 -1px 0 rgba(0,0,0,.25)}',
    '.b3 .bz-logo small{display:block;margin-top:7px;font-size:9px;letter-spacing:.32em;text-indent:.32em;opacity:.85}',
    '.b3 .bz-dos{background:repeating-linear-gradient(90deg,rgba(0,0,0,.3) 0 2px,rgba(255,255,255,.12) 2px 3px,transparent 3px 6px) top/100% 15px no-repeat,repeating-linear-gradient(90deg,rgba(0,0,0,.3) 0 2px,rgba(255,255,255,.12) 2px 3px,transparent 3px 6px) bottom/100% 15px no-repeat,linear-gradient(180deg,var(--cr) 0 15px,transparent 15px calc(100% - 15px),var(--cr) calc(100% - 15px)),radial-gradient(ellipse 70% 45% at 55% 40%,rgba(255,255,255,.22),transparent 70%),linear-gradient(200deg,var(--fa),var(--fb) 40%,var(--fc) 66%,var(--fd))}',
    '.b3 .bz-fin{position:absolute;left:86px;width:28px;top:15px;bottom:15px;background:linear-gradient(90deg,rgba(0,0,0,.28),rgba(255,255,255,.28) 30%,rgba(0,0,0,.08) 60%,rgba(0,0,0,.32));box-shadow:0 0 0 1px rgba(0,0,0,.12)}',
    '.b3 .bz-txt{position:absolute;left:50%;top:50%;width:260px;margin:-5px 0 0 -130px;transform:rotate(-90deg);text-align:center;font:700 8px/10px Inter,Arial,sans-serif;letter-spacing:.4em;color:var(--ink);opacity:.6}',
    '.b3 .bz-sh{position:absolute;inset:0;mix-blend-mode:screen;opacity:.85;background:linear-gradient(100deg,transparent 36%,rgba(255,255,255,.7) 46%,rgba(255,255,255,.2) 51%,transparent 60%);background-size:330% 100%;background-position:50% 0}',
    '.b3 .bz-dk{position:absolute;inset:0;background:#000;opacity:0}',
    '.b3 .bz-side{position:absolute;left:95px;width:10px;background:linear-gradient(180deg,var(--fd),var(--fc) 70%,var(--cr))}',
    '.b3 .bz-l{transform:translateX(-100px) rotateY(90deg)}.b3 .bz-r{transform:translateX(100px) rotateY(90deg)}',
    '.b3 .bz-crack{position:absolute;left:6px;width:188px;top:47px;height:6px;border-radius:3px;transform:translateZ(5.6px);opacity:0;background:linear-gradient(90deg,transparent,#fff 14%,var(--lf) 50%,#fff 86%,transparent);filter:blur(1.2px);box-shadow:0 0 16px 5px var(--lf),0 0 40px 10px var(--lf)}',
    '.b3 .bz-card{left:-85px;top:-127.5px;width:170px;height:255px;display:none;cursor:pointer}',
    '.b3 .bz-card.tarot{left:-75px;top:-128.5px;width:150px;height:257px}',
    '.b3 .wz-f,.b3 .wz-k{position:absolute;inset:0;box-sizing:border-box;border-radius:10px;backface-visibility:hidden;-webkit-backface-visibility:hidden}',
    '.b3 .wz-f{isolation:isolate;overflow:hidden;background:#0d0b16}',
    '.b3 .wz-f img{display:block;width:100%;height:100%;object-fit:contain;border-radius:10px}.b3 .bz-card.tarot .wz-f img{object-fit:cover}',
    '.b3 .wz-f .ac-card{position:absolute;inset:0;aspect-ratio:auto;border-radius:10px;cursor:pointer;box-shadow:none}.b3 .wz-f .ac-card:hover{transform:none}',
    '.b3 .wz-fb{display:none;position:absolute;inset:0;border:2px solid #c79a4b;border-radius:10px;background:linear-gradient(165deg,#2a2b30,#141517);flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#c79a4b;font-weight:700;font-size:15px;padding:10px}',
    '.b3 .wz-f.noimg .wz-fb{display:flex}',
    '.b3 .wz-k{transform:rotateY(180deg);border:2px solid #d4a53c;box-shadow:inset 0 0 0 5px rgba(0,0,0,.35),inset 0 0 0 6px rgba(244,217,138,.55);background:url("data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%20200%20200%22%3E%3Cg%20fill=%22none%22%20stroke=%22%23f4d98a%22%3E%3Ccircle%20cx=%22100%22%20cy=%22100%22%20r=%2286%22%20stroke-width=%221.5%22%20stroke-dasharray=%222%206%22/%3E%3Ccircle%20cx=%22100%22%20cy=%22100%22%20r=%2270%22%20stroke-width=%223%22/%3E%3Ccircle%20cx=%22100%22%20cy=%22100%22%20r=%2254%22%20stroke-width=%221.5%22/%3E%3C/g%3E%3Cg%20stroke=%22%23d4a53c%22%20stroke-width=%222.2%22%20opacity=%22.85%22%3E%3Cpath%20d=%22M100%204V30M100%20170V196M4%20100H30M170%20100H196M32%2032l18%2018M150%20150l18%2018M168%2032l-18%2018M50%20150l-18%2018%22/%3E%3C/g%3E%3C/svg%3E") 50% 50%/70% auto no-repeat,repeating-linear-gradient(45deg,rgba(212,165,60,.1) 0 2px,transparent 2px 9px),repeating-linear-gradient(-45deg,rgba(212,165,60,.1) 0 2px,transparent 2px 9px),radial-gradient(ellipse at 50% 40%,#7a0d16,#2a0509 75%)}',
    '.b3 .bz-holo{position:absolute;inset:0;border-radius:10px;pointer-events:none;mix-blend-mode:color-dodge;opacity:var(--ho,0);background-size:260% 260%;background-image:linear-gradient(115deg,transparent 18%,rgba(255,60,170,.6) 32%,rgba(60,220,255,.6) 43%,rgba(255,240,90,.6) 54%,rgba(90,255,150,.55) 64%,transparent 80%)}',
    '.b3 .bz-gl{position:absolute;inset:0;border-radius:10px;pointer-events:none;mix-blend-mode:screen;opacity:.5;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.6) 50%,transparent 60%);background-size:320% 100%}',
    '.b3 .bz-card[data-r="peucommune"]{--ho:.22}.b3 .bz-card[data-r="rare"]{--ho:.5}.b3 .bz-card[data-r="legendaire"]{--ho:.5}.b3 .bz-card[data-r="speciale"]{--ho:.75}.b3 .bz-card[data-r="tarot"]{--ho:.55}',
    '.b3 .bz-card[data-r="legendaire"] .bz-holo{background-image:linear-gradient(115deg,transparent 18%,rgba(255,200,90,.75) 36%,rgba(255,255,255,.7) 48%,rgba(255,170,50,.75) 60%,transparent 80%),radial-gradient(circle,rgba(255,240,180,.55) 0 .8px,transparent 1.3px);background-size:260% 260%,11px 11px}',
    '.b3 .bz-card[data-r="tarot"] .bz-holo{background-image:linear-gradient(115deg,transparent 20%,rgba(200,150,255,.65) 38%,rgba(255,215,140,.6) 50%,rgba(150,90,255,.65) 62%,transparent 80%)}',
    '.b3 .bz-aura{position:absolute;inset:-18px;border-radius:26px;opacity:0;transform:translateZ(-3px);filter:blur(13px);background:radial-gradient(ellipse at 50% 50%,var(--rf) 0,var(--rf) 46%,transparent 72%)}',
    '.b3 .bz-rays{position:absolute;width:640px;height:640px;margin:-320px 0 0 -320px;border-radius:50%;pointer-events:none;z-index:1;opacity:0;background:radial-gradient(circle,var(--ry) 0,transparent 26%),repeating-conic-gradient(from 0deg,var(--ry) 0 4deg,transparent 4deg 15deg);-webkit-mask-image:radial-gradient(circle,#000 6%,transparent 62%);mask-image:radial-gradient(circle,#000 6%,transparent 62%)}',
    '.b3 .bz-ombre{position:absolute;width:250px;height:34px;margin:-17px 0 0 -125px;border-radius:50%;pointer-events:none;z-index:1;opacity:0;background:radial-gradient(ellipse,rgba(0,0,0,.6),transparent 70%)}',
    '.b3 .bz-fx{position:absolute;left:0;top:0;z-index:4;pointer-events:none}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---- petits outils ----
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(t, a, b) { return cl((t - a) / (b - a)); }
  function eOut(p) { return 1 - Math.pow(1 - p, 3); }
  function eIn(p) { return p * p * p; }
  function eIO(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function eBack(p) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function embleme(trait, rayon) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g fill="none" stroke="' + trait + '"><circle cx="100" cy="100" r="86" stroke-width="1.5" stroke-dasharray="2 6"/><circle cx="100" cy="100" r="70" stroke-width="3"/><circle cx="100" cy="100" r="54" stroke-width="1.5"/></g><g stroke="' + rayon + '" stroke-width="2.2" opacity=".85"><path d="M100 4V30M100 170V196M4 100H30M170 100H196M32 32l18 18M150 150l18 18M168 32l-18 18M50 150l-18 18"/></g><text x="100" y="113" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="40" fill="' + trait + '">?</text></svg>') + '")';
  }
  var FORME = (function () {
    var tear = [], top = [], bot = [], i;
    for (i = 0; i <= 25; i++) tear.push([i * 8, SEAM + [0, 2, -1, 3, -2, 1, -3, 2, 0, -2, 3, -1, 1][i % 13]]);
    for (i = 0; i <= 20; i++) top.push([i * 10, i % 2 ? 0 : CRIMP]);
    for (i = 20; i >= 0; i--) bot.push([i * 10, i % 2 ? PH : PH - CRIMP]);
    function poly(p, miroir) { return 'polygon(' + p.map(function (q) { return (miroir ? PW - q[0] : q[0]) + 'px ' + q[1] + 'px'; }).join(',') + ')'; }
    var corps = tear.map(function (q) { return [q[0], q[1] - 2]; }).concat(bot), haut = top.concat(tear.slice().reverse());
    return {corps: poly(corps), corpsM: poly(corps, true), haut: poly(haut), hautM: poly(haut, true)};
  })();
  function htmlPaquet(th) {
    function face(cls, clip, inner) { return '<div class="bz-face ' + cls + '" style="clip-path:' + clip + ';-webkit-clip-path:' + clip + '">' + inner + '</div>'; }
    var avant = '<div class="bz-art"><div class="bz-ici">&#9666; OUVRIR ICI &#9656;</div><div class="bz-nb">3 CARTES</div><div class="bz-logo">LECLUBI<small>' + th.lb + '</small></div></div><div class="bz-sh"></div><div class="bz-dk"></div>';
    var dos = '<div class="bz-art bz-dos"><div class="bz-fin"></div><div class="bz-txt">CARTES &Agrave; COLLECTIONNER</div></div><div class="bz-sh"></div><div class="bz-dk"></div>';
    return '<div class="bz-pack">' +
      '<div class="bz-body">' + face('bz-front', FORME.corps, avant) + face('bz-back', FORME.corpsM, dos) +
        '<div class="bz-side bz-l" style="top:' + SEAM + 'px;height:' + (PH - CRIMP - SEAM) + 'px"></div><div class="bz-side bz-r" style="top:' + SEAM + 'px;height:' + (PH - CRIMP - SEAM) + 'px"></div><div class="bz-crack"></div></div>' +
      '<div class="bz-top">' + face('bz-front', FORME.haut, avant) + face('bz-back', FORME.hautM, dos) +
        '<div class="bz-side bz-l" style="top:' + CRIMP + 'px;height:' + (SEAM - CRIMP) + 'px"></div><div class="bz-side bz-r" style="top:' + CRIMP + 'px;height:' + (SEAM - CRIMP) + 'px"></div></div></div>';
  }
  // c = {face: html du recto, r: rareté pour les effets, tarot: bool}
  function htmlCarte(c, k) {
    return '<div class="bz-card' + (c.tarot ? ' tarot' : '') + '" data-k="' + k + '" data-r="' + c.r + '" style="--rf:' + RF[c.r] + '"><div class="bz-aura"></div>' +
      '<div class="wz-f">' + c.face + '<div class="wz-fb">' + esc(c.nom || '') + '</div><div class="bz-holo"></div><div class="bz-gl"></div></div><div class="wz-k"></div></div>';
  }

  var son = true;
  try { son = localStorage.getItem('leclubi-bo-son') !== '0'; } catch (e) {}
  var audios = {};
  function jouer(nom) {
    if (!son || !SONS[nom]) return;
    try { var a = audios[nom] || (audios[nom] = new Audio(SONS[nom])); a.volume = .5; a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }

  function monter(hote) {
    var W = 700, H = 400, mode = 'repos', th = THEMES.s2, raf = 0, actif = true, survol = 0, cible = {x: 0, y: 0}, ptr = {x: 0, y: 0}, tour = null, timers = [];
    hote.innerHTML = '<div class="b3"><div class="b3z"></div></div>';
    var box = hote.firstChild, z = box.firstChild, cv, ctx, parts = [], refs = null;

    var Hvis = 0;      // hauteur visible (une fois les cartes sorties, le bas de la scène est vide : on le replie)
    function taille(w, h) {
      W = w; H = h; z.style.width = W + 'px'; z.style.height = H + 'px';
      var k = Math.min(mode === 'repos' ? 1.25 : 1.15, (box.clientWidth || W) / W);
      z.style.transform = 'scale(' + k + ')'; box.style.height = Math.round((Hvis || H) * k) + 'px';
    }
    function ech() { var r = z.getBoundingClientRect(); return {l: r.left, t: r.top, k: (r.width || W) / W}; }
    function centre(el) { var b = ech(), r = el.getBoundingClientRect(); return {x: ((r.left + r.right) / 2 - b.l) / b.k, y: ((r.top + r.bottom) / 2 - b.t) / b.k, w: r.width / b.k, h: r.height / b.k}; }
    window.addEventListener('resize', function () { if (actif) taille(W, H); });

    // ---- construction de la scène ----
    function construire(cartes) {
      z.innerHTML = '<div class="bz-rays"></div><div class="bz-ombre"></div><div class="bz-scene" style="left:' + W / 2 + 'px;top:' + (mode === 'repos' ? H / 2 : 200) + 'px"><div class="bz-rig">' + htmlPaquet(th) + (cartes || []).map(htmlCarte).join('') + '</div></div><canvas class="bz-fx" width="' + W + '" height="' + H + '"></canvas>';
      var rig = z.querySelector('.bz-rig');
      ['fa', 'fb', 'fc', 'fd', 'ink', 'cr'].forEach(function (k) { rig.style.setProperty('--' + k, th[k]); });
      rig.style.setProperty('--emb', embleme(th.e1, th.e2));
      cv = z.querySelector('.bz-fx'); ctx = cv.getContext('2d'); parts = [];
      Array.prototype.forEach.call(z.querySelectorAll('.wz-f img'), function (img) { img.onerror = function () { img.parentNode.classList.add('noimg'); img.remove(); }; });
      refs = {rig: rig, pack: z.querySelector('.bz-pack'), top: z.querySelector('.bz-top'), crack: z.querySelector('.bz-crack'), rays: z.querySelector('.bz-rays'), ombre: z.querySelector('.bz-ombre'),
        dkF: z.querySelectorAll('.bz-front .bz-dk'), dkB: z.querySelectorAll('.bz-back .bz-dk'), shs: z.querySelectorAll('.bz-sh'), sideL: z.querySelectorAll('.bz-l'), sideR: z.querySelectorAll('.bz-r')};
      refs.ombre.style.left = W / 2 + 'px'; refs.ombre.style.top = (mode === 'repos' ? H / 2 + 175 : 342) + 'px';
      refs.pack.onclick = function () { if (mode === 'repos' && monte.onClicPaquet) monte.onClicPaquet(); };
    }
    // ---- lumière : une source en haut à gauche, devant ----
    var LX = -.42, LY = -.38, LZ = .82;
    function eclairage(yaw, rx) {
      var Y = yaw * Math.PI / 180, X = rx * Math.PI / 180, i;
      var nx = Math.sin(Y) * Math.cos(X), ny = Math.sin(X), nz = Math.cos(Y) * Math.cos(X);
      var bF = nx * LX + ny * LY + nz * LZ, bB = -nx * LX + ny * LY - nz * LZ, bL = -Math.cos(Y) * LX + Math.sin(Y) * LZ, bR = -bL;
      for (i = 0; i < refs.dkF.length; i++) refs.dkF[i].style.opacity = (cl(.95 - bF) * .78).toFixed(3);
      for (i = 0; i < refs.dkB.length; i++) refs.dkB[i].style.opacity = (cl(.95 - bB) * .78).toFixed(3);
      var sx = (50 + Math.sin(Y) * 115 - rx * 2.4).toFixed(1) + '% 0';
      for (i = 0; i < refs.shs.length; i++) refs.shs[i].style.backgroundPosition = sx;
      for (i = 0; i < refs.sideL.length; i++) refs.sideL[i].style.filter = 'brightness(' + (.35 + cl(bL + .3) * .9).toFixed(2) + ')';
      for (i = 0; i < refs.sideR.length; i++) refs.sideR[i].style.filter = 'brightness(' + (.35 + cl(bR + .3) * .9).toFixed(2) + ')';
    }
    // ---- particules ----
    function etincelles(x, y, nb, col, vit, dx) {
      for (var i = 0; i < nb; i++) { var a = Math.random() * Math.PI * 2, v = vit * (.35 + Math.random() * .9); parts.push({t: 's', x: x + (Math.random() - .5) * (dx || 0), y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - vit * .25, l: 0, m: .5 + Math.random() * .7, c: Math.random() < .35 ? '#ffffff' : col, s: 1 + Math.random() * 1.8}); }
    }
    function flash(x, y, col, r, d) { parts.push({t: 'f', x: x, y: y, c: col, r: r, l: 0, m: d || .6}); }
    function onde(x, y, col, r) { parts.push({t: 'o', x: x, y: y, c: col, r: r, l: 0, m: .75}); }
    function poussiere(x, y, w, h, col) { parts.push({t: 'p', x: x + (Math.random() - .5) * w, y: y + (Math.random() - .3) * h, vx: (Math.random() - .5) * 12, vy: -12 - Math.random() * 26, l: 0, m: 1.4 + Math.random() * 1.4, c: Math.random() < .3 ? '#ffffff' : col, s: 1 + Math.random() * 2.2}); }
    function dessiner(dt) {
      ctx.clearRect(0, 0, W, H);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i]; p.l += dt;
        if (p.l > p.m) { parts.splice(i, 1); continue; }
        if (p.l < 0) continue;
        var u = p.l / p.m;
        ctx.globalCompositeOperation = 'lighter';
        if (p.t === 's') { p.vy += 260 * dt; p.vx *= .99; p.x += p.vx * dt; p.y += p.vy * dt; ctx.globalAlpha = 1 - u; ctx.strokeStyle = p.c; ctx.lineWidth = p.s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); ctx.stroke(); }
        else if (p.t === 'p') { p.x += p.vx * dt + Math.sin((p.l + i) * 3) * .3; p.y += p.vy * dt; var al = Math.sin(Math.PI * u) * (.6 + .4 * Math.sin(p.l * 14 + i)); ctx.globalAlpha = al * .25; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 3.2, 0, 7); ctx.fill(); ctx.globalAlpha = al; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * .8, 0, 7); ctx.fill(); }
        else if (p.t === 'f') { var rr = p.r * (.4 + eOut(u) * .9), gf = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr); ctx.globalAlpha = Math.pow(1 - u, 1.6); gf.addColorStop(0, 'rgba(255,255,255,1)'); gf.addColorStop(.25, rgba(p.c, .85)); gf.addColorStop(1, rgba(p.c, 0)); ctx.fillStyle = gf; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 7); ctx.fill(); }
        else if (p.t === 'o') { ctx.globalAlpha = (1 - u) * .8; ctx.strokeStyle = p.c; ctx.lineWidth = 3 * (1 - u) + .5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * eOut(u), 0, 7); ctx.stroke(); }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    // ---- souris : le paquet suit le pointeur ----
    function bouge(e) { var r = z.getBoundingClientRect(); cible.x = cl(((e.clientX - r.left) / r.width - .5) * 2 + .5) * 2 - 1; cible.y = cl(((e.clientY - r.top) / r.height - .5) * 2 + .5) * 2 - 1; }
    box.addEventListener('pointermove', bouge);
    box.addEventListener('pointerenter', function () { survol = 1; });
    box.addEventListener('pointerleave', function () { survol = 0; cible.x = 0; cible.y = 0; });

    // ---- au repos ----
    var t0 = performance.now(), last = t0, OPEN = null;
    function boucle(now) {
      if (!actif) return;
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      ptr.x += (cible.x - ptr.x) * Math.min(1, dt * 5); ptr.y += (cible.y - ptr.y) * Math.min(1, dt * 5);
      if (mode === 'repos') repos(now - t0, dt); else if (OPEN) OPEN(now, dt);
      dessiner(dt);
      raf = requestAnimationFrame(boucle);
    }
    var sv = 0;
    function repos(t, dt) {
      sv += (survol - sv) * Math.min(1, dt * 4);
      var m = calme ? 0 : 1, yaw = Math.sin(t * .0009) * 16 * m + ptr.x * 24, rx = Math.sin(t * .0012 + 1) * 5 * m - ptr.y * 14, rz = Math.sin(t * .0007) * 2.5 * m;
      var y = Math.sin(t * .0016) * 9 * m, x = 0, s = 1 + .03 * sv;
      if (tour) { var p = seg(t, tour.t, tour.t + 750); yaw += 360 * eIO(p) * tour.d; y -= 18 * Math.sin(Math.PI * p); if (p >= 1) tour = null; }
      var A = sv * 1.6 * m; x += Math.sin(t * .11) * A * .6; rz += Math.sin(t * .13) * A * .25;
      refs.rig.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + yaw.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')';
      eclairage(yaw, rx);
      var lu = sv * (.35 + .25 * Math.sin(t * .006));
      refs.crack.style.setProperty('--lf', th.e1); refs.crack.style.opacity = lu.toFixed(3);
      refs.ombre.style.opacity = (.42 - y * .01).toFixed(3);
      if (!calme && Math.random() < dt * (2.2 + sv * 6)) poussiere(W / 2, H / 2, 260, 300, Math.random() < .5 ? th.e1 : th.fa);
      if (sv > .5 && !calme && Math.random() < dt * 4) { var c = centre(refs.crack); etincelles(c.x + (Math.random() - .5) * c.w * .8, c.y, 1, th.e1, 60, 0); }
    }

    var monte = {
      onClicPaquet: null,
      lot: function (id) {
        var nv = THEMES[id] || THEMES.s2, chg = nv !== th; th = nv;
        if (mode !== 'repos') { mode = 'repos'; OPEN = null; Hvis = 0; timers.forEach(clearTimeout); timers = []; }
        taille(380, 440); construire();
        if (chg && !calme) tour = {t: performance.now() - t0, d: Math.random() < .5 ? 1 : -1};
      },
      son: function (v) { if (v != null) { son = !!v; try { localStorage.setItem('leclubi-bo-son', son ? '1' : '0'); } catch (e) {} } return son; },
      arreter: function () { actif = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); },
      retourner: function (k) { if (OPEN && OPEN.forcer) OPEN.forcer(k); },
      // cartes : 3 objets {face, r, tarot, nom} (la meilleure en dernier)
      ouvrir: function (cartes, o) {
        o = o || {}; mode = 'ouverture'; tour = null; Hvis = 0;
        taille(700, 400); construire(cartes);
        var rf = cartes.map(function (c) { return RF[c.r] || RF.commune; }), best = cartes[cartes.length - 1], n = cartes.length;
        refs.crack.style.setProperty('--lf', RF[best.r]); refs.rays.style.setProperty('--ry', RF[best.r]);
        var cards = Array.prototype.map.call(z.querySelectorAll('.bz-card'), function (el, k) {
          return {el: el, c: cartes[k], aura: el.querySelector('.bz-aura'), holo: el.querySelector('.bz-holo'), gl: el.querySelector('.bz-gl'), vu: false, burst: false, dit: false};
        });
        var T_RISE = 2050, T_DROP = 2450, FLIP = 560, flips = cards.map(function (c, k) { return 3250 + k * 700; }), fini = false, dechire = false, raysOn = 0, packVu = true, topVu = true, d0 = performance.now(), ecart = 0;
        cards.forEach(function (c, k) { c.el.onclick = function () { OPEN.forcer(k + 1); }; });
        jouer('debut'); timers.push(setTimeout(function () { jouer('secousse'); }, 900)); timers.push(setTimeout(function () { jouer('dechire'); }, 1900));
        OPEN = function (now, dt) {
          var t = now - d0 + ecart;
          var pE = seg(t, 0, 950), eE = eOut(pE);
          var y = lerp(440, 0, eE), zz = lerp(-520, 0, eE), yaw = lerp(-540, 0, 1 - Math.pow(1 - pE, 4)), rx = lerp(38, 0, eE), rz = lerp(-20, 0, eE), x = 0;
          var cal = 1 - seg(t, 1450, 1900);
          yaw += Math.sin(t * .0017) * 10 * cal * eE; rx += Math.sin(t * .0021 + 1) * 6 * cal * eE; y += Math.sin(t * .003) * 5 * eE * cal;
          var q = seg(t, 900, 1950), A = q * q * 7.5 * (1 - seg(t, 1950, 2150));
          x += Math.sin(t * .11) * A + Math.sin(t * .27) * A * .45; y += Math.sin(t * .093) * A * .5; rz += Math.sin(t * .13) * A * .45;
          var rec = eIO(seg(t, 1450, 2000)), sc = 1 - .1 * rec; y += 42 * rec; rx -= 7 * rec * (1 - seg(t, 2600, 3300));
          var pouls = 1 + Math.max(0, Math.sin((t - 900) * .012)) * .012 * q;
          refs.rig.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,' + zz.toFixed(1) + 'px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + yaw.toFixed(2) + 'deg) rotateZ(' + rz.toFixed(2) + 'deg) scale(' + (sc * pouls).toFixed(4) + ')';
          if (packVu) {
            var pD = eIn(seg(t, T_DROP, 3200));
            refs.pack.style.transform = 'translate3d(0,' + (560 * pD).toFixed(1) + 'px,' + (-40 * pD).toFixed(1) + 'px) rotateX(' + (42 * pD).toFixed(1) + 'deg) rotateZ(' + (-9 * pD).toFixed(1) + 'deg)';
            eclairage(yaw, rx + 42 * pD);
            if (t > 3250) { refs.pack.style.display = 'none'; packVu = false; }
          }
          if (topVu) {
            var k = seg(t, 1900, 2330), f = eIn(seg(t, 2230, 2950));
            refs.top.style.transform = 'translate3d(' + (280 * f).toFixed(1) + 'px,' + (-320 * f - 6 * k).toFixed(1) + 'px,' + (90 * f).toFixed(1) + 'px) rotateZ(' + (34 * k * k + 160 * f).toFixed(2) + 'deg) rotateX(' + (-28 * k - 60 * f).toFixed(2) + 'deg)';
            if (t > 2950) { refs.top.style.display = 'none'; topVu = false; }
          }
          var lu = Math.pow(q, 1.6) * (1 - seg(t, 1960, 2100));
          refs.crack.style.opacity = (lu * (.75 + .25 * Math.sin(t * .05))).toFixed(3);
          if (t > 1300 && t < 1950 && Math.random() < q * 1.4) { var cp = centre(refs.crack); etincelles(cp.x + (Math.random() - .5) * cp.w * .8, cp.y, 1, RF[best.r], 70, 0); }
          if (!dechire && t >= 1950) { dechire = true; var c2 = centre(refs.crack); flash(c2.x, c2.y, RF[best.r], 210, .7); onde(c2.x, c2.y, RF[best.r], 150); etincelles(c2.x, c2.y, 46, RF[best.r], 260, c2.w * .7); }
          refs.ombre.style.opacity = (cl(eE) * (1 - seg(t, T_DROP, 2900)) * .5 + seg(t, 3000, 3400) * .32).toFixed(3);
          cards.forEach(function (o, k) {
            var el = o.el;
            if (t < T_RISE - 30) return;
            if (!o.vu) { el.style.display = 'block'; o.vu = true; }
            var r = eOut(seg(t, T_RISE + k * 70, T_RISE + 650 + k * 70));
            var cx = 0, cy = lerp(22, -118, r), cz = (k - 1) * 1.6, cyaw = 180, crx = 0, crz = (k - 1) * 1.5 * (1 - r), s = 1;
            var sp = eIO(seg(t, 2750, 3250));
            cx = lerp(0, (k - 1) * 205, sp); cy = lerp(cy, -62, sp); cz = lerp(cz, 30, sp); s = lerp(1, .9, sp); crz += (k - 1) * 9 * Math.sin(Math.PI * sp);
            var tf = flips[k], v = seg(t, tf, tf + FLIP), ev = eIO(v);
            if (t >= tf) {
              cyaw = 180 * (1 - eBack(v)); cz += 70 * Math.sin(Math.PI * v); cy -= 16 * Math.sin(Math.PI * v); s *= 1 + .1 * Math.sin(Math.PI * v);
              if (!o.burst && v > .2) {
                o.burst = true; var p = centre(el), F = FORCE[o.c.r] || 0, col = rf[k];
                flash(p.x, p.y, col, 170 + F * 45, .55 + F * .1); onde(p.x, p.y, col, 120 + F * 25);
                if (F >= 2) parts.push({t: 'o', x: p.x, y: p.y, c: '#ffffff', r: 180 + F * 30, l: -.12, m: .9});
                etincelles(p.x, p.y, 18 + F * 22, col, 200 + F * 50, p.w * .5);
                jouer(F >= 4 ? 'speciale' : F >= 2 ? 'rare' : 'revelation');
                if (k === n - 1) raysOn = t;
              }
              if (!o.dit && v >= 1) { o.dit = true; if (o.onCarte !== false && cardsDit) cardsDit(k); }
            }
            var vie = seg(t, tf + FLIP, tf + FLIP + 600), ph = k * 1.7;
            cy += Math.sin(t * .0024 + ph) * 6 * vie; cyaw += Math.sin(t * .0013 + ph) * 13 * vie + ptr.x * 12 * vie; crx += Math.sin(t * .0017 + 1 + ph) * 8 * vie - ptr.y * 8 * vie; crz += Math.sin(t * .0009 + ph) * 1.8 * vie;
            el.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + cy.toFixed(2) + 'px,' + cz.toFixed(1) + 'px) rotateY(' + cyaw.toFixed(2) + 'deg) rotateX(' + crx.toFixed(2) + 'deg) rotateZ(' + crz.toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')';
            var rv = seg(t, tf + FLIP * .4, tf + FLIP), F2 = FORCE[o.c.r] || 0;
            o.aura.style.opacity = (rv * ((.35 + F2 * .14) + Math.sin(t * .004 + ph) * (.1 + F2 * .04))).toFixed(3);
            var yy = ((cyaw % 360) + 540) % 360 - 180;
            o.holo.style.backgroundPosition = (50 + yy * 2.6).toFixed(1) + '% ' + (50 + crx * 3.5).toFixed(1) + '%';
            o.gl.style.backgroundPosition = (50 - yy * 3.2).toFixed(1) + '% 0';
            if (vie > 0 && !calme && Math.random() < (.1 + F2 * .28) * vie) { var pp = centre(el); poussiere(pp.x, pp.y, pp.w * 1.2, pp.h * .9, rf[k]); }
          });
          if (raysOn) {
            var bp = centre(cards[n - 1].el), Fb = FORCE[best.r] || 0;
            refs.rays.style.left = bp.x.toFixed(1) + 'px'; refs.rays.style.top = bp.y.toFixed(1) + 'px';
            refs.rays.style.opacity = (seg(t, raysOn, raysOn + 450) * (.22 + Fb * .19)).toFixed(3);
            refs.rays.style.transform = 'rotate(' + (t * .012).toFixed(2) + 'deg) scale(' + (.85 + .05 * Math.sin(t * .002) + Fb * .06).toFixed(3) + ')';
          }
          if (!fini && t >= flips[n - 1] + FLIP + 250) { fini = true; if (o.onFin) o.onFin(); }
          if (!Hvis && t >= 3300) { Hvis = 290; taille(W, H); }
        };
        var cardsDit = function (k) { if (o.onCarte) o.onCarte(k); };
        // le joueur clique : on avance l'animation jusqu'au retournement de la k-ième carte
        OPEN.forcer = function (k) {
          var t = performance.now() - d0 + ecart, cibleT = Math.min(flips[n - 1], flips[Math.max(0, Math.min(n, k) - 1)]);
          if (t < cibleT) ecart += cibleT - t;
        };
      }
    };
    monte.lot('s2');
    raf = requestAnimationFrame(boucle);
    return monte;
  }
  window.LCB3D = {monter: monter, rarete: function (r) { return ARC2[r] || r; }};
})();
