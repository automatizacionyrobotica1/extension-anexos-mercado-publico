/* Pone cada archivo descargado dentro de una carpeta con el código y el
 * nombre de la licitación. Chrome crea la carpeta solo, dentro de
 * Descargas. No es un zip: son los archivos sueltos, listos para abrir.
 */
"use strict";

var enCurso = null;   // { codigo, nombre } mientras dura una tanda

chrome.runtime.onMessage.addListener(function (msg) {
  if (!msg) return;
  if (msg.tipo === "empezar") enCurso = msg.licitacion || {};
  // Se deja un margen después de terminar: el último archivo puede estar
  // todavía en camino cuando la página ya dio la tanda por cerrada.
  if (msg.tipo === "terminar") setTimeout(function () { enCurso = null; }, 90000);
});

function limpiar(t) {
  // Caracteres que Windows y macOS no aceptan en un nombre de carpeta.
  return String(t || "").replace(/[\/\\:*?"<>|]+/g, " ")
                        .replace(/\s+/g, " ").trim();
}

function nombreCarpeta(lic) {
  var cod = limpiar(lic.codigo);
  var nom = limpiar(lic.nombre);
  var t = cod + (nom ? " - " + nom : "");
  if (t.length <= 110) return t;
  var corto = t.slice(0, 110), esp = corto.lastIndexOf(" ");
  return (esp > 60 ? corto.slice(0, esp) : corto).trim();
}

chrome.downloads.onDeterminingFilename.addListener(function (item, sugerir) {
  if (!enCurso || !enCurso.codigo) return;          // sin tanda: no se toca
  var carpeta = nombreCarpeta(enCurso);
  if (!carpeta) return;
  sugerir({
    filename: carpeta + "/" + item.filename,
    conflictAction: "uniquify"
  });
});
