/* Pone cada archivo descargado dentro de una carpeta con el código y el
 * nombre de la licitación. Chrome crea la carpeta solo, dentro de
 * Descargas. No es un zip: son los archivos sueltos, listos para abrir.
 *
 * El dato de la tanda se guarda en storage y NO en una variable: en
 * Manifest V3 este archivo se duerme y vuelve a arrancar cuando le hace
 * falta a Chrome, y al despertar habría perdido la variable. Eso hacía que
 * los primeros archivos fueran a la carpeta y el resto no, o ninguno.
 */
"use strict";

function limpiar(t) {
  // Caracteres que Windows y macOS no aceptan en un nombre de carpeta.
  return String(t || "").replace(/[\/\\:*?"<>|]+/g, " ")
                        .replace(/\s+/g, " ").trim();
}

function nombreCarpeta(lic) {
  var cod = limpiar(lic && lic.codigo);
  if (!cod) return "";
  var nom = limpiar(lic && lic.nombre);
  var t = cod + (nom ? " - " + nom : "");
  if (t.length <= 110) return t;
  var corto = t.slice(0, 110), esp = corto.lastIndexOf(" ");
  return (esp > 60 ? corto.slice(0, esp) : corto).trim();
}

chrome.runtime.onMessage.addListener(function (msg, _o, responder) {
  if (!msg) return;
  if (msg.tipo === "empezar") {
    chrome.storage.local.set(
      { tanda: { licitacion: msg.licitacion || {}, hasta: Date.now() + 30 * 60000 } },
      function () { responder && responder({ ok: true }); });
    return true;                      // la respuesta es asíncrona
  }
  if (msg.tipo === "terminar") {
    // Margen: el último archivo puede seguir en camino cuando la página
    // ya dio la tanda por cerrada.
    setTimeout(function () { chrome.storage.local.remove("tanda"); }, 120000);
  }
});

chrome.downloads.onDeterminingFilename.addListener(function (item, sugerir) {
  chrome.storage.local.get("tanda", function (d) {
    var t = d && d.tanda;
    if (!t || !t.hasta || Date.now() > t.hasta) { sugerir(); return; }
    var carpeta = nombreCarpeta(t.licitacion);
    if (!carpeta) { sugerir(); return; }
    sugerir({ filename: carpeta + "/" + item.filename,
              conflictAction: "uniquify" });
  });
  return true;                        // se responderá de forma asíncrona
});
