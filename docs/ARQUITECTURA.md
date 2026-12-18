<!-- Autor: Athan Espinoza — XSIAM Analyst Lab -->
# Arquitectura y método de construcción

Este documento explica cómo está hecho XSIAM Analyst Lab y cómo se construyó, paso a paso, para usarlo como **columna vertebral** al hacer lo mismo con otra certificación (otro producto de Palo Alto, AWS, Azure, Fortinet, CompTIA, etc.).

Autor: **Athan Espinoza**.

---

## 1. Principios de diseño

| Decisión | Por qué |
|---|---|
| **HTML + CSS + JavaScript sin framework ni compilación** | Abre con doble clic desde `file://`. No hay `npm install`, ni servidor, ni versiones que se rompan. Cualquiera puede descargar el ZIP y estudiar. |
| **Datos como archivos `.js`** (`window.X = {...}`) | Los navegadores bloquean `fetch()` de archivos locales desde `file://`. Un `<script src>` sí funciona. |
| **Datos generados por scripts, no editados a mano** | El material fuente (PDF → Markdown, bancos de preguntas, auditorías) se transforma con `tools/`. Si cambia la fuente, se vuelve a generar. |
| **Progreso en `localStorage`** | Sin cuentas ni backend. Se exporta/importa como JSON desde la vista Guía. |
| **IDs estables** | Notas, resaltados y progreso dependen de los id de lecciones, bloques y preguntas. Los generadores nunca cambian un id existente. |
| **Cada pieza tiene una prueba** | `tools/test_console.js` valida todas las guías; `tools/terminos.js` se autocomprueba. Se ejecutan después de cada cambio. |

---

## 2. Estructura de carpetas

```
simulador_v2/
├── index.html              Única página. Contiene las 8 vistas y carga los scripts en orden.
├── css/app.css             Todo el estilo (app + consola simulada + modos de lectura).
├── js/
│   ├── app.js              Navegación, práctica, examen, repaso, estudio, progreso, lector de voz.
│   ├── xql-engine.js       Intérprete XQL (parser + ejecución) sobre arreglos de objetos.
│   ├── mock-data.js        Datasets sintéticos (un incidente completo: "Operación Factura").
│   ├── xql-challenges.js   18 retos del Lab XQL, validados por resultado.
│   ├── glossary.js         Términos que se subrayan con explicación al pasar el mouse.
│   ├── console.js          Simulador de la consola: estado, pantallas, menús, acciones, misiones.
│   ├── console-screens.js  Pantallas tipo formulario (Query Builder, reglas, políticas…).
│   ├── console-guides.js   Guías paso a paso escritas a mano para imágenes del curso.
│   ├── console-guides-xql.js  Guías generadas para imágenes que muestran una consulta XQL.
│   ├── console-hotspots.js Recuadros detectados en las capturas (generado).
│   ├── console-shots.js    Capturas reales que tienen pantalla equivalente.
│   ├── console-tips.js     Leyendas al pasar el mouse por la consola.
│   └── focus-sound.js      Sonido ambiente opcional para concentrarse.
├── data/
│   ├── questions.js        Banco de preguntas (generado por tools/build_bank.js).
│   ├── study.js            Lecciones del curso en HTML (generado por tools/build_study.js).
│   ├── study_img/          Imágenes del material, nombradas por hash (deduplicadas).
│   ├── resumen_esencial.md Resumen por blueprint escrito a mano.
│   ├── cards_extra.json, kc_opciones.txt   Tarjetas y alternativas de autoevaluación (en español).
│   ├── kc_en_porque.json   Alternativas en inglés y el porqué de cada respuesta de las tarjetas.
│   ├── ocr_images.json     Texto transcrito de las imágenes.
│   ├── img_explica.md      Explicación de imágenes por lección.
│   ├── exhibits/, translations/, new/      Imágenes de escenarios, traducciones, preguntas nuevas.
│   └── audit/              Auditorías: dominio, dificultad, duplicados, pantallas vs curso.
├── tools/                  Generadores y pruebas (Node.js, Python, PowerShell).
└── docs/                   Esta documentación y las capturas del README.
```

