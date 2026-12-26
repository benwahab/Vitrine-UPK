/* Appliqué avant le premier rendu pour éviter un flash de thème.
   Le thème sombre est le thème de référence de la vitrine : il s'applique par défaut,
   sauf choix explicite du visiteur en faveur du thème clair.
   Fichier séparé (et non un script inline) afin de rester compatible avec une CSP sans 'unsafe-inline'. */
(function () {
  try {
    var stored = localStorage.getItem("upk-theme");
    var theme = stored === "light" || stored === "dark" ? stored : "dark";
    document.documentElement.dataset.theme = theme;
  } catch {
    document.documentElement.dataset.theme = "dark";
  }
})();

/* L'ouverture animée n'est jouée qu'une fois par visite. */
(function () {
  try {
    if (sessionStorage.getItem("upk-intro")) document.documentElement.dataset.intro = "seen";
    else sessionStorage.setItem("upk-intro", "1");
  } catch {
    document.documentElement.dataset.intro = "seen";
  }
})();
