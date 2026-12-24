/* Appliqué avant le premier rendu pour éviter un flash de thème.
   Fichier séparé (et non un script inline) afin de rester compatible avec une CSP sans 'unsafe-inline'. */
(function () {
  try {
    var theme = window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
    document.documentElement.dataset.theme = theme;
  } catch {
    document.documentElement.dataset.theme = "light";
  }
})();