Orden de carga en `index.html`: primero los datos (`questions.js`, `study.js`), luego el motor XQL y sus datos, luego la consola (`console-shots` → `tips` → `hotspots` → `guides-xql` → `guides` → `screens` → `console.js`) y al final `app.js`, que arranca todo. Cada archivo publica un objeto global (`window.XSIAM_BANK`, `window.XSIAM_STUDY`, `window.CONSOLE`, `window.CONSOLE_GUIDES`…), y los siguientes lo leen.

---

## 3. Modelo de datos

### 3.1 Pregunta (`data/questions.js` → `window.XSIAM_BANK`)

```js
{
  id: "Simulacro_01-Q01",       // estable: el progreso se guarda por id
  source, origin,               // de dónde salió (banco, documentación, importada)
  domain: 6, sub: "6.1",        // dominio y subtema del blueprint oficial
  status,                       // resultado de la auditoría (correcta, corregida, ambigua, inventada)
  difficulty: 1..3,
  qEN, qES,                     // enunciado bilingüe
  exhibit: null | "imagen",     // escenario con captura
  options: [{letter, text}], optionsES: {A: "..."},
  answer: ["A"], choose: 1,     // choose 2/3 = "Choose Two/Three"
  whyES: {A: "Correcta: ...", B: "Incorrecta: ..."},   // por qué cada opción
  expES, ref                    // explicación general y referencia a la documentación
}
```

La explicación por opción (`whyES`) es lo que más enseña: no basta con saber cuál es la correcta, hay que saber por qué las otras no.

### 3.2 Lección (`data/study.js` → `window.XSIAM_STUDY`)

Arreglo de módulos: `{ id, phase, title, domains, blocks: [{ id, level, title, html, text }], qs }`. `qs` son los ids de preguntas asignadas a esa lección (las asigna `tools/assign_questions.js`), para el botón **📖 Estudiar este tema** y para el mini cuestionario de la lección.

### 3.3 Progreso (`localStorage`)

Respuestas por pregunta, cola de repetición espaciada (1, 3, 7, 16, 35 días), exámenes rendidos, notas y resaltados por bloque, secciones marcadas como entendidas, misiones de la consola y ajustes de lectura. Todo se exporta a un JSON desde la vista Guía.

---

## 4. Tuberías de generación (`tools/`)

### 4.1 Material de estudio

```
PDF oficial ─► Markdown (conversión + traducción) ─► tools/build_study.js ─► data/study.js + data/study_img/
                                                     ├── text_clean.js   palabras pegadas, marcadores de página, viñetas
                                                     ├── programa.js     9 secciones / 59 lecciones con el título exacto del curso
                                                     ├── terminos.js     unifica términos con la consola y el examen
                                                     └── assign_questions.js  pregunta → lección (TF-IDF + correcciones a mano)
```

- Las imágenes base64 del Markdown se extraen a `data/study_img/` con nombre = hash, así una misma imagen repetida se guarda una vez y su nombre sirve de clave en todo el proyecto (guías, OCR, explicaciones).
- `tools/ocr_upscale.py` + `tools/ocr_images.ps1` transcriben el texto de las imágenes con el OCR integrado de Windows → `data/ocr_images.json`.
- `tools/img_explica/` ayuda a escribir explicaciones de imágenes por lección (contexto del texto alrededor, mosaicos, cobertura).

### 4.2 Banco de preguntas

```
banco original + preguntas nuevas desde la documentación ─► auditoría ─► tools/build_bank.js ─► data/questions.js
```

- **Auditoría** (`data/audit/`): cada pregunta se revisa contra la documentación oficial. Se registra el dominio correcto, si la clave estaba mal, si era ambigua o si describe funciones inventadas, la dificultad y los duplicados. `tools/audit_report.js` produce `REPORTE_AUDITORIA.md`.
- **Preguntas nuevas**: se escribieron desde la documentación pública para cubrir los subtemas del blueprint con pocas preguntas (`data/new/`).
- Las fuentes del banco original están fuera de este repositorio; `data/questions.js` ya generado es lo que usa la app.

---

## 5. La aplicación (`js/app.js`)

Una sola página con 8 vistas que se muestran u ocultan:

