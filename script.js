/* TOMETTE : toutes les animations, sans bibliothèque.
   Le contenu (plats, prix, horaires...) est dans infos.js. */
{
  const I = window.INFOS;
  const $ = (s, d = document) => d.querySelector(s);
  const $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const cree = (balise, attrs = {}, ...enfants) => {
    const el = document.createElement(balise);
    for (const [k, v] of Object.entries(attrs)) k === 'class' ? (el.className = v) : el.setAttribute(k, v);
    el.append(...enfants);
    return el;
  };
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const passe = (v, a, b) => borne((v - a) / (b - a));
  const mixe = (a, b, t) => a + (b - a) * t;
  const souple = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const sortie = (t) => 1 - Math.pow(1 - t, 4);
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const souris = matchMedia('(hover: hover)').matches;
  // une photo Unsplash peut être demandée à la bonne taille ; une photo locale reste telle quelle
  const photo = (url, l, h) => (url.includes('images.unsplash.com') ? `${url}?auto=format&fit=crop&w=${l}&h=${h}&q=72` : url);

  /* ---------- le moteur de défilement ---------- */
  const scenes = [];
  let H = innerHeight, W = innerWidth, defile = scrollY, force = true;
  // mode 'fixe' : 0 quand la section se colle en haut, 1 quand elle se décolle
  // mode 'passage' : 0 quand elle entre par le bas, 1 quand elle sort par le haut
  const scene = (el, mode, fn) => scenes.push({ el, mode, fn, p: -1 });
  const mesurer = () => {
    H = innerHeight; W = document.documentElement.clientWidth;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      s.haut = r.top + scrollY; s.h = r.height;
    }
    force = true;
  };
  const avancer = () => {
    for (const s of scenes) {
      const p = s.mode === 'fixe'
        ? borne((defile - s.haut) / Math.max(1, s.h - H))
        : borne((defile + H - s.haut) / (s.h + H));
      if (p !== s.p || force) { s.p = p; s.fn(p); }
    }
    force = false;
  };

  /* ---------- 1. accueil ---------- */
  const foyer = $('#foyer'), foyerImg = $('#foyer-img'), voile = $('#voile'), texte = $('#accueil-texte'), ruche = $('#ruche'), descendre = $('#descendre');
  const plats = Object.values(I.carte).flat();
  const plat = (nom) => plats.find((p) => p.nom === nom) || plats[0];
  // [colonne, rangée] autour de la photo centrale ; les cases absentes restent en carrelage nu
  const cases = {
    '-1,0': plat('Poulpe grillé'), '2,0': plat('Côte de bœuf'), '-1,-1': plat('Oignons brûlés'), '-2,1': plat('Courge au thym'),
    '0,1': plat('Cheesecake brûlé'), '-1,-2': plat('Tarte Tatin'), '1,2': plat('Racines rôties'), '-3,-1': plat('Pain au levain'), '2,1': plat('Poire aux épices'),
    '1,0': { nom: 'Au passe', photo: PHOTO + '1722152667178-be659e54bffc', lien: '#salle' },
    '0,-1': { nom: 'Le comptoir', photo: PHOTO + '1790689893646-ce7b54d6d9b4', lien: '#salle' },
    '1,1': { nom: 'Le feu', photo: PHOTO + '1648563678370-5aa84ebb3c83', lien: '#four' },
    '-1,1': { nom: 'Voir la carte', lien: '#carte', fond: 'var(--blush)' },
    '1,-1': { nom: 'Réserver une table', lien: '#reserver', fond: 'var(--miel)' },
    '-2,0': { nom: 'Une journée chez Tomette', lien: '#journee', fond: 'var(--lilas)' },
  };
  const tuiles = [];
  for (let j = -2; j <= 2; j++) for (let i = -4; i <= 4; i++) {
    if (!i && !j) continue;
    const c = cases[`${i},${j}`];
    const el = cree(c ? 'a' : 'div', { class: 'tuile' + (c?.photo ? ' photo' : '') });
    if (c) { el.href = c.lien || '#carte'; el.setAttribute('aria-label', c.nom); }
    if (c?.photo) el.append(cree('img', { src: photo(c.photo, 520, 600), alt: '' }));
    else {
      el.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="50,0 100,25 100,75 50,100 0,75 0,25"/></svg>';
      if (c?.fond) el.style.setProperty('--fond', c.fond);
    }
    if (c) el.append(cree('span', {}, c.nom));
    ruche.append(el);
    tuiles.push({ el, i, j });
  }

  let R = 100, rMax = 2000, ecart = 8, introFinie = calme;
  const poserTuiles = () => {
    R = W > H ? (H - 60) * .193 : Math.max(W * .3, (H - 60) * .13);
    rMax = Math.max(H / 2 + 30 + W / (2 * Math.sqrt(3)), W / Math.sqrt(3)) + 4;
    const l = R * Math.sqrt(3);
    ruche.style.setProperty('--l', l + 'px');
    ruche.style.setProperty('--h', R * 2 + 'px');
    for (const t of tuiles) {
      t.x = (t.i + (t.j % 2 ? .5 : 0)) * (l + ecart);
      t.y = t.j * (R * 1.5 + ecart * .87);
      t.d = Math.hypot(t.x, t.y) / l;
      t.el.style.display = Math.abs(t.x) - l / 2 > W / 2 || Math.abs(t.y) - R > H / 2 ? 'none' : '';
    }
  };
  const hexagone = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map((k) => {
    const a = (k * Math.PI) / 3 - Math.PI / 2;
    return `${(cx + Math.cos(a) * r).toFixed(1)}px ${(cy + Math.sin(a) * r).toFixed(1)}px`;
  }).join(', ');
  const cadrer = (r) => { foyer.style.clipPath = r >= rMax ? 'none' : `polygon(${hexagone(W / 2, H / 2 + 30, r)})`; };

  let pAccueil = 0;
  scene($('.accueil'), 'fixe', (p) => {
    pAccueil = p;
    if (calme) return;
    const f = souple(passe(p, .02, .42));
    if (introFinie) cadrer(mixe(rMax, R, f));
    foyerImg.style.transform = `translateY(${f * 30}px) scale(${mixe(1.06, Math.max(.5, (R * 2.2) / H), f)})`;
    voile.style.opacity = 1 - f;
    const s = passe(p, 0, .2);
    texte.style.opacity = 1 - s;
    texte.style.transform = `translateY(${-s * 90}px)`;
    texte.style.visibility = s === 1 ? 'hidden' : '';
    descendre.style.opacity = 1 - passe(p, 0, .06);
    for (const t of tuiles) {
      const q = sortie(passe(p, .24 + t.d * .05, .56 + t.d * .05));
      t.el.style.opacity = q;
      t.el.style.transform = `translate(${t.x * (1 + (1 - q) * .9)}px, ${t.y * (1 + (1 - q) * .9)}px) rotate(${(1 - q) * 60}deg) scale(${mixe(.55, 1, q)})`;
    }
    ruche.inert = p < .5;
  });

  // ouverture : la photo s'ouvre depuis une tomette
  const ouvrir = () => {
    if (calme) return document.documentElement.classList.add('pret');
    const debut = performance.now();
    const pas = (t) => {
      const e = borne((t - debut) / 1700);
      // d'abord une petite tomette, un temps d'arrêt, puis plein écran
      const r = e < .4 ? mixe(0, R * .8, sortie(e / .4)) : mixe(R * .8, rMax, souple((e - .4) / .6));
      if (pAccueil < .02) cadrer(r);
      if (e > .55) document.documentElement.classList.add('pret');
      if (e < 1) requestAnimationFrame(pas); else { introFinie = true; force = true; }
    };
    requestAnimationFrame(pas);
  };

  /* braises au-dessus du feu : elles s'écartent de la souris */
  const toile = $('#braises'), b2d = toile.getContext('2d');
  let braises = [], sx = -999, sy = -999;
  const naitre = (b, partout) => Object.assign(b, {
    x: W * (.42 + Math.random() * .5), y: partout ? Math.random() * H : H * (.7 + Math.random() * .4),
    vx: (Math.random() - .5) * .3, vy: -.5 - Math.random() * 1.5, r: .7 + Math.random() * 1.9, v: 0, m: .0025 + Math.random() * .004, f: Math.random() * 9,
  });
  const taillerBraises = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    toile.width = W * d; toile.height = H * d; b2d.setTransform(d, 0, 0, d, 0, 0);
    braises = Array.from({ length: W < 700 ? 34 : 80 }, () => naitre({}, true));
  };
  const soufflerBraises = (dt, t) => {
    b2d.clearRect(0, 0, W, H);
    for (const b of braises) {
      b.v += b.m * dt;
      if (b.v > 1) naitre(b);
      const dx = b.x - sx, dy = b.y - sy, d = Math.hypot(dx, dy);
      if (d < 130) { b.vx += (dx / d) * .1 * dt; b.vy += (dy / d) * .06 * dt; }
      b.vx = b.vx * .97 + Math.sin(t * .001 + b.f) * .012;
      b.vy = mixe(b.vy, -1.1, .01);
      b.x += b.vx * dt; b.y += b.vy * dt;
      const a = Math.sin(b.v * Math.PI);
      b2d.fillStyle = `rgba(233,116,81,${a * .25})`;
      b2d.beginPath(); b2d.arc(b.x, b.y, b.r * 3.2, 0, 7); b2d.fill();
      b2d.fillStyle = `rgba(255,205,140,${a})`;
      b2d.beginPath(); b2d.arc(b.x, b.y, b.r, 0, 7); b2d.fill();
    }
  };

  /* ---------- 2. manifeste ---------- */
  const encre = $('#encre'), morceaux = [];
  for (const n of [...encre.childNodes]) {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      for (const m of n.textContent.split(/(\s+)/)) {
        if (!m.trim()) { f.append(m); continue; }
        const s = cree('span', { class: 'mot' }, m);
        f.append(s); morceaux.push(s);
      }
      n.replaceWith(f);
    } else { n.style.backgroundImage = `url("${photo(PHOTO + n.dataset.photo, 300, 160)}")`; morceaux.push(n); }
  }
  if (!calme) scene(encre, 'passage', (p) => {
    const q = passe(p, .2, .68) * (morceaux.length + 5);
    morceaux.forEach((m, i) => {
      const v = borne((q - i) / 5);
      m.tagName === 'I' ? m.style.setProperty('--w', sortie(v)) : m.style.setProperty('--o', mixe(.14, 1, v));
    });
  });

  /* ---------- 3. le four ---------- */
  const degres = $('#degres'), paliers = $$('#paliers li');
  const chauffer = (q) => {
    if (calme) q = 1;
    const t = Math.round(mixe(20, 420, q));
    degres.textContent = t;
    $('#mercure').style.transform = `scaleY(${q})`;
    paliers.forEach((l) => l.classList.toggle('chaud', t >= +l.dataset.t));
  };
  // sur téléphone, le texte défile avec la page : la température suit le texte et non toute la section
  scene($('.four'), 'passage', (p) => { if (W > 900) chauffer(passe(p, .28, .74)); });
  scene($('.four-texte'), 'passage', (p) => { if (W <= 900) chauffer(passe(p, .3, .62)); });
  if (!calme) $$('.cadre').forEach((c) => scene(c, 'passage', (p) => c.style.setProperty('--dy', mixe(-6.5, 6.5, p) + '%')));

  /* ---------- 4. cru / cuit ---------- */
  const loupe = $('#loupe'), cuit = $('#cuit'), trait = $('#loupe-trait'), bascule = $('#bascule');
  const L = { x: .55, y: .5, r: 0, tx: .55, ty: .5, main: false, tout: false, visible: false };
  const viser = (e) => {
    const r = loupe.getBoundingClientRect();
    L.tx = (e.clientX - r.left) / r.width; L.ty = (e.clientY - r.top) / r.height; L.main = true;
  };
  loupe.addEventListener('pointermove', viser);
  loupe.addEventListener('pointerdown', viser);
  loupe.addEventListener('pointerleave', () => { L.main = false; });
  bascule.addEventListener('click', () => {
    L.tout = !L.tout;
    bascule.setAttribute('aria-pressed', L.tout);
    bascule.firstChild.textContent = L.tout ? 'Revenir au cru' : 'Tout passer au four';
  });
  const bougerLoupe = (dt, t) => {
    const l = loupe.clientWidth, h = loupe.clientHeight;
    if (!L.main && !calme) { L.tx = .5 + Math.cos(t * .00045) * .26; L.ty = .48 + Math.sin(t * .0007) * .16; }
    const k = calme ? 1 : 1 - Math.pow(1 - .09, dt);
    L.x = mixe(L.x, L.tx, k); L.y = mixe(L.y, L.ty, k);
    const vise = L.tout ? Math.hypot(l, h) * 1.2 : Math.min(l, h) * (L.main ? .34 : .28);
    L.r = mixe(L.r, vise, calme ? 1 : 1 - Math.pow(1 - .06, dt));
    const pts = hexagone(L.x * l, L.y * h, L.r);
    cuit.style.clipPath = `polygon(${pts})`;
    trait.setAttribute('points', pts.replace(/px/g, '').replace(/, /g, ' '));
  };

  /* ---------- 5. la carte ---------- */
  const onglets = $('#onglets'), listes = $('#plats'), apercu = $('#apercu'), barre = cree('i');
  const boutons = [], panneaux = [];
  Object.entries(I.carte).forEach(([nom, lignes], n) => {
    const b = cree('button', { type: 'button', role: 'tab', id: 'onglet-' + n, 'aria-controls': 'liste-' + n }, nom);
    b.addEventListener('click', () => ouvrirOnglet(n));
    b.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { const m = (n + d + boutons.length) % boutons.length; ouvrirOnglet(m); boutons[m].focus(); }
    });
    onglets.append(b); boutons.push(b);
    const ul = cree('ul', { class: 'plats' });
    const panneau = cree('div', { role: 'tabpanel', id: 'liste-' + n, 'aria-labelledby': 'onglet-' + n }, ul);
    lignes.forEach((p, i) => {
      const li = cree('li', { class: 'plat' },
        cree('img', { src: photo(p.photo, 200, 230), alt: '', loading: 'lazy' }),
        cree('h3', {}, p.nom), cree('p', {}, p.texte || ''), cree('span', { class: 'prix' }, p.prix || ''));
      li.style.setProperty('--i', i);
      if (souris) {
        const vue = cree('img', { src: photo(p.photo, 580, 720), alt: '', loading: 'lazy' });
        apercu.append(vue);
        const bord = (e) => { const r = li.getBoundingClientRect(); li.style.setProperty('--entree', e.clientY < r.top + r.height / 2 ? 'top' : 'bottom'); };
        li.addEventListener('pointerenter', (e) => {
          if (e.pointerType === 'touch') return;
          bord(e); if (!apercu.classList.contains('visible')) { A.x = W / 2 + Math.min(W, 1200) * .29; A.y = borne(e.clientY, 250, H - 190); }
          $$('.on', apercu).forEach((x) => x.classList.remove('on'));
          vue.classList.add('on'); apercu.classList.add('visible');
        });
        li.addEventListener('pointerleave', bord);
      }
      ul.append(li);
    });
    listes.append(panneau); panneaux.push(panneau);
  });
  onglets.append(barre);
  const A = { x: 0, y: 0 };
  let ongletActif = 0;
  const glisserBarre = () => { const b = boutons[ongletActif]; barre.style.transform = `translateX(${b.offsetLeft}px) scaleX(${b.offsetWidth})`; };
  function ouvrirOnglet(n, anime = true) {
    ongletActif = n;
    boutons.forEach((b, i) => { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; });
    panneaux.forEach((p, i) => { p.hidden = i !== n; p.firstChild.classList.toggle('entre', i === n && anime); });
    glisserBarre();
  }
  ouvrirOnglet(0, false);
  // une fois l'arrivée jouée, on rend la main aux effets de survol
  listes.addEventListener('animationend', (e) => { if (e.target.closest('.plat')?.matches(':last-child')) e.target.closest('.plats').classList.remove('entre'); });
  listes.addEventListener('pointerleave', () => apercu.classList.remove('visible'));
  addEventListener('scroll', () => { if (apercu.classList.contains('visible') && !listes.matches(':hover')) apercu.classList.remove('visible'); }, { passive: true });

  /* ---------- 6. la journée ---------- */
  const facade = window.dessinerFacade($('#facade'));
  const ciel = $('#ciel'), heure = $('#heure'), moments = $$('#moments article');
  const teinte = (etapes, h) => {
    let k = 0;
    while (k < etapes.length - 2 && h > etapes[k + 1][0]) k++;
    const [h1, a] = etapes[k], [h2, b] = etapes[k + 1], t = passe(h, h1, h2);
    return `rgb(${a.map((v, i) => Math.round(mixe(v, b[i], t))).join(' ')})`;
  };
  const cielH = [[8, [249, 248, 240]], [12.5, [247, 239, 197]], [16.5, [250, 224, 190]], [19.2, [246, 190, 158]], [20.4, [122, 72, 58]], [21.6, [52, 32, 26]], [23, [43, 26, 20]]];
  const solH = [[8, [214, 194, 172]], [17, [205, 170, 138]], [19.2, [176, 122, 96]], [21.5, [38, 22, 17]], [23, [30, 17, 13]]];
  const debuts = [8, 12, 16, 19, 22.4];
  let journeeVisible = false;
  facade.vivre(4000); // place la fumée, même si elle ne bouge pas ensuite
  scene($('.journee'), 'fixe', (p) => {
    const h = calme ? 17.5 : mixe(8, 23, passe(p, .16, .95));
    facade.regler(calme ? 1 : passe(p, 0, .18), h, teinte(solH, h));
    ciel.style.background = teinte(cielH, h);
    ciel.style.color = h > 19.75 ? '#f9f8f0' : '';
    const m = Math.floor((h * 60) / 5) * 5;
    heure.textContent = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const n = debuts.findLastIndex((d) => h >= d);
    moments.forEach((a, i) => { a.classList.toggle('on', i === n); a.classList.toggle('passe', i < n); });
  });

  /* ---------- 7. la salle ---------- */
  I.salle.forEach((s, i) => {
    const f = cree('article', { class: 'volet' }, cree('img', { src: photo(s.photo, 900, 1000), alt: '', loading: 'lazy' }),
      cree('div', {}, cree('h3', {}, s.nom), cree('p', {}, s.texte)));
    f.style.setProperty('--i', i);
    $('#volets').append(f);
  });

  /* ---------- 8. réserver ---------- */
  const jourSemaine = (d) => (d.getDay() + 6) % 7; // lundi = 0
  const minutes = (hm) => { const [h, m] = hm.split(':'); return h * 60 + +m; };
  const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const creneaux = (d) => {
    const t = new Date(), auj = d.toDateString() === t.toDateString(), des = t.getHours() * 60 + t.getMinutes() + 60;
    return I.horaires[jourSemaine(d)].services.flatMap(([a, b]) => {
      const l = [];
      for (let m = minutes(a); m <= minutes(b) - 30; m += 30) if (!auj || m >= des) l.push(hm(m));
      return l;
    });
  };
  const choix = { couverts: 2, jour: null, heure: null };
  const jours = Array.from({ length: 21 }, (_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
  const dit = (d, o) => new Intl.DateTimeFormat('fr-FR', o).format(d);
  const long = (d) => dit(d, { weekday: 'long', day: 'numeric', month: 'long' });
  const ecrire = (id, v) => { const el = $(id); if (el.textContent !== v) el.replaceChildren(cree('span', {}, v)); };
  const presser = (boite, b) => $$('button', boite).forEach((x) => x.setAttribute('aria-pressed', x === b));
  const note = $('#b-note');
  const noteDepart = 'La demande part par e-mail. La table est réservée quand nous avons répondu.';

  const billet = () => {
    ecrire('#b-couverts', choix.couverts + (choix.couverts > 1 ? ' couverts' : ' couvert'));
    ecrire('#b-jour', choix.jour ? dit(choix.jour, { weekday: 'long', day: 'numeric', month: 'short' }) : 'à choisir');
    ecrire('#b-heure', choix.heure || 'à choisir');
    note.replaceChildren(noteDepart);
    $('.billet .bouton')?.remove();
  };
  const listerHeures = () => {
    const boite = $('#heures'), liste = creneaux(choix.jour);
    if (!liste.includes(choix.heure)) choix.heure = liste.includes('20:00') ? '20:00' : liste.at(-1);
    boite.replaceChildren(...liste.map((h) => {
      const b = cree('button', { type: 'button', 'aria-pressed': h === choix.heure }, h);
      b.addEventListener('click', () => { choix.heure = h; presser(boite, b); billet(); });
      return b;
    }));
  };
  for (let n = 1; n <= I.couvertsMax; n++) {
    const b = cree('button', { type: 'button', 'aria-pressed': n === 2, 'aria-label': n + (n > 1 ? ' personnes' : ' personne') }, cree('span', {}, n));
    b.addEventListener('click', () => { choix.couverts = n; presser($('#couverts'), b); billet(); });
    $('#couverts').append(b);
  }
  for (const d of jours) {
    const ferme = !creneaux(d).length;
    const b = cree('button', { type: 'button', 'aria-label': long(d) + (ferme ? ', fermé' : ''), 'aria-pressed': 'false' },
      dit(d, { weekday: 'short' }), cree('b', {}, d.getDate()), dit(d, { month: 'short' }));
    b.disabled = ferme;
    b.addEventListener('click', () => { choix.jour = d; presser($('#jours'), b); listerHeures(); billet(); });
    $('#jours').append(b);
    if (!ferme && !choix.jour) { choix.jour = d; b.setAttribute('aria-pressed', 'true'); }
  }
  if (choix.jour) listerHeures();
  billet();
  $('#nom').addEventListener('input', (e) => { $('#b-nom').textContent = e.target.value; $('#erreur').textContent = ''; });
  $('#formulaire').addEventListener('submit', (e) => {
    e.preventDefault();
    const nom = $('#nom').value.trim();
    if (!nom) { $('#erreur').textContent = 'Il manque votre nom pour garder la table.'; $('#nom').focus(); return; }
    if (!choix.jour || !choix.heure) { $('#erreur').textContent = 'Choisissez un jour et une heure.'; return; }
    const table = `${choix.couverts} ${choix.couverts > 1 ? 'personnes' : 'personne'}, ${long(choix.jour)} à ${choix.heure}`;
    const lien = `mailto:${I.email}?subject=${encodeURIComponent('Réservation : ' + table)}&body=${encodeURIComponent(`Bonjour,\n\nJe souhaite réserver une table pour ${table}, au nom de ${nom}.\n\nMerci,\n${nom}`)}`;
    billet();
    note.replaceChildren(`Votre demande est prête. Envoyez-la par e-mail, ou appelez le ${I.telephone}.`);
    const b = cree('a', { class: 'bouton', href: lien }, cree('span', {}, 'Envoyer l’e-mail'));
    note.after(b); suivreBouton(b);
    const aside = $('.billet');
    if (!calme) aside.animate([{ transform: 'none' }, { transform: 'translateY(-10px) rotate(-1.2deg)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.1,1)' });
    if (W <= 900) aside.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'center' });
  });

  /* le carrelage derrière le formulaire chauffe sous la souris */
  const sect = $('#reserver'), c2 = $('#carrelage'), c2d = c2.getContext('2d');
  let dalles = [], cw = 0, ch = 0, tiede = true, carreauxVisibles = false;
  const poserDalles = () => {
    const d = Math.min(devicePixelRatio || 1, 2), r = 46, l = r * Math.sqrt(3);
    cw = sect.clientWidth; ch = sect.clientHeight;
    c2.width = cw * d; c2.height = ch * d; c2d.setTransform(d, 0, 0, d, 0, 0);
    dalles = [];
    for (let j = 0, y = 0; y < ch + r; j++, y += r * 1.5) for (let x = j % 2 ? l / 2 : 0; x < cw + l; x += l) dalles.push({ x, y, c: 0 });
    tiede = true;
  };
  sect.addEventListener('pointermove', (e) => {
    const b = sect.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    for (const q of dalles) { const d = Math.hypot(q.x - x, q.y - y); if (d < 120) q.c = Math.max(q.c, 1 - d / 120); }
    tiede = true;
  });
  const chaufferDalles = (dt) => {
    if (!tiede) return;
    tiede = false;
    c2d.clearRect(0, 0, cw, ch);
    c2d.lineWidth = 1; c2d.strokeStyle = '#dddedf';
    for (const q of dalles) {
      c2d.beginPath();
      for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3 - Math.PI / 2; c2d.lineTo(q.x + Math.cos(a) * 46, q.y + Math.sin(a) * 46); }
      c2d.closePath();
      if (q.c > .01) { c2d.fillStyle = `rgba(233,116,81,${q.c * .5})`; c2d.fill(); q.c *= Math.pow(.965, dt); tiede = true; }
      c2d.stroke();
    }
  };

  /* ---------- pied ---------- */
  $('#p-adresse').append(I.adresse[0], cree('br'), I.adresse[1]);
  $('#p-carte').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(I.adresse.join(', '));
  $('#p-tel').textContent = I.telephone; $('#p-tel').href = 'tel:' + I.telephone.replace(/\s/g, '');
  $('#p-mail').textContent = I.email; $('#p-mail').href = 'mailto:' + I.email;
  const auj = new Date(), ici = auj.getHours() * 60 + auj.getMinutes();
  I.horaires.forEach((h, i) => $('#p-horaires').append(cree('tr', i === jourSemaine(auj) ? { class: 'jour-j' } : {},
    cree('td', {}, h.jour), cree('td', {}, h.services.map((s) => s.join(' à ')).join(', ') || 'Fermé'))));
  const service = I.horaires[jourSemaine(auj)].services;
  const enCours = service.find(([a, b]) => ici >= minutes(a) && ici < minutes(b)), prochain = service.find(([a]) => ici < minutes(a));
  $('#etat').textContent = enCours ? `Ouvert jusqu’à ${enCours[1]}` : prochain ? `Ouvre aujourd’hui à ${prochain[0]}` : 'Fermé en ce moment';
  const lettres = [...'Tomette'].map((l) => cree('span', {}, cree('b', {}, l)));
  $('#enseigne').append(...lettres);
  if (!calme) scene($('.pied'), 'passage', (p) => {
    // le pied de page ne sort jamais par le haut : on compte sur sa propre hauteur
    const q = p * (scenes.at(-1).h + H) / scenes.at(-1).h;
    lettres.forEach((l, i) => { l.style.transform = `translateY(${(1 - sortie(passe(q, .45 + i * .045, .72 + i * .045))) * 110}%)`; });
  });

  /* ---------- navigation ---------- */
  const nav = $('#nav'), menu = $('#menu'), burger = $('#burger');
  $$('.nav-liens a').forEach((a) => {
    const mot = a.textContent;
    a.setAttribute('aria-label', mot);
    a.replaceChildren(cree('span', { class: 'roule', 'aria-hidden': 'true' }, ...[...mot].map((l, i) => { const e = cree('i', {}, l); e.style.setProperty('--i', i); return e; })));
  });
  const ouvrirMenu = (o) => {
    menu.classList.toggle('ouvert', o); menu.inert = !o;
    burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu');
    document.body.style.overflow = o ? 'hidden' : '';
  };
  $$('a', menu).forEach((a, i) => { a.style.setProperty('--i', i); a.addEventListener('click', () => ouvrirMenu(false)); });
  burger.addEventListener('click', () => ouvrirMenu(!menu.classList.contains('ouvert')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('ouvert')) { ouvrirMenu(false); burger.focus(); } });
  matchMedia('(min-width: 901px)').addEventListener('change', () => ouvrirMenu(false));
  const cibles = $$('.nav-liens a').map((a) => [a, $(a.getAttribute('href'))]);

  /* ---------- boutons : la tomette part du curseur ---------- */
  function suivreBouton(b) {
    for (const t of ['pointerenter', 'pointerleave']) b.addEventListener(t, (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--bx', e.clientX - r.left + 'px'); b.style.setProperty('--by', e.clientY - r.top + 'px');
    });
  }
  $$('.bouton').forEach(suivreBouton);

  /* ---------- apparitions ---------- */
  // chaque élément découpé apparaît quand son repère (lui-même ou son parent) passe la ligne des 86 %
  let caches = $$('.titre, .crucuit-tete > p, .cadre, .volets').map((el) => [el, el.matches('.titre, .crucuit-tete > p') ? el.parentElement : el]);
  const reveler = () => {
    caches = caches.filter(([el, repere]) => {
      const r = repere.getBoundingClientRect();
      if (r.top > H * .86) return true;
      el.classList.add('vu');
      return false;
    });
  };
  const vue = (el, fn) => new IntersectionObserver(([e]) => fn(e.isIntersecting)).observe(el);
  vue(loupe, (v) => { L.visible = v; });
  vue($('.journee'), (v) => { journeeVisible = v; });
  vue(sect, (v) => { carreauxVisibles = v; });

  /* ---------- souris ---------- */
  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (e.pointerType !== 'touch') { sx = mx; sy = my; } }, { passive: true });

  /* ---------- la boucle ---------- */
  let avant = performance.now();
  const boucle = (t) => {
    const dt = Math.min(4, (t - avant) / 16.7); avant = t;
    const cible = scrollY, ecartY = cible - defile;
    if (Math.abs(ecartY) > .3 || force) {
      // saut lointain (lien, retour) : on suit sans traîner
      defile = calme || Math.abs(ecartY) < .3 ? cible : defile + ecartY * (1 - Math.pow(1 - .16, dt));
      avancer(); reveler();
      nav.style.setProperty('--page', borne(cible / (document.documentElement.scrollHeight - H)));
      let actif = null;
      for (const [a, c] of cibles) if (c.getBoundingClientRect().top < H * .4) actif = a;
      if ($('#reserver').getBoundingClientRect().top < H * .4) actif = null;
      cibles.forEach(([a]) => a.classList.toggle('actif', a === actif));
    }
    if (!calme && pAccueil < .4) soufflerBraises(dt, t);
    if (L.visible) bougerLoupe(dt, t);
    if (journeeVisible && !calme) facade.vivre(t);
    if (carreauxVisibles) chaufferDalles(dt);
    if (apercu.classList.contains('visible')) {
      const k = 1 - Math.pow(1 - .13, dt);
      A.x = mixe(A.x, W / 2 + Math.min(W, 1200) * .29 + (mx - W / 2) * .07, k); A.y = mixe(A.y, borne(my, 250, H - 190), k);
      apercu.style.transform = `translate(${A.x}px, ${A.y}px)`;
    }
    requestAnimationFrame(boucle);
  };

  let large = 0;
  const ajuster = () => {
    mesurer(); poserDalles(); glisserBarre();
    // sur téléphone, la barre d'adresse change la hauteur : on ne refait les braises que si la largeur change
    if (W !== large) { large = W; if (!calme) taillerBraises(); }
    poserTuiles();
  };
  ajuster();
  new ResizeObserver(ajuster).observe(document.body);
  addEventListener('resize', ajuster);
  avancer();
  requestAnimationFrame(boucle);
  const image = foyerImg.complete ? Promise.resolve() : new Promise((r) => { foyerImg.onload = foyerImg.onerror = r; });
  if (!calme) cadrer(0);
  Promise.race([image, new Promise((r) => setTimeout(r, 1800))]).then(ouvrir);
}
