<!-- Autor: Athan Espinoza — XSIAM Analyst Lab -->
# XSIAM Analyst Lab: preparación para la certificación PCXA

Una aplicación de estudio para preparar la certificación **Palo Alto Networks Certified XSIAM Analyst (PCXA)**. Incluye un banco de preguntas, simulacros cronometrados, un laboratorio de XQL, el material de estudio con herramientas de lectura y una **consola de Cortex XSIAM simulada** donde se practican, con guía paso a paso, las mismas pantallas que aparecen en el curso.

No necesita instalación, servidor ni internet: se descarga y se abre `index.html` en el navegador.

[![Sponsor](https://img.shields.io/badge/Sponsor-%E2%9D%A4-db61a2?logo=githubsponsors)](https://github.com/sponsors/athomo001)

![Inicio](docs/img/01-inicio.jpg)

> **Aviso importante.** Las preguntas de este repositorio **fueron escritas a partir del material de estudio y la documentación pública** del producto. **No son preguntas reales del examen ni un "dump"**: nadie las copió de un examen. Sirven para practicar los conceptos, no para memorizar respuestas. Este proyecto es independiente y **no está afiliado, patrocinado ni aprobado por Palo Alto Networks**. Cortex, XSIAM, XDR y Palo Alto Networks son marcas de sus respectivos dueños.

---

## Para qué sirve

El examen PCXA pregunta por cosas que se hacen dentro de la consola: abrir un caso, leer una cadena de causalidad, aislar un endpoint, escribir una consulta XQL, crear una regla BIOC. Leer sobre eso no basta, y no todos tienen un tenant de XSIAM para practicar.

Este proyecto junta en un solo lugar:

1. **Practicar preguntas** con explicación, por dominio del blueprint oficial.
2. **Rendir simulacros** con el formato del examen real (60 preguntas, 90 minutos).
3. **Estudiar el material** con herramientas pensadas para dislexia y fatiga visual.
4. **Hacer en una consola simulada** lo que muestran las capturas del curso, guiado paso a paso.

Todo el avance queda guardado en el navegador (localStorage) y se puede exportar o importar como JSON.

## Qué trae

| | |
|---|---|
| **550 preguntas** | En español e inglés, con explicación y referencia. Repartidas por los 6 dominios del blueprint. |
| **8 modos de práctica** | Libre, Rápido 10, Contrarreloj, Supervivencia, Solo difíciles, Escenarios con imágenes, Choose Two y Mis débiles. |
| **Examen simulado** | 60 preguntas ponderadas por dominio, 90 min (+30 ESL), marcar para revisar, se retoma si cierras la ventana. |
| **Repaso espaciado** | Lo que fallas vuelve a los 1, 3, 7, 16 y 35 días. |
| **Lab XQL** | Un motor XQL que corre en el navegador sobre datos sintéticos, con 18 retos de investigación. |
| **Consola simulada** | Casos, issues, causalidad, timeline, War Room, endpoints, Live Terminal, reglas BIOC/IOC, correlaciones, políticas, playbooks y Query Builder. 15 misiones guiadas. |
| **Guías desde las imágenes** | Más de 670 capturas del material de estudio tienen el botón **Practicar esto en el simulador**, que abre la pantalla equivalente con los pasos de esa imagen. |
| **Estudio accesible** | 59 lecciones, resumen esencial por blueprint, lector de voz, notas, resaltados, 365 tarjetas, glosario y ajustes de lectura (OpenDyslexic, Lexend, fondo crema, regla de lectura). |
| **Tu ruta** | Hitos y recomendaciones de qué estudiar hoy según tus resultados. |

## Capturas

**Práctica con explicación**

![Práctica](docs/img/02-practica.jpg)

**Examen simulado**

![Examen](docs/img/10-examen.jpg)

**Lab XQL**

![Lab XQL](docs/img/03-lab-xql.jpg)

**Estudio**

![Estudio](docs/img/04-estudio.jpg)

**Consola simulada: lista de casos, detalle del caso, causalidad y War Room**

![Casos](docs/img/05-consola-casos.jpg)

![Caso](docs/img/06-consola-caso.jpg)

![Causalidad](docs/img/07-consola-causalidad.jpg)

![War Room](docs/img/08-consola-war-room.jpg)

**Guía paso a paso abierta desde una imagen del curso**

![Guía desde imagen](docs/img/09-guia-imagen.jpg)

## Cómo usarlo

1. Descarga el repositorio (botón **Code → Download ZIP**) o clónalo:
   ```
   git clone https://github.com/athomo001/xsiam-preparacion.git
   ```
2. Abre `index.html` con doble clic. Funciona con Chrome, Edge o Firefox, también sin conexión (las fuentes Lexend y OpenDyslexic se descargan solo si hay internet).
3. Empieza por **Inicio**, que te dice qué practicar.

Rutina sugerida:

1. **Práctica**: modo *Rápido 10* o *Libre* filtrando por un dominio.
2. **Estudio**: si dudas en una pregunta, el botón **📖 Estudiar este tema** abre la lección.
3. **Consola**: haz las misiones y las guías de las imágenes de esa lección.
4. **Lab XQL**: resuelve los retos hasta manejar `filter`, `alter`, `comp` y `fields`.
5. **Repaso**: cada día, las preguntas que tocan.
6. **Examen**: simulacros completos hasta mantener más de 75 %.

La guía detallada de cada vista, las herramientas de lectura, el formato de las preguntas, el banco por dominio y las notas de terminología del examen está en **[docs/GUIA_DE_USO.md](docs/GUIA_DE_USO.md)**.

## Cómo está hecho

Es HTML, CSS y JavaScript sin frameworks ni paso de compilación, para que abra con doble clic. Los datos son archivos `.js` que el navegador carga directamente. Los scripts de `tools/` (Node.js y Python) generan esos datos y prueban la consola.

La arquitectura completa y el proceso para construir lo mismo con **otra certificación** están en **[docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)**.

Para comprobar las guías de la consola:

```
node tools/test_console.js
```

## Apoyar el proyecto

Si te sirvió para estudiar o certificarte, puedes apoyar el proyecto en **[GitHub Sponsors](https://github.com/sponsors/athomo001)**. También ayuda reportar errores en preguntas o pantallas en *Issues*.

## Autor

**Athan Espinoza** ([@athomo001](https://github.com/athomo001))