| Vista | Qué hace por dentro |
|---|---|
| Inicio | Precisión ponderada por dominio (pesos del blueprint), recomendación del día, hitos de "Tu ruta". |
| Práctica | Filtra el banco por dominio/subtema/dificultad/origen y aplica un modo (Libre, Rápido 10, Contrarreloj, Supervivencia…). |
| Examen | Muestra 60 preguntas por los pesos del blueprint; temporizador, grilla, marcar para revisar, guardado continuo para retomar. |
| Repaso | Cola de repetición espaciada. |
| Lab XQL | Editor + `xql-engine.js` sobre `mock-data.js`; compara el resultado con el esperado del reto. |
| Consola | Monta `window.CONSOLE` (sección 6). |
| Estudio | Renderiza `XSIAM_STUDY`, lector de voz (Web Speech API), notas, resaltados, tarjetas, glosario, ajustes de lectura. |
| Guía | Reglas del examen, exportar/importar progreso. |

---

## 6. La consola simulada

Es la parte más trabajada: una réplica clicable de Cortex XSIAM, suficiente para practicar los flujos que pregunta el examen.

### 6.1 Estado y pantallas

`console.js` guarda un estado (pantalla actual, caso abierto, pestaña, filtros, formularios) y pinta la pantalla con funciones que devuelven HTML. Los datos (casos, issues, artefactos, usuarios, playbooks, árbol de causalidad) son constantes deterministas: los hashes y PIDs salen de un generador con semilla, así cada captura y cada guía ve los mismos valores.

### 6.2 Interacción declarativa

El HTML lleva atributos, y un único manejador de eventos los interpreta:

| Atributo | Efecto |
|---|---|
| `data-cx="accion\|args"` | Llama a `ACT.accion(args)` (abrir caso, cambiar pestaña, aislar endpoint…). |
| `data-cx-f="ruta"` | Campo de formulario enlazado al estado; emite `set:ruta=valor`. |
| `data-cx-change` | Manejador de cambio para selects y casillas. |
| `data-row="tipo\|id"` | Habilita el menú contextual (clic derecho), construido por `menuHTML(tipo, id)`. |

Cada acción **emite un evento** (`emit('case:214')`, `emit('tab:war')`, `emit('run')`). Las misiones y guías solo escuchan eventos: no saben nada del DOM.

### 6.3 Misiones y guías

Un paso es `[texto, evento, [selectores a resaltar]]`:

```js
['Elige el caso 214. A la derecha aparece su detalle.', 'case:214', ['[data-cx="case|214"]']]
```

- **Misiones** (`console.js`): 15 recorridos completos (investigar un caso, War Room, causalidad, playbook…).
- **Guías de imágenes** (`console-guides.js`): `{ imgs: ['80951d:2', ...], steps | mission, fin }`. `imgs` son los 6 primeros caracteres del hash de la imagen del curso; `:2` significa que esa imagen empieza en el paso 2 y los anteriores se hacen solos.
- **Guías XQL** (`console-guides-xql.js`): para capturas que muestran una consulta, la guía la escribe y la ejecuta con el motor real.
- **Hotspots** (`console-hotspots.js`): `tools/find_frames.py` detecta los recuadros naranjas o amarillos que el curso dibuja sobre sus capturas, para saber qué se debía apretar.
- El botón **Hazlo por mí** recorre los pasos emitiendo los eventos, como demostración.

En Estudio, cada imagen con guía muestra **Practicar esto en el simulador**, que abre la consola en otra pestaña con `?guia=hash`.

### 6.4 Fidelidad con el curso

La consola se compara contra las capturas del curso. Se auditaron 174 imágenes (`data/audit/pantallas_vs_curso.md`): para cada una, qué falta o qué difiere (columnas, menús, nombres de botones, pestañas). Las diferencias se corrigen por tandas temáticas (casos y War Room; causalidad, issues y playbooks; endpoints…), y cada imagen corregida se marca en el mismo archivo.

---

## 7. Pruebas

```
node tools/test_console.js        # todas las guías: imágenes existen, una sola guía por imagen,
                                  # consultas XQL funcionan, pasos de inicio válidos
node tools/terminos.js            # autocomprobación de las correcciones de términos
```

Además, para cada tanda de cambios en la consola, se abrió la app en Chrome sin interfaz (headless, controlado por el protocolo DevTools) y se ejecutó cada guía de punta a punta con **Hazlo por mí**, verificando que llega a "✅ Listo" sin errores de JavaScript. Las capturas de `docs/img/` se tomaron igual, con un perfil limpio.

---

## 8. Accesibilidad

