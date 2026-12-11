/* Theme init — runs before hydration (injected by next/script beforeInteractive)
   to set the saved theme & reading size on <html> without a flash. Kept as an
   external file because React 19 warns on any <script> rendered inside a
   React component (inline next/script content included). */
(function () {
  document.documentElement.classList.add("js");
  try {
    var saved = localStorage.getItem("karutoki-theme");
    var valid = ["cream", "moonlit", "bordeaux", "mulberry", "matcha", "coffee", "jelly"];
    /* First visit (nothing saved) opens on Coffeehouse Ink. Once the visitor
       picks a theme themselves it persists in localStorage and wins. */
    var theme = valid.indexOf(saved) !== -1 ? saved : "coffee";
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", "coffee");
  }
  try {
    var size = localStorage.getItem("karutoki-reading-size");
    if (size === "large" || size === "compact") {
      document.documentElement.setAttribute("data-reading-size", size);
    }
  } catch (e) {}
  /* Quiet mode: hides the cursor trail, music charm, intro splash and other
     ambient motion. Set before paint so nothing flashes on first load. */
  try {
    if (localStorage.getItem("karutoki-quiet") === "true") {
      document.documentElement.setAttribute("data-quiet", "true");
      document.documentElement.classList.add("intro-skip");
    }
  } catch (e) {}
  /* Intro splash: play only once per session. Flagged before paint so
     returning visitors never even glimpse the overlay. */
  try {
    if (
      sessionStorage.getItem("karutoki-intro") === "done" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      document.documentElement.classList.add("intro-skip");
    }
  } catch (e) {}
  /* Belt-and-braces for WebKit: never auto-shrink the page to fit wide
     content — horizontal overflow is clipped instead. */
  try {
    var m = document.querySelector('meta[name="viewport"]');
    if (m && m.getAttribute("content").indexOf("shrink-to-fit") === -1) {
      m.setAttribute("content", m.getAttribute("content") + ", shrink-to-fit=no");
    }
  } catch (e) {}
})();
