/* =========================================================
   MUSEUM 2046 — journey.js (homepage, loaded in <head>)
   Hides the big year for a moment so the time-travel animation
   starts cleanly. Safety: if anything goes wrong, the year
   reappears after 2 seconds.
   It is a separate file (not inline) so the museum server can
   forbid inline scripts (Content-Security-Policy).
   ========================================================= */
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("journey-pending");
  setTimeout(function () {
    document.documentElement.classList.remove("journey-pending");
  }, 2000);
}