Pensado para dislexia y fatiga visual: fuentes Lexend/OpenDyslexic/Verdana, fondo crema/gris/azul, interlineado y espaciado ajustables, regla de lectura, modo enfoque, lector de voz que respeta títulos y no lee botones, textos cortos y sin mayúsculas sostenidas. Método de estudio basado en práctica de recuperación y práctica espaciada (Dunlosky et al., 2013).

---

## 9. Cómo se construyó (orden real)

1. **Reunir el material**: guía oficial del examen (blueprint con dominios, pesos y subtemas), curso oficial, documentación pública.
2. **Convertir el curso a Markdown** y traducirlo; escribir `text_clean.js` a medida que aparecían errores de conversión.
3. **Banco de preguntas**: partir de simulacros existentes, **auditar cada pregunta contra la documentación** y escribir preguntas nuevas donde el blueprint quedaba descubierto. Se marcó como inventada toda pregunta sobre funciones que no existen.
4. **App de práctica**: práctica, examen y repaso sobre el banco, con pesos del blueprint.
5. **Estudio**: generar `study.js`, mapear lecciones al programa oficial y asignar preguntas a lecciones.
6. **Lab XQL**: un motor XQL mínimo + datos sintéticos de un incidente coherente; retos validados por resultado.
7. **Consola simulada**: primero misiones sobre las pantallas clave; luego guías para cada imagen del curso; luego auditoría de fidelidad y corrección por tandas.
8. **Accesibilidad y lectura**: lector de voz, ajustes, tarjetas, glosario.
9. **Pruebas** después de cada paso.

Gran parte del código, las auditorías y las guías se hicieron iterando con un asistente de IA para programación (Claude Code), revisando cada resultado contra el material oficial. Los agentes en paralelo sirvieron para tareas grandes y repetitivas (auditar cientos de preguntas o imágenes) y cada hallazgo se verificó antes de aplicarlo.

---

## 10. Replicar con otra certificación

### Paso a paso

1. **Copia el repositorio** y cambia nombres visibles en `index.html` y `README.md`.
2. **Blueprint**: reemplaza dominios, pesos y subtemas (los usan Inicio, Práctica y Examen en `js/app.js`). Ajusta número de preguntas y minutos del examen.
3. **Material de estudio**: convierte el curso a Markdown, ajusta `tools/programa.js` (secciones y lecciones con los títulos exactos del curso), `tools/text_clean.js` y `tools/terminos.js` (términos del nuevo producto), y ejecuta `node tools/build_study.js`.
4. **Preguntas**: genera `data/questions.js` con el mismo formato (sección 3.1). Escribe preguntas propias desde la documentación; **no uses dumps**. Ejecuta `tools/assign_questions.js`.
5. **Laboratorio**: si la certificación tiene un lenguaje de consultas (KQL, SPL, SQL…), adapta `xql-engine.js` o reemplázalo, y escribe datos sintéticos de **un incidente coherente** en `mock-data.js`.
6. **Consola**: es la parte específica del producto. Reutiliza el mecanismo (estado + `data-cx` + `emit` + misiones/guías), y reescribe pantallas y datos. Empieza por las 5–10 pantallas que más pregunta el examen.
7. **Guías de imágenes**: corre `tools/find_frames.py` sobre las imágenes del curso, escribe guías con `imgs: ['hash:paso']`, y valida con `tools/test_console.js` (cambia la lista de archivos al inicio si renombras).
8. **Audita fidelidad** pantalla por pantalla contra las capturas y corrige por tandas.
9. **Publica** con un aviso claro: preguntas propias, no afiliado al fabricante, sin PDFs oficiales.

### Lo que se reutiliza tal cual

`app.js` (vistas, práctica, examen, repaso, estudio, lector de voz, progreso), `css/app.css`, `text_clean.js`, `assign_questions.js`, `find_frames.py`, las herramientas de OCR y el mecanismo de guías y misiones de la consola.

### Lecciones aprendidas

- **Auditar el banco antes de estudiar con él.** Muchos simulacros comerciales tienen claves erróneas y funciones inventadas.
- **Explicar cada opción**, no solo la correcta.
- **Usar los mismos nombres que la consola y el examen**; las traducciones literales confunden en el examen en inglés.
- **IDs estables desde el día uno**: cambiarlos borra el progreso guardado de quienes ya estudian.
- **Datos deterministas** en la consola: así una guía o una captura siempre coinciden.
- **Probar cada guía de punta a punta**; una guía que no termina enseña menos que no tenerla.
