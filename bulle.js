// La bulle des phrases dites dans la rue et dans les pièces. Aucune bibliothèque : du HTML, un tracé SVG et ce fichier. Style dans bulle.css.
// passants.js dit qui parle et où, tetes.js donne le visage. Les conversations restent dans dialogue.js.
//
//   const bulle = new Bulle(document.querySelector('#hud'));        // le calque posé sur l'image du jeu (position: absolute ou fixed)
//   bulle.dire({ nom: 'Yuna', texte: 'Hana ! Par ici !', visage: canvas, couleur: '#b08a5a' });
//   bulle.placer(dt, { tete: { x, y, r }, autres: [{ x, y, r }], eviter: [[x0, y0, x1, y1]] });   // à chaque image du jeu
//   bulle.fermer();
//
// Les huit places du kit de départ ne suffisaient pas sur un téléphone : `pose` l'écarte aussi des panneaux.
// tete   = le visage de celui qui parle, en pixels du calque : centre et rayon. Sans tete (téléphone, voix au loin) : la bulle va en bas, sans pointe.
// autres = les visages à ne pas couvrir ; `corps: [x0, y0, x1, y1]` est facultatif et compte moins. eviter = panneaux, boutons, textes à laisser lisibles.
(function (racine) {
  'use strict';
  const borne = (v, a, b) => Math.min(Math.max(v, a), b), aire = r => Math.max((r[2] - r[0]) * (r[3] - r[1]), 1);
  const commun = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const pale = (h, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + 255 * k).toString(16).padStart(2, '0')).join('');
  // le prix de base de chaque place : au-dessus d'abord, puis en biais, puis à côté, en dessous en dernier
  const PLACES = { H: 0, HD: .25, HG: .3, D: .7, G: .75, B: 4, BD: 3, BG: 3 };

  class Bulle {
    constructor(calque) {
      this.calque = calque; const e = this.el = document.createElement('div'); e.className = 'bulle';
      e.innerHTML = '<div class="bulle-corps"><svg class="bulle-forme" aria-hidden="true"><path class="ombre"/><path class="trait"/></svg><div class="bulle-visage"></div><b class="bulle-nom"></b><p><span class="dit"></span><span class="reste"></span></p><i class="bulle-suite"></i></div>';
      calque.append(e); const q = s => e.querySelector(s); this.corps = q('.bulle-corps'); this.trait = q('.trait'); this.ombre = q('.ombre'); this.rond = q('.bulle-visage'); this.nom = q('.bulle-nom'); this.dit = q('.dit'); this.reste = q('.reste');
      this.calme = matchMedia('(prefers-reduced-motion: reduce)').matches; this.eviter = []; this.autres = []; addEventListener('resize', () => { this.taille = null; this.cote = null; });
    }
    get ouverte() { return !!this.ligne; }
    // visage : une adresse d'image, ou un <canvas>/<img> à toi (bouche qui bouge). genre : '' | 'telephone' | 'mechant'
    dire({ nom = '', texte, visage = null, couleur = '#a58bb5', genre = '', fort = false }) {
      const suite = this.dernier === nom && performance.now() - (this.vu || 0) < 700, s = this.el.style, c = this.el.classList; this.dernier = nom; this.ligne = { nom, texte, genre };
      s.setProperty('--qui', couleur); s.setProperty('--qui-clair', pale(couleur, .55)); c.toggle('sans-visage', !visage); c.toggle('fort', fort); for (const g of ['telephone', 'mechant']) c.toggle(g, genre === g); clearTimeout(this.fin); c.remove('attend', 'part');
      if (visage !== this.visage) { this.visage = visage; this.rond.replaceChildren(); if (typeof visage === 'string') { const i = new Image(); i.src = visage; i.alt = ''; this.rond.append(i); } else if (visage) this.rond.append(visage); }
      this.nom.textContent = nom; this.nom.hidden = !nom; this.dur = genre === 'mechant'; this.t = 0; this.tard = 9; if (!suite) this.cote = null; c.add('visible'); this.texte(texte); this.anime(suite ? 'suivante' : 'arrive'); // la même personne continue : un simple rebond
    }
    texte(t) { this.mots = t.replace(/(\p{L})-(?=\p{L})/gu, '$1-\u2060').replace(/ (?=[!?:;\u00bb])/g, '\u00a0'); /* un mot compose reste entier, jamais de ! seul en debut de ligne */ this.n = -1; this.taille = null; this.ecrire(this.t || 0); } // aussi pour un changement de langue en cours de phrase
    ecrire(t) { const L = this.mots.length, n = this.calme ? L : Math.min(L, Math.ceil(t * Math.max(46, L / 1.3))); if (n === this.n) return; this.n = n; this.dit.textContent = this.mots.slice(0, n); this.reste.textContent = this.mots.slice(n); } // le reste est déjà posé, invisible : la bulle ne change jamais de taille
    get finie() { return this.n >= (this.mots?.length || 0); }
    finir() { this.t = 99; this.ecrire(99); }
    attend(oui = true) { this.el.classList.toggle('attend', oui); } // la petite flèche « suite »
    fermer() { if (!this.ligne) return; this.ligne = null; this.vu = performance.now(); const c = this.el.classList; c.remove('attend', 'arrive', 'suivante'); c.add('part'); clearTimeout(this.fin); this.fin = setTimeout(() => c.remove('visible', 'part'), this.calme ? 0 : 160); } // elle s'efface sans sauter
    anime(k) { const c = this.el.classList; c.remove('arrive', 'suivante'); void this.el.offsetWidth; c.add(k); }
    mesurer() {
      const b = this.corps, p = b.querySelector('p'); b.style.width = ''; if (!b.offsetWidth) return { w: 300, h: 70, em: 16, nom: 150 }; this.zone ||= document.createRange(); this.zone.selectNodeContents(p); let g = 1e9, d = 0; for (const q of this.zone.getClientRects()) if (q.width > 1) { g = Math.min(g, q.left); d = Math.max(d, q.right); }
      const k = p.getBoundingClientRect().width / (p.offsetWidth || 1) || 1, vide = p.offsetWidth - (d - g) / k; if (d > g && vide > 6) b.style.width = Math.ceil(b.offsetWidth - vide + 2) + 'px'; // des lignes de même longueur, et la bulle se resserre autour
      return this.taille = { w: b.offsetWidth, h: b.offsetHeight, em: parseFloat(getComputedStyle(this.el).fontSize) || 16, nom: this.nom.hidden ? 0 : this.nom.offsetLeft + this.nom.offsetWidth };
    }
    // o.plan : un nom qui change quand la caméra change de vue (la bulle saute alors à sa nouvelle place au lieu de glisser)
    placer(dt, o = {}) {
      if (!this.ligne) return; this.vu = performance.now(); this.t += dt; this.ecrire(this.t); const { w, h, em, nom } = this.taille || this.mesurer(), W = this.calque.clientWidth, H = this.calque.clientHeight, m = o.marges || [0, 0, 0, 0]; // haut, droite, bas, gauche
      const T = this.ligne.genre === 'telephone' ? null : o.tete, bord = [em * 1.5 + m[3], em * 2 + m[0], W - em * 1.5 - m[1], H - em * .9 - m[2]], plan = o.plan || '', saut = T && this.avant && Math.hypot(T.x - this.avant[0], T.y - this.avant[1]) > W * .16; this.avant = T && [T.x, T.y]; this.tard += dt; let x, y;
      if (!T) { x = (W - w) / 2; y = bord[3] - h; if (this.cote !== 'bas') { this.cote = 'bas'; this.net = true; } }
      else {
        const dehors = T.x < -T.r || T.x > W + T.r || T.y < 0 || T.y > H, ecart = em * 1.25 + T.r * .12, hx = borne(T.x, 0, W), hy = borne(T.y, H * .06, H * .9), r = dehors ? 8 : T.r, b = [hx - r, hy - r, hx + r, hy + r];
        const P = { H: [hx - w * .5, b[1] - ecart - h], HD: [b[2] + ecart * .3, b[1] - h + r * .4], HG: [b[0] - ecart * .3 - w, b[1] - h + r * .4], D: [b[2] + ecart * 1.5, hy - h * .55], G: [b[0] - ecart * 1.5 - w, hy - h * .55], B: [hx - w * .5, b[3] + ecart * 1.5], BD: [b[2] + ecart * .6, b[3]], BG: [b[0] - ecart * .6 - w, b[3]] };
        // Sa place voulue, puis le plus petit écart qui la sort de sous un panneau ou un bouton, sans quitter l'écran. Un « / » après la place : elle s'écarte seulement de côté.
        const pose = cle => {
          const k = cle.replace('/', ''), cote = k !== cle;
          const droite = Math.max(bord[2] - w, bord[0]), fond = Math.max(bord[3] - h, bord[1]); let a = borne(P[k][0], bord[0], droite), c = borne(P[k][1], bord[1], fond);
          for (let n = 0; n < 3; n++) for (const q of this.eviter) {
            const B = [a - em * 1.3, c - em * 1.45, a + w + em * 1.3, c + h + em * .5]; if (B[0] >= q[2] || B[2] <= q[0] || B[1] >= q[3] || B[3] <= q[1]) continue;
            let mieux = null; for (const [u, v] of [[0, q[3] - B[1]], [q[2] - B[0], 0], [q[0] - B[2], 0], [0, q[1] - B[3]]]) if ((!cote || !v) && a + u >= bord[0] - .5 && a + u <= droite + .5 && c + v >= bord[1] - .5 && c + v <= fond + .5 && (!mieux || Math.abs(u + v) < Math.abs(mieux[0] + mieux[1]))) mieux = [u, v];
            if (mieux) { a += mieux[0]; c += mieux[1]; }
          }
          return [a, c];
        };
        const prix = cle => {
          const k = cle.replace('/', ''), [a, c] = pose(cle), B = [a - em * .9, c - em * 1.6, a + w + em * .9, c + h + em * .3], grand = aire(B); let s = PLACES[k] + Math.hypot(a - P[k][0], c - P[k][1]) / em * .16;
          for (const q of this.eviter) { const u = commun(B, q); if (u > 1) s += 18 + u / Math.min(aire(q), grand) * 16; }
          for (const q of this.autres) { const v = [q.x - q.r, q.y - q.r * 1.1, q.x + q.r, q.y + q.r]; s += commun(B, v) / aire(v) * (q.moi ? 34 : 22); if (q.corps) s += commun(B, q.corps) / Math.min(aire(q.corps), grand) * (q.moi ? 18 : 6); }
          return s;
        };
        const neuf = this.plan !== plan || saut || !this.cote || this.cote === 'bas';
        // Un panneau vient de s'ouvrir sous la bulle : elle s'écarte tout de suite, sans attendre la prochaine vérification.
        const surprise = !neuf && this.ici && this.tard > .1 && (o.eviter || []).some(q => commun([this.ici[0], this.ici[1], this.ici[0] + w, this.ici[1] + h], q) > 1 && !this.eviter.some(v => q.every((n, i) => Math.abs(n - v[i]) < 40)));
        if (neuf || surprise || this.tard > .6) { this.tard = 0; this.eviter = o.eviter || []; this.autres = [{ ...T, moi: true }, ...(o.autres || [])]; let mieux = 'H', bas = 1e9; for (const k of Object.keys(P).flatMap(k => this.eviter.length ? [k, k + '/'] : [k])) { const s = prix(k); if (s < bas) { bas = s; mieux = k; } } if (neuf) { this.net = true; this.cote = mieux; } else if (surprise) { this.net = true; this.cote = mieux; this.anime('suivante'); } else if (prix(this.cote) > bas + 4.5 && this.t > .4 && mieux !== this.cote) { this.net = true; this.cote = mieux; this.anime('suivante'); } } // elle garde sa place tant qu'elle est bonne ; sinon elle saute, elle ne glisse jamais sur un visage
        [x, y] = pose(this.cote);
      }
      this.plan = plan; if (this.net || !this.ici) { this.ici = [x, y]; this.net = this.va = false; } else { const d = Math.hypot(x - this.ici[0], y - this.ici[1]), q = 1 - Math.exp(-dt * 9); if (this.va ||= d > em * .08) { this.ici[0] += (x - this.ici[0]) * q; this.ici[1] += (y - this.ici[1]) * q; this.va = d > em * .06; } } // une tête qui hoche ne secoue pas la bulle
      [x, y] = this.ici; const S = this.el.style, tx = T ? borne(T.x, 4, W - 4) - x : 0, ty = T ? borne(T.y, 4, H - 4) - y : 0, retour = !!T && tx < w * (this.retour ? .42 : .3); S.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; if (retour !== this.retour) { this.retour = retour; this.el.classList.toggle('retour', retour); } // le portrait se met du côté opposé à la pointe
      const R = this.dur ? em * .4 : Math.min(em * 1.3, h * .32), debut = this.t <= dt * 1.5, origine = (a, b) => { if (debut) { S.setProperty('--ox', a); S.setProperty('--oy', b); } }; if (!T) { this.dessiner(w, h, R, em); return origine('50%', '100%'); }
      const haut = ty < 0 ? -ty : ty > h ? ty - h : 0, large = tx < 0 ? -tx : tx > w ? tx - w : 0, garde = em * (this.visage ? 5.1 : 1.6); let bx, by, nx = 0, ny = 0, demi = em * .82, pli = em * .34;
      if (haut * 1.15 >= large) { ny = ty < 0 ? -1 : 1; const k = demi + pli, a = Math.max(retour ? R : garde - pli, ny < 0 ? nom + em * .2 : 0) + k, z = (retour ? w - garde + pli : w - R) - k, c = tx + (tx < w / 2 ? 1 : -1) * em * 1.2; bx = a < z ? borne(c, a, z) : (a + z) / 2; by = ny < 0 ? 0 : h; } // en haut, le nom garde sa place
      else { nx = tx < 0 ? -1 : 1; demi = borne((h / 2 - R) * .78, em * .56, em * .72); pli = em * .26; bx = nx < 0 ? 0 : w; by = borne(ty, Math.min(R + demi, h / 2), Math.max(h - R - demi, h / 2)); }
      const dx = tx - bx, dy = ty - by, D = Math.hypot(dx, dy) || 1, L = borne(D - T.r * 1.1, em * 1.25, em * 2.1); let ux = dx / D, uy = dy / D; if (ux * nx + uy * ny < .62) { ux += nx * .9; uy += ny * .9; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; }
      let px = bx + ux * L; const py = by + uy * L; if (ny < 0) px = Math.max(px, nom + em * .5); this.dessiner(w, h, R, em, { nx, ny, bx, by, px, py, demi, pli }); origine(px.toFixed(1) + 'px', py.toFixed(1) + 'px'); // elle s'ouvre depuis celui qui parle
    }
    // La bulle et sa pointe sont UN SEUL trait. La pointe est une griffe pleine : un flanc gonflé, un flanc creux, deux petits plis arrondis à la base, un bout rond. Ne jamais la refaire comme une pièce collée.
    dessiner(w, h, r, em, q) {
      const s = 1.4, x0 = s, y0 = s, x1 = w - s, y1 = h - s, f = v => v.toFixed(1), n = this.dur ? r : r * .45;
      const cote = (ax, ay, ex, ey, nx, ny) => {
        if (!q || q.nx !== nx || q.ny !== ny) return `L${f(ex)} ${f(ey)}`; const L = Math.hypot(ex - ax, ey - ay) || 1, dx = (ex - ax) / L, dy = (ey - ay) / L, P = (u, v) => `${f(ax + dx * u + nx * v)} ${f(ay + dy * u + ny * v)}`;
        const b = (q.bx - ax) * dx + (q.by - ay) * dy, tu = (q.px - ax) * dx + (q.py - ay) * dy, tv = Math.max((q.px - ax) * nx + (q.py - ay) * ny, em * .8), H = q.demi, z = tu < b ? 1 : -1, e = em * .11, F = q.pli, A = b - z * H, B = b + z * H;
        const ca = [A + z * H * .5, tv * .42], cb = [B - z * H * .12 + (tu - b) * .12, tv * .74], sur = (p, c) => { const l = Math.hypot(c[0] - p, c[1]) || 1; return [p + (c[0] - p) / l * F, c[1] / l * F]; }, a1 = sur(A, ca), b1 = sur(B, cb), bout = c => { const u = tu - c[0], v = tv - c[1], l = Math.hypot(u, v) || 1; return [tu - u / l * e, tv - v / l * e]; }, pa = bout(ca), pb = bout(cb);
        if (z > 0) return `L${P(A - F, 0)}Q${P(A, 0)} ${P(...a1)}Q${P(...ca)} ${P(...pa)}Q${P(tu, tv)} ${P(...pb)}Q${P(...cb)} ${P(...b1)}Q${P(B, 0)} ${P(B + F, 0)}L${f(ex)} ${f(ey)}`;
        return `L${P(B - F, 0)}Q${P(B, 0)} ${P(...b1)}Q${P(...cb)} ${P(...pb)}Q${P(tu, tv)} ${P(...pa)}Q${P(...ca)} ${P(...a1)}Q${P(A, 0)} ${P(A + F, 0)}L${f(ex)} ${f(ey)}`;
      };
      const d = `M${f(x0 + r)} ${f(y0)}${cote(x0 + r, y0, x1 - r, y0, 0, -1)}C${f(x1 - n)} ${f(y0)} ${f(x1)} ${f(y0 + n)} ${f(x1)} ${f(y0 + r)}${cote(x1, y0 + r, x1, y1 - r, 1, 0)}C${f(x1)} ${f(y1 - n)} ${f(x1 - n)} ${f(y1)} ${f(x1 - r)} ${f(y1)}${cote(x1 - r, y1, x0 + r, y1, 0, 1)}C${f(x0 + n)} ${f(y1)} ${f(x0)} ${f(y1 - n)} ${f(x0)} ${f(y1 - r)}${cote(x0, y1 - r, x0, y0 + r, -1, 0)}C${f(x0)} ${f(y0 + n)} ${f(x0 + n)} ${f(y0)} ${f(x0 + r)} ${f(y0)}Z`;
      if (d !== this.d) { this.d = d; this.trait.setAttribute('d', d); this.ombre.setAttribute('d', d); }
    }
  }
  racine.Bulle = Bulle;
})(window);
