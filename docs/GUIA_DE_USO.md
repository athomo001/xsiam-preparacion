# 🚀 XSIAM Analyst Lab (Simulador V2)

Entorno de entrenamiento interactivo y práctico para la certificación oficial **Palo Alto Networks Certified XSIAM Analyst (PCXA)**. 

> 💡 **Ejecución Inmediata:** Funciona de forma 100% autónoma en cualquier navegador sin necesidad de servidores, NodeJS ni bases de datos. Simplemente haz doble clic en [index.html](../index.html).

---

## 🧭 ¿Cómo Estudiar y Practicar con el Simulador V2?

Para maximizar la retención y aprobar el examen en el primer intento, se recomienda seguir esta rutina de estudio diario:

1. **Paso 1: Diagnóstico Inicial (Pestaña "Práctica"):** Comienza en modo *Rápido 10* o *Libre* filtrando por un dominio específico (por ejemplo, *Threat Intel & ASM* o *XQL & Data Analytics*).
2. **Paso 2: Laboratorio Interactivo de XQL (Pestaña "Lab XQL"):** Resuelve los 18 retos forenses de escritura de consultas XQL hasta dominar las etapas `filter`, `alter`, `comp` y `fields`.
3. **Paso 3: Consulta Integrada de Teoría (Pestaña "Estudio"):** Si tienes dudas en una pregunta, presiona el botón **📖 Estudiar este tema** presente en cada ítem para abrir directamente el módulo conceptual correspondiente con buscador integrado.
4. **Paso 4: Fijación de Errores (Pestaña "Repaso"):** Revisa diariamente las preguntas pendientes de repetición espaciada (intervalos de 1, 3, 7, 16 y 35 días) para eliminar debilidades.
5. **Paso 5: Validación Final (Pestaña "Examen"):** Rinde exámenes completos de 60 preguntas cronometradas (90 minutos) hasta mantener un promedio superior al **75%** en el panel de inicio.

---

## 🗂️ Vistas de la Aplicación

| Vista | Utilidad Práctica |
|---|---|
| **📊 Inicio** | Panel de control que calcula tu precisión ponderada contra los 6 dominios del Blueprint oficial. Te muestra recomendaciones inteligentes de qué subtema practicar hoy, tu historial de exámenes y la métrica de calidad del banco. |
| **🎯 Práctica** | **8 Modos de Entrenamiento Especializados:**<br>• **Libre:** Filtra por dominio, subtema, nivel de dificultad, origen de la pregunta y orden (inteligente, aleatorio o secuencial).<br>• **Rápido 10:** Sesión ágil de 10 preguntas para pausas cortas de estudio.<br>• **Contrarreloj:** 20 preguntas en 20 minutos para entrenar velocidad de lectura.<br>• **Supervivencia:** Práctica continua que finaliza con tu primer fallo (registra tu récord personal).<br>• **Solo Difíciles:** Preguntas complejas de análisis forense profundo.<br>• **Escenarios:** Casos prácticos basados en imágenes y capturas de consola (*Exhibits*).<br>• **Choose Two:** Preguntas de selección múltiple estricta de dos o tres opciones.<br>• **Mis Débiles:** Filtro inteligente de los temas donde tu tasa de acierto es menor al 70%. |
| **⏱️ Examen** | Simulación fiel a Pearson VUE: 60 preguntas ponderadas por dominio (19/20/15/14/12/20 %), temporizador de 90 min (+30 min ESL), selección de nivel (Mixto, Suave, Exigente), grilla de navegación, marcador *Flag for Review*, reanudación automática si cierras la ventana y desglose por dominio al finalizar. |
| **🔁 Repaso** | Sistema de **Repetición Espaciada** que programa automáticamente repasos de las preguntas falladas en días clave para garantizar la transferencia a la memoria a largo plazo. |
| **🖱️ Consola** | Réplica simplificada y clicable de Cortex XSIAM (casos, issues, causalidad, línea de tiempo, endpoints, Live Terminal, reglas, políticas, playbooks, Jobs y consultas XQL: Query Builder con formularios, Query Center y Scheduled Queries, que se ejecutan con el motor del Lab; además perfiles, reglas de correlación y datasets) con 15 misiones guiadas y leyendas al pasar el mouse (`js/console-tips.js`). En Estudio, 675 imágenes traen **Practicar esto en el simulador**: se abre en otra pestaña con una guía paso a paso de esa imagen. Código: `js/console.js` y `js/console-screens.js` (formularios). Guías: `js/console-guides.js` (escritas a mano), `js/console-guides-xql.js` (consultas), `js/console-hotspots.js` (recuadros de las capturas, generado con `python tools/find_frames.py`) y `js/console-shots.js` (pantalla parecida). Comprobar: `node tools/test_console.js`. |
| **⚡ Lab XQL** | Motor evaluador XQL en tiempo real con **18 desafíos de investigación forense** (Causalidad, True Negatives, NGFW, XDM, WMI, LOLBins y `comp`), validados por resultado contra datasets sintéticos con pistas de sintaxis y soluciones oficiales. |
| **📖 Estudio** | **⭐ Resumen esencial** alineado 1:1 con el blueprint (empieza aquí) + el programa oficial en 9 secciones y 59 lecciones, cada una con su evaluación, con buscador, lector de voz, notas, resaltados, tarjetas de autoevaluación, glosario y ajustes de lectura para dislexia. Ver detalle abajo. |
| **🛡️ Guía** | Pautas oficiales del examen, resumen de trampas comunes en dumps comerciales y herramientas para **Exportar / Importar** tu progreso en formato JSON. |

