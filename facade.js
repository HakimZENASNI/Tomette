/* La façade dessinée de la section « Une journée ».
   window.dessinerFacade(svg) construit le dessin et rend une fonction
   regler(p, h, sol) : p = trait puis couleur (0 à 1), h = heure (8 à 23),
   sol = couleur du trottoir. */

window.dessinerFacade = function (svg) {
  // hasard fixe : les briques sont les mêmes à chaque visite
  let graine = 7;
  const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const passe = (v, a, b) => borne((v - a) / (b - a));

  /* --- briques --- */
  const tons = ['#b9694a', '#c27553', '#ad5f43', '#c98261', '#a4573d', '#bf7050'];
  let briques = '';
  for (let r = 0, y = 176; y < 566; y += 13, r++)
    for (let x = 206 - (r % 2) * 15; x < 694; x += 30) {
      const g = Math.max(x, 206), d = Math.min(x + 28, 694);
      if (d - g < 4) continue;
      const ton = hasard() < .06 ? '#d9a184' : tons[Math.floor(hasard() * tons.length)];
      briques += `<rect x="${g}" y="${(y + hasard() * .8).toFixed(1)}" width="${d - g}" height="11" fill="${ton}"/>`;
    }

  /* --- ouvertures en arc --- */
  const arc = (x, y, l, b) => `M${x} ${b}V${y + l / 2}A${l / 2} ${l / 2} 0 0 1 ${x + l} ${y + l / 2}V${b}Z`;
  const baies = [[244, 330, 124, 520], [532, 330, 124, 520]];
  const porte = [396, 318, 108, 566];
  const claveaux = ([x, y, l]) => {
    let s = '';
    const cx = x + l / 2, cy = y + l / 2, r = l / 2;
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + (Math.PI * i) / 14;
      const p = (k) => `${(cx + Math.cos(a) * k).toFixed(1)} ${(cy + Math.sin(a) * k).toFixed(1)}`;
      s += `M${p(r + 2)}L${p(r + 20)}`;
    }
    return s;
  };
  const petits = [[226, 214], [308, 214], [528, 214], [610, 214]];

  const fenetre = ([x, y, l, b]) => `
    <path d="${arc(x - 20, y - 20, l + 40, y + l / 2)}" fill="#9a4f37"/>
    <path d="${claveaux([x, y, l])}" stroke="#d3a68c" stroke-width="1.5"/>
    <path d="${arc(x, y, l, b)}" fill="#4d3a35"/>
    <path d="${arc(x, y, l, b)}" fill="url(#reflet)" opacity=".55"/>`;
  const croisillons = ([x, y, l, b]) => `
    <path d="${arc(x, y, l, b)}M${x + l / 3} ${y + 8}V${b}M${x + (2 * l) / 3} ${y + 8}V${b}M${x} ${y + l / 2}H${x + l}M${x} ${y + l / 2 + 64}H${x + l}" fill="none" stroke="#2e3f38" stroke-width="5"/>
    <rect x="${x - 12}" y="${b}" width="${l + 24}" height="9" fill="#e9dcc8"/><rect x="${x - 12}" y="${b + 6}" width="${l + 24}" height="4" fill="#c4ab90"/>`;

  const arbre = (x, y, e, t) => {
    let f = '';
    for (let i = 0; i < 34; i++) {
      const a = hasard() * 6.28, d = Math.sqrt(hasard()) * 74 * e;
      f += `<ellipse cx="${(x + Math.cos(a) * d * .85).toFixed(0)}" cy="${(y + Math.sin(a) * d).toFixed(0)}" rx="${(17 + hasard() * 15).toFixed(0)}" ry="${(12 + hasard() * 9).toFixed(0)}" style="fill:color-mix(in srgb, #241410 var(--nuit, 0%), ${t[Math.floor(hasard() * t.length)]})" opacity=".88"/>`;
    }
    return `<path d="M${x - 6} 566C${x - 4} ${y + 120} ${x - 9} ${y + 60} ${x - 3} ${y}H${x + 4}C${x + 8} ${y + 60} ${x + 4} ${y + 130} ${x + 8} 566Z" fill="#6b4a39"/>
      <path d="M${x} ${y + 90}L${x - 34} ${y + 30}M${x + 2} ${y + 70}L${x + 36} ${y + 16}" stroke="#6b4a39" stroke-width="5"/>${f}`;
  };

  const table = (x) => `
    <g stroke="#2f221c" stroke-width="3" fill="none" stroke-linecap="round">
      <path d="M${x - 30} 522H${x + 30}M${x} 522V578M${x} 578L${x - 16} 588M${x} 578L${x + 16} 588"/>
      <path d="M${x - 62} 500V588M${x - 62} 545H${x - 38}V588M${x + 62} 500V588M${x + 62} 545H${x + 38}V588"/>
    </g>
    <path d="M${x - 34} 519H${x + 34}V524H${x - 34}Z" fill="#e9dcc8"/>
    <path d="M${x - 11} 519V509M${x - 15} 498H${x - 7}L${x - 8} 506Q${x - 11} 511 ${x - 14} 506ZM${x + 8} 519V504H${x + 14}V519Z" stroke="#f9f8f0" stroke-width="1.5" fill="#9a4f37"/>`;

  /* --- guirlande --- */
  const courbe = (x1, y1, x2, y2, creux, n) => Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / (n + 1), x = x1 + (x2 - x1) * t;
    return [x, y1 + (y2 - y1) * t + creux * 4 * t * (1 - t)];
  });
  const ampoules = [...courbe(206, 300, 70, 330, 34, 6), ...courbe(694, 300, 838, 330, 34, 6)];

  svg.innerHTML = `
  <defs>
    <linearGradient id="reflet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7efc5"/><stop offset=".45" stop-color="#8d7a72"/><stop offset="1" stop-color="#4d3a35"/></linearGradient>
    <radialGradient id="lueur"><stop offset="0" stop-color="#ffdf9a"/><stop offset=".55" stop-color="#f4a261"/><stop offset="1" stop-color="#e97451"/></radialGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#ffcf87" stop-opacity=".6"/><stop offset="1" stop-color="#ffcf87" stop-opacity="0"/></radialGradient>
    <linearGradient id="flaque" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf87" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf87" stop-opacity="0"/></linearGradient>
    <clipPath id="c1"><path d="${arc(...baies[0])}"/></clipPath><clipPath id="c2"><path d="${arc(...baies[1])}"/></clipPath>
  </defs>

  <circle id="f-soleil" r="46" fill="#f2a65a"/>
  <g id="f-lune"><circle r="30" fill="#f7efc5"/></g>
  <g id="f-etoiles" fill="#f7efc5">${Array.from({ length: 34 }, () => `<circle cx="${(hasard() * 880 - 10).toFixed(0)}" cy="${(hasard() * 230 - 60).toFixed(0)}" r="${(1 + hasard() * 1.6).toFixed(1)}"/>`).join('')}</g>

  <g id="f-couleur">
    <path id="f-sol" d="M-3000 566H3000V1400H-3000Z"/>
    <!-- maisons du fond -->
    <g id="f-fond"><path d="M-40 566V360L30 316L100 360V566ZM96 566V398H206V566ZM694 566V380L764 330L834 380V566ZM830 566V410H960V566Z" fill="#d9c3ae"/>
      <path d="M-10 400h18v28h-18zM42 400h18v28H42zM126 430h16v26h-16zM162 430h16v26h-16zM728 420h18v28h-18zM782 420h18v28h-18zM868 446h18v28h-18zM914 446h18v28h-18z" fill="#c4a88f"/></g>
    <!-- cheminée et fumée -->
    <g id="f-fumee" fill="#fff" opacity=".5">${[0, 1, 2, 3, 4].map((i) => `<circle data-i="${i}" r="14"/>`).join('')}</g>
    <path d="M588 84H640V150H588Z" fill="#a4573d"/><path d="M588 84H604V150H588Z" fill="#8e4732"/><path d="M582 76H646V88H582Z" fill="#e9dcc8"/>
    <!-- toit et corniche -->
    <path d="M190 160L236 108H664L710 160Z" fill="#8a4a38"/><path d="M190 160L236 108H300L262 160Z" fill="#753d2e"/>
    <path d="${Array.from({ length: 15 }, (_, i) => `M${236 + i * 30.5} 108L${194 + i * 36.6} 160`).join('')}" stroke="#a3604b" stroke-width="2"/>
    <path d="M190 158H710V176H190Z" fill="#e9dcc8"/><path d="M190 170H710V178H190Z" fill="#c4ab90"/>
    <!-- mur -->
    <path d="M206 176H694V566H206Z" fill="#cfa98f"/>${briques}
    <path d="M206 176H694V196H206Z" fill="#3c261c" opacity=".22"/>
    <!-- fenêtres du haut -->
    ${petits.map(([x, y]) => `<path d="M${x - 5} ${y - 5}H${x + 69}V${y + 63}H${x - 5}Z" fill="#e9dcc8"/><path d="M${x} ${y}H${x + 64}V${y + 58}H${x}Z" fill="#4d3a35"/><path d="M${x} ${y}H${x + 64}V${y + 58}H${x}Z" fill="url(#reflet)" opacity=".6"/><path d="M${x + 32} ${y}V${y + 58}M${x} ${y + 26}H${x + 64}" stroke="#e9dcc8" stroke-width="4"/>`).join('')}
    <!-- enseigne -->
    <path d="M386 222H514V262H386Z" fill="#3c261c"/><text x="451" y="250" text-anchor="middle" font-family="Cormorant, Georgia, serif" font-size="23" letter-spacing="2.500" fill="#f9f8f0">TOMETTE</text>
    <!-- baies et porte -->
    ${baies.map(fenetre).join('')}${fenetre(porte)}
  </g>

  <path id="f-nuit" d="M190 160L236 108H582V76H646V108H664L710 160V178H694V566H206V178H190Z" fill="#241410" opacity="0"/>

  <g id="f-lumiere">
    <path d="${arc(...baies[0])}" fill="url(#lueur)"/><path d="${arc(...baies[1])}" fill="url(#lueur)"/><path d="${arc(...porte)}" fill="url(#lueur)"/>
    ${petits.slice(1, 3).map(([x, y]) => `<path d="M${x} ${y}H${x + 64}V${y + 58}H${x}Z" fill="#f4b46f"/><path d="M${x + 32} ${y}V${y + 58}M${x} ${y + 26}H${x + 64}" stroke="#6d4a38" stroke-width="4"/>`).join('')}
    <!-- la salle, à gauche : lampes et silhouettes -->
    <g clip-path="url(#c1)" fill="#5b2f22"><path d="M276 330V392M336 330V376" stroke="#5b2f22" stroke-width="2"/><path d="M262 404Q276 384 290 404ZM322 388Q336 368 350 388Z"/><circle cx="282" cy="452" r="11"/><path d="M262 520Q262 466 282 466T302 520Z"/><circle cx="334" cy="456" r="11"/><path d="M314 520Q314 470 334 470T354 520Z"/></g>
    <!-- le four, à droite -->
    <g clip-path="url(#c2)"><path d="M544 520V452A50 50 0 0 1 644 452V520Z" fill="#7a3b2a"/><path d="M566 500V470A28 28 0 0 1 622 470V500Z" fill="#2a120c"/><path id="f-flamme" d="M574 500Q576 478 586 472Q586 484 592 482Q590 462 602 452Q600 470 608 474Q614 480 614 500Z" fill="#ffb347"/></g>
  </g>

  <g id="f-devant">
    ${baies.map(croisillons).join('')}
    <path d="M396 372H504M450 372V566M396 566V372A54 54 0 0 1 504 372V566" fill="none" stroke="#2e3f38" stroke-width="6"/><circle cx="441" cy="476" r="3.5" fill="#e9dcc8"/><circle cx="459" cy="476" r="3.5" fill="#e9dcc8"/>
    <path id="f-flaque" d="M396 566H504L560 640H340ZM244 566H368L350 640H170ZM532 566H656L730 640H550Z" fill="url(#flaque)"/>
    ${arbre(70, 330, 1, ['#6f7f4f', '#82905c', '#5d6e45', '#97a06a'])}
    ${arbre(838, 340, .9, ['#7a8755', '#8d9863', '#66764a', '#a3a970'])}
    <path d="M206 300Q138 383 70 330M694 300Q766 383 838 330" fill="none" stroke="#3c261c" stroke-width="1.5"/>
    ${ampoules.map(([x, y]) => `<circle cx="${x.toFixed(0)}" cy="${(y + 4).toFixed(0)}" r="4" fill="#e9dcc8"/>`).join('')}
    ${table(190)}${table(706)}
  </g>
  <g id="f-guirlande">${ampoules.map(([x, y]) => `<circle cx="${x.toFixed(0)}" cy="${(y + 4).toFixed(0)}" r="19" fill="url(#halo)"/><circle cx="${x.toFixed(0)}" cy="${(y + 4).toFixed(0)}" r="4.500" fill="#ffe3a8"/>`).join('')}</g>

  <!-- le trait de crayon, dessiné en premier -->
  <g id="f-trait" fill="none" stroke="#3c261c" stroke-width="1.6" stroke-linejoin="round">
    ${['M-420 566H1320', 'M206 566V176H694V566', 'M190 158H710V177H190ZM190 158L236 108H664L710 158', 'M588 108V76H640V108',
      ...baies.map((b) => arc(...b)), arc(...porte), 'M386 222H514V262H386Z', ...petits.map(([x, y]) => `M${x} ${y}H${x + 64}V${y + 58}H${x}Z`),
      'M70 566V410M10 330C10 240 130 240 130 330S10 420 10 330M838 566V410M784 340C784 260 892 260 892 340S784 420 784 340',
      'M160 522H220M190 522V588M676 522H736M706 522V588'].map((d) => `<path pathLength="1" d="${d}"/>`).join('')}
  </g>`;

  const $ = (id) => svg.querySelector('#' + id);
  const e = Object.fromEntries(['sol', 'soleil', 'lune', 'etoiles', 'couleur', 'fond', 'fumee', 'nuit', 'lumiere', 'flamme', 'devant', 'flaque', 'guirlande', 'trait'].map((n) => [n, $('f-' + n)]));
  const traits = [...e.trait.children];
  const bouffees = [...e.fumee.children];

  return {
    regler(p, h, couleurSol) {
      e.sol.style.fill = couleurSol;
      traits.forEach((t, i) => {
        const q = passe(p, (i / traits.length) * .45, .3 + (i / traits.length) * .45);
        t.style.strokeDasharray = 1;
        t.style.strokeDashoffset = 1 - q;
      });
      const couleur = passe(p, .55, 1);
      e.couleur.style.opacity = couleur;
      e.devant.style.opacity = couleur;
      e.trait.style.opacity = 1 - passe(p, .85, 1) * .75;

      // le soleil monte à gauche, passe au-dessus du toit, descend à droite
      const j = passe(h, 7, 20.5), a = Math.PI * (1 - j);
      e.soleil.setAttribute('transform', `translate(${450 + Math.cos(a) * 520} ${540 - Math.sin(a) * (innerWidth > 900 ? 560 : 500)})`);
      e.soleil.style.opacity = couleur * (1 - passe(h, 19.6, 20.6));
      const n = passe(h, 20.3, 23);
      e.lune.setAttribute('transform', `translate(${90 + n * 40} ${190 - n * 130})`);
      e.lune.style.opacity = passe(h, 20.4, 21.4);
      e.etoiles.style.opacity = passe(h, 20.6, 22);

      const nuit = passe(h, 18.5, 21.5);
      e.nuit.style.opacity = nuit * .6;
      svg.style.setProperty('--nuit', Math.round(nuit * 62) + '%');
      e.fond.style.opacity = 1 - nuit * .82;
      e.lumiere.style.opacity = couleur * passe(h, 16.5, 19.5) * (1 - passe(h, 22.4, 23) * .55);
      e.flaque.style.opacity = passe(h, 18.5, 20.5) * (1 - passe(h, 22.4, 23) * .6);
      e.guirlande.style.opacity = passe(h, 18, 19.5) * (1 - passe(h, 22.6, 23) * .8);
    },
    // fumée et flamme : elles bougent toutes seules
    vivre(t) {
      bouffees.forEach((b, i) => {
        const q = (t * .00012 + i / 5) % 1;
        b.setAttribute('transform', `translate(${614 + Math.sin(q * 5 + i) * 14 + q * 60} ${70 - q * 170}) scale(${.5 + q * 1.9})`);
        b.style.opacity = Math.sin(q * Math.PI) * .7;
      });
      e.flamme.setAttribute('transform', `translate(594 500) scale(${1 + Math.sin(t * .011) * .05} ${1 + Math.sin(t * .017) * .1}) translate(-594 -500)`);
    },
  };
};
