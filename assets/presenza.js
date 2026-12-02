/* Conteggio anonimo dei visitatori in tempo reale (per la dashboard di CyberShield).
   Niente cookie, nessun dato personale: manda solo la pagina aperta, il sito
   di provenienza (es. google.com) e la lingua del browser, ogni 20 secondi
   finché la pagina è visibile. Rispetta "Do Not Track" / Global Privacy Control.
   ?io=1 nell'indirizzo = non contare questo dispositivo (?io=0 per annullare). */
(function () {
  var ENDPOINT = "https://cybershield-dashboard-nine.vercel.app/api/presenza";
  try {
    var io = new URLSearchParams(location.search).get("io");
    if (io === "1") localStorage.setItem("cs-io", "1");
    if (io === "0") localStorage.removeItem("cs-io");
    if (localStorage.getItem("cs-io") === "1") return;
  } catch (e) {}
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;

  var ref = "";
  try {
    if (document.referrer) {
      var h = new URL(document.referrer).hostname.replace(/^www\./, "");
      if (h !== location.hostname.replace(/^www\./, "")) ref = h;
    }
  } catch (e) {}

  var timer = null;
  function battito() {
    var corpo = JSON.stringify({ p: location.pathname, r: ref, l: navigator.language || "" });
    try {
      fetch(ENDPOINT, { method: "POST", body: corpo, keepalive: true, mode: "cors", credentials: "omit" }).catch(function () {});
    } catch (e) {}
  }
  function avvia() {
    if (timer) return;
    battito();
    timer = setInterval(battito, 20000);
  }
  function ferma() {
    clearInterval(timer);
    timer = null;
  }
  document.addEventListener("visibilitychange", function () {
    document.visibilityState === "visible" ? avvia() : ferma();
  });
  if (document.visibilityState === "visible") avvia();
})();