---

## 📖 Estudio accesible (dislexia y fatiga visual)

La pestaña **Estudio** está pensada para leer poco de una vez, escuchar y practicar recordando.

**Cómo estudiar (rutina recomendada, 25–30 min):**
1. Abre el **⭐ Resumen esencial**. Lee y escucha **una** sección (botón 🔊 Escuchar).
2. Cierra los ojos y explícala en voz alta. Escribe una **📝 Nota** con tus palabras.
3. Responde el **mini cuestionario** del final del dominio (piensa la respuesta antes de leer las alternativas).
4. Marca la sección **✓ Entendido**. El avance se ve en la barra de cada módulo.
5. Cada día, primero el botón **🃏 Tarjetas**: te muestra las que tocan repasar hoy.

**Herramientas:**
| Herramienta | Para qué sirve |
|---|---|
| ⭐ Resumen esencial | Lo mínimo de cada punto del blueprint (1.1 → 6.8), con frases cortas, trampas del examen y 40 tarjetas. Cubre temas que los módulos largos casi no tratan: Playground, playbook triggers, alert grouping vs data stitching, cold storage, estados del agente, reglas de indicadores, relaciones entre indicadores, Threat Response Center. |
| 🃏 Tarjetas | 365 preguntas con alternativas (las "Knowledge Check" de los módulos oficiales + las del resumen). Repetición espaciada: lo que fallas sale en la próxima ronda; lo que aciertas, en 1, 3, 7, 16 y 35 días. Atajos: 1 a 4 = elegir, Enter = siguiente. Las mismas preguntas salen como mini cuestionario dentro de cada lección. Las alternativas incorrectas están en `data/kc_opciones.txt` (no son oficiales). |
| 🔊 Lector de voz | Hace pausas en títulos, ítems de lista y celdas; no lee botones, respuestas ocultas ni textos en inglés; lee "Settings, Configurations" en vez de "mayor que". Selecciona texto para escuchar solo eso. Si pausas y te mueves por el texto, al reanudar la pantalla vuelve a la frase que se está leyendo; también puedes usar **📍 Ir a donde voy leyendo** o el botón verde flotante que aparece cuando la lectura queda fuera de la pantalla. |
| 📝 Notas y 🖍 resaltados | Nota por sección y resaltados que se guardan. "Mis notas" las reúne todas y permite descargarlas en .md. |
| ⚙️ Ajustes de lectura | Tamaño de letra, interlineado, espacio entre letras, ancho de línea, fondo (crema, gris, azul suave), tipo de letra (Lexend, OpenDyslexic, Verdana), regla de lectura que sigue al mouse y modo enfoque. |
| Glosario | Los términos técnicos (BIOC, CGO, XDM…) se subrayan con puntos: pasa el mouse o tócalos para ver una explicación corta. |
| Imágenes | Clic para ampliar. 47 tienen pie de foto (la frase "La imagen muestra…" del texto) y 214 tienen la transcripción de su texto ("📝 Leer el texto de esta imagen"). |

**Limpieza del material:** los módulos venían de PDF + traducción automática. `tools/text_clean.js` corrige palabras pegadas ("enla", "deCortex"), quita los marcadores `=====PAGE`, convierte viñetas "•" en listas, separa títulos pegados a la primera frase, pasa "Nota:" a recuadros, y unifica términos con el examen (endpoint en vez de "punto final", tenant en vez de "inquilino", playbook en vez de "manual de procedimientos"). Las secciones largas se dividen en secciones cortas navegables.

**Basado en:** guías de estilo para dislexia (fondo crema o pastel, letra sin serifa ≥ 16 px, interlineado ≥ 1,5, líneas cortas, sin cursivas ni MAYÚSCULAS sostenidas) y en las técnicas de estudio con más evidencia: práctica de recuperación (*practice testing*) y práctica espaciada (*distributed practice*) (Dunlosky et al., 2013).

---

## 💾 Tu progreso: retomar y borrar

