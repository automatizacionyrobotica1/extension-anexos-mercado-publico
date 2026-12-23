**AVISO — este repositorio ya no es la fuente.** La extension vigente se descarga desde el propio radar, en https://radar.automatizacionyrobotica.cl/extension , donde ademas estan las instrucciones de instalacion paso a paso. Lo que hay aqui quedo congelado y puede estar atrasado: no lo uses para instalar.

# Descarga de anexos — Mercado Público

Extensión de Chrome para quienes trabajan con licitaciones públicas de
Chile. Añade un botón que descarga **todos los anexos de una licitación**,
uno por uno, y los guarda en una carpeta con el código y el nombre de esa
licitación.

Una licitación puede tener diez o más anexos. Bajarlos a mano significa
pulsar diez veces y esperar entre cada una.

**[⤓ Descargar la extensión](radar-anexos-extension.zip)**

De *Automatización y Robótica SpA*.

---

## Cómo instalar

Se instala una sola vez por computador. Toma unos dos minutos y no hay que
saber nada técnico.

---

## 1. Descargar el archivo

En este repositorio, abre la carpeta `extension` y descarga
**`radar-anexos-extension.zip`**.

Para bajarlo: púlsalo, y arriba a la derecha verás un botón de descarga
(una flecha hacia abajo). También sirve el botón **Download raw file**.

## 2. Descomprimirlo

Busca el archivo en tu carpeta de **Descargas** y haz **doble clic**.

Al lado aparecerá una carpeta llamada `radar-anexos-extension`.

> **Esa carpeta es la que se usa. El ZIP ya no sirve para nada.**
> Si intentas cargar el ZIP directamente, Chrome lo rechaza.

Ábrela y comprueba que dentro veas archivos sueltos, entre ellos uno
llamado `manifest.json`. Si en lugar de archivos ves otra carpeta, entra
en ella: esa es la buena.

## 3. Abrir la página de extensiones de Chrome

En la barra de direcciones escribe esto y pulsa Enter:

    chrome://extensions

(También se llega por el menú de los tres puntos ⋮ → Extensiones →
Administrar extensiones.)

## 4. Activar el Modo de desarrollador

Arriba a la **derecha** de esa página hay un interruptor que dice
**Modo de desarrollador**. Actívalo.

Al hacerlo aparecerán tres botones nuevos arriba a la **izquierda**.

## 5. Cargar la carpeta

Pulsa **Cargar descomprimida**. Se abrirá el explorador de archivos.

> Aquí está el error más común: hay que **entrar** en la carpeta
> `radar-anexos-extension`, de modo que se vean los archivos, y entonces
> pulsar **Seleccionar** (o **Abrir**) **sin elegir ningún archivo**.
>
> Chrome necesita la carpeta que contiene el `manifest.json`, no el
> archivo ni la carpeta de más arriba.

Listo. Debe aparecer una tarjeta con el nombre
**Radar de Licitaciones — anexos** y el logo verde de la empresa.

---

# Cómo se usa

1. Abre la licitación y entra a su ficha en Mercado Público.
2. Pulsa el **clip de Anexos**.
3. Arriba de la página aparece una barra azul con el botón
   **⤓ Descargar todos (N)**. Púlsalo.

La barra te va contando el avance: *"Descargando 4 de 11 — ANEXO N°3…"*.

Al terminar, los archivos están en **Descargas**, dentro de una carpeta
con el código y el nombre de la licitación, por ejemplo:

    1754-64-L126 - ADQUISICIÓN E INSTALACIÓN DE EQUIPOS DE AIRE ACONDICIONADO

Son archivos sueltos, no un comprimido.

---

# La primera vez, Chrome preguntará algo

Chrome bloquea las descargas múltiples automáticas hasta que se le
autoriza, una vez por sitio. Aparecerá un aviso en la barra de direcciones
preguntando si permites descargar varios archivos.

**Hay que responder que sí.**

Si no lo haces, baja solo el primer archivo y los demás no aparecen, y
**no sale ningún mensaje de error**. Si te pasa eso, es esto.

---

# Si algo no funciona

| Lo que ves | Qué pasó |
|---|---|
| «Manifest file is missing or unreadable» | Elegiste la carpeta equivocada. Tiene que ser la que contiene `manifest.json`. |
| No aparece «Cargar descomprimida» | Falta activar el Modo de desarrollador. |
| No sale la barra azul | No estás en la página de anexos, o la licitación no tiene anexos publicados. |
| Baja solo un archivo | Chrome bloqueó las descargas múltiples. Mira el aviso en la barra de direcciones. |

---

# Preguntas que suelen hacerse

**¿Esto hace algo raro o se salta alguna protección?**

No. Hace exactamente lo mismo que harías tú a mano: pulsar la lupa de cada
anexo, uno por uno. Usa tu propia sesión y el mismo camino que la página
ofrece a cualquiera. El captcha de «Descargar seleccionados» no interviene,
porque la descarga uno por uno no pasa por ahí.

**¿Recopila datos míos?**

No. No tiene servidores, no envía nada a ninguna parte y solo funciona
dentro de mercadopublico.cl. Lo único que guarda es el código de la última
licitación que abriste, para poder nombrar la carpeta, y eso no sale de tu
computador.

**¿Por qué hay que activar el Modo de desarrollador?**

Porque la extensión no está publicada en la tienda de Chrome. Se instala
directamente desde la carpeta. No implica ningún riesgo: el código está a
la vista en este repositorio y se puede leer entero.

**¿Hay que volver a instalarla cada vez?**

No. Queda puesta. Solo si cambias de computador o reinstalas Chrome.
