/* Radar de Licitaciones — descarga de anexos
 *
 * Hace a mano lo mismo que haría el usuario: pulsar la lupa de cada anexo,
 * uno por uno. No evita ningún control: usa la propia sesión de quien
 * navega y el mismo camino que ofrece la página. Lo único que aporta es no
 * tener que pulsar once veces y esperar entre cada una.
 *
 * Por qué una extensión y no el servidor: Mercado Público no atiende las
 * peticiones de anexos que vienen de un centro de datos. Desde el navegador
 * de una persona, en cambio, funciona con normalidad.
 */
(function () {
  "use strict";

  var ES_FICHA = /DetailsAcquisition\.aspx/i.test(location.pathname);
  var ES_ANEXOS = /Attachment\/ViewAttachment/i.test(location.pathname);

  // Entre una descarga y la siguiente hay que dar aire. Medido sobre el
  // sitio real: con pausas cortas los anexos pesados se pierden sin avisar.
  var PAUSA = 8000;

  // ---------------------------------------------------------------- ficha
  // La página de anexos no dice a qué licitación pertenece. Se toma aquí,
  // que es por donde se pasa antes, y se deja guardado para el otro lado.
  function recordarLicitacion() {
    // El código puede venir en la dirección, pero Mercado Público la
    // reemplaza enseguida por una con un token, así que casi siempre hay
    // que sacarlo del texto de la página. Se reintenta un rato porque la
    // ficha termina de armarse después de cargar.
    var intentos = 0;
    var reloj = setInterval(function () {
      var cod = (location.search.match(/idlicitacion=([^&]+)/i) || [])[1] || "";
      var texto = document.body ? document.body.innerText : "";
      if (!cod) {
        var m = texto.match(/\b\d{3,8}-\d{1,5}-[A-Z]{1,3}\d{2}\b/);
        cod = m ? m[0] : "";
      }
      if (cod) {
        clearInterval(reloj);
        var nombre = "";
        var n = texto.match(/\n\s*([^\n]{10,160})\s*\n/);
        var h = document.querySelector("#lblFicha1Nombre, #lblNombreAdquisicion, h1, h2");
        if (h && (h.innerText || "").trim().length > 5) nombre = h.innerText.trim();
        else if (n) nombre = n[1].trim();
        try {
          chrome.storage.local.set({
            ultima: { codigo: decodeURIComponent(cod), nombre: nombre }
          });
        } catch (e) { /* sin esto, los archivos van a Descargas sin carpeta */ }
      } else if (++intentos > 30) {
        clearInterval(reloj);
      }
    }, 500);
  }

  // --------------------------------------------------------------- anexos
  function lupas() {
    return [].slice.call(
      document.querySelectorAll('input[type=image][id*="_search"]'));
  }

  function nombreDeFila(boton) {
    var fila = boton.closest("tr");
    if (!fila) return "";
    var celdas = fila.querySelectorAll("td");
    for (var i = 0; i < celdas.length; i++) {
      var t = (celdas[i].innerText || "").trim();
      if (/\.[a-z0-9]{2,5}$/i.test(t)) return t;
    }
    return "";
  }

  function pintarBarra() {
    var caja = document.createElement("div");
    caja.id = "radar-anexos";
    caja.style.cssText =
      "position:fixed;top:0;left:0;right:0;z-index:2147483647;" +
      "background:#18213F;color:#F4F2EE;font:14px/1.45 system-ui,sans-serif;" +
      "padding:12px 16px;display:flex;align-items:center;gap:14px;" +
      "box-shadow:0 2px 10px rgba(0,0,0,.25)";
    document.documentElement.appendChild(caja);
    document.body.style.marginTop = "52px";
    return caja;
  }

  function arrancar() {
    var botones = lupas();
    if (!botones.length) return;

    var caja = pintarBarra();
    var titulo = document.createElement("b");
    titulo.textContent = "Radar de Licitaciones";
    var estado = document.createElement("span");
    estado.style.cssText = "flex:1;font-size:13px;color:#B9C2D9";
    estado.textContent = botones.length + " anexo(s) en esta licitación.";

    var boton = document.createElement("button");
    boton.textContent = "⤓ Descargar todos (" + botones.length + ")";
    boton.style.cssText =
      "background:#2EF59A;color:#18213F;border:0;border-radius:999px;" +
      "padding:9px 18px;font:600 14px system-ui,sans-serif;cursor:pointer";

    // Chrome bloquea las descargas múltiples automáticas hasta que la
    // persona lo permite una vez por sitio. Si no se avisa, parece que la
    // extensión falló: baja el primer archivo y los demás no aparecen.
    var aviso = document.createElement("span");
    aviso.style.cssText = "font-size:12px;color:#FFD48A";
    aviso.textContent = "Si Chrome pregunta por descargas múltiples, elige Permitir.";

    caja.appendChild(titulo);
    caja.appendChild(estado);
    caja.appendChild(aviso);
    caja.appendChild(boton);

    boton.addEventListener("click", function () {
      boton.disabled = true;
      boton.style.opacity = ".6";
      boton.style.cursor = "default";

      chrome.storage.local.get("ultima", function (d) {
        var lic = (d && d.ultima) || {};
        // Avisar al fondo para que los archivos caigan en su carpeta.
        chrome.runtime.sendMessage({ tipo: "empezar", licitacion: lic });

        var i = 0;
        (function siguiente() {
          var actuales = lupas();
          if (i >= actuales.length) {
            chrome.runtime.sendMessage({ tipo: "terminar" });
            estado.textContent = "Listo: " + actuales.length +
              " anexo(s) descargados. Revisa tu carpeta de Descargas.";
            boton.textContent = "✓ Descargado";
            return;
          }
          var nombre = nombreDeFila(actuales[i]);
          estado.textContent = "Descargando " + (i + 1) + " de " +
            actuales.length + (nombre ? " — " + nombre : "") + "…";
          try { actuales[i].click(); } catch (e) { /* sigue con el próximo */ }
          i++;
          setTimeout(siguiente, PAUSA);
        })();
      });
    });

    return boton;
  }

  // Cuando el radar abre la ficha deja la marca #radar-descargar. Se anota
  // y se entra solo a los anexos, para que la persona no tenga que buscar
  // el clip.
  //
  // La marca NO puede mirarse solo en la dirección: Mercado Público la
  // reemplaza por una con token (?qs=...) apenas carga, y en esa segunda
  // vuelta el guion se ejecuta otra vez ya sin el #. Por eso se guarda en
  // el almacenamiento y desde ahí se lee. Esto era lo que obligaba al
  // segundo clic: la ficha se abría y se quedaba esperando.
  var VIDA_MARCA = 5 * 60000;

  function marcarDelRadar() {
    if (/radar-descargar/.test(location.hash)) {
      try { chrome.storage.local.set({ auto: Date.now() }); } catch (e) {}
      return true;
    }
    return false;
  }

  function siVieneDelRadar(hacer) {
    if (marcarDelRadar()) { hacer(); return; }
    try {
      chrome.storage.local.get("auto", function (d) {
        var t = d && d.auto;
        if (t && Date.now() - t < VIDA_MARCA) hacer();
      });
    } catch (e) { /* sin marca, queda el camino a mano */ }
  }

  // El clip no siempre tiene el mismo id según el tipo de adquisición, así
  // que se busca por lo que hace, no por cómo se llama.
  function botonAnexos() {
    var b = document.getElementById("imgAdjuntos");
    if (b) return b;
    var todos = document.querySelectorAll("a[onclick],input[onclick],img[onclick],a[href]");
    for (var i = 0; i < todos.length; i++) {
      var q = (todos[i].getAttribute("onclick") || "") +
              " " + (todos[i].getAttribute("href") || "");
      if (/ViewAttachment/i.test(q)) return todos[i];
    }
    return null;
  }

  function entrarAnexos() {
    var b = botonAnexos();
    if (!b || b.disabled) return false;
    var q = (b.getAttribute("onclick") || "") + " " + (b.getAttribute("href") || "");
    var m = /['"]([^'"]*ViewAttachment[^'"]*)['"]/i.exec(q);
    if (m) {
      location.href = new URL(m[1], location.href).href;
      return true;
    }
    // Sin dirección a la vista, se pulsa el clip como lo haría la persona.
    try { b.click(); return true; } catch (e) { return false; }
  }

  if (ES_FICHA) {
    recordarLicitacion();
    siVieneDelRadar(function () {
      var esperas = 0;
      var relojF = setInterval(function () {
        if (entrarAnexos() || ++esperas > 40) clearInterval(relojF);
      }, 500);
    });
  }
  if (ES_ANEXOS) {
    // El listado llega por JavaScript, así que puede tardar en aparecer.
    var intentos = 0;
    var reloj = setInterval(function () {
      if (lupas().length || ++intentos > 40) {
        clearInterval(reloj);
        if (lupas().length) {
          var boton = arrancar();
          // Si se llegó desde el radar, se descarga sin pedir otro clic.
          // La marca caduca a los cinco minutos: si alguien vuelve a esta
          // página más tarde, no debe arrancar sola.
          try {
            chrome.storage.local.get("auto", function (d) {
              var t = d && d.auto;
              if (t && Date.now() - t < VIDA_MARCA && boton) {
                chrome.storage.local.remove("auto");
                boton.click();
              }
            });
          } catch (e) { /* sin arranque automático, queda el botón */ }
        }
      }
    }, 500);
  }
})();
