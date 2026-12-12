/* Découpage administratif du Mali 2023
   Site sans serveur : une page, des adresses en #/..., les données dans data/decoupage-mali-2023.js
   Villages, fractions, quartiers et codes : loi n°2023-006. Noms des communes : loi n°2023-007.
   District de Bamako : loi n°2023-005. */
(function () {
  "use strict";

  var vue = document.getElementById("vue");
  var champ = document.getElementById("q");
  var D = window.DECOUPAGE_MALI_2023 || null;
  var regions = {}, cercles = {}, communes = {}, locs = {};
  var tout = [];

  var bArr = {}, quartiers = {};

  /* ---------- outils ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // « Ségou », « SEGOU », « segou » et « Sé-gou » donnent tous « SEGOU »
  function norme(s) {
    return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toUpperCase().replace(/[^A-Z0-9]/g, "");
  }
  function nb(n) { return n.toLocaleString("fr-FR"); }
  function pluriel(n, un, plusieurs) { return nb(n) + " " + (n > 1 ? plusieurs : un); }
  function lien(h, t) { return '<a href="' + h + '">' + t + "</a>"; }
  // « de » devient « d' » devant une voyelle, comme dans la loi : « Commune rurale d'Inagade »
  function de(nom) { return /^[AEIOUÀÂÉÈÊÎÏÔÛ]/i.test(nom) ? "d'" + nom : "de " + nom; }
  function nomCommune(K) {
    return "Commune " + (K.statut ? K.statut + " " : "") + de(K.nom);
  }

  function ariane(parts) {
    var h = '<nav class="ariane" aria-label="Vous êtes ici">' + lien("#/", "Mali");
    parts.forEach(function (p) {
      h += '<span class="sep" aria-hidden="true">›</span>' + (p[1] ? lien(p[1], esc(p[0])) : esc(p[0]));
    });
    return h + "</nav>";
  }

  function montrer(html, titre) {
    vue.innerHTML = html;
    document.title = (titre ? titre + " - " : "") + "Découpage administratif du Mali 2023";
    window.scrollTo(0, 0);
  }

  function cadre(h, titre, num, compte, classe) {
    return '<li><a class="cadre' + (classe ? " " + classe : "") + '" href="' + h + '"><span class="titre">' + titre + '</span>' +
      '<span class="bas"><span class="num">' + num + '</span><span class="compte">' + compte + '</span></span></a></li>';
  }

  /* ---------- chargement ---------- */
  function indexer() {
    tout.push({ type: "", nom: "District de Bamako", code: "00", k: norme("District de Bamako"), h: "#/bamako", chemin: "la capitale" });
    D.bamako.arrondissements.forEach(function (A) {
      bArr[A.code] = A;
      tout.push({ type: "", nom: A.nom, code: "00" + A.code, k: norme(A.nom + " Bamako"), h: "#/b/" + A.code, chemin: "District de Bamako" });
      A.quartiers.forEach(function (Q) {
        Q.arr = A; quartiers[Q.code] = Q;
        tout.push({ type: "", nom: Q.nom, code: Q.code, k: norme(Q.nom), h: "#/q/" + Q.code, chemin: A.nom + ", District de Bamako" });
      });
    });
    D.regions.forEach(function (R) {
      R.nbLoc = 0; R.nbCom = 0;
      regions[R.code] = R;
      tout.push({ type: "Région", nom: R.nom, code: R.code, k: norme(R.nom), h: "#/r/" + R.code, chemin: "" });
      R.cercles.forEach(function (C) {
        C.region = R; C.nbLoc = 0;
        cercles[C.code] = C;
        R.nbCom += C.communes.length;
        tout.push({ type: "Cercle", nom: C.nom, code: C.code, k: norme(C.nom), h: "#/c/" + C.code, chemin: "Région de " + R.nom });
        C.communes.forEach(function (K) {
          K.cercle = C;
          communes[K.code] = K;
          tout.push({ type: "", nom: nomCommune(K), code: K.code, k: norme(K.nom), h: "#/k/" + K.code, chemin: "Cercle de " + C.nom + ", région de " + R.nom });
          K.localites.forEach(function (L) {
            L.commune = K;
            locs[L.code] = L;
            tout.push({ type: "", nom: L.nom, code: L.code, k: norme(L.nom), h: "#/l/" + L.code, chemin: nomCommune(K) + ", cercle de " + C.nom + ", région de " + R.nom });
          });
          C.nbLoc += K.localites.length;
        });
        R.nbLoc += C.nbLoc;
      });
    });
  }

  if (D) { indexer(); setTimeout(route, 0); }
  else montrer('<h1>Les données ne se sont pas chargées</h1><p>Le fichier data/decoupage-mali-2023.js est absent du dossier.</p>');

  /* ---------- pages ---------- */
  function accueil() {
    var nbC = 0, nbK = 0, nbL = 0;
    D.regions.forEach(function (R) { nbC += R.cercles.length; nbK += R.nbCom; nbL += R.nbLoc; });
    var h = '<div class="tete"><h1>Le Mali, région par région</h1>' +
      '<p class="chiffres"><span>la capitale</span><span><b>19</b> régions</span><span><b>' + nbC + '</b> cercles</span><span><b>' +
      nb(nbK) + '</b> communes</span><span><b>' + nb(nbL) + '</b> villages, fractions et quartiers</span></p></div>' +
      '<ul class="grille">' +
      cadre("#/bamako", "District de Bamako", "00", "7 arrondissements<br>102 quartiers", "capitale");
    D.regions.forEach(function (R) {
      h += cadre("#/r/" + R.code, esc(R.nom), R.code, pluriel(R.cercles.length, "cercle", "cercles"));
    });
    montrer(h + "</ul>");
  }

  function pageBamako() {
    var nq = 0;
    D.bamako.arrondissements.forEach(function (A) { nq += A.quartiers.length; });
    var h = ariane([["District de Bamako"]]) +
      '<div class="tete"><h1>District de Bamako</h1>' +
      '<p class="chiffres"><span>Code administratif <b class="code">00</b></span><span>la capitale</span><span><b>7</b> arrondissements</span><span><b>' + nq + '</b> quartiers</span></p></div>' +
      '<ul class="grille large">';
    D.bamako.arrondissements.forEach(function (A) {
      h += cadre("#/b/" + A.code, A.nom, "00" + A.code, pluriel(A.quartiers.length, "quartier", "quartiers"));
    });
    h += '</ul><div class="deux texte-court">' +
      '<div><h2>Ce que dit la loi n°2023-005</h2><ul>' +
      '<li>Le District de Bamako est à la fois une circonscription administrative, comparable à une région, et une collectivité territoriale (article 1).</li>' +
      '<li>Il compte sept arrondissements (article 3), chacun avec un Représentant de l\'État à sa tête.</li>' +
      '<li>Pour la collectivité, l\'arrondissement est une Délégation du District, dirigée par un Délégué du District, sans personnalité morale ni autonomie financière (articles 4 et 5). Il est composé de quartiers et/ou de villages.</li>' +
      '</ul></div>' +
      '<div><h2>Les codes</h2><ul>' +
      '<li>Le District porte le code 00. Un arrondissement porte 00 suivi de son numéro, par exemple 0003 pour le Troisième Arrondissement (article 6).</li>' +
      '<li>Un quartier porte le code du District, puis celui de l\'arrondissement, puis son propre numéro : 00010002 pour BANCONI (article 6 et annexe).</li>' +
      '<li>La liste des quartiers vient de l\'annexe de la loi. Elle est mise à jour chaque année dans un répertoire tenu par le Représentant de l\'État (article 7).</li>' +
      '</ul><p>' + lien("docs/loi-2023-005.pdf", "Ouvrir la loi n°2023-005 (PDF, 15 Mo)") + '</p></div></div>';
    montrer(h, "District de Bamako");
  }

  function cadresQ(A, ici) {
    return A.quartiers.map(function (Q) {
      return '<li><a class="cadre' + (Q === ici ? ' ici" aria-current="page' : '') + '" href="#/q/' + Q.code + '"><span class="titre">' + esc(Q.nom) +
        (Q.note ? ' <span class="etiquette note">à savoir</span>' : "") + '</span><span class="detail code">' + Q.code + '</span></a></li>';
    }).join("");
  }

  function pageArrB(code) {
    var A = bArr[code];
    if (!A) return introuvable();
    var h = ariane([["District de Bamako", "#/bamako"], [A.nom]]) +
      '<div class="tete"><h1>' + A.nom + '</h1>' +
      '<p class="chiffres"><span>Code administratif <b class="code">00' + A.code + '</b></span><span>District de Bamako</span><span>' + pluriel(A.quartiers.length, "quartier", "quartiers") + '</span></p></div>' +
      '<ul class="grille serree">' + cadresQ(A, null) + '</ul>';
    montrer(h, A.nom + " de Bamako");
  }

  function pageQuartier(code) {
    var Q = quartiers[code];
    if (!Q) return introuvable();
    var A = Q.arr, c = Q.code;
    var h = ariane([["District de Bamako", "#/bamako"], [A.nom, "#/b/" + A.code], [Q.nom]]) +
      '<div class="tete"><h1>' + esc(Q.nom) + '</h1>' +
      '<p class="chiffres"><span>' + A.nom + '</span><span>District de Bamako</span></p></div>' +
      (Q.note ? '<div class="a-savoir"><b>À savoir</b><ul><li>' + esc(Q.note) + '</li></ul></div>' : "") +
      '<section class="decode deux" aria-label="Le code expliqué"><div>' +
      '<div class="morceaux">' +
      '<span class="morceau m-region"><span class="chiffres-code">00</span><span class="role">District</span></span>' +
      '<span class="morceau m-arr"><span class="chiffres-code">' + c.slice(2, 4) + '</span><span class="role">arrondissement</span></span>' +
      '<span class="morceau m-num"><span class="chiffres-code">' + c.slice(4) + '</span><span class="role">numéro</span></span>' +
      '</div>' + boutonCopier(c) + '</div>' +
      '<dl class="decode-texte">' +
      '<dt>00 : le District</dt><dd>District de Bamako, la capitale.</dd>' +
      '<dt>00' + c.slice(2, 4) + ' : l\'arrondissement</dt><dd>' + A.nom + '.</dd>' +
      '<dt>' + c.slice(4) + ' : le numéro</dt><dd>Le rang de ' + esc(Q.nom) + ' dans la liste de l\'arrondissement (loi n°2023-005, annexe).</dd>' +
      '</dl></section>' +
      '<h2>Les ' + A.quartiers.length + ' quartiers du ' + A.nom + '</h2>' +
      '<ul class="grille serree">' + cadresQ(A, Q) + '</ul>';
    montrer(h, Q.nom);
    activerCopie(c);
  }

  function pageRegion(code) {
    var R = regions[code];
    if (!R) return introuvable();
    var h = ariane([["Région de " + R.nom]]) +
      '<div class="tete"><h1>Région de ' + esc(R.nom) + '</h1>' +
      '<p class="chiffres"><span>Code administratif <b class="code">' + R.code + '</b></span><span>' + pluriel(R.cercles.length, "cercle", "cercles") +
      '</span><span>' + pluriel(R.nbCom, "commune", "communes") + '</span><span>' + pluriel(R.nbLoc, "localité", "localités") + '</span></p></div><ul class="grille large">';
    R.cercles.forEach(function (C) {
      h += cadre("#/c/" + C.code, "Cercle " + esc(de(C.nom)), C.code, pluriel(C.communes.length, "commune", "communes"));
    });
    montrer(h + "</ul>", "Région de " + R.nom);
  }

  function pageCercle(code) {
    var C = cercles[code];
    if (!C) return introuvable();
    var R = C.region;
    var h = ariane([["Région de " + R.nom, "#/r/" + R.code], ["Cercle " + de(C.nom)]]) +
      '<div class="tete"><h1>Cercle ' + esc(de(C.nom)) + '</h1>' +
      '<p class="chiffres"><span>Code administratif <b class="code">' + C.code + '</b></span><span>' + pluriel(C.communes.length, "commune", "communes") +
      '</span><span>' + pluriel(C.nbLoc, "localité", "localités") + '</span></p></div><ul class="grille large">';
    C.communes.forEach(function (K) {
      h += cadre("#/k/" + K.code, esc(K.nom) + (K.statut === "urbaine" ? ' <span class="etiquette">urbaine</span>' : "") + (K.notes ? ' <span class="etiquette note">à savoir</span>' : ""),
        K.code, pluriel(K.localites.length, "localité", "localités"));
    });
    montrer(h + "</ul>", "Cercle " + de(C.nom));
  }

  function notesHtml(K) {
    if (!K.notes) return "";
    return '<div class="a-savoir"><b>À savoir</b><ul>' + K.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul></div>";
  }

  function pageCommune(code) {
    var K = communes[code];
    if (!K) return introuvable();
    var C = K.cercle, R = C.region;
    var titre = nomCommune(K);
    var h = ariane([["Région de " + R.nom, "#/r/" + R.code], ["Cercle " + de(C.nom), "#/c/" + C.code], [titre]]) +
      '<div class="tete"><h1>' + esc(titre) + '</h1>' +
      '<p class="chiffres"><span>Code administratif <b class="code">' + K.code + '</b></span>' +
      (K.chef_lieu ? '<span>Chef-lieu : ' + esc(K.chef_lieu) + '</span>' : "") +
      '<span>Arrondissement ' + esc(de(K.arrondissement.nom)) + '</span>' +
      '<span>' + pluriel(K.localites.length, "localité", "localités") + '</span></p></div>' +
      notesHtml(K) +
      '<ul class="grille serree">' + cadresLoc(K, null) + '</ul>';
    montrer(h, titre);
  }

  function cadresLoc(K, ici) {
    var h = "";
    K.localites.forEach(function (L) {
      h += '<li><a class="cadre' + (L === ici ? ' ici" aria-current="page' : '') + '" href="#/l/' + L.code + '"><span class="titre">' + esc(L.nom) +
        '</span><span class="detail code">' + L.code + '</span></a></li>';
    });
    return h;
  }

  function pageLoc(code) {
    var L = locs[code];
    if (!L) return introuvable();
    var K = L.commune, C = K.cercle, R = C.region;
    var kNom = nomCommune(K);
    var c = L.code;
    var h = ariane([["Région de " + R.nom, "#/r/" + R.code], ["Cercle " + de(C.nom), "#/c/" + C.code], [kNom, "#/k/" + K.code], [L.nom]]) +
      '<div class="tete"><h1>' + esc(L.nom) + '</h1>' +
      '<p class="chiffres"><span>' + esc(kNom) + '</span><span>Cercle ' + esc(de(C.nom)) + '</span><span>Région de ' + esc(R.nom) + '</span></p></div>' +
      '<section class="decode deux" aria-label="Le code expliqué"><div>' +
      '<div class="morceaux">' +
      '<span class="morceau m-region"><span class="chiffres-code">' + c.slice(0, 2) + '</span><span class="role">région</span></span>' +
      '<span class="morceau m-cercle"><span class="chiffres-code">' + c.slice(2, 4) + '</span><span class="role">cercle</span></span>' +
      '<span class="morceau m-arr"><span class="chiffres-code">' + c.slice(4, 6) + '</span><span class="role">arrondissement</span></span>' +
      '<span class="morceau m-commune"><span class="chiffres-code">' + c.slice(6, 8) + '</span><span class="role">commune</span></span>' +
      '<span class="morceau m-num"><span class="chiffres-code">' + c.slice(8) + '</span><span class="role">numéro</span></span>' +
      '</div>' +
      boutonCopier(c) + '</div>' +
      '<dl class="decode-texte">' +
      '<dt>' + c.slice(0, 2) + ' : la région</dt><dd>Région de ' + esc(R.nom) + '.</dd>' +
      '<dt>' + c.slice(0, 4) + ' : le cercle</dt><dd>Cercle ' + esc(de(C.nom)) + '.</dd>' +
      '<dt>' + c.slice(0, 6) + ' : l\'arrondissement</dt><dd>Arrondissement ' + esc(de(K.arrondissement.nom)) + '. Il regroupe des communes pour l\'administration de l\'État.</dd>' +
      '<dt>' + c.slice(0, 8) + ' : la commune</dt><dd>' + esc(kNom) + '. Chaque village, fraction ou quartier relève d\'une commune.</dd>' +
      '<dt>' + c.slice(8) + ' : le numéro</dt><dd>Le rang de ' + esc(L.nom) + ' dans la liste de sa commune.</dd>' +
      '</dl>' +
      '</section>' +
      '<h2>Les ' + nb(K.localites.length) + ' localités de la ' + esc(kNom.charAt(0).toLowerCase() + kNom.slice(1)) + '</h2>' +
      '<ul class="grille serree">' + cadresLoc(K, L) + '</ul>';
    montrer(h, L.nom);
    activerCopie(c);
  }

  function boutonCopier(c) {
    return '<button class="copier" type="button">Copier le code administratif ' + c + '</button><p class="aide" id="copie-etat" role="status"></p>';
  }

  function activerCopie(c) {
    var bouton = vue.querySelector(".copier"), retour;
    bouton.addEventListener("click", function () {
      var etat = document.getElementById("copie-etat");
      function reussi() {
        clearTimeout(retour);
        bouton.classList.add("copie");
        bouton.textContent = "Code administratif " + c + " copié";
        etat.textContent = "";
        // brun foncé tout de suite, puis retour au vert en 5 secondes
        setTimeout(function () { bouton.classList.remove("copie"); }, 50);
        retour = setTimeout(function () { bouton.textContent = "Copier le code administratif " + c; }, 5050);
      }
      function rate() { etat.textContent = "La copie n'a pas marché : sélectionnez le code à la main."; }
      // méthode qui marche partout, même en ouvrant le fichier par double-clic
      var t = document.createElement("textarea"); t.value = c; t.setAttribute("readonly", "");
      t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(t);
      if (ok) reussi();
      else if (navigator.clipboard) navigator.clipboard.writeText(c).then(reussi, rate);
      else rate();
    });
  }

  function pageSource() {
    var avec = [];
    D.regions.forEach(function (R) { R.cercles.forEach(function (C) { C.communes.forEach(function (K) { if (K.notes) avec.push(K); }); }); });
    montrer(ariane([["Source"]]) +
      '<div class="texte"><h1>D\'où viennent ces données</h1>' +
      '<p>Trois lois du 13 mars 2023, adoptées par le Conseil national de Transition :</p><ul>' +
      '<li>la <b>loi n°2023-006</b> portant création des circonscriptions administratives : les régions, les cercles, les arrondissements et tous les villages, fractions et quartiers avec leur code. ' + lien("docs/loi-2023-006.pdf", "PDF, 16 Mo") + '</li>' +
      '<li>la <b>loi n°2023-007</b> portant création des collectivités territoriales : le nom de chaque commune (article 4 et liste détaillée). ' + lien("docs/loi-2023-007.pdf", "PDF, 12 Mo") + '</li>' +
      '<li>la <b>loi n°2023-005</b> portant statut particulier du District de Bamako : ses 7 arrondissements et ses 102 quartiers avec leur code (annexe). ' + lien("docs/loi-2023-005.pdf", "PDF, 15 Mo") + '</li></ul>' +
      '<h2>Comment les listes ont été recopiées</h2>' +
      '<p>Les lois existent seulement sous forme de pages scannées. Chaque nom a été lu plusieurs fois et les lectures ont été comparées. Quand elles ne s\'accordaient pas, le nom a été relu directement sur l\'image de la page.</p>' +
      '<p>Les noms sont écrits <b>exactement comme dans la loi</b>, même quand l\'orthographe surprend, et même quand deux localités ont des noms presque pareils. Rien n\'est corrigé ni ajouté.</p>' +
      '<p>Une localité relève d\'abord d\'une commune. Les huit premiers chiffres de son code sont ceux de sa commune. Le chef-lieu d\'une commune n\'est indiqué que lorsque le nom donné par la loi n°2023-007 se retrouve tel quel dans la liste de ses villages.</p>' +
      '<h2>Quand deux textes ne disent pas la même chose</h2>' +
      '<p>Les deux informations sont données, chacune avec sa source. Cela concerne ' + pluriel(avec.length, "commune", "communes") + ' :</p><ul>' +
      avec.map(function (K) { return "<li>" + lien("#/k/" + K.code, esc(nomCommune(K)) + " (" + K.code + ")") + "</li>"; }).join("") + '</ul>' +
      '<p>Pour Bamako, la liste des quartiers a été comparée nom par nom au Répertoire des localités de l\'INSTAT (RGPH5, édition 2023) : les mêmes 102 quartiers, deux orthographes différentes, signalées sur leur page.</p>' +
      '<p>Le code 061101010011 n\'existe pas : dans le cercle de Tonka, la numérotation passe de 061101010010 à 061101010012, dans les deux lois.</p>' +
      '<h2>Signaler une erreur</h2>' +
      '<p>Si un nom ou un code ne correspond pas au PDF de la loi, écrivez à ' + lien("mailto:gwokmt2q@duck.com", "gwokmt2q@duck.com") + ' en donnant le code et la page de la loi.</p>' +
      '</div>', "Source");
  }

  function pageTelecharger() {
    montrer(ariane([["Télécharger"]]) +
      '<div class="texte"><h1>Télécharger les données</h1>' +
      '<p>Les mêmes données que sur le site, libres de réutilisation.</p>' +
      '<table><thead><tr><th>Fichier</th><th>Pour qui</th></tr></thead><tbody>' +
      '<tr><td>' + lien("data/decoupage-mali-2023.csv", "decoupage-mali-2023.csv") + '</td><td>À ouvrir dans Excel ou LibreOffice : une ligne par localité, avec sa région, son cercle, sa commune et son arrondissement.</td></tr>' +
      '<tr><td>' + lien("data/decoupage-mali-2023.json", "decoupage-mali-2023.json") + '</td><td>Pour les développeurs : l\'arbre complet région › cercle › commune › localité.</td></tr>' +
      '<tr><td>' + lien("docs/loi-2023-006.pdf", "loi-2023-006.pdf") + '</td><td>Les villages, fractions, quartiers et leurs codes (16 Mo).</td></tr>' +
      '<tr><td>' + lien("docs/loi-2023-007.pdf", "loi-2023-007.pdf") + '</td><td>Les communes (12 Mo).</td></tr>' +
      '<tr><td>' + lien("docs/loi-2023-005.pdf", "loi-2023-005.pdf") + '</td><td>Le District de Bamako (15 Mo).</td></tr>' +
      '</tbody></table>' +
      '</div>', "Télécharger");
  }

  function introuvable() {
    montrer('<h1>Cette page n\'existe pas</h1><p>Le lien est peut-être incomplet. ' + lien("#/", "Revenir à la liste des régions") + ' ou utilisez la recherche.</p>');
  }

  /* ---------- recherche ---------- */
  function chercher(q) {
    var k = norme(q);
    if (!k) return route();
    var estCode = /^[0-9]+$/.test(k);
    var debut = [], dedans = [];
    for (var i = 0; i < tout.length; i++) {
      var e = tout[i];
      if (estCode) {
        if (e.code.indexOf(k) === 0) debut.push(e);
      } else if (e.k.indexOf(k) === 0) debut.push(e);
      else if (k.length > 2 && e.k.indexOf(k) > 0) dedans.push(e);
    }
    var res = debut.concat(dedans);
    var max = 60;
    var h = '<h1 class="resultat-titre">' + (res.length ? pluriel(res.length, "résultat", "résultats") + ' pour « ' + esc(q) + ' »' : 'Aucun résultat pour « ' + esc(q) + ' »') + '</h1>';
    if (!res.length) {
      h += '<p>Essayez une partie du nom seulement (par exemple « kouro » pour « KOUROUBA »), ou les premiers chiffres d\'un code.</p>';
    } else {
      h += '<ul class="liste">';
      res.slice(0, max).forEach(function (e) {
        h += '<li><a href="' + e.h + '"><span class="nom">' + (e.type ? e.type + " de " : "") + esc(e.nom) +
          (e.chemin ? '<span class="chemin">' + esc(e.chemin) + '</span>' : "") +
          '</span><span class="info code">' + e.code + '</span></a></li>';
      });
      h += '</ul>';
      if (res.length > max) h += '<p class="aide">Seuls les ' + max + ' premiers résultats sont affichés : ajoutez des lettres pour préciser.</p>';
    }
    vue.innerHTML = h;
  }

  var minuteur;
  champ.addEventListener("input", function () {
    clearTimeout(minuteur);
    minuteur = setTimeout(function () { if (D) chercher(champ.value); }, 150);
  });

  /* ---------- adresses ---------- */
  function route() {
    if (!D) return;
    var m = location.hash.replace(/^#\/?/, "").split("/");
    switch (m[0]) {
      case "": accueil(); break;
      case "bamako": pageBamako(); break;
      case "b": pageArrB(m[1]); break;
      case "q": pageQuartier(m[1]); break;
      case "r": pageRegion(m[1]); break;
      case "c": pageCercle(m[1]); break;
      case "k": pageCommune(m[1]); break;
      case "l": pageLoc(m[1]); break;
      case "source": pageSource(); break;
      case "telecharger": pageTelecharger(); break;
      default: introuvable();
    }
  }
  window.addEventListener("hashchange", function () { champ.value = ""; route(); vue.focus({ preventScroll: true }); });

  /* ---------- hors ligne ---------- */
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").then(function () {
      var e = document.getElementById("etat-hors-ligne");
      if (e) e.textContent = "Ce site reste disponible sans connexion après votre première visite.";
    }).catch(function () {});
  }
})();