- **Retomar:** si cierras la pestaña y vuelves a abrir `index.html`, el simulador vuelve a la misma pestaña: en Estudio, a la sección que estabas leyendo; en Práctica, a la misma pregunta con los mismos filtros; en Lab XQL, al mismo desafío con tu borrador; y un simulacro en curso se reanuda. Arriba aparece el aviso "↩ Volviste a donde quedaste", con un botón para ir al Inicio.
- **Dónde se guarda:** en el navegador de cada persona (localStorage). Si compartes el archivo, cada persona tiene su propio progreso. Dos personas que usan el mismo navegador en el mismo equipo comparten el progreso.
- **Concentración al escuchar:** sonido de fondo (ruido rosa, marrón o blanco, `js/focus-sound.js`) y una pausa "¿Sigues ahí?" cada 3 minutos, que permite repetir el tramo si te distrajiste. Ambos se ajustan o apagan en el reproductor.
- **Tu ruta (barra superior):** una barra de progreso con 8 hitos: 🚀 primer paso, ⭐ Resumen esencial, 🃏 60 tarjetas, 🗺️ todos los dominios, ⚡ Lab XQL, 🎯 precisión 75 %, ⏱️ primer simulacro y 🏆 listo para rendir (3 simulacros seguidos ≥ 75 %). Al pasar el mouse sobre un ícono (o llegar a él con Tab) se ve qué hito es, qué hacer y cuánto llevas; con un clic te lleva ahí. Al lograr un hito aparece un aviso 🎉.
- **👤 Mi progreso** (arriba a la derecha, con un punto verde cuando hay algo guardado): muestra lo guardado, permite descargar o cargar un respaldo y **borrar el progreso** eligiendo qué borrar (preguntas y simulacros / estudio / ajustes). Pide confirmar dos veces y, al borrar, la página se recarga en el Inicio con el aviso "🗑 Progreso borrado".

---

## 📝 Formato de las Preguntas

Cada una de las 550 preguntas del banco sigue el estándar de certificación:
* **Enunciado Bilingüe:** Español técnico refinado con el enunciado original en inglés Pearson VUE debajo.
* **Alternativas en Inglés:** Opciones en su formato original de examen, con **globitos flotantes en español** al pasar el cursor (hover) para traducción instantánea.
* **Justificación N2 Exhaustiva:** Al responder, se despliega el "¿Por qué?" de la respuesta correcta y el análisis forense de cada distractor en español.
* **Indicadores Visuales:** Dificultad (● Fácil, ●● Media, ●●● Difícil) y *exhibits* visuales cuando el caso lo amerita.

---

## 📊 Banco de Preguntas Consolidado (550 Ítems)

| Origen | Cantidad | Descripción y Auditoría |
|---|:---:|---|
| **Bancos Originales** | 344 | Depurados y desduplicados (se eliminaron 96 copias repetidas). Auditados frente a la documentación de Palo Alto Networks: 21 claves corregidas, 52 marcadas como inventadas y 24 marcadas fuera del alcance Analyst (Broker VM interna, parsing bajo nivel). |
| **Nuevas de Documentación Oficial** | 183 | Elaboradas estrictamente a partir de los manuales oficiales de Cortex XSIAM (módulos EDU-270c, guías de administración y arquitectura), cubriendo escenarios con diagramas y opciones múltiples. |
| **Importadas Verificadas** | 23 | Ítems únicos de la Muestra FreeExample y del Banco Forense con clave técnica verificada. |

**Distribución de preguntas confiables por dominio:**
* Dominio 1 (Alerting & Detection): **79**
* Dominio 2 (Incident Handling): **84**
* Dominio 3 (Playbooks & SOAR): **62**
* Dominio 4 (XQL & Ingestion): **68**
* Dominio 5 (Endpoint & Cytool): **54**
* Dominio 6 (Threat Intel & ASM): **82**

---

## 🛠️ Herramientas de Mantenimiento de Datos

Para actualizar o regenerar los archivos de la aplicación a partir de los Markdowns del repositorio:

```bash
# Compilar el banco de preguntas combinando originales + auditoría + traducciones + data/new/*.json
node tools/build_bank.js

# Compilar la biblioteca de estudio desde los .md (limpieza + tarjetas + imágenes con pie y transcripción)
# Fuentes: data/resumen_esencial.md (editable a mano) y los módulos de ../01_Modulos_Teoricos
node tools/build_study.js   # después de build_bank.js; secciones en tools/programa.js, lección de cada pregunta en data/audit/lesson_overrides.json
# build_study.js también corrige términos mal traducidos (tools/terminos.js) y agrega "En simple" a cada lección (data/en_simple.md)

# (Opcional) Volver a transcribir las imágenes con el OCR de Windows: ver la cabecera de tools/ocr_images.ps1

# Generar el reporte consolidado de auditoría en data/audit/REPORTE_AUDITORIA.md
node tools/audit_report.js
```

---

## 📌 Notas Importantes para el Examen
1. **Terminología Actualizada:** Las versiones recientes de Cortex XSIAM renombran *alerts* como "issues", *incidents* como "cases" y el *Threat Response Center* como "Emerging Vulnerabilities". El examen oficial Pearson VUE y este simulador utilizan la terminología del Blueprint formal (agosto 2025).
2. **Retorno a la Guía Central:** Para consultar la hoja de ruta general y los archivos fuente en Markdown, revisa el [README principal](../README.md).
