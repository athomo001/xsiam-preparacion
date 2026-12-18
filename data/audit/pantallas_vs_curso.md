# Pantallas del simulador vs imágenes del curso

Revisión del 17-dic-2026: 174 imágenes con botón "Practicar esto en el simulador" que abren una pantalla armada por el simulador (las de captura guiada y las de consulta XQL no entran: esas muestran la imagen real o la consulta). Ordenado por cuántas imágenes de prioridad 1 tiene cada guía.

Prioridad 1: la pantalla no se parece o no deja practicar lo que enseña. 2: faltan partes. 3: detalle menor.

## misión cgo

### 2a87af804d503a · distinta · prioridad 1 · lección m10-l7

> Aquí la cadena es de la nube, en AWS, y no hay programas. Hay una dirección IP, la identidad que actuó, con su triángulo de issue, y el recurso de la nube que tocó. A la izquierda están los datos de esa identidad, como la IP y el país desde donde llamó. Abajo, la tabla con los eventos de la nube.

**Falta:**
- Vista de causalidad de nube: encabezado 'AMAZON | AWS | <cuenta>' y botón 'View Raw Log'
- Panel izquierdo 'Information Overview' con 'Identity Name', 'Identity Sub Type', 'Identity Invoke By Type', 'Caller IP', 'Caller IP ASN', 'Identity Type', 'Identity Invoke By Name', 'Caller IP Geolocation', 'User Agent'
- Gráfico de 3 nodos: IP → identidad (con triángulo de issue) → recurso 'IDENTITY_ACCESS_MANAGE...' con flecha ': SUCCESS'
- Tabla inferior con pestañas 'Issues 1' y 'All Events 36' y columnas 'TIMESTAMP', 'CLOUD PROVIDER', 'PROJECT', 'IDENTITY NAME'
- Menú 'All Events' y controles + / − / centrar

**Distinto:**
- El simulador solo tiene la cadena de procesos de un endpoint (OUTLOOK → WINWORD → powershell → rundll32), sin variante de nube
- No hay panel izquierdo de información; el detalle está abajo

**No se puede practicar:**
- No se puede abrir una vista de causalidad de un issue de nube (AWS) ni ver los datos de la identidad

**Arreglo:** Agregar un issue de nube (p. ej. 'Suspicious AssumeRole', fuente AWS) cuyo 'Open Card' abra la variante cloud: encabezado 'AMAZON | AWS | 058264157785' + 'View Raw Log', panel izquierdo 'Information Overview' con los campos de identidad listados, gráfico IP → identidad (⚠) → recurso con etiqueta ': SUCCESS', y abajo tabla con pestañas 'Issues' / 'All Events' y columnas Timestamp, Cloud Provider, Project, Identity Name.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### 2dbd413fb16f7f · parecida · prioridad 2 · lección m10-l7

> Este es el camino para abrir la Vista de Causalidad. Haces clic derecho sobre el issue, eliges Investigate Causality Chain y luego Open Card in new tab. En ese mismo menú está Open Timeline, que abre la vista de línea de tiempo.

**Falta:**
- Submenú con 4 opciones: 'Open Card in new tab', 'Open Card in same tab', 'Open Timeline in new tab', 'Open Timeline in same tab' (con icono de pestaña nueva)
- Ítems 'Change Assignee', 'Create Case', 'Copy text to clipboard', 'Copy entire row', 'Copy issue URL', 'Show rows with ...', 'Hide rows with ...'
- Filtro 'CGO name != <No Value>' en la barra de filtros, 'Choose View', '+OR'
- Columnas 'ISSUE DOMAIN', 'CATEGORY' y casillas

**Distinto:**
- El submenú de issue tiene solo 'Open Card' y 'Open Timeline' (sin 'in new tab' / 'in same tab'); la variante de 4 opciones solo existe en los resultados de XQL

**No se puede practicar:**
- No se practica elegir abrir la tarjeta en pestaña nueva o en la misma

**Arreglo:** En menuHTML kind 'issue', reemplazar el submenú 'causal' por los 4 ítems 'Open Card in new tab', 'Open Card in same tab', 'Open Timeline in new tab', 'Open Timeline in same tab' (igual que el de 'res'). Completar el resto del menú con los ítems faltantes y permitir el filtro 'CGO name != <No Value>'.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### 46f47ce35d6428 · distinta · prioridad 1 · lección m10-l7

> Es la tabla que aparece debajo del gráfico. Muestra todo lo que hizo el proceso elegido, aquí MpCmdRun.exe. Las pestañas separan sus 53 acciones por tipo: procesos, red, archivos y registro. Cada fila dice cuándo ocurrió, con qué usuario y qué proceso lo hizo. El menú marcado, All Events, sirve para cambiar a otras vistas de la tabla.

**Falta:**
- Encabezado de la tabla con el nombre del proceso (p. ej. 'MpCmdRun.exe') y menú desplegable 'All Events' (recuadro de la imagen)
- Pestañas con conteo: 'All Actions 53', 'Process 3', 'Network 2', 'File 15', 'Registry 1' y flechas para desplazar
- Columnas 'TIMESTAMP', 'USER NAME', 'INITIATED BY', 'INITIATED PID', 'INITIATED TID' con iconos de filtro
- Iconos de exportar, refrescar, '</>' , filtro y ⋮

**Distinto:**
- Bajo el gráfico hay una tabla simple 'Tipo' / 'Qué hizo' con una o dos filas, sin pestañas ni conteos
- No existe el menú 'All Events'

**No se puede practicar:**
- No se puede cambiar de vista con 'All Events' ni filtrar las acciones del proceso por tipo (Process/Network/File/Registry)

**Arreglo:** Reemplazar la tabla 'Tipo / Qué hizo' de la tarjeta por un panel '<proceso>' con desplegable 'All Events' (opciones p. ej. 'All Events', 'Issues', 'Causality Events'), pestañas 'All Actions N', 'Process N', 'Network N', 'File N', 'Registry N' que filtren las filas, y columnas Timestamp, User Name, Initiated By, Initiated PID, Initiated TID, Action Type.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### 8756bbbf74d587 · distinta · prioridad 2 · lección m10-l7

> Es el mismo árbol, pero ahora el recuadro naranja marca la región de ataque. Adentro quedan wscript.exe, que es donde empezó, y los dos procesos que lanzó: powershell.exe y mshta.exe. Afuera quedan winlogon, explorer y notepad++, porque son actividad normal del usuario. Así Cortex sabe qué cerrar sin tumbar todo el equipo.

**Falta:**
- Recuadro naranja que marca la región de ataque alrededor de wscript.exe, powershell.exe y mshta.exe
- Árbol de procesos winlogon.exe → userinit.exe / LogonUI.exe → explorer.exe → notepad++.exe y wscript.exe → powershell.exe (→ conhost.exe) y mshta.exe
- Nodos redondos con etiqueta 'CGO' y número de eventos

**Distinto:**
- El simulador muestra otra cadena (OUTLOOK → WINWORD → powershell → rundll32 → WMIC) en cajas rectangulares, sin marcar qué queda dentro y fuera de la región de ataque

**No se puede practicar:**
- No se puede ver qué procesos quedarían dentro de la remediación y cuáles fuera (actividad normal del usuario)

**Arreglo:** Agregar en la tarjeta de causalidad un recuadro 'región de ataque' que encierre desde el CGO hacia sus hijos y deje fuera a los padres normales (OUTLOOK/explorer). Mejor aún, agregar un segundo equipo con el árbol de la imagen (winlogon → userinit → explorer → notepad++ / wscript → powershell, mshta) y un botón para mostrar u ocultar la región.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### a3a05770d91739 · distinta · prioridad 1 · lección m10-l7

> La tabla está filtrada para mostrar solo los issues cuyo CGO es wscript.exe. Salen cinco, todos de gravedad alta, de categoría malware y detectados por el agente XDR. Que los cinco compartan el mismo CGO es la pista: todos nacieron del mismo proceso.

**Falta:**
- Columna 'CGO NAME' (con filtro activo marcado)
- Chip de filtro 'CGO name Contains wscript.exe'
- Columnas 'DETECTION METHOD' (XDR Agent), 'ISSUE DOMAIN', 'CATEGORY'
- 'Found 5 out of N results'

**Distinto:**
- La tabla no tiene columna CGO name; muestra Source/Host/User/Time/Status

**No se puede practicar:**
- No se puede filtrar los issues por CGO para ver que todos nacieron del mismo proceso

**Arreglo:** Agregar a la tabla de Issues la columna 'CGO Name' (tomada de la cadena: WINWORD.EXE para los de WS-FIN-07) y permitir filtrarla con 'CGO name Contains <valor>' desde la barra de filtros o desde clic derecho → 'Show rows with ...'. Agregar 'Detection Method', 'Issue Domain' y 'Category'.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### b1d5fcf55f6173 · distinta · prioridad 1 · lección m10-l7

> Así se ve la Vista de Causalidad completa. Arriba está el equipo afectado, DC-20365, y el proceso, svchost.exe. A la izquierda, el resumen explica qué pasó: se creó una tarea programada rara, algo que no se había visto en los últimos 30 días. A la derecha está la cadena de procesos, que se lee de izquierda a derecha; el triángulo rojo del final marca dónde saltó el issue.

**Falta:**
- Barra superior: equipo, '● Connected', MAC - IP, proceso, PID, 'Case ID:' y botón 'Actions ▾'
- Panel izquierdo plegable con pestañas 'Information Overview' y 'Forensics Highlights'
- Campos 'Timestamp', 'Issue Name', 'Description', 'Source' (con icono de copiar)
- Controles de zoom + / − / centrar
- Triángulo rojo de issue sobre el nodo

**Distinto:**
- El simulador tiene encabezado 'WS-FIN-07 Issue: ...' con botones 'Open Timeline' e 'Isolate Endpoint' en vez de la barra con 'Actions'
- El resumen del issue no está a la izquierda; abajo hay un panel con Command line/WildFire/Issues
- Los issues se marcan con '⚠ n' en el texto del nodo, no con triángulo rojo

**No se puede practicar:**
- No se puede leer el resumen del issue (Description, Source) a la izquierda mientras se mira la cadena

**Arreglo:** Rediseñar la tarjeta: barra superior '<host> | ● Connected | <MAC - IP> | <proceso> | <PID> | Case ID: <id>' con botón 'Actions ▾' (Isolate Endpoint, Open Timeline dentro); panel izquierdo con pestañas 'Information Overview' (Timestamp, Issue Name, Description, Source del issue) y 'Forensics Highlights'; gráfico a la derecha con triángulo rojo en los nodos con issue y controles + / − / centrar.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### c5da9bab861fab · distinta · prioridad 2 · lección m10-l7

> Es un árbol de procesos; se lee de izquierda a derecha, del padre al hijo. Winlogon.exe abre la sesión, de ahí sale userinit.exe y luego explorer.exe, que es el escritorio de Windows. Desde explorer se abrieron notepad++, que es normal, y wscript.exe. Wscript lanzó powershell.exe y mshta.exe. Todavía no está marcado qué parte es el ataque; eso viene en la imagen siguiente.

**Falta:**
- Árbol winlogon.exe → userinit.exe y LogonUI.exe → explorer.exe → notepad++.exe y wscript.exe → powershell.exe → conhost.exe y mshta.exe
- Nodos circulares con etiqueta 'CGO' y conteo de eventos (4, 1, 32, 2)
- Ramas que se abren hacia varios hijos desde explorer.exe

**Distinto:**
- El simulador muestra una sola cadena de WS-FIN-07 (OUTLOOK → WINWORD → powershell → rundll32 → rundll32/WMIC) en cajas rectangulares

**Arreglo:** Agregar un equipo/issue cuya cadena sea la de la imagen (winlogon → userinit/LogonUI → explorer → notepad++ / wscript → powershell → conhost, mshta) para que la imagen siguiente (región de ataque) se pueda practicar en el mismo árbol. Dibujar los nodos como círculos con número de eventos y la etiqueta 'CGO'.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### cab03bec3af879 · distinta · prioridad 1 · lección m10-l7

> Al hacer clic en el último nodo, el de la derecha, el panel de la izquierda muestra sus datos: ruta, hashes, usuario, firma y línea de comandos. Aquí es svchost.exe, firmado por Microsoft y benigno para WildFire. Ojo: el texto del curso dice panel derecho, pero en esta captura aparece a la izquierda.

**Falta:**
- Panel izquierdo 'Information Overview' → 'PROCESS DETAILS' con botón copiar
- Campos 'Path', 'Parent Pid', 'Md5', 'Running Time', 'Wildfire Score', 'Sha256', 'Username', 'Signature', 'Cmd', 'Autofocus Tags', 'Pid'
- Avisos al pie del gráfico ('The last file write on svchost.exe has been performed by another process', 'Excluding events svchost.exe executed on behalf of processes in this causality triggered by RPC')

**Distinto:**
- Al hacer clic en un nodo el detalle aparece abajo y solo tiene 'Command line', 'WildFire', 'Issues' y una explicación en español

**No se puede practicar:**
- No se pueden revisar hashes, usuario, firma ni PID del proceso elegido

**Arreglo:** Al hacer clic en un nodo, llenar el panel izquierdo 'Information Overview' con 'PROCESS DETAILS': Path, Parent Pid, Md5, Running Time, Wildfire Score, Sha256, Username, Signature (p. ej. 'Signed by Microsoft Corporation'), Cmd, Autofocus Tags, Pid. Agregar esos datos a cada nodo de CHAINS.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### cb5cf297d0a7ff · parecida · prioridad 2 · lección m10-l1

> Es el menú de clic derecho. En Investigate Causality Chain eliges cómo abrir la investigación: la tarjeta, que es la vista de causalidad, en otra pestaña o en la misma. Open Timeline aparece en gris, o sea que aquí no está disponible.

**Falta:**
- Opciones 'Open Card in new tab', 'Open Card in same tab', 'Open Timeline in new tab' (esta última en gris)
- Ítems 'Change Assignee' y 'Retrieve Additional Data'

**Distinto:**
- El submenú tiene solo 'Open Card' y 'Open Timeline'
- Cuando el issue no tiene cadena el simulador desactiva todo el submenú; no hay caso donde solo 'Open Timeline' quede en gris

**No se puede practicar:**
- No se practica que Open Timeline puede no estar disponible mientras la tarjeta sí

**Arreglo:** Usar en el menú de issue los ítems 'Open Card in new tab', 'Open Card in same tab', 'Open Timeline in new tab', 'Open Timeline in same tab', y desactivar solo los de Timeline para issues sin eventos de línea de tiempo (p. ej. un issue de nube o de análisis). Agregar 'Change Assignee' y 'Retrieve Additional Data'.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### e25fe707991eb5 · distinta · prioridad 1 · lección m10-l7

> Es la misma pantalla, pero ahora el recuadro marca la tabla de abajo. Muestra los eventos del nodo elegido, svchost.exe, separados en pestañas de procesos, archivos y llamadas RPC. El gráfico te dice quién fue; la tabla te dice qué hizo, paso a paso.

**Falta:**
- Tabla inferior marcada en la imagen: encabezado 'svchost.exe' + 'All Events ▾'
- Pestañas 'All Actions 3.6K', 'Process 1.1K', 'File 168', 'RPC Calls 2.3K'
- Columnas 'TIMESTAMP', 'USER NAME', 'INITIATED BY', 'INITIATED PID', 'INITIATED TID', 'ACTION...'
- Iconos de exportar, refrescar, '</>', filtro, ⋮
- Panel izquierdo 'PROCESS DETAILS'

**Distinto:**
- Bajo el gráfico hay una tabla 'Tipo' / 'Qué hizo' con una fila, sin pestañas por tipo de evento

**No se puede practicar:**
- No se puede ver qué hizo el nodo paso a paso separado por procesos, archivos y RPC

**Arreglo:** Mismo cambio que 46f47ce35d6428: tabla de eventos del nodo elegido con desplegable 'All Events', pestañas por tipo con conteo ('All Actions', 'Process', 'File', 'Network', 'Registry', 'RPC Calls') y columnas Timestamp, User Name, Initiated By, Initiated PID, Initiated TID, Action Type; se actualiza al hacer clic en otro nodo.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### e7dd96a58a0219 · parecida · prioridad 2 · lección m10-l7

> Fíjate en el punto de la primera columna de la fila marcada: es verde. Eso significa que el issue está unido a sus registros, así que puedes abrir su tarjeta y ver la cadena completa.

**Falta:**
- Chip de filtro 'CGO name != <No Value>' con 'Choose View', '+OR', papelera, guardar, ⋮
- Columnas 'ISSUE DOMAIN' y casillas de selección
- Icono de documento junto al punto en algunas filas

**Distinto:**
- El punto verde/gris existe, pero no hay forma de saber qué significa (no tiene tooltip ni el simulador lo usa en la misión)

**No se puede practicar:**
- No se puede filtrar 'CGO name != <No Value>' para quedarse con los issues unidos (stitched)

**Arreglo:** Agregar tooltip al punto de la primera columna ('Verde: el issue está unido a sus registros; puedes abrir su tarjeta') y permitir el filtro 'CGO name != <No Value>' en la barra de filtros, con la columna 'CGO Name'.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

## guía schema

### 05bd447ccb730c · distinta · prioridad 1 · lección m8-l2

> Es la pestaña Schema, el índice de lo que puedes consultar. Xdr_data tiene 976 campos, cada uno con su tipo y qué significa. Búscalos aquí cuando no sepas cómo se llama uno.

**Falta:**
- Encabezado "Schema" con contador "Found 976 results"
- Tabla con columnas DATASET, FIELD NAME, TYPE, IS ARRAY, DESCRIPTION
- Ícono de filtro (embudo) en cada encabezado de columna
- Botón de filtro redondo y menú ⋮ arriba a la derecha de la tabla
- Selector de tiempo con botones 24H / 7D / 1M / Custom
- Nombre de la consulta "XQL-QUERY-xxxxx" sobre el editor

**Distinto:**
- El simulador muestra una lista de datasets plegables (xdr_data, panw_ngfw_traffic_raw...) con una descripción en español; al abrir uno solo salen botones con nombres de campo, sin tipo, sin Is Array ni descripción
- "Translate to XQL BETA" es un botón y no un interruptor (toggle)
- Time frame es un desplegable "Last 24H" y no los botones 24H/7D/1M/Custom

**No se puede practicar:**
- Ver cuántos campos tiene el schema (Found N results)
- Leer el tipo y la descripción de cada campo para saber cómo se llama el que buscas

**Arreglo:** Reemplazar el contenido de la pestaña Schema por una tabla plana: título "Schema" + "Found N results", columnas DATASET | FIELD NAME | TYPE | IS ARRAY | DESCRIPTION, una fila por campo de cada dataset (p. ej. xdr_data | _time | datetime | no | System field: Data entry's timestamp...; xdr_data | dfe_labels | string | yes | Story label; xdr_data | story_id | string | no | ID of the story). Cada encabezado con su embudo de filtro. Mantener que al hacer clic en el nombre del campo se escriba en el editor. Opcional: cambiar Time frame a botones 24H/7D/1M/Custom y Translate to XQL a interruptor.

- [ ] arreglado

### 6110438d06e887 · distinta · prioridad 1 · lección m8-l6

> Es la pestaña Schema, siempre con las mismas cinco columnas: dataset, nombre, tipo, si es lista y descripción.

**Falta:**
- Encabezado "Schema" con "Found 821 results"
- Columnas DATASET, FIELD NAME, TYPE, IS ARRAY, DESCRIPTION
- Embudo de filtro en DATASET, FIELD NAME, TYPE, IS ARRAY

**Distinto:**
- En el simulador Schema es una lista de datasets plegables con chips de nombres de campo; no existen las cinco columnas que la imagen enseña

**No se puede practicar:**
- Reconocer las cinco columnas fijas del Schema

**Arreglo:** Construir la tabla de Schema con exactamente las cinco columnas DATASET, FIELD NAME, TYPE, IS ARRAY, DESCRIPTION y el contador "Found N results" (la misma tabla del fix de 05bd447ccb730c).

- [ ] arreglado

### 83456c7ecf8232 · distinta · prioridad 1 · lección m8-l6

> Los carteles marcan dos cosas: los siete tipos de datos que existen y la columna Is Array, que dice si un campo guarda una lista. Dfe_labels, por ejemplo, es texto, pero puede tener varios.

**Falta:**
- Columna IS ARRAY con valores yes/no (marcada con recuadro)
- Columna TYPE con su embudo
- Panel de filtro de TYPE: caja "Search", casilla "Select All" y casillas boolean, datetime, enum, float, int, json, string
- Encabezado "Schema" con "Found 821 results"

**Distinto:**
- El simulador no muestra el tipo de ningún campo ni si es lista; solo chips con el nombre

**No se puede practicar:**
- Abrir el filtro de la columna TYPE y ver los siete tipos de datos
- Ver que dfe_labels es string pero IS ARRAY = yes

**Arreglo:** En la tabla de Schema, poner la columna IS ARRAY (yes/no) y hacer que el embudo de TYPE abra un panel lateral con "Search", "Select All" y las casillas boolean, datetime, enum, float, int, json, string; al marcar una, filtrar las filas y actualizar el contador a "Found X out of Y results". Incluir dfe_labels (string, yes) en los datos de ejemplo.

- [ ] arreglado

### cf1a537d4f8432 · distinta · prioridad 1 · lección m8-l6

> Es la misma tabla, con el filtro de la columna Type abierto a la derecha. Sirve para ver solo los campos de un tipo, por ejemplo los enum.

**Falta:**
- Panel de filtro de la columna Type abierto a la derecha: "Search", "Select All", boolean, datetime, enum, float, int, json, string
- Tabla DATASET / FIELD NAME / TYPE / IS ARRAY / DESCRIPTION

**Distinto:**
- No hay forma de filtrar campos por tipo en el simulador

**No se puede practicar:**
- Filtrar el Schema para ver solo los campos de un tipo (p. ej. enum)

**Arreglo:** Igual que 83456c7ecf8232: embudo en TYPE que abre el panel de casillas con los siete tipos y filtra la tabla; mostrar "Found X out of Y results" al filtrar.

- [ ] arreglado

### eee748b133c590 · distinta · prioridad 1 · lección m8-l5

> Arriba, Schema filtrado por tipo: 61 de los 821 campos son JSON. Abajo, uno abierto por dentro: la tarjeta de red, con su dirección MAC y su IP.

**Falta:**
- Contador filtrado "Found 61 out of 821 results"
- Embudo de TYPE marcado (relleno) cuando hay filtro activo
- Filas de campos json: ssl_data, http_data, login_data, action_location, dst_action_location, action_as_data, dst_action_as_data con IS ARRAY yes/no
- Ventana "Expanded View" con botones "JSON VIEW" y "TREE VIEW", lupa de búsqueda y el JSON numerado por línea (contenido de agent_interface_map: mac, ipv4, ipv6)

**Distinto:**
- El simulador no tiene filtro por tipo ni una ventana para ver por dentro un valor JSON

**No se puede practicar:**
- Filtrar Schema por json y ver cuántos quedan
- Abrir un valor JSON (desde los resultados) en Expanded View y alternar JSON VIEW / TREE VIEW

**Arreglo:** Además de la tabla y filtro de Schema, agregar en Query Results que al hacer clic en una celda de tipo json (p. ej. agent_interface_map) se abra un modal "Expanded View" con botón cerrar X, interruptor "JSON VIEW" / "TREE VIEW", lupa, y el JSON con números de línea; TREE VIEW muestra el mismo contenido como árbol plegable.

- [ ] arreglado

## guía ejecutarjob

### 7557fbc1ab2aec · distinta · prioridad 1 · lección m11-l4

> Es la página de Jobs, las tareas programadas. Los globos marcan dos zonas: arriba, cuántos hay en cada estado; debajo, los botones de acción. Aquí hay uno solo, que se activa por tiempo y su última ejecución terminó con error.

**Falta:**
- Contadores RUNNING, WAITING, ERROR, DISABLED, TIME TRIGGERED, EVENT TRIGGERED
- Barra de botones de acción: Edit, Run now, Disable, Enable, Pause, Resume, Abort, Delete (gris sin selección)
- Buscador "Search in table..."
- Columnas JOB STATUS, LAST RUN STATUS, LAST RUN, NEXT RUN, DESCRIPTION y casilla por fila
- Botones "Hide Chart Panel", selector "10m", filtro y cambio de vista arriba a la derecha
- Ícono de engranaje (columnas)

**Distinto:**
- Columnas del simulador: Name, Trigger, Cuándo, Playbook, Ejecuciones; en la imagen: NAME, JOB STATUS, LAST RUN STAT..., LAST RUN, NEXT RUN, DESCRIPTION, PLAYBOOK
- "Run now" está como botón en cada fila; en la imagen está en la barra de acciones y requiere marcar el job
- El job del simulador no tiene estado ni error en su última ejecución

**No se puede practicar:**
- Marcar un job y que se activen los botones de acción
- Ver cuántos jobs hay en cada estado

**Arreglo:** Rehacer la pantalla Jobs: arriba "Jobs" con "10m", "Hide Chart Panel", "+ New Job", filtro y botón de vista detallada; buscador "Search in table..."; 6 tarjetas contadoras (RUNNING, WAITING, ERROR, DISABLED, TIME TRIGGERED, EVENT TRIGGERED) calculadas desde S.jobs; barra Edit / Run now / Disable / Enable / Pause / Resume / Abort / Delete deshabilitada hasta marcar una casilla; tabla con casilla, NAME, JOB STATUS (Idle/Running/Paused/Disabled), LAST RUN STATUS (Error/Success con ícono), LAST RUN, NEXT RUN, DESCRIPTION, PLAYBOOK. Agregar un job de ejemplo en Error. Cambiar la guía: marcar la casilla y luego Run now en la barra.

- [ ] arreglado

### 2db2f083d4da95 · distinta · prioridad 1 · lección m11-l4

> El recuadro marca los contadores: en ejecución, en espera, con error, desactivados, por tiempo y por evento. Arriba están el botón para ocultarlos y el ícono que cambia a la vista detallada.

**Falta:**
- Las 6 tarjetas contadoras: RUNNING, WAITING, ERROR, DISABLED, TIME TRIGGERED, EVENT TRIGGERED
- Botón "Hide Chart Panel" (recuadro)
- Ícono de cambiar a vista detallada (recuadro, arriba a la derecha)

**Distinto:**
- El simulador no tiene panel de contadores ni forma de ocultarlo

**No se puede practicar:**
- Apretar Hide Chart Panel oculta los contadores y cambia a "Show Chart Panel"
- Apretar el ícono de vista detallada cambia a la vista lista + detalle

**Arreglo:** Agregar el panel de contadores en Jobs y el botón "Hide Chart Panel" que lo oculta/muestra (texto alterna con "Show Chart Panel"). Agregar el ícono de vista detallada que cambia a la vista de la imagen 9cea72af030fd9.

- [ ] arreglado

### 7e0aa9a52c722d · distinta · prioridad 1 · lección m11-l4

> El recuadro marca las acciones: editar, ejecutar ahora, desactivar, activar, pausar, reanudar, cancelar y eliminar. Están en gris porque no hay ningún job marcado; primero tienes que elegir uno.

**Falta:**
- Barra de acciones Edit, Run now, Disable, Enable, Pause, Resume, Abort, Delete
- Estado gris de los botones cuando no hay job marcado
- Casillas de selección en la tabla
- Engranaje a la derecha de la barra

**Distinto:**
- En el simulador "Run now" está siempre activo dentro de la fila; no se practica que primero hay que elegir un job

**No se puede practicar:**
- Los botones están deshabilitados hasta marcar un job; luego Pause/Resume/Disable/Enable/Abort/Delete cambian el estado del job

**Arreglo:** Barra de 8 botones sobre la tabla, deshabilitados sin selección. Al marcar la casilla de un job se habilitan los que aplican al estado (p. ej. Resume solo si está Paused, Enable solo si está Disabled). Cada uno cambia JOB STATUS y los contadores; Delete pide confirmación; Run now suma una ejecución y pone LAST RUN.

- [ ] arreglado

### 1932c8e60b3426 · distinta · prioridad 1 · lección m11-l4

> Ahora el recuadro marca la tabla. Las columnas importantes son dos: Job Status, qué hace ahora, que es Idle, inactivo; y Last Run Status, cómo le fue la última vez, que es Error. La última dice qué playbook ejecuta.

**Falta:**
- Columna JOB STATUS (Idle)
- Columna LAST RUN STATUS (Error con triángulo rojo)
- Columnas LAST RUN (fecha en enlace azul), NEXT RUN, DESCRIPTION
- Casilla de selección por fila y en el encabezado

**Distinto:**
- Columnas del simulador: Name, Trigger, Cuándo, Playbook, Ejecuciones
- PLAYBOOK es la última columna en la imagen; en el simulador va al medio

**No se puede practicar:**
- Distinguir Job Status (qué hace ahora) de Last Run Status (cómo le fue la última vez)

**Arreglo:** Cambiar las columnas de la tabla Jobs a: casilla, NAME, JOB STATUS, LAST RUN STATUS, LAST RUN, NEXT RUN, DESCRIPTION, PLAYBOOK. Incluir un job "Trigger after TOR login" con JOB STATUS Idle y LAST RUN STATUS Error. Ajustar el texto del paso 2 de la guía para señalar esas dos columnas.

- [ ] arreglado

### 9cea72af030fd9 · distinta · prioridad 1 · lección m11-l4

> Es la vista detallada. A la izquierda, la lista de jobs; a la derecha, el elegido, con cada una de sus ejecuciones. Entra aquí cuando algo falló y quieres saber cuándo.

**Falta:**
- Vista detallada: lista de jobs a la izquierda con "Sort by ID" y "Showing jobs 1 to 1 out of 1"
- Panel del job elegido: nombre con "(ID#...)", botones Pause, Enable, Run now, Abort, lápiz (editar) y papelera
- Datos: Last Run status, Playbook, Last Run, Next Run, Trigger
- Sección "Job Runs" con enlace "Open Job Runs table" y tabla RUN ID, LAST RUN STATUS, CREATED, CLOSED
- Botón "Show Chart Panel"

**No se puede practicar:**
- Cambiar a la vista detallada, elegir un job y ver cada ejecución para saber cuándo falló

**Arreglo:** Agregar una vista detallada de Jobs (se abre con el ícono de vista arriba a la derecha o con clic en un job): columna izquierda con la lista de jobs (nombre, estado, fecha) y a la derecha el detalle del job seleccionado con botones Pause / Enable / Run now / Abort / editar / borrar, la fila Last Run status · Playbook · Last Run · Next Run · Trigger, y la tabla "Job Runs" (RUN ID en enlace, LAST RUN STATUS, CREATED, CLOSED). Cada Run now agrega una fila.

- [ ] arreglado

## pantalla parecida: endpoints

### 04d990efad3d04 · distinta · prioridad 1 · lección m9-l1

> Es Endpoint Data: solo para mirar. Ves el activo, su riesgo, sus casos, su política y sus registros. Nada de esto cambia el equipo.

**Falta:**
- Submenú 'Endpoint Data' en el menú del equipo, con: 'Open Asset View ›', 'Open Host Risk View ›', 'View Cases ›', 'View Endpoint Policy', 'View Actions', 'View Endpoint Logs'
- Opciones comunes del menú de fila: 'Copy text to clipboard', 'Copy entire row', 'Show rows with 'Server'', 'Hide rows with 'Server''
- Barra de filtro: chip 'Endpoint Status = Connected, Disconnected', botón '+OR', papelera, disquete (guardar) y 'Revert'
- Columna de casillas de selección y texto 'Found 13 out of 18 results, 1 Selected (Clear Selection)'
- Icono de embudo en cada encabezado de columna (negro en ENDPOINT STATUS = filtro activo)

**Distinto:**
- Columnas: la imagen muestra ENDPOINT TYPE, ENDPOINT STATUS, OPERATING SYSTEM, AGENT VERSION (en mayúsculas, con icono de tipo y de SO); el simulador muestra Name, Type, Endpoint Status, Operational Status, OS, Agent, Group
- El menú del simulador solo tiene 'Endpoint Control' y 'Security Operations'; falta el tercer grupo 'Endpoint Data'
- En la imagen el menú se abre con clic derecho sobre la fila seleccionada; en el simulador, con el botón ⋮

**No se puede practicar:**
- Abrir clic derecho > Endpoint Data y ver las 6 vistas de solo lectura
- Comprobar que ninguna opción de Endpoint Data cambia el equipo

**Arreglo:** En menuHTML (console.js, rama del equipo) agregar sub('data','Endpoint Data',[...]) con 'Open Asset View', 'Open Host Risk View', 'View Cases', 'View Endpoint Policy', 'View Actions' (lleva a Action Center filtrado por el equipo), 'View Endpoint Logs' (abre Query Builder con dataset=xdr_data | filter agent_hostname=...), más el bloque común '<hr> Copy text to clipboard / Copy entire row / Show rows with '…' / Hide rows with '…''. Convertir la tabla All Endpoints al componente grid() con barra de filtro (chip 'Endpoint Status = Connected, Disconnected', '+OR', papelera, disquete, 'Revert'), casillas, 'Found X out of Y results, 1 Selected (Clear Selection)' y columnas ENDPOINT TYPE, ENDPOINT STATUS, OPERATING SYSTEM, AGENT VERSION con embudo.

- [x] arreglado (tanda 3: Endpoints y respuesta)

### 0c26ac0ba17b5c · distinta · prioridad 1 · lección m9-l1

> Es Endpoint Control: todo lo que administra el agente, como actualizarlo, cambiar el alias o desinstalarlo.

**Falta:**
- En el submenú 'Endpoint Control': 'Open in interactive mode', 'Change Endpoint Alias', 'Collect Detailed Host Firewall Logs', 'Set Agent Proxy', 'Uninstall Agent', 'Delete Endpoint', 'Disable Capabilities'
- Submenú 'Endpoint Data' y opciones comunes 'Copy text to clipboard', 'Copy entire row', 'Show rows with…', 'Hide rows with…'
- Barra de filtro con chip 'Endpoint Status = Connected, Disconnected', '+OR', papelera, disquete, 'Revert'; casillas; 'Clear Selection'

**Distinto:**
- Endpoint Control del simulador tiene solo 3 opciones (Perform Heartbeat, Upgrade Agent Version, Retrieve Support File); la imagen tiene 10
- Columnas distintas (ver imagen: ENDPOINT TYPE, ENDPOINT STATUS, OPERATING SYSTEM, AGENT VERSION)
- Menú por ⋮ en vez de clic derecho sobre la fila

**No se puede practicar:**
- Cambiar el alias de un equipo (Change Endpoint Alias) y verlo en la tabla
- Desinstalar el agente o borrar el endpoint y ver el efecto

**Arreglo:** Completar sub('control','Endpoint Control') con las 10 opciones en este orden: 'Open in interactive mode', 'Perform Heartbeat', 'Change Endpoint Alias' (diálogo con campo Alias que actualiza la fila), 'Upgrade Agent Version', 'Retrieve Support File', 'Collect Detailed Host Firewall Logs', 'Set Agent Proxy', 'Uninstall Agent' (estado pasa a Uninstalled), 'Delete Endpoint' (confirmación y quita la fila), 'Disable Capabilities'; cada una registra una entrada en Action Center vía remote(). Aplicar además los cambios comunes de la tabla All Endpoints (barra de filtro, casillas, columnas, Endpoint Data, opciones de copia).

- [x] arreglado (tanda 3: Endpoints y respuesta)

### 7055973e5f89af · distinta · prioridad 1 · lección m4-l3

> Los carteles explican los iconos de arriba: la llave es para tokens y contraseñas, la hoja con flecha exporta a un archivo y las flechas en círculo actualizan. Los tres puntos sirven para elegir columnas.

**Falta:**
- Iconos arriba a la derecha: llave 'Tokens and Passwords', 'Export to file', 'Refresh', embudo con contador (1) y ⋮ (elegir columnas)
- Barra de filtro 'Endpoint Status = Connected, Disconnected', '+OR', papelera, disquete, 'Revert'
- Columnas ENDPOINT NAME (con etiqueta 'PRO' y flechas de orden), IP ADDRESS (con '+ 1 More'), IPV6 ADDRESS
- Iconos de acción rápida al pasar el mouse por la fila

**Distinto:**
- Columnas y nombres distintos (Name, Type, Operational Status, Group vs ENDPOINT TYPE, AGENT VERSION, OPERATING SYSTEM, ENDPOINT NAME, ENDPOINT STATUS, IP ADDRESS, IPV6 ADDRESS)

**No se puede practicar:**
- Exportar la tabla a archivo
- Refrescar la tabla
- Elegir columnas desde ⋮
- Ver/generar tokens y contraseñas

**Arreglo:** En la cabecera de All Endpoints agregar a la derecha botones con tooltip: 'Tokens and Passwords' (diálogo con token de desinstalación), 'Export to file' (descarga CSV de las filas visibles), 'Refresh' (re-render + toast), indicador de filtros activos con número, y ⋮ 'Column manager' con casillas para mostrar/ocultar columnas (incluir IP ADDRESS, IPV6 ADDRESS, ENDPOINT ALIAS, USER). Agregar la barra de filtro y columnas en mayúsculas con embudo.

- [x] arreglado (tanda 3: Endpoints y respuesta)

### 8516086129e432 · distinta · prioridad 1 · lección m4-l3

> Explica los filtros. Arriba modificas la condición y la guardas. Las flechas del título ordenan. El icono negro en una columna indica que ahí hay un filtro activo: si te faltan equipos en la lista, mira eso primero.

**Falta:**
- Chip de filtro editable 'Endpoint Status = Connected, Disconnected' (Modify filter condition)
- Botones '+OR', papelera, disquete 'Save filter' y 'Revert'
- Flechas de orden '↓↑' en encabezados (Click arrows to sort endpoints)
- Icono de embudo por columna; negro/relleno cuando hay filtro activo en ese campo, clic para cambiarlo
- Casillas, '2 Selected (Clear Selection)' y barra de selección arriba a la derecha ('× | 2 selected' con iconos)

**Distinto:**
- La tabla del simulador no tiene filtros, ni orden, ni selección múltiple; muestra 'Found 10 results' fijo

**No se puede practicar:**
- Modificar la condición del filtro y guardarlo
- Ordenar por columna con las flechas
- Ver que un filtro activo oculta equipos (por ej. los Lost/Uninstalled) y que el embudo negro lo indica
- Seleccionar varias filas

**Arreglo:** Usar para All Endpoints el mismo grid() con filtros que ya existe en console.js (S.flt, chips), agregando: filtro inicial 'Endpoint Status = Connected, Disconnected' que deja fuera Lost/Uninstalled (Found 7 out of 10 results), editor del chip al hacer clic, '+OR', papelera, disquete 'Save filter', 'Revert'; embudo en cada encabezado que abre el filtro de esa columna y se pinta negro si está activo; flechas ↓↑ que ordenan; casillas de selección con contador 'N Selected (Clear Selection)'.

- [x] arreglado (tanda 3: Endpoints y respuesta)

## pantalla parecida: cases

### 172135309a4549 · distinta · prioridad 1 · lección m10-l1

> Es la tabla de casos con la columna Tags marcada. Cada etiqueta empieza con una sigla que dice de qué tipo es, por ejemplo DS para la fuente de datos. El texto más uno o más nueve indica que hay más etiquetas que no caben. Sirven para filtrar casos.

**Falta:**
- Vista de tabla de Cases con 'Found 12 out of 44 results'
- Botón '+ New Case'
- Selector '*All Cases' y barra de filtros (Last Updated = ..., Status != Resolved) con botones +OR, borrar, guardar, reiniciar
- Columnas: TAGS, CASE DOMAIN, STATUS, LAST UPDATED, SEVERITY
- Etiquetas con sigla (DS PANW/XDR Agent, EG Dynamic-Analyst..., ET Analyst-1) y '+1 More' / '+9 More'
- Estrella y checkbox por fila

**Distinto:**
- El simulador abre en la vista dividida lista+detalle, sin tabla ni columna Tags

**No se puede practicar:**
- Ver/filtrar casos por etiqueta
- Desplegar '+N More' para ver todas las etiquetas

**Arreglo:** Crear la vista de tabla de Cases (ver también a2e56650500ad6) con columna 'TAGS' que muestre chips 'SIGLA | valor' (DS = data source, EG = endpoint group, ET = etiqueta) y un enlace '+N More' que despliegue el resto; clic en un chip agrega el filtro 'Tags = ...' a la barra de filtros.

- [x] arreglado (tanda 1: Casos y War Room)

### 4fc366ab201d63 · distinta · prioridad 1 · lección m10-l2

> Con clic derecho y Manage Case Score se abre esta ventana, con las tres formas de puntuar: por reglas, con SmartScore o a mano. Aquí está elegido SmartScore, que dio 13 y explica por qué: la alerta es común. Si no estás de acuerdo, eliges Set score manually.

**Falta:**
- Clic derecho sobre una fila de la tabla de casos
- Menú: View Case ›, Change Status ›, Change Severity ›, Change Assignee, Star Case, Manage Case Score, Copy Case URL, Copy text to clipboard, Copy entire row, Show rows with '...', Hide rows with '...'
- Ventana 'Manage Case Score' con radios 'Use rule-based score' ('There are currently no rules for this case'), 'SMARTSCORE™ (Automatic score): 13', 'Set score manually'
- Secciones 'THE SCORE WAS SET BY SMARTSCORE DUE TO THE FOLLOWING REASONS' y 'THE SCORE IS BASED ON THE FOLLOWING INSIGHTS'
- Botones Cancel / Apply
- Columnas CASE DOMAIN, STATUS, RESOLUTION REASON

**Distinto:**
- No hay tabla de casos ni menú contextual; el puntaje solo se ve como número con tooltip

**No se puede practicar:**
- Abrir Manage Case Score y cambiar a 'Set score manually' con un valor

**Arreglo:** En la tabla de casos (y en el ⋮ del detalle como 'Manage Score') agregar el menú contextual con los ítems de la imagen. 'Manage Case Score' abre un modal con los 3 radios; SmartScore lista razones con flecha azul ↓ (baja) o roja ↑ (sube) e insights; 'Set score manually' habilita un input numérico; Apply actualiza el puntaje del caso. Para el caso EICAR (15) mostrar 'A common alert or a common alert combination was detected'.

- [x] arreglado (tanda 1: Casos y War Room)

### 93c51791fa60da · distinta · prioridad 1 · lección m10-l2

> Los tres puntos de la esquina abren las acciones del caso completo: cambiar estado o gravedad, crear una exclusión, manejar el puntaje y fusionarlo con otros casos. Merge Cases sirve cuando dos casos son en realidad el mismo ataque.

**Falta:**
- Botón ⋮ en la esquina del encabezado del caso
- Menú: Open in new tab, Change Status ‹, Change Severity ‹, Create Exclusion, Manage Score, Merge Cases
- Ventana de Merge Cases para elegir el caso destino

**Distinto:**
- No hay acciones a nivel de caso salvo el select Status

**No se puede practicar:**
- Fusionar dos casos con Merge Cases
- Cambiar la gravedad del caso
- Crear una exclusión desde el caso

**Arreglo:** Igual que 0d6e8b5e07ffc7: botón ⋮ con los 6 ítems. 'Merge Cases' abre un modal 'Merge Cases' con selector del caso destino y botón 'Merge'; al confirmar, los issues pasan al otro caso y este queda 'Resolved - Duplicate Case'. 'Change Severity' con Critical/High/Medium/Low; 'Create Exclusion' reusa el diálogo de exclusión; 'Manage Score' abre el modal de 4fc366ab201d63.

- [x] arreglado (tanda 1: Casos y War Room)

### a2ec2cea033db9 · distinta · prioridad 1 · lección m10-l11

> SmartScore le dio 100, el máximo, y explica por qué: alertas raras, de varios tipos y fuentes, y malware. Las flechas rojas son lo que sube el puntaje. Compáralo con el caso que tenía 13 por una alerta común.

**Falta:**
- Ventana 'Manage Case Score' (en la imagen 'Manage Incident Score')
- Radio 'Use rule-based score' + 'There are currently no rules for this case'
- Radio 'SMARTSCORE™ (Automatic score): 100'
- 'THE SCORE WAS SET BY SMARTSCORE DUE TO THE FOLLOWING REASONS' con flechas rojas ↑: A rare alert or a rare combination of alerts was detected; Multiple alert types were detected; Suspicious application behavior was detected; Alerts from multiple sources were detected; Malware was detected
- 'THE SCORE IS BASED ON THE FOLLOWING INSIGHTS' con 4 líneas de prevalencia
- Cancel / Apply

**Distinto:**
- El puntaje 92 solo tiene un tooltip genérico, sin razones

**No se puede practicar:**
- Comparar las razones de un caso de puntaje alto (ID-214) con uno bajo (ID-218)

**Arreglo:** Implementar el modal Manage Case Score (mismo que 4fc366ab201d63) con razones por caso: ID-214 con las 5 razones rojas ↑ e insights de baja prevalencia; ID-218 con 'A common alert or a common alert combination was detected' (azul ↓) y 'No significant insights were observed'. Abrirlo desde ⋮ > Manage Score y desde clic en el número de puntaje.

- [x] arreglado (tanda 1: Casos y War Room)

## misión caso

### 66a49e1c8967a6 · parecida · prioridad 2 · lección m10-l2

> Es la pestaña Overview, el resumen del caso. Arriba, las tácticas de MITRE. Abajo, los cuadros con las alertas, las fuentes, los artefactos y los activos. Es una captura antigua: dice Alerts e Incident, que hoy se llaman issues y casos.

**Falta:**
- Línea 'Case by MITRE | ATT&CK  N Tactics and N Techniques' y checkbox 'Include Case Insights'
- Tarjeta ISSUES con 'See all ›' y 'Total Issues'
- Tarjeta AUTOMATION ('N Issues didn't trigger any automation rules' + 'Go To Issues & Insights ›')
- Tarjeta ISSUE SOURCES (n) con 'See all ›'
- ARTIFACTS (n) y ASSETS (n) con contador y botón 'See all ›'; artefactos con hash, 'WF Benign' y 'VT Unknown'

**Distinto:**
- Faltan las tarjetas Automation e Issue Sources
- Los artefactos solo muestran nombre y veredicto
- 'See all' como enlace al pie en vez de botón en el título

**Arreglo:** Ampliar Overview a 4 columnas: ISSUES (total grande + barras por gravedad + 'See all ›'), debajo ISSUE SOURCES (n) con DETECTION METHODS / DATA SOURCES; AUTOMATION con estado de playbooks y botón 'Go To Issues & Insights ›'; ARTIFACTS (n) con tarjetas hash/WF/VT; ASSETS (n) con íconos host/usuario. Encima, la barra 'Case by MITRE ATT&CK n Tactics and n Techniques' con 'Include Case Insights'.

- [x] arreglado (tanda 1: Casos y War Room)

### 80951db8742a7b · distinta · prioridad 1 · lección m10-l11

> Es la lista de casos, filtrada por fecha, estado y automatización. De cada caso ves la estrella, la gravedad, el puntaje, quién lo tiene y su estado. Aquí hay uno nuevo, uno resuelto como prueba de seguridad y uno en curso.

**Falta:**
- 'Found 3 out of 2,470 results'
- Selector '*All Cases ⌄' y barra de filtros 'Last Updated = ...', 'Status = New, In Progress, Resolved', 'Automated = Yes' con +OR, borrar, guardar, reiniciar
- 'Sort By Last Updated ⌄' y botón ↓↑
- En cada tarjeta: 'Updated 8 days ago', estrella, sigla de gravedad, puntaje en caja, dominio 'Security', ícono y nombre del responsable ('Unassigned' / 'XDR LABS'), estado con ícono ('New', 'In Progress', 'Resolved - Security Testing')
- Descripción larga 'generated by ... detected on 2 hosts involving 2 users'
- Íconos de fuentes al pie de la tarjeta
- Botón '‹' para colapsar la lista

**Distinto:**
- Las tarjetas solo muestran sigla, puntaje, estado y nombre corto; no hay responsable, dominio, fecha ni fuentes
- No hay filtros ni ordenamiento

**No se puede practicar:**
- Filtrar la lista por fecha, estado y automatización
- Ordenar por Last Updated

**Arreglo:** Agregar sobre la lista de casos la barra de filtros (chips 'Last Updated = ...', 'Status = ...', 'Automated = Yes' editables) y 'Sort By Last Updated ⌄ ↓↑'. Enriquecer cada tarjeta con 'Updated X ago', estrella, gravedad, puntaje, 'Security', responsable, estado con ícono (incluye 'Resolved - <motivo>') y fila de íconos de fuentes. Incluir al menos un caso resuelto y uno 'In Progress' con responsable.

- [x] arreglado (tanda 1: Casos y War Room)

### a2e56650500ad6 · distinta · prioridad 1 · lección m10-l2

> Es la página de casos en vista de tabla, una fila por caso con su estado, gravedad, puntaje y descripción. El botón marcado arriba a la derecha es el que cambia a la vista de panel dividido.

**Falta:**
- Vista de tabla de Cases: 'Found 2,678 results', '+ New Case'
- 'Choose View ⌄' y 'Add Filters'
- Íconos arriba a la derecha: exportar, refrescar, gráfico, filtro y el botón (recuadrado) para cambiar a vista dividida, más ⋮
- Columnas: estrella, checkbox, CASE DOMAIN, STATUS, LAST UPDATED, SEVERITY, SCORE, CASE DESCRIPTION, con filtro por columna

**Distinto:**
- El simulador solo tiene la vista dividida; no se puede alternar a tabla

**No se puede practicar:**
- Cambiar entre vista de tabla y vista de panel dividido con el botón

**Arreglo:** Agregar a Cases una vista de tabla (por defecto o seleccionable) con las columnas de la imagen y un botón toggle '☰▮' arriba a la derecha que alterne entre tabla y vista dividida (List Pane / Details Pane). Clic en una fila de la tabla abre el detalle en la vista dividida.

- [x] arreglado (tanda 1: Casos y War Room)

### c2d9ee8bceaec6 · distinta · prioridad 1 · lección m10-l11

> Es la parte de MITRE desplegada. Cada columna es una táctica y debajo salen las técnicas detectadas, con un número que dice cuántas veces. Aquí hay 9 tácticas y 29 técnicas: un ataque grande, sobre todo de ejecución y evasión.

**Falta:**
- Barra 'Case by MITRE | ATT&CK  9 Tactics and 29 Techniques' y 'Include Incident Insights'
- Las 14 tácticas como columnas (Reconnaissance, Resource Development, Initial Access, Execution, Persistence, Privilege Escalation, Defense Evasion, Credential Access, Discovery, Lateral Movement, Collection, Command and Control, Exfiltration, Impact), las vacías angostas
- Debajo de cada táctica, tarjetas de técnicas con su número (ej. '25 Command and Scripting Interpreter', '3 User Execution') y flecha ⌄ para subtécnicas
- Colores por gravedad (rojo, naranja, azul) y flecha para desplegar/plegar la matriz

**Distinto:**
- Solo hay una fila de 9 tácticas con número; no se ven técnicas

**No se puede practicar:**
- Desplegar la matriz MITRE y ver las técnicas detectadas por táctica

**Arreglo:** Agregar sobre la fila de tácticas la barra 'Case by MITRE ATT&CK n Tactics and n Techniques' + checkbox 'Include Case Insights', y un control ⌄ que despliegue la matriz: cada táctica es una columna y debajo van tarjetas de técnica con conteo, coloreadas por la gravedad máxima. Mapear los issues del caso a técnicas (ej. T1059 Command and Scripting Interpreter, T1003 OS Credential Dumping, T1071 Application Layer Protocol, T1567 Exfiltration Over Web Service).

- [x] arreglado (tanda 1: Casos y War Room)

### e3e867e4ccdbf5 · parecida · prioridad 2 · lección m10-l2

> Es la vista dividida. El panel izquierdo es la lista de casos; el derecho, el detalle del caso que elegiste. Aquí está abierto el 2561, con 17 issues críticos. Es cómoda para ir de un caso a otro sin cambiar de página.

**Falta:**
- 'Found 2,678 results', '+ New Case', 'Choose View ⌄', 'Add Filters'
- En el List Pane: 'Sort By Last Updated ⌄ ↓↑', botón '‹' para colapsar, checkbox, 'Updated 20 minutes ago', estrella, gravedad, puntaje, dominio, 'Unassigned', estado con ícono, íconos de fuente
- En el Details Pane: encabezado completo (estrella, sigla con ⌄, puntaje, dominio 'Posture', 'ID-2561 Add case name', '17 Issues' con barra, 'Sources:', 'Open for 2 days', ⋮)
- Pestaña 'Actions' e íconos a la derecha de las pestañas
- Tarjetas Overview: ISSUES, ISSUE SOURCES, AUTOMATION, ARTIFACTS, ASSETS (11) con 'See all ›'

**Distinto:**
- Las tarjetas de la lista son más simples
- El encabezado del detalle no tiene 'Add case name', barra de issues, Sources ni 'Open for N days'

**No se puede practicar:**
- Colapsar el panel de lista

**Arreglo:** Mantener la vista dividida pero enriquecer: barra superior de Cases ('Found n results', '+ New Case', 'Choose View', 'Add Filters', toggle de vista), tarjetas de lista como en 80951db8742a7b con botón '‹' para colapsar, y el encabezado del detalle como en eff591fcc7fbbf / fc9dacfdd0abc4.

- [x] arreglado (tanda 1: Casos y War Room)

### eff591fcc7fbbf · distinta · prioridad 1 · lección m10-l2

> Es el panel de detalles del caso 2561. El recuadro marca Add case name, donde le pones un nombre que se entienda. Debajo están las pestañas y el resumen: cuántos issues hay, la automatización, los artefactos y los activos.

**Falta:**
- Campo editable 'Add case name' junto a 'ID-2561' (recuadrado)
- Sigla de gravedad con ⌄ para cambiarla, puntaje en caja, etiqueta de dominio ('Posture'/'Security')
- Ícono de etiqueta + descripción, '17 Issues' con barra de color, 'Sources:' con íconos
- 'Assigned' con 'Unassigned ⌄' + 'Assign to me', 'Status' con ícono y ⌄, 'Open for 2 days', botón ⋮
- Pestaña 'Actions'
- Tarjetas Overview: ISSUES (Total Issues, See all), ISSUE SOURCES (2) con DETECTION METHODS y DATA SOURCES, AUTOMATION ('17 Issues didn't trigger a playbook' + 'Go To Issues & Insights ›'), ARTIFACTS ('No Artifacts Data'), ASSETS (11)

**Distinto:**
- No hay forma de ponerle nombre al caso
- El encabezado muestra la descripción como título y no tiene barra de issues ni fuentes

**No se puede practicar:**
- Escribir un nombre en 'Add case name' y que se vea en la lista de casos

**Arreglo:** En el encabezado del detalle agregar después de 'ID-<n>' un input en línea con placeholder 'Add case name'; al confirmar (Enter/blur) el nombre reemplaza al título en la tarjeta de la lista. Completar el encabezado con '<n> Issues' + barra de gravedad, 'Sources:' con íconos, 'Open for N days' y ⋮. Sumar las tarjetas ISSUE SOURCES y AUTOMATION al Overview. Crear una misión/paso 'Ponle nombre al caso'.

- [x] arreglado (tanda 1: Casos y War Room)

### fc9dacfdd0abc4 · parecida · prioridad 2 · lección m10-l11

> Es el detalle del caso 2270, con 13 issues y puntaje 94. El recuadro marca las pestañas. Debajo, las tácticas de MITRE con color son las que usó el ataque: ejecución, movimiento lateral, comando y control, y exfiltración. Puedes leerlo como la historia del ataque.

**Falta:**
- Pestañas en el mismo orden pero con 'Key Assets & Artifacts' fijada (pin) y los íconos a la derecha
- Barra 'Case by MITRE ATT&CK 4 Tactics and 3 Techniques' + 'Include Case Insights'
- Las 14 tácticas en fila, incluidas Reconnaissance, Resource Development, Privilege Escalation, Collection, Impact
- Flecha ⌄ para desplegar la matriz
- AUTOMATION con '1 Playbook Recommendation' y '1 Playbook complete'
- ARTIFACTS (9) con hash/WF/VT y ASSETS (4) con grupo 'EG' e indicador de conexión
- Encabezado: 'Add case name', '13 Issues' con barra, 'Sources:' con íconos, 'Open for 20 days', ⋮

**Distinto:**
- La fila MITRE solo muestra 9 tácticas
- No hay tarjeta Automation

**No se puede practicar:**
- Desplegar MITRE para ver técnicas

**Arreglo:** Mostrar las 14 tácticas MITRE en una sola fila (abreviando con '...' las largas), con color en las detectadas, más la barra 'Case by MITRE ATT&CK' y el despliegue de técnicas de c2d9ee8bceaec6. Agregar la tarjeta AUTOMATION con recomendaciones de playbook y el encabezado completo de eff591fcc7fbbf.

- [x] arreglado (tanda 1: Casos y War Room)

## misión programar

### 1a009b5b38ba90 · parecida · prioridad 1 · lección m10-l8

> Con Schedule la consulta se ejecuta sola. Puedes elegir una fecha única o repetirla: aquí, todos los días a medianoche. También se puede asociar a tácticas de MITRE.

**Falta:**
- Sección 'MITRE | ATT&CK' con texto '0 Tactics and 0 Techniques selected' y enlace 'Open MITRE table to select'
- Opción 'Run query by date and time' con sub-opciones anidadas 'Run daily at: 00 : 00' y 'Repeat every:'
- Botón X para cerrar la ventana

**Distinto:**
- Las tres opciones están al mismo nivel ('Run one time…', 'Run daily at', 'Repeat every (horas)') en vez de dos opciones principales con Run daily at / Repeat every anidadas bajo 'Run query by date and time'
- Los campos de fecha y hora se ven siempre, aunque su opción no esté elegida
- 'Repeat every (horas)' tiene texto en español
- El menú contextual no se ve junto a la ventana (la imagen muestra el menú con 'Schedule' recuadrado)

**No se puede practicar:**
- Asociar la consulta programada a tácticas/técnicas MITRE abriendo la tabla MITRE

**Arreglo:** Rehacer el diálogo 'New Scheduled Query': texto 'You selected '<query>' query to add to your…', campo 'Schedule Name', bloque 'MITRE | ATT&CK' con contador '0 Tactics and 0 Techniques selected' y enlace 'Open MITRE table to select' que abra una tabla para elegir tácticas/técnicas (y actualice el contador), 'Schedule Options' con dos radios: 'Run one time query on a specific date' (despliega 'Select date and time') y 'Run query by date and time' (despliega radios anidados 'Run daily at: HH : MM' y 'Repeat every:' con valor y unidad). OK deshabilitado hasta completar. Botones Cancel / OK y X arriba a la derecha.

- [ ] arreglado

### 50d7ad718b46e4 · distinta · prioridad 1 · lección m8-l2

> El reloj abre New Scheduled Query. La primera opción corre una vez, en la fecha que elijas. La segunda se repite.

**Falta:**
- Apertura de la ventana desde el ícono calendario-reloj del Query Builder (en la imagen, flecha desde el reloj hacia el título)
- Sección 'MITRE | ATT&CK' con '0 Tactics and 0 Techniques selected' y 'Open MITRE table to select'
- Desplegable 'Select date and time' bajo 'Run one time query on a specific date'
- Opción 'Run query by date and time'
- Botón OK deshabilitado hasta elegir fecha
- X para cerrar
- Indicador '✓ Valid BIOC' y botones 24H/7D/1M/Custom en el editor de fondo

**Distinto:**
- La misión abre la ventana sobre Query Center (desde ⋮ de una fila), no sobre el Query Builder desde el reloj
- Por defecto viene marcada 'Run daily at'; en la imagen viene marcada 'Run one time query on a specific date'
- Tres opciones planas en vez de dos (one time / by date and time)

**No se puede practicar:**
- Apretar el reloj en el editor y que se abra New Scheduled Query

**Arreglo:** Hacer que la misión abra el Query Builder con la consulta y que el ícono calendario-reloj (entre Clear y Save as) abra 'New Scheduled Query'. En el diálogo: radio por defecto 'Run one time query on a specific date' con desplegable 'Select date and time'; segunda opción 'Run query by date and time' (con sub-opciones Run daily at / Repeat every); bloque MITRE ATT&CK con enlace 'Open MITRE table to select'; OK gris hasta que haya fecha.

- [ ] arreglado

### 921111e9b665e4 · parecida · prioridad 3 · lección m10-l8

> El ícono marcado, dos flechas opuestas, indica que la consulta viene de una programación. Con Show Scheduled Query vas a ver su horario.

**Falta:**
- Columnas con embudo de filtro (QUERY NAME, QUERY ID, QUERY STATUS)
- Apertura del menú con clic derecho sobre la fila

**Distinto:**
- El ícono de dos flechas opuestas (⇄) es un carácter de texto pegado al enlace; en la imagen es un ícono gris separado delante del nombre
- El menú se abre con ⋮ al final de la fila; en la imagen se abre con clic derecho sobre la fila

**Arreglo:** Mostrar el ícono de flechas opuestas como ícono gris antes del nombre (con tooltip 'Scheduled query'), habilitar menú con clic derecho sobre la fila (además del ⋮) y agregar embudos de filtro en los encabezados. El menú ya trae Show results, Copy query url, Save query to library, Save query results, Rename, Schedule, Show Scheduled Query, Show all instances of this query, Remove, Copy text to clipboard, Copy entire row.

- [ ] arreglado

### b635fffc31371b · parecida · prioridad 2 · lección m10-l8

> Es la página de consultas programadas. Los recuadros marcan lo importante de la primera: su nombre, cuándo corre, cada viernes a las 5, la próxima vez y su ID. A la derecha, las columnas que puedes agregar.

**Falta:**
- Panel lateral de configuración al apretar ⋮ con pestañas 'Layout' y 'Filters'
- Sección 'APPEARANCE' con 'Search column'
- Lista 'IN VIEW (4)' con 'Remove all'
- Lista 'ADD COLUMNS (8)' con 'Add all': BQL, Created By, Mitre ATT&CK Tactic, Mitre ATT&CK Technique, Public API, Query Description, Timestamp, XQL
- Íconos refrescar y embudo junto al ⋮
- Casillas de selección por fila y embudos en encabezados

**Distinto:**
- El ⋮ abre un diálogo 'Layout' con casillas (Query Name, Schedule Time, Next Execution, Query ID, Created By, Query Description) en vez del panel lateral; faltan columnas BQL, Mitre ATT&CK Tactic, Mitre ATT&CK Technique, Public API, Timestamp, XQL
- Hay un botón extra '⏩ Simular que llegó la hora' en cada fila que no existe en Cortex

**No se puede practicar:**
- Agregar columnas desde ADD COLUMNS y quitarlas desde IN VIEW

**Arreglo:** Cambiar el diálogo de columnas por un panel lateral a la derecha con pestañas 'Layout' / 'Filters', buscador 'Search column', grupo 'IN VIEW (n)' con 'Remove all' y grupo 'ADD COLUMNS (n)' con 'Add all'. Para Scheduled Queries ofrecer: Query Name, Schedule Time, Next Execution, Query ID, BQL, Created By, Mitre ATT&CK Tactic, Mitre ATT&CK Technique, Public API, Query Description, Timestamp, XQL. Mover 'Simular que llegó la hora' fuera de la tabla (p. ej. a la barra de la guía).

- [ ] arreglado

### d63478ec2588a0 · distinta · prioridad 1 · lección m8-l1

> Arriba se ejecuta ahora con Run, y el reloj la programa para después. En la ventana, la primera opción corre una sola vez y la segunda se repite. Ojo: el cartel dice que Run trabaja en segundo plano, pero la lección siguiente dice que es en primer plano.

**Falta:**
- Editor del Query Builder de fondo con el ícono calendario-reloj y Run (los dos recuadrados)
- Apertura de New Scheduled Query desde el reloj
- Sección 'MITRE | ATT&CK' con 'Open MITRE table to select'
- Desplegable 'Select date and time' bajo 'Run one time query on a specific date'
- Opción 'Run query by date and time'
- OK deshabilitado hasta elegir fecha
- X para cerrar
- Aviso al apretar Run de que la consulta corre y se notifica al terminar

**Distinto:**
- La ventana se abre sobre Query Center desde una fila, no desde el reloj del editor
- Viene marcada 'Run daily at' en vez de 'Run one time query on a specific date'
- Tres opciones planas en vez de dos (no periódica / periódica)

**No se puede practicar:**
- Comparar en el mismo lugar Run (ahora) y el reloj (después)

**Arreglo:** Igual que en 50d7ad718b46e4: abrir la misión en el Query Builder, que el ícono calendario-reloj abra 'New Scheduled Query' con Schedule Name, bloque MITRE ATT&CK, 'Schedule Options' con 'Run one time query on a specific date' (+ 'Select date and time') y 'Run query by date and time' (+ Run daily at / Repeat every), OK gris hasta completar. Al apretar Run mostrar toast de que la consulta se ejecuta y avisa al terminar.

- [ ] arreglado

## misión aislar

### 6da42b782f7c94 · parecida · prioridad 2 · lección m9-l1

> Es Security Operations: cuatro acciones para responder a un ataque. Traer archivos, buscar malware, abrir Live Terminal y aislar el equipo. Es el grupo que más usa un analista; apréndetelo.

**Falta:**
- Submenú 'Endpoint Data' (tercer grupo del menú)
- Opciones 'Copy text to clipboard', 'Copy entire row', 'Show rows with 'Server'', 'Hide rows with 'Server''
- Barra de filtro ('Endpoint Status = Connected, Disconnected', '+OR', papelera, disquete, 'Revert'), casillas, 'Clear Selection' y embudos de columna

**Distinto:**
- Las 4 opciones de Security Operations sí existen y en el mismo orden (Retrieve Endpoint Files, Initiate Malware Scan, Initiate Live Terminal, Isolate Endpoint); pero el menú se abre con ⋮ al final de la fila en vez de clic derecho sobre la fila
- Columnas distintas: imagen ENDPOINT TYPE, ENDPOINT STATUS, OPERATING SYSTEM, AGENT VERSION

**No se puede practicar:**
- Retrieve Endpoint Files no pide qué archivo traer (solo registra la acción)

**Arreglo:** Mantener Security Operations como está; agregar el grupo 'Endpoint Data' y las opciones comunes de copia/filtrado al menú del equipo, y que el clic derecho en la fila (no solo ⋮) lo abra con la fila marcada. 'Retrieve Endpoint Files' debería abrir un diálogo con rutas de archivo por SO antes de enviar la acción. Aplicar los cambios comunes de la tabla All Endpoints (barra de filtro, casillas, columnas en inglés en mayúsculas).

- [x] arreglado (tanda 3: Endpoints y respuesta)

### d719e7a625dd3c · distinta · prioridad 1 · lección m4-l3

> El recuadro marca los iconos que aparecen al final de la fila cuando pasas el mouse: aislar el equipo, abrir Live Terminal, ver el activo y ver sus incidentes. Son atajos, sin clic derecho.

**Falta:**
- Barra de iconos que aparece al final de la fila al pasar el mouse: aislar (⊘), Live Terminal (pantalla), ver activo (<…>), ver incidentes (lupa sobre documento) y '›'
- Iconos superiores: llave, Export to file, Refresh, embudo (1), ⋮
- Barra de filtro y columnas IP ADDRESS ('+ 1 More'), IPV6 ADDRESS, ENDPOINT NAME con 'PRO'

**Distinto:**
- El simulador solo ofrece el botón ⋮ fijo; no hay atajos al pasar el mouse

**No se puede practicar:**
- Pasar el mouse por una fila y aislar o abrir Live Terminal con un solo clic, sin clic derecho

**Arreglo:** En la tabla All Endpoints añadir en cada fila un contenedor flotante a la derecha, visible con :hover/:focus-within, con 4 botones con tooltip: 'Isolate Endpoint' (isolate|name), 'Initiate Live Terminal' (terminal|name, deshabilitado si no está Connected), 'Open Asset View' y 'View Related Cases/Issues' (go a issues filtrado por host), más '›'. Agregar a la misión aislar una alternativa: aceptar también el atajo de hover.

- [x] arreglado (tanda 3: Endpoints y respuesta)

### f86146fa5caee1 · distinta · prioridad 1 · lección m10-l3

> Es la lista de endpoints. Al dejar el cursor sobre una fila aparecen a la derecha unos íconos, los del recuadro: son accesos rápidos a las acciones. Así actúas sobre ese equipo sin pasar por el Action Center.

**Falta:**
- Iconos de acceso rápido al pasar el cursor por la fila (aislar, Live Terminal, activo, incidentes, '›')
- Menú izquierdo 'Inventory' con 'Assets' y 'Endpoints' (All Endpoints, Groups, Installations, Host Inventory, Policy Management, Host Firewall, Device Control Violations, Disk Encryption Visibility, Cloud Compliance (Legacy))
- Columnas IP ADDRESS, IPV6 ADDRESS, USER, ENDPOINT ALIAS, LAST…; iconos superiores (llave, export, refresh, filtro, ⋮); barra de filtro

**Distinto:**
- No hay atajos al pasar el cursor; solo ⋮

**No se puede practicar:**
- Actuar sobre el equipo con los iconos de hover sin abrir menús

**Arreglo:** Mismo cambio que d719e7a625dd3c (barra de iconos al pasar el mouse con 'Isolate Endpoint', 'Initiate Live Terminal', 'Open Asset View', 'View Related Issues'), más columnas opcionales IP ADDRESS, IPV6 ADDRESS, USER, ENDPOINT ALIAS y el menú Inventory agrupado en Assets / Endpoints.

- [x] arreglado (tanda 3: Endpoints y respuesta)

### fdd34e625d3216 · distinta · prioridad 1 · lección m10-l2

> Son las dos ramas del menú de un equipo. Open View solo abre información. Security Operations actúa sobre él: aislarlo, buscar malware, traer archivos o abrir Live Terminal.

**Falta:**
- Panel 'HOSTS (1)' del caso con buscador 'Search...', 'Select All', fila del host (icono, punto verde, SO, nombre, chip 'EG | …') y contador rojo (28)
- Botón ⋮ en el host con menú: '‹ Security Operations', '‹ Open View', 'View Related Alerts'
- Submenú Open View: 'Open in Quick Launcher', 'Open Asset View', 'Open in Asset Inventory'
- Submenú Security Operations en este orden: 'Isolate Endpoint', 'Initiate Malware Scan', 'Retrieve Endpoint Files', 'Initiate Live Terminal'
- Sección 'USERS (3)' con buscador

**Distinto:**
- La imagen es el panel Hosts dentro de un caso, no la tabla All Endpoints; el simulador abre All Endpoints
- En el panel 'Hosts' del caso del simulador solo hay un enlace 'Ver equipo', sin ⋮ ni acciones
- Los submenús se abren hacia la izquierda (‹) en la imagen

**No se puede practicar:**
- Desde el caso, aislar el host o abrir Live Terminal sin ir a All Endpoints
- Abrir Asset View desde Open View

**Arreglo:** En la vista del caso (console.js, sección cx-panel 'Hosts (n)') convertir cada host en una fila con casilla, punto de estado, SO, nombre y un botón ⋮ que abra menú con sub '‹ Security Operations' (Isolate Endpoint, Initiate Malware Scan, Retrieve Endpoint Files, Initiate Live Terminal — reusar las acciones existentes), sub '‹ Open View' (Open in Quick Launcher, Open Asset View, Open in Asset Inventory) y 'View Related Alerts'. Agregar 'Search...' y 'Select All' arriba, y lo mismo para 'USERS (n)'. El botón del simulador para esta imagen debe abrir un caso con su panel Hosts.

- [x] arreglado (tanda 3: Endpoints y respuesta)

## guía activos

### 12cc947db2f7e0 · distinta · prioridad 1 · lección m10-l2

> Explica las partes de un artefacto, powershell.exe. Arriba van su hash y quién lo firmó. Abajo, el veredicto de WildFire, WF, con un ícono que abre el informe, el de VirusTotal, VT, y la cantidad de alertas. Los tres puntos abren acciones, como agregarlo a la lista de bloqueo.

**Falta:**
- Hash abreviado junto al nombre: 'powershell.exe (840e...08e3)' con ícono de copiar
- Firmante: '✓ Microsoft Windows' / '× Unsigned'
- Línea 'WF Benign' con ícono que abre el WildFire analysis report
- 'VT Unknown' (veredicto VirusTotal)
- Contadores de alertas por gravedad (puntos rojo/naranja/azul con número)
- Botón ⋮ por artefacto con menú: Open in Quick Launcher, Go to VirusTotal, Go to AutoFocus, Search File On All Endpoints, Open Hash View, View Related Alerts, Add to Block list, Add to Allow list

**Distinto:**
- Cada artefacto es solo una línea 'nombre + veredicto' (ej. powershell.exe Benign)

**No se puede practicar:**
- Abrir el menú ⋮ de un artefacto y agregarlo a Block list / Allow list
- Abrir el informe de WildFire

**Arreglo:** Convertir cada fila de Artifacts en una tarjeta de dos líneas: arriba 'nombre (hash corto)' + ícono copiar y a la derecha firmante ('✓ Microsoft Corporation' o '× Unsigned') + ⋮; abajo 'WF <veredicto>' + ícono de informe y a la derecha 'VT <x/75|Unknown>' + puntos de color con cantidad de alertas. El ⋮ abre el menú con los 8 ítems de la imagen; 'Add to Block list' y 'Add to Allow list' deben registrar la acción (por ejemplo en Action Center o una lista).

- [x] arreglado (tanda 1: Casos y War Room)

### 4ebfff8498aadb · distinta · prioridad 1 · lección m10-l11

> A la izquierda, 41 artefactos; el primero ya figura como malware. A la derecha, los activos: un equipo y tres usuarios. Los puntos de color son los issues de cada uno por gravedad: rojo alta, naranja media, azul baja. Empieza por el que tenga más rojos.

**Falta:**
- 'ARTIFACTS (41)' con buscador 'Search...'
- Por artefacto: hash, firmante, 'WF Malware/Benign', 'VT Unknown', puntos de color con cantidad de issues por gravedad, ⋮
- 'ASSETS (4)' agrupando 'HOSTS (1)' y 'USERS (3)', cada uno con 'Search...'
- 'Select All' y checkbox por host, ícono de SO, IP (192.168.1.105)
- Puntos rojo/naranja/azul con conteo por host y por usuario, ⋮ por fila

**Distinto:**
- Títulos 'Hosts (2)' y 'Users (2)' sueltos, sin el contenedor 'ASSETS (n)'
- Hosts sin IP ni contadores; usuarios sin contadores; enlace 'Ver equipo' en vez de ⋮

**No se puede practicar:**
- Comparar activos por cantidad de issues rojos/naranjas/azules

**Arreglo:** Rehacer la pestaña: columna izquierda 'ARTIFACTS (n)' con buscador y tarjetas como en 12cc947db2f7e0; columna derecha 'ASSETS (n)' con subpaneles 'HOSTS (n)' (Select All, checkbox, ícono SO, nombre, IP, puntos de gravedad con número, ⋮) y 'USERS (n)' (ícono, usuario, puntos de gravedad, ⋮), cada subpanel con 'Search...'. Los conteos salen de los issues del caso por severidad.

- [x] arreglado (tanda 1: Casos y War Room)

### cb61823deb99e3 · distinta · prioridad 1 · lección m10-l2

> La pestaña separa dos cosas. A la izquierda, los artefactos, que participaron en el ataque, como archivos. A la derecha, los activos, que son los afectados: equipos y usuarios. El número rojo dice cuántas alertas tiene cada uno. Para el examen: artefacto participa, activo es afectado.

**Falta:**
- 'ARTIFACTS (10)' con ícono de alerta ⚠ y 'Search...'
- Tarjetas de artefacto con hash, firmante (✓ Microsoft Corporation / × Unsigned), 'WF Benign', 'VT 0/75', número rojo de alertas y ⋮
- 'ASSETS (4)' conteniendo 'HOSTS (1)' y 'USERS (3)'
- Host con checkbox, 'Select All', ícono SO, estado conectado, IP '172.16.11.3 + 1', etiqueta 'EG | ...' '+10' y número rojo de alertas
- Usuarios con ícono y número rojo de alertas

**Distinto:**
- Encabezados 'Hosts (2)' y 'Users (2)' no agrupados bajo 'ASSETS'
- Sin contadores de alertas por artefacto ni por activo

**No se puede practicar:**
- Ver cuántas alertas tiene cada artefacto y activo

**Arreglo:** Mismo rediseño que 4ebfff8498aadb (ARTIFACTS (n) / ASSETS (n) > HOSTS (n) / USERS (n) con contadores de alertas, IP, grupo 'EG' y ⋮). Agregar en la guía un texto: 'Artefacto participa, activo es afectado'.

- [x] arreglado (tanda 1: Casos y War Room)

## misión playbook

### 6bd0756795e6cd · parecida · prioridad 2 · lección m11-l5

> Muestra cómo usar una acción rápida en tres pasos. Uno, filtras los issues; aquí, críticos del último mes. Dos, clic derecho y Run Automation. Tres, Select Automation.

**Falta:**
- Paso 1: filtros 'Observation Time = Last 1M', 'Status != Resolved', 'Severity = Critical' (chips en la barra de filtros)
- Paso 3: ítem 'Select Automation' en el submenú de Run Automation
- Ítems 'Change Assignee', 'Create Case', 'Copy text to clipboard', 'Copy entire row', 'Copy issue URL', 'Show rows with ...', 'Hide rows with ...'
- Botón 'Findings Table' y columnas 'ISSUE DOMAIN', 'CATEGORY', 'OBSERVATION'

**Distinto:**
- El submenú 'Run Automation' tiene directamente 'Malware Investigation and Response' en vez de 'Select Automation'
- El filtro es el botón 'Críticos y altos', no un filtro Severity = Critical armable

**No se puede practicar:**
- No se puede filtrar por severidad crítica con la barra de filtros
- No se llega a la ventana de elegir automatización (Quick Actions)

**Arreglo:** Cambiar el submenú 'Run Automation' a un solo ítem 'Select Automation' que abra la ventana de Quick Actions (ver cfb4b3a8fbd0e8). Agregar a Issues una barra de filtros con chips editables (Observation Time, Status != Resolved, Severity = Critical).

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### b6c65da646f5f0 · distinta · prioridad 1 · lección m11-l2

> Es el Work Plan: el playbook ya ejecutado sobre este issue. Se lee de arriba abajo. Primero trajo los datos del equipo, después preguntó si la acción se reportó, y siguió por ELSE hasta cerrar la alerta. Lo verde se ejecutó; lo gris no, porque el camino fue por el otro lado.

**Falta:**
- Work Plan como pestaña del caso: 'Overview', 'War Room', 'Work Plan' sobre el detalle del caso
- Diagrama de flujo con 'Playbook Starts', tareas numeradas '#1', '#2'..., iconos 'SCRIPT' y de condición
- Ramas 'ELSE' y 'YES' desde la tarea condicional 'Was the Action Reported?'
- Tareas verdes (ejecutadas) y grises (no ejecutadas), botón 'i' de info
- Nombre del playbook en etiqueta gris arriba y minimapa/zoom a la derecha

**Distinto:**
- El Work Plan es una lista vertical de tarjetas sin ramas: no hay ELSE/YES ni camino no tomado en gris
- Se abre desde el menú izquierdo, no como pestaña del caso/issue
- Las tareas están en español ('Consultar el hash en WildFire')

**No se puede practicar:**
- No se ve qué rama siguió el playbook y cuál quedó sin ejecutar

**Arreglo:** Agregar la pestaña 'Work Plan' al detalle del caso/issue y dibujar el playbook como flujo: 'Playbook Starts' → tareas con número → condicional con dos salidas etiquetadas 'YES' y 'ELSE'; colorear en verde lo ejecutado y en gris la rama no tomada. Usar nombres en inglés como en la imagen ('Get Endpoint Details from Issue', 'Was the Action Reported?', 'Close Alert', 'Investigate Further').

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### c429fb9ffa9c3e · distinta · prioridad 1 · lección m11-l2

> Es un caso abierto en Overview. El recuadro marca Automation, donde están los playbooks que se ejecutaron. El texto habla de dos recomendados y dos completos, pero en esta captura los cuatro están completos. Haces clic en uno para ver qué hizo.

**Falta:**
- Pantalla Cases con lista a la izquierda y caso abierto en 'Overview'
- Tarjeta 'AUTOMATION' con '4 Playbooks complete' y lista '9628 - WildFire Malware'... y enlace 'View in Issues & Insights tab'
- Tarjetas 'ISSUES', 'ISSUE SOURCES' (Detection Methods, Data Sources), 'ARTIFACTS', 'ASSETS' con 'See all'
- 'Case by MITRE ATT&CK' e 'Include Case Insights'
- Pestañas 'Key Assets & Artifacts', 'Issues & Insights', 'Timeline', 'Case War Room', 'Executions'

**Distinto:**
- La misión abre el Dashboard, no un caso
- El Overview del caso en el simulador no tiene tarjeta Automation

**No se puede practicar:**
- No se puede ver qué playbooks corrieron en el caso ni hacer clic en uno para ver qué hizo

**Arreglo:** Abrir esta imagen en Cases con el caso ID-214 en Overview y agregar al Overview una tarjeta 'Automation' con 'N Playbooks complete' / 'Recommended', la lista de playbooks (clic → abre el Work Plan de ese issue) y el enlace 'View in Issues & Insights tab'. Agregar también la tarjeta 'Issue Sources'.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### cfb4b3a8fbd0e8 · distinta · prioridad 1 · lección m11-l5

> Son las 15 acciones rápidas. Los recuadros marcan las más usadas: aislar un equipo, poner un archivo en cuarentena, mandar un mensaje de Slack o un correo con el resumen. Cada una es un solo paso, sin armar un playbook.

**Falta:**
- Ventana 'Select an Automation to run on selected issue <id>, "<nombre>"'
- 'Search in Everywhere' y buscador 'Search'
- Sección 'Quick Actions (15)' con botones: 'Create Jira Ticket', 'Isolate Endpoint', 'Quarantine File', 'Restore File From Quarantine', 'Run Malware Scan', 'Retrieve File', 'Run Endpoint Script', 'Terminate CGO', 'Send Teams Message', 'Create ServiceNow Ticket', 'Send Slack Message', 'Set issue severity', 'Set case assignee', 'Send Issue Summary Email', 'Set issue status'

**Distinto:**
- Run Automation solo ofrece un playbook ('Malware Investigation and Response'); no existe la ventana de acciones rápidas

**No se puede practicar:**
- No se puede ejecutar una acción rápida de un solo paso (aislar, cuarentena, Slack, correo) sobre el issue

**Arreglo:** Crear el diálogo de 'Select Automation' que se abre desde Run Automation → Select Automation: título con id y nombre del issue, 'Search in Everywhere' + buscador, grilla 'Quick Actions (15)' con los 15 botones de la imagen y una sección de playbooks (incluyendo 'Malware Investigation and Response'). Que al menos 'Isolate Endpoint', 'Quarantine File', 'Send Slack Message' y 'Send Issue Summary Email' hagan algo visible (Action Center / War Room).

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

## guía perfil-malware

### 20f749baa47874 · parecida · prioridad 2 · lección m9-l3

> El cartel marca Action Mode, la acción principal. Las opciones de abajo dependen de ella: si la apagas, no se revisa nada.

**Falta:**
- Descripción oficial: "Analyze and prevent malicious executable and DLL files from running."
- Sangría/barra vertical que agrupa Quarantine Malicious Executables y Action when file is unknown to WildFire como dependientes de Action Mode

**Distinto:**
- Los sub-campos aparecen al mismo nivel que Action Mode, separados por líneas, no como hijos
- Descripción en español

**No se puede practicar:**
- La explicación dice que si apagas Action Mode no se revisa nada: en el simulador, al poner Disabled los sub-campos siguen activos y no se deshabilitan

**Arreglo:** Renderizar los campos 2..n de la sección como hijos sangrados de Action Mode y deshabilitarlos (grises) cuando Action Mode = Disabled. Usar la descripción en inglés.

- [ ] arreglado

### 2f6d84f9848cbf · distinta · prioridad 1 · lección m9-l5

> Para crear un perfil eliges primero el sistema y después el tipo. La flecha muestra lo que se abre. El nombre es obligatorio.

**Falta:**
- Pantalla "SELECT PLATFORM" con botones grandes: Windows, macOS, Linux, Android, iOS, Serverless Function
- Lista de tipos con íconos debajo de la plataforma: Malware, Exploit, Agent Settings, Restrictions, Exceptions
- Tipo "Exceptions"
- Breadcrumb "Profiles / New Profile / Agent Settings - Windows"
- Índice lateral de Agent Settings con: General Information, Identity Security Policy Settings, Disk Space, User Interface, Agent Security, Uninstall Password (y punto rojo en General Information mientras falta el nombre)
- En General Information: placeholder "Add name here", error "Please insert a name", campo "Add description here", y a la derecha "Type" (Agent Settings) y "Platform" (Windows)

**Distinto:**
- La plataforma se elige en un desplegable (solo Windows/macOS/Linux) dentro de un modal, no con botones
- El tipo se elige con radios y botón Next, en la imagen al hacer clic en el tipo se abre directamente el perfil
- Profile Name sin asterisco rojo delante, sin placeholder ni mensaje de error

**No se puede practicar:**
- La flecha de la imagen muestra que al hacer clic en el tipo se abre la página del perfil; en el simulador hay que apretar Next

**Arreglo:** Reemplazar el diálogo padd por una pantalla 'SELECT PLATFORM' con 6 botones (Windows, macOS, Linux, Android, iOS, Serverless Function) y debajo la lista de tipos con ícono (Malware, Exploit, Agent Settings, Restrictions, Exceptions); al hacer clic en un tipo abrir el perfil. En el perfil agregar breadcrumb 'Profiles / New Profile / <Tipo> - <Plataforma>', General Information con '*Profile Name' (placeholder 'Add name here', error 'Please insert a name'), 'Add description here', y Type/Platform a la derecha; completar el índice de Agent Settings con Identity Security Policy Settings, Disk Space, User Interface, Uninstall Password.

- [ ] arreglado

### a3221d52aa5d06 · distinta · prioridad 1 · lección m9-l3

> Es la configuración de BTP: la acción, la cuarentena, los controladores vulnerables y la lista permitida. Lee la última línea: lo que esté permitido no se detiene, pero igual genera un issue.

**Falta:**
- Título real 'Global Behavioral Threat Protection Rules'
- Sub-opción 'Quarantine Malicious Files' con 'Use Default (Enabled)'
- Sub-opción 'Action Mode For Vulnerable Drivers Protection' con 'Use Default (Block)'
- Sub-opción 'Advanced API Monitoring' con 'Use Default (Enabled)'
- Plegable 'FILES / FOLDERS IN ALLOW LIST (0)'
- Cuadro ⓘ 'The Allow Lists have been moved from the profile, and cannot be defined on this page.' + enlace 'Define new Allow Lists using the new "Legacy Agent Exceptions" page'
- Nota final: 'Processes on the allow list will not be terminated by the agent when they are part of a malicious causality chain. Issues will be triggered regardless.'
- Texto real: 'Prevents sophisticated attacks that leverage built-in OS executables and common administration utilities by continuously monitoring endpoint activity for malicious causality chains.'

**Distinto:**
- La sección se llama 'Behavioral Threat Protection' en vez de 'Global Behavioral Threat Protection Rules'
- Solo tiene Action Mode; faltan las tres sub-opciones anidadas (con barra gris a la izquierda)
- La guía trabaja en Portable Executable and DLL Examination, no en BTP

**No se puede practicar:**
- Cambiar la cuarentena, los controladores vulnerables y Advanced API Monitoring
- Entender que lo permitido no se detiene pero igual genera un issue

**Arreglo:** Renombrar la sección a 'Global Behavioral Threat Protection Rules' y añadirle en PROFILES.Malware las opciones ['Quarantine Malicious Files', ONOFF, 'Enabled'], ['Action Mode For Vulnerable Drivers Protection', MODE, 'Block'], ['Advanced API Monitoring', ONOFF, 'Enabled'], mostradas anidadas bajo Action Mode. Debajo, el plegable 'FILES / FOLDERS IN ALLOW LIST (0)', el cuadro ⓘ con enlace 'Legacy Agent Exceptions' y la nota 'Processes on the allow list will not be terminated... Issues will be triggered regardless.'. Opcional: que Simular ataque con un proceso permitido muestre 'no se detuvo, pero se creó un issue'.

- [ ] arreglado

### bcac74d75d0230 · parecida · prioridad 2 · lección m9-l5

> Es la lista de perfiles. Summary resume lo que hace cada uno, y Usage Count dice en cuántas reglas se usa. Si ese número no es cero, el perfil no se puede borrar.

**Falta:**
- Columna 'ASSOCIATED TARGETS' (ej. 'Any')
- Columna 'DESCRIPTION'
- Fila de agrupación por plataforma con checkbox: 'Windows (10)' plegable
- Checkbox por fila
- Ícono junto al tipo (ej. 'Agent Settings')
- Aviso amarillo 'View Risks associated with 6 profiles' junto al contador
- Flecha de menú en '+ Add Profile ⌄' y botón de filtro/columnas a la derecha
- Filtros (embudo) en cada encabezado de columna
- Summary multilínea con varias opciones y enlace '+ 12 more'
- Menú izquierdo 'POLICY MANAGEMENT' con Prevention > Policy Rules / Profiles / Global Exceptions, Extensions > Policy Rules / Profiles / Device Permanent Exceptions / Device Temporary Exceptions, Settings > Device Management

**Distinto:**
- El simulador muestra un botón 'Delete' por fila; en la imagen no hay columna de borrado
- Summary muestra una sola línea ('Valores de fábrica') en vez de la lista de ajustes cambiados
- El conteo dice 'Found 2 results' sin el aviso de riesgos
- El menú izquierdo es el general del simulador, no el submenú de Policy Management

**No se puede practicar:**
- Ver qué perfiles tienen riesgos con 'View Risks associated with N profiles'
- Expandir/plegar el grupo 'Windows (n)'
- Ver en Summary todos los ajustes y '+ N more'

**Arreglo:** Rehacer la tabla de Prevention Profiles con columnas PLATFORM, TYPE, NAME, ASSOCIATED TARGETS, SUMMARY, USAGE COUNT, DESCRIPTION, filas agrupadas bajo 'Windows (n)' con checkbox, Summary multilínea con '+ N more', el aviso amarillo 'View Risks associated with N profiles' (cuenta perfiles con Report/Disabled) y '+ Add Profile ⌄'. Mover Delete a un menú de fila/clic derecho, deshabilitado si Usage Count > 0. Opcional: submenú 'POLICY MANAGEMENT' con Prevention > Policy Rules / Profiles / Global Exceptions.

- [ ] arreglado

## guía restriccion-carpetas

### 52b37a90e468c0 · distinta · prioridad 1 · lección m9-l5

> El recuadro marca qué se bloquea. El ejemplo quiere bloquear la carpeta Descargas. Ojo: en la captura la variable está mal escrita; lo correcto es USERPROFILE. El asterisco quiere decir todo lo que hay adentro.

**Falta:**
- Plegable "FILES / FOLDERS IN BLOCK LIST (0)" con botón "+ADD"
- Campo de texto para la ruta (ej. %USERPROFILE%\Downloads\*) con ícono (i), botón confirmar (↵) y X, y ayuda "Wildcards (*) are allowed"
- Plegable "FILES / FOLDERS IN ALLOW LIST (0)"
- Aviso "The Allow Lists have been moved from the profile, and cannot be defined on this page. Define new Allow Lists using the new \"Legacy Agent Exceptions\" page"
- Descripción oficial: "Restrict file execution to pre-defined locations."

**Distinto:**
- Descripción en español

**No se puede practicar:**
- No se puede agregar una carpeta a la lista de bloqueo ni probar el comodín *; la simulación de ataque no depende de qué ruta se bloqueó

**Arreglo:** En Executable Files agregar 'FILES / FOLDERS IN BLOCK LIST (n) +ADD': al apretar +ADD aparece un input con ayuda 'Wildcards (*) are allowed' y botones ↵/X; las rutas agregadas suben el contador. Debajo 'FILES / FOLDERS IN ALLOW LIST (0)' y el aviso de Legacy Agent Exceptions. Que 'Simular ataque' (programa desde Descargas) solo bloquee si hay una ruta que calce, p. ej. %USERPROFILE%\Downloads\*, y avise si la variable está mal escrita.

- [ ] arreglado

### 56df403370a9ea · parecida · prioridad 3 · lección m9-l5

> El recuadro marca el valor de fábrica: Disabled. O sea, las restricciones vienen apagadas; tienes que encenderlas tú.

**Falta:**
- FILES / FOLDERS IN BLOCK LIST (0) +ADD con input y "Wildcards (*) are allowed"
- FILES / FOLDERS IN ALLOW LIST (0)
- Aviso de Allow Lists movidas a "Legacy Agent Exceptions"

**Distinto:**
- Descripción en español en vez de "Restrict file execution to pre-defined locations."

**Arreglo:** Lo marcado (Use Default (Disabled)) ya existe. Completar la sección Executable Files igual que en 52b37a90e468c0: listas de bloqueo/permitidos y aviso de Legacy Agent Exceptions.

- [ ] arreglado

### a266729db3ef94 · parecida · prioridad 1 · lección m9-l5

> El recuadro marca la acción. Aquí, Block: nada de la lista se puede ejecutar.

**Falta:**
- Bloque plegable 'FILES / FOLDERS IN BLOCK LIST (0) +ADD' con campo de ruta (ej. %USERPROFILE%\Downloads\*), botón ↵ y X
- Nota 'Wildcards (*) are allowed'
- Bloque plegable 'FILES / FOLDERS IN ALLOW LIST (0)'
- Cuadro informativo: 'The Allow Lists have been moved from the profile, and cannot be defined on this page.' con enlace 'Define new Allow Lists using the new "Legacy Agent Exceptions" page'
- Texto real: 'Restrict file execution to pre-defined locations.'

**Distinto:**
- Sin lista de carpetas, Block no tiene sobre qué actuar: en la imagen la acción Block se aplica a lo que está en la block list

**No se puede practicar:**
- Agregar una carpeta a la block list y ver que Simular ataque solo bloquea lo que se ejecuta desde esa carpeta

**Arreglo:** En Executable Files (y las otras secciones de Restrictions) agregar 'FILES / FOLDERS IN BLOCK LIST (n) +ADD' con input de ruta, ↵ y X, la nota 'Wildcards (*) are allowed', el plegable 'FILES / FOLDERS IN ALLOW LIST (0)' y el cuadro ⓘ 'The Allow Lists have been moved from the profile...' con el enlace 'Legacy Agent Exceptions'. Hacer que Simular ataque (ejecución desde Descargas) dependa de que la ruta esté en la block list.

- [ ] arreglado

### f5df2c264826b6 · parecida · prioridad 2 · lección m9-l5

> Son las secciones del perfil Restrictions. Este perfil limita desde dónde se puede ejecutar: carpetas, red, USB o discos. No mira si el archivo es malo.

**Falta:**
- Sección 'Custom Indicator Prevention Rules' en el índice lateral y en el formulario

**Distinto:**
- El índice lateral usa enlaces azules con título 'Restrictions - Windows'; en la imagen es una lista gris en cursiva con la sección activa (General Information) resaltada en gris

**No se puede practicar:**
- Navegar a Custom Indicator Prevention Rules

**Arreglo:** Agregar 'Custom Indicator Prevention Rules' a PROFILES.Restrictions (descripción breve y Action Mode ONOFF Disabled) para que aparezca en el índice; estilizar el índice como lista gris con la sección activa resaltada.

- [ ] arreglado

## guía qb-basic

### c52a6308f82a51 · distinta · prioridad 1 · lección m10-l8

> Al dejar el cursor en el signo de pregunta aparece qué datasets se usan por defecto. Aquí es solo uno: xdr_data, que guarda lo que reporta el agente.

**Falta:**
- Ícono '?' junto a 'Run on: Default datasets' que al pasar el cursor muestra 'Default Datasets include: • xdr_data' (marcado con recuadro)
- Opción 'All datasets' en el desplegable Run on
- Botón 'Add Field'
- Ícono (i) junto a USER NAME

**Distinto:**
- El simulador tiene un tooltip oculto en la etiqueta Run on (data-tip en español 'Por defecto se busca solo en xdr_data...') pero no el ícono '?' ni el texto 'Default Datasets include:'
- El desplegable Run on solo tiene 'Default datasets'

**No se puede practicar:**
- El alumno no puede practicar pasar el cursor sobre '?' para ver qué datasets se usan por defecto

**Arreglo:** Agregar el ícono '?' a la derecha de 'Run on: Default datasets ⌄' dentro del formulario; al hover mostrar un globo 'Default Datasets include:' con la viñeta 'xdr_data'. Agregar la opción 'All datasets' al desplegable.

- [ ] arreglado

### e69a14c569cd17 · parecida · prioridad 1 · lección m10-l8

> Es la plantilla básica. Los recuadros marcan lo que puedes ajustar: si el valor debe ser igual o distinto, si aceptas campos vacíos, agregar otra condición y en qué datos buscar, los datasets por defecto o todos.

**Falta:**
- Botón '+ !=' al final del campo USER NAME para agregar otro valor (marcado con recuadro)
- Opción 'All datasets' en 'Run on' (marcado con recuadro: Default datasets / All datasets)
- Ícono '?' junto a Run on
- Botón 'Add Field'
- Ícono (i) junto a USER NAME
- TIME como desplegable 'LAST 24H (AUG 17TH 2025 12:44:23 - AUG 18TH 2025 12:44:23)'
- Ícono de reloj junto a Run

**Distinto:**
- Run on solo ofrece 'Default datasets' y está en la cabecera de la página, no dentro del formulario
- Campos en 3 columnas; la imagen usa 2 (IP ADDRESS | HOST NAME, USER NAME | DOMAIN)
- TIME son radios con horas fijas
- 'Query builder helper' a la derecha en vez de abajo a la izquierda

**No se puede practicar:**
- No se puede agregar una segunda condición con '+ !=' ni elegir 'All datasets'

**Arreglo:** En el formulario Basic: 2 columnas, cada campo con '=' / '!=', 'Empty values' y botón '+ !=' que agrega otro valor; botón 'Add Field'; 'Run on: Default datasets ⌄ ?' dentro del formulario con opciones 'Default datasets' y 'All datasets' (All datasets busca en todos los datasets del simulador); TIME desplegable 'LAST 24H (rango)'; barra inferior 'Query builder helper' a la izquierda y 'Continue in XQL', 'Clear', reloj, 'Run' a la derecha.

- [ ] arreglado

## guía ejecuciones

### d2fc55d6b7ef9f · distinta · prioridad 1 · lección m10-l2

> Es la pestaña Executions, con las cadenas agrupadas por equipo. El punto verde dice que el equipo está conectado, y el escudo, que tiene agente XDR. A la derecha, cuántos issues tiene por gravedad. View issue details abre más detalle.

**Falta:**
- Título 'Executions (2)' con buscador 'Search...'
- Fila por equipo plegable (>) con ícono de equipo, punto verde de conectado, ícono de SO (Windows/Linux), nombre del host, IP y 'Sources' con íconos (escudo = agente XDR)
- Contador de issues por gravedad a la derecha (punto rojo 1, punto azul 1) y menú ⋮
- Sub-sección 'Causalities (1)' con su buscador
- Fila 'Issue name …' con ícono y enlace 'View issue details' (o texto 'Causality view is unavailable')
- Ícono de pin en la pestaña Executions y en Overview
- Íconos de la derecha de las pestañas (layout, lista, comentarios, grupo)

**Distinto:**
- Cada equipo es una tarjeta plana 'CGO: WINWORD.EXE · 6 procesos · Open Causality View' en vez de la fila de host con estado, SO, IP, Sources y conteo por gravedad
- El enlace es 'Open Causality View' en vez de 'View issue details'

**No se puede practicar:**
- Desplegar un host para ver sus Causalities
- Identificar si el host está conectado y si tiene agente XDR por los íconos

**Arreglo:** Rehacer la pestaña Executions: encabezado 'Executions (N)' + 'Search...'; por cada host una fila plegable con: ícono de equipo, punto verde/gris (conectado), ícono de SO, hostname, IP, 'Sources' con escudo (agente XDR), conteo de issues por gravedad con puntos de color y ⋮. Al desplegar: 'Causalities (n)' con buscador y una fila por cadena ('Group owner <proceso> (PID: …)' o 'Issue name …') con conteos y enlace 'View issue details'/'Expand' que abre la vista de causalidad.

- [ ] arreglado

### ed564ab53a09ff · distinta · prioridad 1 · lección m10-l11

> Es la pestaña Executions con una cadena abierta. Pertenece a un equipo Linux y empieza en sshd, el servicio de acceso remoto. Los íconos rojos muestran dónde saltaron issues. Con Expand la ves en grande.

**Falta:**
- Cadena desplegada dentro de la pestaña Executions (no en pantalla aparte)
- Fila de host Linux: ícono de pingüino, punto verde, 'traffic-gen-10003', IP '192.168.1.213 + 1', 'Sources' con íconos y conteos 6 rojo / 3 naranja / 1 azul
- 'Causalities (4)' con buscador
- Fila 'Group owner sshd (PID: 822738)' con escudo, 'Execution Time May 19th 2025 10:27:14', conteos por gravedad y enlace 'Expand' ↗
- Mini-gráfico de la cadena con íconos rojos de issue sobre los nodos y controles + / - / centrar
- Otras filas plegadas: 'Group owner sshd (PID: 853578)', 'Issue name A TCP stream was created directly in a shell…' con 'Expand'

**Distinto:**
- El simulador abre la cadena en una pantalla separada (WS-FIN-07 con Open Timeline / Isolate Endpoint) en vez de mostrarla embebida dentro de Executions
- No hay host Linux ni sshd; solo cadenas Windows con etiqueta CGO
- 'Open Causality View' en vez de 'Expand'

**No se puede practicar:**
- Desplegar una causalidad dentro de Executions y ver el gráfico
- Apretar Expand para abrir la cadena en grande

**Arreglo:** En Executions, al desplegar una fila de causalidad mostrar el gráfico de la cadena embebido (nodos con issues marcados en rojo, zoom + / - / centrar) y los datos 'Group owner <proceso> (PID: …)' y 'Execution Time'. El enlace 'Expand ↗' abre la vista de causalidad actual en grande. Agregar al caso un host Linux con cadena iniciada en sshd para que coincida con la imagen.

- [ ] arreglado

## guía acciones

### 3dc53d43c77eef · distinta · prioridad 1 · lección m9-l1

> Es Action Center, donde queda anotado todo lo que se hizo: cada acción y sobre qué equipo. Si lanzaste algo y quieres saber cómo va, es aquí.

**Falta:**
- Menú lateral 'Investigation & Response' con grupos 'Search' (Query Builder, Query Center, Scheduled Queries), 'Automation' (Playbooks, Scripts, Jobs, Playground) y 'Response' (Action Center, Live Terminal, EDL)
- Panel secundario 'ACTION CENTER' con: 'All Actions', 'Currently Applied Actions' (desplegable: 'File Quarantine', 'Block List', 'Allow List', 'Endpoint Isolation', 'External Dynamic List', 'Endpoint Blocked IP Addresses') y 'Agent Script Library'
- Barra de filtro 'Archived = No' con '+OR', papelera y disquete
- Columna 'DESCRIPTION' (ej. 'Initiate Live Terminal on XSIAM-ILT-10003', 'Add 2 IP addresses to the external dynamic list') y casillas de selección
- Tipos de acción: 'Add to EDL', 'Endpoint Script Execution', 'Add to Allow List'

**Distinto:**
- Action Center está bajo 'Investigation & Response' plano junto a Query Builder; en la imagen está en el subgrupo 'Response'
- Columnas del simulador: Creation time, Action type, Endpoint, Status; la imagen: ACTION TYPE, DESCRIPTION (y más a la derecha)
- Contador 'Found 3 results' en vez de 'Found 23 out of 23 results'

**No se puede practicar:**
- Navegar a las vistas de 'Currently Applied Actions' (por ejemplo Endpoint Isolation) desde el panel del Action Center

**Arreglo:** Rehacer la pantalla actions: agregar un panel intermedio titulado 'ACTION CENTER' con enlaces 'All Actions', 'Currently Applied Actions' ▾ (File Quarantine, Block List, Allow List, Endpoint Isolation, External Dynamic List, Endpoint Blocked IP Addresses) y 'Agent Script Library'. La tabla All Actions debe usar grid() con chip 'Archived = No', '+OR', papelera, disquete, casillas y columnas CREATION TIME, ACTION TYPE, DESCRIPTION, STATUS. Agrupar el menú izquierdo en 'Search', 'Automation' y 'Response' (Action Center, Live Terminal, EDL).

- [x] arreglado (tanda 3: Endpoints y respuesta)

### ac5906e814a31f · parecida · prioridad 2 · lección m10-l3

> Es la tabla de todas las acciones. El recuadro marca la columna de estado. La mayoría terminó bien, una falló y otra sigue en curso. Mírala siempre: mandar la acción no significa que se cumplió.

**Falta:**
- Barra de filtro 'Archived = No', '+OR', papelera, disquete
- Columna 'DESCRIPTION' y casillas
- Iconos de estado: ✓ verde en 'Completed Successfully', ✓ 'In Progress (Sent)', ✕ rojo 'Failed'
- Embudo y flechas de orden en 'CREATION TIME ↓↑'

**Distinto:**
- Estados de ejemplo: el simulador tiene Completed Successfully y Expired; la imagen muestra 'In Progress (Sent)' y 'Failed' (el simulador no tiene un caso Failed)
- Creation time solo con hora (18:53:13); la imagen con fecha completa ('Jul 29th 2025 14:11:46')
- Tiene columna 'Endpoint' que la imagen no muestra (allí va DESCRIPTION)

**No se puede practicar:**
- Ver una acción que falló (Failed) y una en curso 'In Progress (Sent)'

**Arreglo:** En S.actions sembrar más filas con fecha completa y tipos 'Live Terminal', 'Malware Scan', 'Retrieve Issue Data', 'Change Managing Server', 'Isolate', 'Cancel Endpoint Isolation', con al menos un 'Failed' y un 'In Progress (Sent)'. Mostrar el estado con icono (✓ verde, ✕ rojo). Cambiar columnas a CREATION TIME, ACTION TYPE, DESCRIPTION, STATUS con embudo y chip 'Archived = No'. Las acciones nuevas deben mostrar 'In Progress (Sent)' antes de 'Completed Successfully'.

- [x] arreglado (tanda 3: Endpoints y respuesta)

### db8d16e900a07f · distinta · prioridad 1 · lección m10-l3

> La flecha muestra el recorrido: en la acción terminada eliges Additional data, se abre el detalle y ahí, con clic derecho, Download files. Así bajas lo que la acción trajo del equipo.

**Falta:**
- Menú de fila en All Actions con 'Additional data', 'Archive', 'Copy text to clipboard'
- Ventana/pantalla 'Detailed Results - Retrieve Issue Data (ID 12)' con cabecera 'Action', 'Creation Time', 'Status', 'Action Parameters'
- Tabla 'Actions' dentro del detalle con columnas ENDPOINT NAME, IP ADDRESSES, STATUS, ACTION LAST UPDATE
- Menú de fila del detalle: 'Download files', 'Copy text to clipboard', 'Copy entire row'
- Casillas y 'Found 15 out of 15 results, 1 Selected (Clear Selection)'

**Distinto:**
- Las filas del Action Center del simulador no tienen ⋮ ni clic derecho: no se puede abrir nada

**No se puede practicar:**
- Seguir el recorrido de la flecha: acción terminada > Additional data > detalle > Download files
- Bajar lo que trajo una acción Retrieve Endpoint Files / Retrieve Issue Data

**Arreglo:** Hacer que All Actions use grid() con menú de fila: 'Additional data' (abre pantalla 'Detailed Results - <tipo> (ID n)'), 'Archive' (marca archived y desaparece con el filtro Archived = No), 'Copy text to clipboard', 'Copy entire row'. La pantalla de detalle muestra Action / Creation Time / Status / Action Parameters y una tabla 'Actions' con ENDPOINT NAME, IP ADDRESSES, STATUS, ACTION LAST UPDATE; su menú de fila tiene 'Download files' (descarga un .zip ficticio o toast 'files.zip descargado'), habilitado solo si el estado es Completed Successfully. Extender la guía acciones con estos pasos usando 'Retrieve Endpoint Files'.

- [x] arreglado (tanda 3: Endpoints y respuesta)

## guía vistas

### edec4ab9e21775 · igual · lección m8-l8

> Es el modo Table: una columna por cada dato.

- [ ] arreglado

### 3e2393eea586e9 · parecida · prioridad 2 · lección m8-l8

> En modo Table, los recuadros marcan las columnas pedidas, más la hora. Las de la derecha, como _product, las agrega Cortex.

**Falta:**
- Columnas que agrega Cortex a la derecha: INSERT_TIMESTAMP, _PRODUCT, _VENDOR

**Distinto:**
- En el simulador la tabla solo trae _TIME y los campos pedidos; no aparecen las columnas de sistema que la imagen explica

**No se puede practicar:**
- Ver que Cortex añade columnas propias (_product, _vendor, insert_timestamp) a la derecha de las pedidas

**Arreglo:** En los resultados de xdr_data (y demás datasets), agregar al final de cada fila las columnas de sistema INSERT_TIMESTAMP, _PRODUCT (p. ej. XDR agent, Fusion) y _VENDOR (PANW), salvo que la consulta use fields para limitarlas.

- [ ] arreglado

### 5b4dcf12d1db89 · distinta · prioridad 1 · lección m8-l8

> Es lo mismo en modo Advanced: solo _TIME y EVENT. Compara la primera fila con la imagen anterior; son los mismos datos.

**Falta:**
- Tabla de dos columnas _TIME y EVENT
- Flecha > al inicio de cada fila para desplegarla
- Fila en una sola línea: "_time": ..., "process": ..., "event_type": ... con nombres en negrita

**Distinto:**
- El simulador muestra cada fila como un bloque JSON multilínea con llaves, sin columna _TIME ni flecha

**No se puede practicar:**
- Comparar la primera fila de Advanced con la de Table (misma hora en _TIME)
- Desplegar una fila con >

**Arreglo:** Cambiar Advanced a una tabla con columnas _TIME (fecha legible) y EVENT (pares "campo": valor separados por coma en una línea, nombres en negrita); cada fila con > que al abrirla muestra el JSON completo como ahora.

- [ ] arreglado

### 5c7ae5af8e5473 · parecida · prioridad 2 · lección m8-l8

> Es lo que se copia en cada modo. Arriba, desde Advanced: cada valor lleva su nombre. Abajo, desde Table: solo los valores. Si lo vas a mandar a alguien, el primero se entiende mejor.

**Falta:**
- Copiar fila desde Advanced (menú de celda o clic derecho en la fila)
- Resultado copiado en Advanced con formato "_time: 1649065524309, process: svchost.exe, event_type: STORY..."

**Distinto:**
- En Advanced no hay menú de fila: solo bloques JSON, así que no se puede practicar la diferencia
- En Table la copia sale separada por tabulaciones sin nombres (correcto), pero no hay dónde ver lo copiado para compararlo

**No se puede practicar:**
- Copiar la misma fila desde Advanced y desde Table y ver que una lleva nombres y la otra solo valores

**Arreglo:** Agregar el mismo menú de celda ("Copy text to clipboard", "Copy entire row") a las filas de Advanced, copiando "campo: valor, campo: valor..."; y mostrar un aviso con el texto copiado (o un cuadro "Clipboard") para que el alumno compare ambos formatos.

- [ ] arreglado

### 72d6d8371bdb9e · distinta · prioridad 1 · lección m8-l8

> Es el modo Graph. Aquí, un gráfico circular con los procesos que más aparecen. Se ve de un vistazo que uno solo ocupa más de la mitad.

**Falta:**
- Gráfico circular (pie) con porcentajes por sector y leyenda con colores
- Título del gráfico ("Actor Process Counts")
- Editor del gráfico: tipo de gráfico (Pie, Column, Line...), eje X / eje Y

**Distinto:**
- El simulador dibuja barras horizontales con un desplegable "Contar por" en español; no hay gráfico circular ni porcentajes

**No se puede practicar:**
- Ver de un vistazo que un proceso ocupa más de la mitad (porcentajes)
- Elegir el tipo de gráfico

**Arreglo:** En Graph agregar un selector "Chart type" (Pie, Column, Line), selector de campo (X-axis) en inglés y título editable; el modo Pie dibuja un SVG circular con porcentajes y leyenda. Ejemplo: consulta con comp count() by actor_process_image_name mostrada como "Actor Process Counts".

- [ ] arreglado

### e2b74b2cb84997 · parecida · prioridad 2 · lección m8-l8

> Los carteles muestran las partes. Arriba a la izquierda, los modos de vista. A la derecha, guardar como widget y los botones de siempre. Abajo a la izquierda, el panel de campos. La tabla es la vista normal.

**Falta:**
- Panel izquierdo "FIELDS" con "Search Fields" y la lista de campos con ícono de tipo (reloj para _time, T para texto), plegable con botón <
- Acciones estándar de tabla a la derecha: exportar, refrescar, buscar (lupa), filtro (embudo) y ⋮
- Ícono de Cortex junto al nombre XQL-QUERY

**Distinto:**
- Solo existe el botón ⤓ de exportar como acción de tabla

**No se puede practicar:**
- Buscar un campo en el panel FIELDS
- Usar buscar y filtrar desde las acciones de la tabla

**Arreglo:** Agregar a la izquierda de la tabla de resultados el panel "FIELDS" (buscador "Search Fields", lista de columnas con ícono de tipo, botón para plegar) y a la derecha de "Save to Widget Library |" los íconos exportar, refrescar, buscar, filtro y ⋮ (buscar y filtro pueden reutilizar los filtros de columna que ya existen).

- [ ] arreglado

## pantalla parecida: rules

### 8a5c7a80ba0894 · distinta · prioridad 1 · lección m10-l9

> Para desactivarla vuelves a la página BIOC, clic derecho sobre esa regla y Disable. La ventana que se abre es la de la imagen siguiente, y es donde eliges qué parte apagar.

**Falta:**
- Barra de filtro "Name Contains MSbuild" con papelera, guardar y Revert
- Texto "Found 3 out of 373 results, 1 Selected (Clear Selection)"
- Casillas para seleccionar filas
- Íconos de acción al pasar sobre la fila (lado derecho)
- Ventana que se abre al apretar Disable para elegir qué parte desactivar (detección o prevención)

**Distinto:**
- En el simulador "Disable" del menú no hace nada (qno)
- El menú del simulador no tiene Export y Disable no es la primera opción
- Mismas diferencias de encabezado/columnas que la página BIOC Rules (Modification Time, Name, Type, Behavior)

**No se puede practicar:**
- Clic derecho sobre la regla > Disable abre una ventana donde se elige qué apagar; el simulador no tiene ese flujo
- Filtrar la lista por nombre

**Arreglo:** Implementar la acción Disable del menú BIOC: abrir una ventana (la de la imagen siguiente de la lección) con opciones para desactivar la detección y/o la regla de prevención asociada, y que al confirmar la fila muestre estado Disabled. Agregar filtro por nombre, casillas de fila y el texto "Found N out of N results, 1 Selected (Clear Selection)". Abrir esta imagen directamente con el menú contextual abierto y Disable resaltado.

- [ ] arreglado

### b2b3a80b67140c · distinta · prioridad 1 · lección m10-l9

> Es la matriz de MITRE para asociar la regla. Cada columna es una táctica, el objetivo del atacante; cada casilla es una técnica, la forma de lograrlo. Se marca la que corresponda.

**Falta:**
- Ventana "MITRE | ATT&CK  Select tactics and techniques" con buscador "Search..."
- Matriz: una columna por táctica (Reconnaissance, Resource Development, Initial Access, Execution, Persistence, Privilege Escalation, Defense Evasion, Credential Access, Discovery, Lateral Movement, Collection...) con contador arriba
- Casillas de técnicas y subtécnicas con etiqueta "Sub-Technique"
- Botones Cancel y Select
- Fondo con "Correlation Rules" y botón Import / + Add Correlation

**Distinto:**
- El simulador abre la lista de BIOC en vez de la matriz
- En el formulario de Correlation solo hay una fila de botones de tácticas y el texto "Open complete MITRE matrix" no abre nada

**No se puede practicar:**
- Marcar técnicas en la matriz y ver el contador de su táctica subir; Select las pasa a la regla

**Arreglo:** Crear una ventana "Select tactics and techniques" (abre desde "Open complete MITRE matrix" en Correlation y desde MITRE Technique en el paso 2 de BIOC): columnas por táctica con el número de seleccionadas arriba, casillas de técnicas (p. ej. Valid Accounts, Windows Remote Management, Winlogon Helper DLL, OS Credential Dumping: LSASS Memory...) con marca "Sub-Technique", buscador "Search...", scroll horizontal, y Cancel / Select. Al seleccionar, rellenar los campos MITRE de la regla. Que esta imagen abra directamente esa ventana.

- [ ] arreglado

## misión job

### f691c847315c50 · distinta · prioridad 1 · lección m11-l5

> Es un Job nuevo. Uno, qué lo activa: la hora, o un cambio en una fuente de datos, que se llama delta in feed. Dos, el horario: aquí, todos los sábados a las 5. La última S de la fila de días es sábado.

**Falta:**
- Casilla "Recurring" bajo Trigger
- Enlace "Switch to Cron view"
- Campos de horario: "Start at" (Select date and time), "Ends" (Never), "Every" 1 + unidad (Week), "On" con botones de días S M T W T F S, "At" hora : minuto
- Sección plegable "BASIC INFORMATION" con Name y Owner
- Ícono de ayuda (?) junto a Triggered by delta in feed

**Distinto:**
- En el simulador Name va arriba del Trigger; en la imagen Trigger va primero y Name está dentro de BASIC INFORMATION
- Al elegir Time triggered no aparece ningún campo de horario: el Job queda fijo en "Cada día, 06:00"

**No se puede practicar:**
- Elegir Time triggered, marcar Recurring y programar "cada 1 semana, el sábado, a las 05:00"
- Que la fila de días muestre que la última S es sábado

**Arreglo:** Ampliar el formulario New Job (panel lateral oscuro o ventana grande): Trigger (radio Time triggered / Triggered by delta in feed con ?), casilla Recurring, "Switch to Cron view"; si es Time triggered mostrar Start at, Ends (Never), Every [1] [Minute/Hour/Day/Week/Month], On [S M T W T F S] (solo con Week), At [HH]:[MM]. Debajo, sección BASIC INFORMATION con Name y Owner. Guardar el horario elegido en la columna de cuándo corre/NEXT RUN.

- [ ] arreglado

### bfb363a55cf04d · distinta · prioridad 1 · lección m11-l5

> Sigue el mismo Job. Tres, qué playbook ejecuta. Cuatro, qué hacer si la vez anterior no ha terminado: no empezar otra, cancelar la anterior o correr las dos a la vez. Aquí está la más prudente, no empezar.

**Falta:**
- Campo Owner
- Campo "Playbook" (desplegable) con nota "Make sure all input values required to run the playbook are defined in the playbook itself."
- Campo Description
- Sección "QUEUE HANDLING": "If a previous job run is active when a new run is triggered" con radios "Don't trigger a new job run", "Cancel the previous job run and trigger a new job run", "Trigger a new job run and run concurrently with the previous run"
- Enlace "Reset form"

**Distinto:**
- El simulador no deja elegir playbook: pone siempre "Block Indicators"

**No se puede practicar:**
- Elegir qué playbook ejecuta el Job
- Elegir cómo manejar la cola si la ejecución anterior no terminó

**Arreglo:** Agregar al formulario New Job: Owner (texto fijo del usuario), Playbook (desplegable con varios playbooks y la nota de inputs), Description, y la sección QUEUE HANDLING con las 3 opciones (por defecto "Don't trigger a new job run"). Pie: "Reset form", Cancel, "Create new job". Guardar playbook y política de cola en el job; si se usa Run now con una ejecución activa, aplicar la política elegida y mostrarlo.

- [ ] arreglado

## guía estado-caso

### 0d6e8b5e07ffc7 · distinta · prioridad 1 · lección m10-l2

> Muestra cómo cambiar el estado desde el menú de tres puntos: eliges Change Status y luego New, In Progress o Resolved. Está resaltado New, que es el estado actual.

**Falta:**
- Botón de tres puntos (⋮) arriba a la derecha del encabezado del caso
- Menú del caso: Open in new tab, Change Status, Change Severity, Create Exclusion, Manage Score, Merge Cases
- Submenú de Change Status con New, In Progress, Resolved (estado actual resaltado)
- Assign to me dentro del menú

**Distinto:**
- El estado se cambia con un <select> 'Status' en el encabezado, no desde ⋮ > Change Status
- Las opciones del select son New / Under Investigation / Resolved; la imagen dice In Progress

**No se puede practicar:**
- Abrir ⋮ del caso y elegir Change Status > New / In Progress / Resolved

**Arreglo:** Agregar al encabezado del detalle del caso un botón ⋮ que abra un menú con 'Open in new tab', 'Change Status ›', 'Change Severity ›', 'Create Exclusion', 'Manage Score', 'Merge Cases'. 'Change Status' abre submenú 'New', 'In Progress', 'Resolved' con el actual marcado; Resolved abre la ventana Resolve Case. Renombrar 'Under Investigation' a 'In Progress' y que el paso 3 de la guía use este menú.

- [x] arreglado (tanda 1: Casos y War Room)

### b911f4e7fed5da · parecida · prioridad 1 · lección m10-l11

> Al elegir Resolved tienes que decir el motivo: issue conocido, duplicado, falso positivo, verdadero positivo, prueba de seguridad u otro. El botón Resolve and Create Exclusions, además de cerrar, evita que vuelva a aparecer: útil con falsos positivos.

**Falta:**
- Título 'Resolve Case Id - 2270'
- Campo '* Mark This Case As' con 'Select from list' y opciones con prefijo: 'Resolved - Known Issue', 'Resolved - Duplicate Case', 'Resolved - False Positive', 'Resolved - Other', 'Resolved - True Positive', 'Resolved - Security Testing'
- Puntaje + enlace 'Give feedback on the score'
- Botón 'Resolve & Create Exclusions'
- Botones deshabilitados hasta elegir motivo; 'Cancel'

**Distinto:**
- El campo se llama 'Motivo' y las opciones no llevan 'Resolved - '
- 'Resolve and Create Exclusions' solo se menciona en un texto; no es un botón
- Se abre desde el select Status, no desde el submenú Status New/In Progress/Resolved

**No se puede practicar:**
- Cerrar con 'Resolve & Create Exclusions' y ver que se crea la exclusión
- Dar feedback del puntaje

**Arreglo:** Rehacer el diálogo: título 'Resolve Case Id - <id>', select obligatorio '* Mark This Case As' (placeholder 'Select from list') con las 6 opciones 'Resolved - ...', fila '<score> Give feedback on the score', botones 'Cancel', 'Resolve & Create Exclusions' y 'Resolve' (deshabilitados hasta elegir). 'Resolve & Create Exclusions' cierra el caso y agrega la regla a Issue Exclusions. El estado del caso debe quedar 'Resolved - <motivo>'.

- [x] arreglado (tanda 1: Casos y War Room)

## misión war

### 37c26a435af034 · distinta · prioridad 1 · lección m10-l12

> Al escribir el signo de exclamación aparece la lista de comandos y scripts. Al elegir uno, la derecha explica qué hace y qué datos pide; los de asterisco rojo son obligatorios.

**Falta:**
- Autocompletado al escribir '!' en la línea de comandos
- Panel izquierdo 'Click Shift+Left arrow to collapse' con lista 'Scripts (+100)' (AddDBotScoreToContext, AddEvidence, AddKeyToList, ADGetUser (Deprecated), ...)
- Panel derecho con nombre del script, descripción y 'ARGUMENTS' con asterisco rojo en los obligatorios
- Ícono '!' a la izquierda del campo

**Distinto:**
- Solo hay chips de ejemplo y un input de texto; escribir '!' no abre nada

**No se puede practicar:**
- Escribir '!', navegar la lista de comandos/scripts y ver sus argumentos obligatorios

**Arreglo:** Al escribir '!' en el input de la War Room abrir un popover encima con dos columnas: izquierda 'Scripts (+100)' filtrable por lo escrito; derecha nombre, descripción y tabla 'ARGUMENTS' (nombre con * rojo si es obligatorio + descripción). Clic en un script lo completa en el input como '!Nombre arg1= arg2='. Incluir al menos 8 scripts (AddDBotScoreToContext, AddEvidence, Print, Set, ip...).

- [x] arreglado (tanda 1: Casos y War Room)

### 4176e580cbf812 · parecida · prioridad 2 · lección m10-l12

> El recuadro marca la línea de comandos, abajo en la War Room. Ahí escribes órdenes y mensajes, y el resultado queda en la misma sala, a la vista de todos.

**Falta:**
- Filtros con checkbox: Chats, Notes, Files, Case History, Commands and Task results, Tags
- Estado vacío 'No entries to show. Try changing the filters.'
- Línea de comandos abajo con ícono '!', placeholder 'Focus on the CLI field using `ctrl+;`', indicador M↓ y clip para adjuntar

**Distinto:**
- El input está arriba debajo de chips de ejemplo, no fijo abajo
- Placeholder en español y botón 'Enviar' en vez de enviar con Enter

**No se puede practicar:**
- Filtrar entradas por tipo

**Arreglo:** Mover la línea de comandos al pie del panel, con ícono '!' a la izquierda, placeholder 'Focus on the CLI field using `ctrl+;`', 'M↓' y clip a la derecha; enviar con Enter. Agregar arriba la fila de checkboxes 'Chats', 'Notes', 'Files', 'Case History', 'Commands and Task results', 'Tags' que filtren las entradas y muestren 'No entries to show. Try changing the filters.' si no queda nada.

- [x] arreglado (tanda 1: Casos y War Room)

### d272270635becb · distinta · prioridad 1 · lección m10-l11

> Es la War Room del caso con actividad. DBot es el robot de Cortex: muestra cada comando que se ejecutó y su respuesta. Todo queda con fecha y hora, como un registro de la investigación.

**Falta:**
- Filtros con checkbox marcados: Chats, Notes, Files, Case History, Commands and playbook tasks, Tags + 'Choose tag' y 'Clear filter'
- Entradas de 'DBot' con avatar, fecha-hora 'Oct 12th 2023 16:18:39', 'Command: !Set key=... value=...' en azul y la respuesta en monoespaciado ('Key TestIncidentKey set')
- Entrada del usuario con fecha y el comando escrito
- Íconos a la derecha de las pestañas

**Distinto:**
- Autor 'Sistema' / 'Tú' sin avatar ni fecha; las respuestas no se atribuyen a DBot
- Al abrir no hay actividad previa: solo 'Caso creado automáticamente'

**No se puede practicar:**
- Ejecutar un comando y ver la entrada del usuario seguida de la respuesta de DBot con fecha
- Filtrar por tipo de entrada

**Arreglo:** Mostrar cada entrada con avatar, autor ('DBot' para respuestas de comandos, el usuario para lo escrito) y fecha-hora; las de DBot con 'Command: <comando>' en azul y la salida en monoespaciado. Precargar 2-3 entradas de ejemplo (!Set ...). Agregar la fila de filtros 'Chats', 'Notes', 'Files', 'Case History', 'Commands and playbook tasks', 'Tags' + 'Choose tag' + 'Clear filter'.

- [x] arreglado (tanda 1: Casos y War Room)

## misión excluir

### 243204acd94d5b · distinta · prioridad 1 · lección m10-l5

> Es la exclusión de un solo issue: clic derecho, Manage Issue y Exclude Issue. Solo afecta a ese issue; no crea una regla, así que mañana puede aparecer otro igual.

**Falta:**
- Submenú 'Manage Issue' con 'Exclude Issue', 'Link to case', 'Unlink from case'
- Ítems del menú: 'Change Assignee', 'Create Case', 'Copy text to clipboard', 'Copy entire row', 'Copy issue URL'
- Barra de filtros '*All Issues', 'Observation Time', 'Status != Resolved', '+OR', papelera, guardar, recargar y botón 'Findings Table'
- Columna 'ISSUE DOMAIN' y casillas de selección
- '1 Selected (Clear Selection)'

**Distinto:**
- 'Exclude Issue' en el simulador abre 'Create Exclusion' y esconde los issues actuales y futuros con el mismo nombre: eso es una regla de exclusión, no la exclusión de un solo issue que explica la imagen
- Submenú Manage Issue solo tiene 'Exclude Issue'

**No se puede practicar:**
- No se puede practicar la diferencia: excluir solo este issue (sin regla) y ver que otro igual puede volver a aparecer
- No se puede vincular/desvincular el issue de un caso (Link to case / Unlink from case)

**Arreglo:** Separar las dos acciones: 'Exclude Issue' debe marcar como excluido solo ese issue (sin diálogo de regla ni entrada en Issue Exclusions) y luego simular que llega otro issue igual. Agregar 'Create exclusion rule' para la regla permanente (el diálogo actual 'Create Exclusion'). Completar el submenú con 'Link to case' y 'Unlink from case' y el menú principal con 'Change Assignee', 'Create Case', 'Copy text to clipboard', 'Copy entire row', 'Copy issue URL'.

- [ ] arreglado

### a99917a478a2ef · distinta · prioridad 1 · lección m10-l1

> Dentro de Manage Issue hay dos opciones marcadas que suenan parecidas. Exclude Issue saca solo este issue de la investigación. Create exclusion rule crea una regla para que tampoco aparezcan los futuros que sean iguales. Una es puntual; la otra es permanente.

**Falta:**
- 'Create exclusion rule' en el submenú Manage Issue
- 'Link to case' en el submenú
- 'Investigate in XQL query' en el menú principal
- 'Change Assignee', 'Create Case', 'Copy text to clipboard', 'Copy entire row', 'Copy issue URL', 'Show rows with ...', 'Hide rows with ...'

**Distinto:**
- El submenú solo tiene 'Exclude Issue', y esa opción hace lo que haría 'Create exclusion rule' (esconde actuales y futuros)

**No se puede practicar:**
- No se puede comparar 'Exclude Issue' (puntual) con 'Create exclusion rule' (permanente)

**Arreglo:** Submenú 'Manage Issue' con tres ítems: 'Exclude Issue' (solo marca ese issue como excluido), 'Link to case' y 'Create exclusion rule' (abre el diálogo de regla actual y la guarda en Issue Exclusions). Agregar 'Investigate in XQL query' al menú principal, que abra Query Builder con una consulta del issue.

- [ ] arreglado

## guía agente-pro

### 055d49e0ac7744 · parecida · prioridad 1 · lección m9-l5

> El primer recuadro es el interruptor de las funciones Pro, y viene apagado. Al encenderlo aparecen las otras: recolectar más datos y buscar vulnerabilidades.

**Falta:**
- Campo "Enable Vulnerabilities Scanning and Host Insights Collection" con Use Default (Enabled)
- Notas "* This feature is supported from agent version 6.0 and above." y "* This feature is supported from agent version 7.1 and above."
- Descripción oficial: "Enable the Cortex XDR Pro agents capabilities including enhanced data collection, advanced responses, and attached add-ons."
- Sangría/agrupación de los sub-campos bajo XDR Pro Endpoints Capabilities (barra vertical a la izquierda)

**Distinto:**
- Los sub-campos (Monitor and Collect Enhanced Endpoint Data) aparecen siempre activos y al mismo nivel; en la imagen dependen del interruptor y se ven en gris con "Select" hasta habilitar XDR Pro Endpoints Capabilities
- Descripción en español en vez del texto en inglés

**No se puede practicar:**
- La explicación dice que al encender el interruptor Pro aparecen las otras dos funciones; en el simulador no aparece/habilita nada nuevo al elegir Enabled

**Arreglo:** En 'Agent Settings' > 'XDR Pro Endpoints' agregar el campo ['Enable Vulnerabilities Scanning and Host Insights Collection', ONOFF, 'Enabled'] con su nota de versión 7.1, la nota 6.0 bajo Monitor and Collect Enhanced Endpoint Data, y renderizar ambos como hijos sangrados que quedan grises/deshabilitados mientras XDR Pro Endpoints Capabilities no sea Enabled. Usar la descripción oficial en inglés.

- [ ] arreglado

## guía restriccion-usb

### 1d06e4c01181f2 · distinta · prioridad 1 · lección m9-l5

> Son las otras tres: red, USB y discos ópticos. La diferencia es que aquí no hay lista de bloqueo: se bloquea todo, menos lo permitido.

**Falta:**
- Bajo cada Action Mode: plegable "> FILES / FOLDERS IN ALLOW LIST (0)"
- Aviso con ícono (i): "The Allow Lists have been moved from the profile, and cannot be defined on this page." con enlace "Define new Allow Lists using the new \"Legacy Agent Exceptions\" page"
- Descripciones oficiales: "Restrict access to all network locations except for explicitly trusted ones.", "Restrict file execution launched from external drives attached to endpoints in your network.", "Restrict file execution launched from optical disc drives connected to endpoints in your network."

**Distinto:**
- Descripciones en español resumidas en vez de las de la consola
- Con Use Default marcado se ve texto plano en vez del desplegable

**No se puede practicar:**
- La lección enseña que en estas tres no hay lista de bloqueo, solo lista de permitidos (se bloquea todo menos lo permitido); el simulador no muestra ninguna lista, así que no se ve la diferencia con Executable Files

**Arreglo:** En las secciones Network Location Files, Removable Media Files y Optical Drive Files agregar debajo de Action Mode un plegable "FILES / FOLDERS IN ALLOW LIST (0)" (sin +ADD) y el recuadro informativo "The Allow Lists have been moved from the profile, and cannot be defined on this page. Define new Allow Lists using the new \"Legacy Agent Exceptions\" page". Poner las descripciones en inglés.

- [ ] arreglado

## guía exploit-propios

### 6d2d9d60cc6d20 · distinta · prioridad 1 · lección m9-l4

> Aquí agregas tus propios programas. Viene apagada, así que son dos pasos: ponerla en Block y anotar los nombres. En el ejemplo, putty.exe.

**Falta:**
- Plegable "PROCESSES (n)" con botón "+ADD" para escribir nombres de proceso (ej. hmpalert-test.exe, putty.exe)
- Descripción oficial: "To extend protection to third-party processes that are not protected by the default policy from exploitation attempts, you can add additional processes to this capability."

**Distinto:**
- Descripción en español

**No se puede practicar:**
- La lección dice que son dos pasos: poner Block y anotar los nombres. En el simulador solo se puede poner Block; no hay donde agregar putty.exe, y Simular ataque bloquea aunque la lista esté vacía

**Arreglo:** Agregar bajo Action Mode de Exploit Protection for Additional Processes un plegable 'PROCESSES (n) +ADD' con input para nombres .exe que se listan debajo. Que 'Simular ataque' (atacan un programa propio, p. ej. putty.exe) solo bloquee si Action Mode = Block Y el proceso está en la lista; si falta, mostrar que nadie lo detuvo. Paso de guía extra: 'Agrega putty.exe'.

- [ ] arreglado

## guía exploit-logico

### a0830257d25d1b · distinta · prioridad 1 · lección m9-l4

> Es la sección de exploits lógicos. Aquí puedes prohibir que un programa cargue cierta DLL. En el ejemplo, example.exe no puede cargar example.dll.

**Falta:**
- Lista desplegable 'BLOCK LIST DLLS (0) +ADD'
- Columnas/campos 'Process Name' y 'Dll Name' con botón de confirmar (↵) y borrar (X)
- Nota 'Wildcards (*) are allowed'
- Texto real: 'Attackers can use existing mechanisms in the operating system to execute malicious code. By enabling this capability, XDR agent automatically protects endpoints from attacks that try to leverage common operating system mechanisms for malicious purposes.'

**Distinto:**
- La sección solo tiene Action Mode; en la imagen lo importante es la block list de DLLs por proceso

**No se puede practicar:**
- Agregar una fila Process Name = example.exe, Dll Name = C:\General\MyFolder\example.dll y ver que el contador pasa a (1)
- Simular ataque y ver que example.exe no puede cargar esa DLL

**Arreglo:** Debajo de Action Mode de Logical Exploits Protection, agregar un bloque plegable 'BLOCK LIST DLLS (n) +ADD'; al apretar +ADD aparece una fila con inputs 'Process Name' y 'Dll Name', botones ↵ (guardar) y X (borrar), y la nota 'Wildcards (*) are allowed'. Que Simular ataque use esa lista: si el proceso/DLL del ataque coincide, se bloquea. Añadir un paso a la guía exploit-logico para cargar example.exe / example.dll.

- [ ] arreglado

## guía agente-proteccion

### e36db950aa0774 · distinta · prioridad 1 · lección m9-l5

> Es la protección del propio agente, para que nadie lo apague. La primera opción es la principal. Debajo se protegen el servicio, los procesos, los archivos y el registro. Todo viene encendido.

**Falta:**
- Sub-opciones anidadas bajo XDR Agent Tampering Protection: 'Service Protection', 'Process Protection', 'Pipe Protection', cada una con 'Use Default (Enabled)'
- Opciones 'File Protection' y 'Registry Protection' con 'Use Default (Enabled)'
- Texto real: 'Configure agent security options that prevent unauthorized access or tampering with XDR agent components.'

**Distinto:**
- Agent Security solo tiene XDR Agent Tampering Protection; la imagen tiene 6 opciones
- Con Use Default marcado la imagen muestra el campo en gris con placeholder 'Select'; el simulador muestra el valor ('Enabled') en texto

**No se puede practicar:**
- Ver y cambiar la protección del servicio, procesos, pipes, archivos y registro
- Entender que la primera opción es la principal y las otras cuelgan de ella

**Arreglo:** En PROFILES['Agent Settings']['Agent Security'] añadir ['Service Protection', ONOFF, 'Enabled'], ['Process Protection', ONOFF, 'Enabled'], ['Pipe Protection', ONOFF, 'Enabled'] anidadas con barra gris bajo XDR Agent Tampering Protection, y después ['File Protection', ONOFF, 'Enabled'], ['Registry Protection', ONOFF, 'Enabled'] al nivel principal. Opcional: si XDR Agent Tampering Protection = Disabled, deshabilitar las tres anidadas.

- [ ] arreglado

## guía qb-all

### 09ac7b89475118 · parecida · prioridad 2 · lección m10-l8

> El recuadro marca All Actions: busca en todos los tipos de eventos a la vez. Es útil cuando no sabes si la pista está en un archivo, en la red o en el registro.

**Falta:**
- Interruptor 'New mode' / 'Legacy mode' (switch con ícono i) arriba a la derecha
- Etiqueta negra 'Deprecated in the next release' bajo la tarjeta Network
- Textos en inglés de las tarjetas: 'Search on all event types in a combined query', 'Search on process execution and injection by name, hash and more', etc.

**Distinto:**
- El modo se cambia con un botón 'Legacy mode: ON/OFF' en vez de un switch entre 'New mode' y 'Legacy mode'
- Network muestra 'deprecated' pequeño junto al título en vez del aviso negro 'Deprecated in the next release'
- Las descripciones de las tarjetas están en español
- Image Load, Event Log, Network Connections y Authentication salen en gris (no se pueden abrir)
- El simulador agrega botones 'XQL Search' y 'Graph Search BETA' que en esta imagen no se ven (sí aparecen en otra imagen del modo legacy)

**Arreglo:** Reemplazar el botón por un switch con las etiquetas 'New mode' (izquierda) y 'Legacy mode' (derecha); en la tarjeta Network poner la insignia negra 'Deprecated in the next release'; usar las descripciones en inglés de la consola real en las 9 tarjetas (Process, File, Network, Image Load, Registry, Event Log, Network Connections, Authentication, All Actions).

- [ ] arreglado

### 7d1c904849b86b · parecida · prioridad 1 · lección m10-l8

> Es la búsqueda All Actions por dentro. Puedes sumar condiciones de proceso y de equipo, y abajo eliges el período: 24 horas, 7 días, un mes o uno propio. Un período corto responde más rápido.

**Falta:**
- Opciones de TIME 'Last 7D', 'Last 1M' y 'Custom'
- Subtítulo 'All actions' bajo 'FILE, NETWORK, REGISTRY, EVENT LOG, IMAGE LOAD AND PROCESS'
- Encabezado 'QUERY-xxxxxxx' y línea vertical con íconos
- Subtítulos 'Add Process to your search' y 'Add Host to your search'

**Distinto:**
- TIME ofrece 'Last 24H / Oct 14th 08:00 - 12:00 / Oct 14th 12:00 - 18:00' en vez de 'Last 24H / Last 7D / Last 1M / Custom' (recuadro de la imagen)
- PROCESS y HOST son píldoras '+ PROCESS' '+ HOST' en vez de tarjetas con subtítulo

**No se puede practicar:**
- No se puede elegir 7 días, un mes ni un período propio, que es lo que explica el texto de la imagen

**Arreglo:** En los formularios legacy cambiar los radios de TIME a 'Last 24H', 'Last 7D', 'Last 1M', 'Custom' (Custom abre selector de fecha desde/hasta) y filtrar los datos por ese período; agregar 'All actions' bajo el título y convertir los botones en tarjetas '+ PROCESS / Add Process to your search' y '+ HOST / Add Host to your search'.

- [ ] arreglado

## guía qb-proceso

### 4943c6896880d5 · parecida · prioridad 1 · lección m10-l8

> Es la búsqueda de procesos del modo antiguo. Arriba eliges si buscas ejecución o inyección. Abajo, los recuadros marcan campos para afinar: el hash MD5, quién lo firmó y el PID, que es el número del proceso.

**Falta:**
- Campo 'PATH'
- Campo 'MD5' (marcado con recuadro)
- Campo 'SIGNER' (marcado, aparece deshabilitado/gris)
- Campo 'PID' (marcado)
- Nota '[ Linux processes are always unsigned ]' junto a SIGNATURE
- Campos 'PROCESS_FILE_INFO', 'PROCESS_SCHEDULED_TASK_NAME', 'PROCESS_TOKEN_INFORMATION', 'DEVICE_TYPE', 'DEVICE_SERIAL_NUMBER'
- Encabezado 'QUERY-xxxxxxx' y línea vertical con ícono de proceso
- Subtítulos 'Add Process to your search' / 'Add Host to your search' en los botones PROCESS y HOST

**Distinto:**
- El simulador solo tiene NAME, CMD, SHA256, USER_NAME, SIGNATURE; orden distinto (imagen: NAME, PATH, CMD / MD5, SHA256, USER_NAME / SIGNATURE, SIGNER, PID / ...)
- SIGNATURE es texto libre; en la imagen es desplegable
- Botones '+ PROCESS' y '+ HOST' son píldoras simples en vez de tarjetas con subtítulo

**No se puede practicar:**
- No se puede buscar por MD5, firmante (SIGNER) ni PID, que son los tres campos que la imagen destaca

**Arreglo:** Agregar al formulario Process legacy, en este orden de 3 columnas: NAME, PATH, CMD / MD5, SHA256, USER_NAME / SIGNATURE (desplegable, nota '[ Linux processes are always unsigned ]'), SIGNER (gris hasta elegir SIGNATURE), PID / PROCESS_FILE_INFO, PROCESS_SCHEDULED_TASK_NAME, PROCESS_TOKEN_INFORMATION / DEVICE_TYPE, DEVICE_SERIAL_NUMBER. Mapear MD5, PATH, SIGNER y PID a columnas de xdr_data (action_process_image_md5, action_process_image_path, action_process_signature_vendor, action_process_os_pid) y dar datos de ejemplo. Botones como tarjetas 'PROCESS / Add Process to your search' y 'HOST / Add Host to your search'.

- [ ] arreglado

## guía qb-host

### e347708afb3585 · parecida · prioridad 1 · lección m10-l8

> Con el botón HOST sumas condiciones sobre el equipo: su nombre, IP, dirección MAC, sistema operativo y tipo de instalación. Así buscas, por ejemplo, un proceso solo en equipos Windows.

**Falta:**
- Campo 'HOST MAC ADDRESS' (marcado con recuadro)
- Campo 'INSTALLATION_TYPE' (desplegable, marcado con recuadro)
- Ícono de monitor con texto 'On host' a la izquierda del bloque HOST
- Resumen 'PROCESS / Execution' encima del bloque HOST y encabezado 'QUERY-xxxxxxx'
- Subtítulos 'Add Process to your search' y 'Add Host to your search'

**Distinto:**
- El bloque se titula 'HOST (en qué equipo)' en vez de 'HOST'
- HOST OS es texto libre; en la imagen es desplegable
- El formulario de Process sigue abierto completo en vez de colapsarse a 'PROCESS Execution'

**No se puede practicar:**
- No se puede filtrar por MAC ni por tipo de instalación

**Arreglo:** En el bloque HOST mostrar HOST_NAME, HOST IP, HOST MAC ADDRESS / HOST OS (desplegable: Windows, Linux, macOS), INSTALLATION_TYPE (desplegable) con título 'HOST' e ícono 'On host'; mapear MAC a agent_mac_addresses e INSTALLATION_TYPE a agent_install_type con datos de ejemplo; botones como tarjetas con subtítulo.

- [ ] arreglado

## guía xql-helper

### 06205d9a54c1bb · distinta · prioridad 1 · lección m8-l1

> Al escribir dataset igual y dos letras, el editor ya propone xdr_data. Arriba a la derecha, en Timeframe, eliges el período. Abajo, XQL Helper explica cada comando con ejemplos.

**Falta:**
- Autocompletado al escribir: lista desplegable con 'xdr_data', 'xdr_dhcp' y etiqueta 'dataset name', con panel de descripción al lado
- Marca de error (X roja) en el número de línea mientras la consulta está incompleta
- Selector 'Timeframe:' con valor 'Last 1 day' y flecha (recuadrado)
- Ícono calendario-reloj
- Buscador 'Search any value here...' con lupa en XQL Helper
- Tarjetas de XQL Helper con el texto oficial ('Use dataset to specify the dataset...', 'syntax examples:', 'Dataset Query Examples:') e ícono ↗ para abrir documentación
- Flecha > para paginar las tarjetas

**Distinto:**
- El buscador de XQL Helper está en español ('Buscar un comando, por ejemplo: replace') en vez de 'Search any value here...'
- Las tarjetas tienen descripciones cortas en español en vez del texto 'Use <comando> to ...' con 'syntax examples:'
- Time frame es select 'Last 24H', no 'Last 1 day'
- Apretar una tarjeta pega el ejemplo en la consulta; en la imagen la tarjeta se lee y se abre con ↗

**No se puede practicar:**
- Escribir 'dataset =xd' y ver que el editor propone xdr_data / xdr_dhcp para elegir con clic o Enter

**Arreglo:** Agregar autocompletado al editor: al escribir después de 'dataset =' mostrar lista con los datasets que coinciden (xdr_data, xdr_dhcp…) con la etiqueta gris 'dataset name' y un panel de descripción a la derecha; elegir con clic/Enter. Mientras la línea es inválida mostrar X roja en el margen. Renombrar el selector a 'Timeframe:' con opciones 'Last 1 day', etc. En XQL Helper usar buscador 'Search any value here...', tarjetas en grilla de 3 con texto 'Use <cmd> to …', 'syntax examples:' y ejemplos, ícono ↗ en la esquina y flecha > para la siguiente página.

- [ ] arreglado

## guía tiempo

### 523793374008a6 · distinta · prioridad 1 · lección m8-l2

> El recuadro marca los botones de tiempo: 24 horas, 7 días, 1 mes o Custom, para poner tus fechas. Compárala con la anterior: son dos formas de hacer lo mismo.

**Falta:**
- Botones de tiempo '24H', '7D', '1M', 'Custom' arriba a la derecha (lo recuadrado)
- Selector de fechas que abre 'Custom'
- Interruptor 'Translate to XQL BETA'
- Ícono calendario-reloj, divisor arrastrable, escudo y barra de íconos de resultados, panel FIELDS

**Distinto:**
- El período se elige con un select 'Time frame:' (Last 24H / Oct 14th 08:00 - 12:00 …) en vez de los botones 24H/7D/1M/Custom
- La guía no enseña la otra forma (config timeframe en el código) que la lección compara

**No se puede practicar:**
- Apretar 24H, 7D o 1M y que la consulta use ese período
- Apretar Custom y elegir fecha/hora desde-hasta

**Arreglo:** Reemplazar el select 'Time frame:' por un grupo de botones '24H', '7D', '1M', 'Custom' (el activo resaltado en azul); 'Custom' abre un selector de rango con fecha y hora de inicio y fin (permite Oct 14th 08:00 - 12:00). Mantener que 'config timeframe between …' en el código tenga prioridad y deje los botones en gris, como en la imagen 0379a8642ec1cd.

- [ ] arreglado

## guía nueva

### 5dab5409976788 · parecida · prioridad 2 · lección m8-l11

> Primer paso: en Query Center, pulsa New XQL Query, arriba a la derecha.

**Falta:**
- Barra de filtros arriba de la tabla: chip 'Query Status = Running', botón '+OR', ícono papelera, ícono guardar filtro y 'Revert'
- Ícono refrescar y botón embudo con contador (1) junto a '+ New XQL Query'
- Casilla de selección en cada fila y en el encabezado
- Columna 'TIMESTAMP' con orden ↓↑
- Embudo en cada encabezado de columna
- Ícono escudo junto al título 'Query Center'
- Estado vacío 'There are no queries' cuando el filtro no trae nada

**Distinto:**
- Orden de columnas: imagen TIMESTAMP, QUERY STATUS, QUERY NAME, QUERY DESCRIPTION; simulador Query Name, Execution ID, Query ID, Query Status, Num of Results, Query Description
- El menú lateral del simulador agrupa Query Center bajo 'Investigation & Response'; en la imagen está en Incident Response > Investigation

**No se puede practicar:**
- Filtrar la tabla por Query Status y quitar el filtro con Revert

**Arreglo:** Agregar a Query Center la barra de filtros (chip editable 'Query Status = Running', '+OR', papelera, guardar, 'Revert'), íconos refrescar y embudo con contador junto a '+ New XQL Query', casillas por fila, columna TIMESTAMP ordenable y embudos en encabezados. El botón '+ New XQL Query' ya funciona igual.

- [ ] arreglado

### a40f3f861f2e40 · distinta · prioridad 1 · lección m10-l8

> El botón New XQL Query abre el editor vacío. Al empezar a escribir, te sugiere los comandos disponibles. También puedes fijar el período de tiempo a la derecha.

**Falta:**
- Lista de sugerencias al empezar a escribir (file_search 'action', alter, arrayexpand, bin, call, cold_dataset, comp, config, datamodel, dataset, dedup, fields 'command') con panel de descripción ('Enables a trigger to search for files using a Cortex XDR agent.')
- Time frame como desplegable 'Last 1 day'
- Interruptor 'Translate to XQL BETA'
- Save as y Run deshabilitados (gris) con el editor vacío
- Ícono calendario-reloj
- Íconos refrescar y embudo junto a '+ New XQL Query'

**Distinto:**
- Save as y Run están siempre activos aunque el editor esté vacío
- El selector dice 'Last 24H' en vez de 'Last 1 day'

**No se puede practicar:**
- Empezar a escribir y elegir un comando de la lista de sugerencias

**Arreglo:** Agregar autocompletado de comandos en el editor: con el cursor al inicio de una etapa mostrar lista de comandos/acciones con su tipo gris ('command', 'action') y un panel de descripción del elemento resaltado; navegar con flechas y aceptar con Enter/clic. Deshabilitar Save as y Run mientras el editor esté vacío. Cambiar etiqueta del período a 'Last 1 day'.

- [ ] arreglado

## guía escaneo-periodico

### 24e15d0a71d736 · distinta · prioridad 1 · lección m9-l3

> Eliges cada semana o cada mes, con día y hora. En el ejemplo, los domingos a medianoche.

**Falta:**
- Al elegir Periodic Scan = Enabled: radio 'Run weekly at:' con menú de día ('Sun') y hora '00 : 00'
- Radio 'Run monthly at:' con menú de semana ('First'), menú de día ('Sun') y hora '00 : 00' (deshabilitado si no está elegido)

**Distinto:**
- El simulador solo deja elegir Enabled/Disabled; el propio coach admite 'En la consola real, además eliges semana o mes, día y hora'

**No se puede practicar:**
- Elegir entre semanal o mensual, el día y la hora del escaneo (lo que el recuadro marca)
- Que al cambiar a 'Run monthly at' se habiliten sus campos y se deshabiliten los de 'Run weekly at'

**Arreglo:** En la opción 'Periodic Scan' de console-screens.js, cuando el valor sea Enabled, mostrar un sub-bloque con dos radios: 'Run weekly at:' [select Sun..Sat] [hh]:[mm] y 'Run monthly at:' [select First/Second/Third/Fourth/Last] [select Sun..Sat] [hh]:[mm]; el radio activo habilita sus controles. Agregar un paso a la guía escaneo-periodico: 'Elige Run weekly at, Sun, 00:00' y validar esos valores antes de Create.

- [ ] arreglado

### 47d26adc8c0d08 · parecida · prioridad 2 · lección m9-l3

> El recuadro marca el escaneo periódico. Aquí está encendido, pero de fábrica viene apagado.

**Falta:**
- Bloque de horario bajo Periodic Scan: 'Run weekly at:' (Sun, 00:00) y 'Run monthly at:' (First, Sun, 00:00)
- Descripción en inglés de la sección y 'FOLDERS IN ALLOW LIST (0) +ADD'

**Distinto:**
- En la imagen el desplegable de Periodic Scan muestra 'Enabled' con 'Use Default (Disabled)' desmarcado a la derecha; el simulador lo reproduce, pero sin el bloque de horario que aparece al habilitarlo

**No se puede practicar:**
- Ver que al poner Enabled aparece el horario (semanal/mensual)

**Arreglo:** Igual que 24e15d0a71d736: al elegir Enabled en 'Periodic Scan' mostrar el bloque 'Run weekly at:' / 'Run monthly at:' con sus menús y hora; añadir la descripción 'Scan your endpoints and attached removable drives for dormant malware that is not actively attempting to run.'

- [ ] arreglado

## guía desaislar

### 6e11518e92e553 · distinta · prioridad 1 · lección m10-l3

> Es la forma de quitar el aislamiento desde la consola: clic derecho sobre el equipo y Cancel Endpoint Isolation. La otra forma es en el propio equipo, con la herramienta Cytool.

**Falta:**
- Pantalla 'Endpoint Isolation' (Action Center > Currently Applied Actions > Endpoint Isolation) con columnas 'ENDPOINT NAME', 'ENDPOINT ISOLATED', 'ISOLATION DATE'
- Menú de clic derecho en esa tabla: 'Edit Isolation Comment', 'Cancel Endpoint Isolation', 'Copy text to clipboard', 'Copy entire row'
- Texto 'Found 1 result, 1 Selected (Clear Selection)'

**Distinto:**
- El simulador quita el aislamiento desde All Endpoints > Security Operations; la imagen lo hace desde la tabla Endpoint Isolation del Action Center

**No se puede practicar:**
- Abrir la lista de equipos aislados, clic derecho y 'Cancel Endpoint Isolation'
- Editar el comentario del aislamiento

**Arreglo:** Crear la pantalla 'Endpoint Isolation' (accesible desde Action Center > Currently Applied Actions > Endpoint Isolation) que liste los equipos con isolated=true con columnas ENDPOINT NAME, ENDPOINT ISOLATED, ISOLATION DATE (guardar fecha al aislar). Su menú de fila: 'Edit Isolation Comment' (diálogo de texto), 'Cancel Endpoint Isolation' (reusa unisolate), 'Copy text to clipboard', 'Copy entire row'. En la guía desaislar, el paso 4 debe ir a Action Center > Endpoint Isolation y usar ese menú.

- [x] arreglado (tanda 3: Endpoints y respuesta)

## misión terminal

### f73d6dfa15f223 · parecida · prioridad 1 · lección m9-l1

> Es el menú del clic derecho. Tiene tres grupos: Endpoint Control, Security Operations y Endpoint Data. Las imágenes siguientes abren uno por uno.

**Falta:**
- Tercer grupo 'Endpoint Data ›'
- Opciones 'Copy text to clipboard', 'Copy entire row', 'Show rows with 'Server'', 'Hide rows with 'Server'' separadas por líneas
- Fila seleccionada con casilla marcada al hacer clic derecho; barra de filtro y 'Clear Selection'

**Distinto:**
- El menú del simulador tiene solo 'Endpoint Control' y 'Security Operations'
- Se abre con ⋮ en vez de clic derecho sobre toda la fila (el recuadro marca la fila completa)

**No se puede practicar:**
- Clic derecho en cualquier celda de la fila para abrir el menú con los tres grupos

**Arreglo:** Reusar el bloque 'common' que ya existe en menuHTML para grids (Copy text to clipboard, Copy entire row, Show rows with '…', Hide rows with '…') también en el menú del equipo, agregar sub 'Endpoint Data', y que el clic derecho sobre la fila marque la casilla y abra el menú en la posición del cursor.

- [x] arreglado (tanda 3: Endpoints y respuesta)

## misión bioc

### 0f8d123460918e · parecida · prioridad 2 · lección m10-l9

> Es la misma pantalla, pero el recuadro marca los formularios: proceso, archivo, red, carga de imagen, registro, eventos y conexiones de red. Eliges uno y llenas campos, sin escribir código.

**Falta:**
- Separador "OR" entre XQL Search y los formularios
- Descripciones en inglés de cada formulario: "Search on process execution and injection by name, hash and more", "Search on file create, write, read, delete and rename by file name and path", "Search on network outgoing, incoming by IP address, port and more", "Search on module load into process events by module ids and more", "Search on registry write, rename and delete by value path and data", "Search on event log data, including Windows and Linux event logs, by description, event ID and more", "Search on network connections by session attributes or participants attributes"

**Distinto:**
- En la imagen es una página completa (botón grande XQL Search arriba, OR, y 5 tarjetas en una fila + 2 abajo); en el simulador es una ventana modal con cuadrícula de 2 columnas
- Las descripciones están en español y resumidas
- Image Load, Event Log y Network Connections aparecen en gris en el simulador: no abren formulario

**No se puede practicar:**
- Elegir Image Load, Event Log o Network Connections y llenar su formulario

**Arreglo:** Convertir la ventana en una pantalla de selección: botón negro "XQL Search" arriba, texto "OR" y debajo 7 tarjetas (Process, File, Network, Image Load, Registry en la primera fila; Event Log, Network Connections en la segunda) con las descripciones en inglés de la imagen. Hacer que Image Load, Event Log y Network Connections abran también su formulario (al menos con sus campos básicos y Test/Save).

- [ ] arreglado

### 23b61b2ab20f72 · distinta · prioridad 1 · lección m10-l9

> Es el formulario de archivo, numerado. Uno, el nombre de la regla. Dos, el tipo. Tres, las acciones: crear, leer, renombrar, borrar o escribir. Cuatro, los datos del archivo. Cinco, qué proceso y en qué equipo. Seis, Test, para probarla con datos pasados. Siete, Save. Prueba siempre antes de guardar.

**Falta:**
- Formulario de tipo FILE con el ícono y la etiqueta "FILE" como Entity Type
- Casilla "All" en Actions (además de create, read, rename, delete, write)
- Atributos de archivo: PREVIOUS_NAME, PREVIOUS_PATH, MD5, SHA256, ACTION_DISK_DRIVER_NAME, FILE_SYSTEM_TYPE, ACTION_IS_VFS, DEVICE_TYPE, DEVICE_SERIAL_NUMBER (el formulario File del simulador solo tiene NAME y PATH)
- Tarjetas "PROCESS - Add Process to your search" y "HOST - Add Host to your search" (Actor Progress and Location)
- Línea vertical azul que une Rule Name, Entity Type y las condiciones

**Distinto:**
- La misión abre el formulario PROCESS (Execution / Injection, NAME, CMD, SHA256, USER_NAME, SIGNATURE) en vez del formulario FILE que muestra la imagen
- Rule Name aparece como caja con etiqueta; en la imagen es el nombre "BIOC-304" en cursiva sobre la línea
- + PROCESS y + HOST son botones pequeños; en la imagen son tarjetas con título azul y subtítulo
- Botones Cancel / Test / Save: en la imagen Test y Save son negros y Cancel es texto

**No se puede practicar:**
- Practicar el formulario de tipo Archivo: marcar las acciones create/read/rename/delete/write o All, llenar atributos del archivo, agregar proceso y equipo, Test y luego Save

**Arreglo:** Hacer que esta imagen abra el formulario File (bioc-form:file). Ampliar LEGACY.file con los campos NAME, PREVIOUS_NAME, PATH, PREVIOUS_PATH, MD5, SHA256, ACTION_DISK_DRIVER_NAME, FILE_SYSTEM_TYPE, ACTION_IS_VFS, DEVICE_TYPE, DEVICE_SERIAL_NUMBER en dos columnas con operador "=". Agregar casilla "All" que marca/desmarca las 5 acciones. Mostrar Entity Type como ícono + "FILE", y las tarjetas "PROCESS / Add Process to your search" y "HOST / Add Host to your search". Botonera abajo: Cancel (texto), Test y Save (negros). Mantener la lógica actual de Test con falsos positivos.

- [ ] arreglado

### 2594a34e1c63c4 · parecida · prioridad 2 · lección m10-l9

> Es el paso dos: clic derecho sobre la regla BIOC, Add to restrictions profile, y eliges el perfil. Solo aparece un perfil de Windows, porque es el único que tiene la opción activada. Desde ahora la regla no solo avisa: bloquea.

**Falta:**
- Opciones del menú: Export, Delete, Open in rule builder (con submenú), Copy text to clipboard, Copy entire row
- Subtítulo "This BIOC rule may not be applicable to certain operation systems"
- Texto "1/1 compatible rules" bajo cada plataforma
- Lista desplegable "Select profiles:" con buscador "Filter" y la opción "Default (Copy)"
- Texto "No matching profiles" en macOS y Linux cuando no hay perfiles
- Íconos de macOS, Windows y Linux; macOS, Windows, Linux en ese orden

**Distinto:**
- El menú del simulador tiene solo 4 opciones y en otro orden (Add to restrictions profile primero); en la imagen el orden es Disable, Edit, Export, Save as new, Delete, Open in rule builder, Add to restrictions profile, Copy text to clipboard, Copy entire row
- Los perfiles se eligen con casillas en fieldsets; en la imagen es un desplegable por plataforma
- Orden de columnas: el simulador pone Windows, macOS, Linux
- El botón Add debería quedar en gris hasta que se elija un perfil; falta Cancel como texto y la X para cerrar

**Arreglo:** Menú contextual con las 9 opciones en el orden de la imagen (las no usadas pueden mostrar un aviso). Ventana "Add to Restrictions Profile": encabezado "Add 1 BIOC Rule to the following profiles:" + subtítulo, tres columnas macOS profiles / Windows profiles / Linux profiles con ícono, "1/1 compatible rules" y un desplegable "Select profiles:" que abre lista con "Filter" y casillas de perfiles (solo los que tienen Custom Prevention Rules activo); "No matching profiles" si no hay. Add deshabilitado hasta marcar uno.

- [ ] arreglado

### a71d9d8cb77023 · parecida · prioridad 2 · lección m10-l9

> Es la página de reglas BIOC, con 372 reglas. La columna Behavior muestra qué comportamiento busca cada una. Para traer reglas de otra instancia está el botón Import Rules, al lado de Add BIOC, que es el que aparece marcado y sirve para crear una nueva.

**Falta:**
- Título "BIOC Rules" con "Found N out of N results"
- Indicador "Content up to date"
- Enlace "Analytics BIOC Rules"
- Botón "Import Rules" al lado de "+ Add BIOC"
- Botón de filtro y menú ⋮ junto a Add BIOC
- Barra de filtros "Status = Enabled" con íconos papelera y guardar, y "Revert"
- Columnas MODIFICATION TIME, EXCEPTIONS y casilla de selección por fila

**Distinto:**
- El título es "Detection Rules" con pestañas IOC/BIOC/Correlation; en la imagen la página se llama "BIOC Rules"
- Columnas del simulador: Name, Type, Severity, Behavior, Coincidencias, Prevención; en la imagen: MODIFICATION TIME, NAME, TYPE, BEHAVIOR, EXCEPTIONS, SEVERITY
- + Add BIOC está a la izquierda; en la imagen está arriba a la derecha, junto a Import Rules
- Behavior en la imagen muestra el tipo en azul (Registry, Process, File) y el texto "[ action type = ... ]"

**No se puede practicar:**
- Apretar Import Rules para traer reglas de otra instancia

**Arreglo:** En la pestaña BIOC, encabezado "BIOC Rules  Found X out of X results", a la derecha: "Analytics BIOC Rules", "Import Rules" (abre ventana para subir archivo de reglas) y "+ Add BIOC" negro, más filtro y ⋮. Debajo, barra de filtro "Status = Enabled" con papelera, guardar y Revert. Tabla con casilla, MODIFICATION TIME, NAME, TYPE, BEHAVIOR, EXCEPTIONS, SEVERITY (se pueden dejar Coincidencias/Prevención como columnas extra al final). Agregar varias reglas de ejemplo (Registry, Process, File).

- [ ] arreglado

## guía politica-nueva

### 69437a9e95d2b9 · parecida · prioridad 2 · lección m9-l5

> Paso uno de una regla: nombre, plataforma y un perfil de cada tipo. Si no quieres cambiar alguno, déjalo en Default.

**Falta:**
- Indicador de pasos 1 General – 2 Target – 3 Summary (recuadro)
- Campo Description
- Desplegable Platform (en el simulador es texto fijo)
- Perfiles "Agent Settings" y "Exceptions" (Default (No Exceptions))

**Distinto:**
- Es una ventana chica con los campos en una columna; en la imagen es página completa con Policy Name/Description a la izquierda y Platform + perfiles a la derecha
- Faltan 2 de los 5 tipos de perfil: el simulador solo tiene Exploit, Malware, Restrictions

**No se puede practicar:**
- Cambiar la plataforma y que cambien los perfiles disponibles

**Arreglo:** Convertir Create New Policy en página completa con el indicador de 3 pasos arriba. Paso 1: a la izquierda "* Policy Name" y "Description"; a la derecha "* Platform" (desplegable Windows/macOS/Linux con ícono) y los 5 desplegables Exploit, Malware, Restrictions, Agent Settings, Exceptions ("Default (No Exceptions)"). Botones Cancel / Next.

- [ ] arreglado

### d33bd1d49e9730 · distinta · prioridad 1 · lección m9-l5

> Paso dos: a qué equipos. Puedes marcarlos a mano o usar filtros. Para muchos equipos, conviene filtrar por grupo.

**Falta:**
- Indicador de pasos con General marcado en verde y Target activo
- Tabla "Endpoints" con "Found 11 out of 19 results, 1 Selected (Clear Selection)"
- Filtros fijos (Platform = Windows, Endpoint Status != Uninstalled) y constructor de filtro "Select field / Search / Value" con +AND / +OR
- Columnas ENDPOINT NAME, ENDPOINT TYPE, ENDPOINT STATUS, OPERATING SYSTEM, AGENT VERSION, IP ADDRESS, IPV6 ADDRESS, USER, ENDPOINT ALIAS
- Casillas para marcar equipos a mano
- Aviso "Use filters and / or manually select endpoints to create a target"

**Distinto:**
- El simulador solo tiene un desplegable "Group"; no se pueden marcar equipos a mano ni armar filtros

**No se puede practicar:**
- Marcar equipos uno por uno
- Filtrar por un campo (p. ej. grupo) y ver cuántos equipos quedan

**Arreglo:** Paso 2 como página: tabla de equipos (de All Endpoints, filtrados por la plataforma elegida) con casillas y las columnas de la imagen; arriba filtros fijos Platform = Windows y Endpoint Status != Uninstalled, y un constructor "Select field / Value" con +AND/+OR (incluir Group). Mostrar "Found X out of Y results, N Selected (Clear Selection)". El Target resultante es la selección manual o el filtro.

- [ ] arreglado

### 9c830eeec7a016 · parecida · prioridad 2 · lección m9-l5

> Paso tres: revisas y haces clic en Done. Todavía no queda guardada.

**Falta:**
- Indicador de pasos con General y Target en verde y Summary activo (recuadro)
- Bloque General con Name y Description (None)
- Bloque de plataforma (ícono Windows) con Exploit, Malware, Restrictions, Agent Settings, Exceptions
- Bloque Target ("Selected 1 Endpoint")
- Botón Back

**Distinto:**
- Ventana chica con lista de 5 datos; en la imagen es página completa en tres bloques
- Faltan Agent Settings y Exceptions
- Botonera: en la imagen Cancel, Back y Done abajo a la derecha

**No se puede practicar:**
- Volver atrás con Back para corregir

**Arreglo:** Paso 3 como página: indicador de pasos, bloque General (Name, Description), bloque de plataforma con los 5 perfiles, bloque Target ("Selected N Endpoint(s)" o el filtro), y botonera Cancel / Back / Done. Back vuelve al paso 2 conservando los datos.

- [ ] arreglado

### 1180af41307987 · parecida · prioridad 2 · lección m9-l5

> Este es el paso que se olvida. Abajo dice Unsaved policy changes. Ordena la regla y haz clic en Save; si no, se pierde.

**Falta:**
- Índice lateral "POLICY MANAGEMENT": Prevention (Policy Rules, Profiles, Global Exceptions), Extensions (Policy Rules, Profiles, Device Permanent Exceptions, Device Temporary Exceptions), Settings (Device Management)
- "Found 12 results" y aviso "View Risks associated with 7 policies"
- Grupos por plataforma: Windows, macOS, Linux, Android, iOS, Serverless Function
- Columnas PLATFORM, EXPLOIT, AGENT SETTINGS
- Burbuja "To complete the policy configuration, verify the order and content of the rules or re-order it to assign agents with the correct policy."
- Botón Cancel junto a Save
- Íconos de advertencia en perfiles con riesgo

**Distinto:**
- "Unsaved policy changes" y Save están arriba de la tabla; en la imagen están en la barra inferior: aviso rojo a la izquierda, Cancel y Save a la derecha
- "Add Policy" en la imagen es un botón con flecha desplegable

**No se puede practicar:**
- Cancel descarta los cambios no guardados

**Arreglo:** Mover el aviso a una barra fija inferior: "⚠ Unsaved policy changes" en rojo a la izquierda y Cancel / Save a la derecha; mostrar al lado la burbuja "To complete the policy configuration, verify the order...". Cancel deshace la regla nueva. Agrupar la tabla por plataforma y agregar las columnas faltantes. Opcional: índice lateral POLICY MANAGEMENT.

- [ ] arreglado

## guía tablero

### 2014ae869fa491 · distinta · prioridad 1 · lección m4-l3

> Es un panel de inicio. El curso habla del panel de incidentes, pero la captura muestra Agent Management, el de los agentes. Hay 12: 11 conectados y 1 desconectado. También se ve qué sistema y qué versión tiene cada uno, y los equipos con más casos.

**Falta:**
- Tablero "Agent Management" con selector de tablero (flecha junto al título)
- Widget "Agent Status Breakdown" (dona con 12 AGENTS, Connected / Disconnected)
- Widget "Top Hosts (Top 10 | Last 30 days)" con Host Name y Cases Breakdown
- Widgets "Operating System Type Distribution", "Agent Version Breakdown (Top 5)", "Agent Content Version Breakdown (Top 5)"
- "Data is up to date" y menú ⋮
- Submenú Dashboards & Reports: Dashboard, Reports, Dashboard Manager, Report Templates, Widget Library

**Distinto:**
- El simulador muestra un tablero "Security Operations" con tarjetas (Casos abiertos, Issues críticos y altos, Agentes conectados, Acciones de respuesta) y barras, no el de Agent Management
- Textos en español

**No se puede practicar:**
- Cambiar de tablero con el selector del título
- Apretar una porción de la dona para ir a la lista de agentes

**Arreglo:** Agregar un selector junto al título del Dashboard para cambiar entre tableros, y un tablero "Agent Management" con: dona Agent Status Breakdown (Connected/Disconnected, total AGENTS), lista Top Hosts con Cases Breakdown, y donas Operating System Type Distribution, Agent Version Breakdown (Top 5), Agent Content Version Breakdown (Top 5), calculadas desde los endpoints simulados. Clic en Connected/Disconnected lleva a All Endpoints filtrado.

- [ ] arreglado

## pantalla parecida: cases|Case War Room

### 2be14b5986020a · distinta · prioridad 1 · lección m10-l12

> La entrada con fondo marrón está marcada como nota. En el menú de la derecha dice Unmark note, que sirve para quitarle la marca. Se usa para destacar lo importante entre muchos mensajes.

**Falta:**
- Separador de fecha ('Apr 3rd 2024')
- Fecha y hora en cada entrada
- Botón 'Actions ⌄' por entrada
- Menú Actions: 'Mark as note' / 'Unmark note', 'View artifact in new tab', 'Add Tags'
- Fondo resaltado (marrón) en la entrada marcada como nota

**Distinto:**
- Las entradas son bloques simples 'Sistema' / 'Tú' sin fecha ni acciones

**No se puede practicar:**
- Marcar una entrada como nota y quitarle la marca
- Abrir la entrada en pestaña nueva
- Agregar tags a una entrada

**Arreglo:** En cada entrada de la War Room agregar fecha-hora y un botón 'Actions ⌄' que abra un menú 'Mark as note' (cambia a 'Unmark note' y pinta la entrada con fondo destacado y borde naranja), 'View artifact in new tab' (abre la vista de b3fd924b312e9b) y 'Add Tags'.

- [x] arreglado (tanda 1: Casos y War Room)

### b3fd924b312e9b · distinta · prioridad 2 · lección m10-l12

> Es una sola entrada abierta en su propia pestaña, con buscador. Aquí es corta, pero conviene cuando un comando devuelve cientos de líneas.

**Falta:**
- Vista de una sola entrada de la War Room abierta en pestaña propia: encabezado '#CASE-<id>' con estrella, autor y fecha
- Buscador 'Search...' sobre el contenido de la entrada
- Contenido de la entrada (ej. '!Print value="pop"')

**Distinto:**
- No existe forma de abrir una entrada por separado

**No se puede practicar:**
- Abrir una entrada con 'View artifact in new tab' y buscar texto dentro de una salida larga

**Arreglo:** Desde el menú Actions de una entrada (ver 2be14b5986020a), 'View artifact in new tab' abre una pantalla/pestaña con el título '#CASE-214', autor, fecha, un campo 'Search...' que resalta coincidencias y el contenido completo. Incluir al menos una entrada larga (salida de un comando de cientos de líneas) para que el buscador tenga sentido.

- [x] arreglado (tanda 1: Casos y War Room)

## guía insights

### 5071a6dc577a16 · distinta · prioridad 1 · lección m10-l2

> La pestaña se divide en dos: 2 alertas y 5 insights. Abajo está el menú de clic derecho sobre un issue, con las mismas acciones que en la tabla general. Los insights son los issues de menor gravedad, que dan contexto.

**Falta:**
- Interruptor segmentado '2 Alerts' / '5 Insights'
- Título 'Issues in this Case' + 'Found 2 results, 1 Selected (Clear Selection)'
- Columna de checkbox y columna ISSUE ID; columna ISSUE DOMAIN
- Íconos de exportar, refrescar, filtro y ⋮ arriba a la derecha
- Menú de clic derecho completo: Change Status, Change Severity, Change Assignee, Investigate Causality Chain, Run Automation, Manage Issue, Pivots to views, Create Case, Copy text to clipboard, Copy entire row, Copy issue URL, Show rows with '...', Hide rows with '...'

**Distinto:**
- Insights no están separados: todos los issues van en una sola tabla
- Columnas Source/Host/User/Time en vez de ISSUE ID/NAME/SEVERITY/ISSUE DOMAIN
- El menú ⋮ no tiene Change Assignee, Create Case, Copy issue URL ni Show/Hide rows

**No se puede practicar:**
- Cambiar entre Alerts e Insights
- Seleccionar un issue con checkbox y abrir clic derecho

**Arreglo:** Agregar arriba de la tabla un toggle '<n> Alerts' | '<n> Insights' (insights = issues de gravedad baja/informativa marcados insight), texto 'Issues in this Case  Found n results, k Selected (Clear Selection)', checkbox por fila, columnas 'ISSUE ID', 'NAME', 'SEVERITY', 'ISSUE DOMAIN', 'CATEGORY', 'DESCRIPTION', 'STATUS'. Habilitar clic derecho en la fila con el menú completo de la imagen (reusar el de la tabla Issues y sumar Change Assignee, Create Case, Copy issue URL, Show/Hide rows).

- [ ] arreglado

### a5f2e47042a226 · parecida · prioridad 2 · lección m10-l11

> Son los issues del caso: 8 alertas y 10 insights. Hay dos de gravedad alta, archivos sospechosos que ya están en curso, y seis de AnyDesk en media. Atiende primero los altos.

**Falta:**
- Toggle '8 Alerts' / '10 Insights'
- 'Issues in this Case  Found 8 results'
- Checkbox por fila
- Columnas ISSUE DOMAIN, CATEGORY, DESCRIPTION
- Íconos exportar/refrescar/filtro/⋮

**Distinto:**
- Columnas Source, Host, User, Time (UTC) en vez de ISSUE DOMAIN, CATEGORY, DESCRIPTION
- Los insights se mezclan con las alertas
- Los estados son todos New; la imagen tiene 'In Progress' en los de gravedad alta

**No se puede practicar:**
- Separar alertas de insights
- Ver qué issues ya están In Progress

**Arreglo:** Igual que 5071a6dc577a16: toggle Alerts/Insights, contador 'Found n results', checkbox, columnas 'NAME', 'SEVERITY', 'ISSUE DOMAIN', 'CATEGORY', 'DESCRIPTION', 'STATUS' (Host/User pueden quedar como columnas opcionales). Poner algunos issues altos en 'In Progress' en los datos de ejemplo.

- [ ] arreglado

## guía arroba

### 91f8cd29d4ce6a · distinta · prioridad 1 · lección m10-l12

> Al escribir arroba aparece la lista de usuarios. Sirve para avisar a una persona, a un rol o a todo el equipo, y sumarlos a la investigación. Regla fácil: exclamación para comandos, arroba para personas.

**Falta:**
- Autocompletado al escribir '@': panel 'Users (80)' con lista de usuarios
- Panel derecho con descripción 'Send a notification to another user, or a group of users with a specified role and add them to the team'
- 'ARGUMENTS' con 'user ✓' y su explicación (user name, role name, team o here)

**Distinto:**
- El @ solo se prueba con un chip fijo '@equipo revisen este caso' que se envía como texto

**No se puede practicar:**
- Escribir '@', elegir un usuario, rol, 'team' o 'here' y enviarlo

**Arreglo:** Reusar el popover de '!' (ver 37c26a435af034): al escribir '@' mostrar 'Users (n)' con usuarios ficticios más 'team' y 'here'; a la derecha la descripción y ARGUMENTS 'user ✓'. Al elegir se completa '@usuario' y al enviar la War Room registra 'usuario fue notificado y agregado al equipo del caso'. Cambiar el paso 4 de la guía para que escriban '@' en lugar de apretar el chip.

- [ ] arreglado

## pantalla parecida: issues

### 1cf70a4dd15eab · distinta · prioridad 1 · lección m10-l1

> Muestra el truco para ver todos los datos de un issue. Con Alt presionado y clic derecho aparece al final del menú la opción Debug issue. Al elegirla se abre una ventana con todos los atributos en formato JSON, incluso los que no salen en la tabla.

**Falta:**
- Opción 'Debug issue' al final del menú de clic derecho (en la consola real aparece con Alt + clic derecho)
- Ventana 'Issue Id: <n>' con el JSON del issue y numeración de líneas
- Interruptor 'Json View' / 'Tree View'
- Lupa de búsqueda dentro del JSON
- Enlace 'Copy to clipboard'
- Ítems del menú: 'Change Assignee', 'Create Case', 'Copy text to clipboard', 'Copy entire row', 'Copy issue URL', 'Show rows with ...', 'Hide rows with ...'
- Barra de filtros: '*All Issues', 'Observation Time = Last 1M', 'Status != Resolved'
- Texto 'Found X out of Y results, 1 Selected (Clear Selection)' y columna de casillas

**Distinto:**
- El menú de fila solo tiene Change Status, Change Severity, Investigate Causality Chain, Run Automation, Manage Issue y Pivots to views
- Los filtros son botones en español ('Sin excluidos', 'Críticos y altos', 'Con estrella', 'Todos') en vez de la barra de filtros de Cortex

**No se puede practicar:**
- Alt + clic derecho sobre un issue no muestra 'Debug issue'
- No se puede abrir el JSON completo del issue ni ver los campos ocultos (category, detection_method, matching_info, etc.)

**Arreglo:** En el menú de issue (menuHTML kind 'issue') agregar, cuando el clic derecho viene con Alt (e.altKey), un separador y el ítem 'Debug issue'. Al apretarlo, abrir un diálogo 'Issue Id: <alert_id>' con dos pestañas 'Json View' y 'Tree View', el JSON del issue con todos sus campos (incluso los que no salen en la tabla), una lupa para buscar y el enlace 'Copy to clipboard'. Completar el menú con 'Change Assignee', 'Create Case', 'Copy text to clipboard', 'Copy entire row', 'Copy issue URL', 'Show rows with ...' y 'Hide rows with ...'.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### 2926dbd77dfcfd · distinta · prioridad 2 · lección m10-l1

> Es lo mismo, pero en la tabla de issues. Aquí todos tienen la etiqueta DS, PANW/XDR Agent: los detectó el agente XDR. Como casos e issues comparten etiquetas, puedes filtrar igual en las dos tablas.

**Falta:**
- Columna 'TAGS' con etiquetas 'DS | PANW/XDR Agent'
- Columnas 'STARRED' (Yes), 'ISSUE DOMAIN' (Security), 'CATEGORY' (Malware)
- Botón 'Choose View' y 'Add Filters'
- Botón 'Findings Table'
- Contador de agrupados '+26' junto al nombre
- Iconos de filtro en cada encabezado de columna

**Distinto:**
- La tabla muestra Source/Host/User/Time/Status y no tiene ninguna columna de etiquetas
- Los filtros son botones en español en vez de 'Add Filters'

**No se puede practicar:**
- No se puede filtrar issues por etiqueta (Tags = DS: PANW/XDR Agent) ni comprobar que casos e issues comparten etiquetas

**Arreglo:** Agregar a la tabla de Issues la columna 'Tags' con chips 'DS | PANW/XDR Agent' (y otras fuentes, p. ej. 'DS | Firewall'), más 'Starred', 'Issue Domain' y 'Category'. Agregar 'Add Filters' que permita filtrar por Tags, y la misma columna Tags en Cases, para practicar que el mismo filtro sirve en las dos tablas.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

## guía abrir-issue

### 2426235e715210 · distinta · prioridad 1 · lección m10-l1

> A la izquierda está el menú: Cases and Issues, y dentro, Issues. En el centro está la tabla, con el nombre, la gravedad y el dominio de cada issue. La flecha muestra lo que pasa al hacer clic en una fila: se abre a la derecha un panel con el resumen, la descripción y la evidencia de ese issue.

**Falta:**
- Panel lateral derecho del issue (no ventana modal) con barra superior: gravedad, estrella, '#id', dominio, 'Open for 1 day', fuente
- Pestañas del panel: 'Overview', 'War Room', 'Work Plan'
- Sección 'Description' con Assignee, Status, Action, Created, Updated
- Bloques 'MITRE ATT&CK', 'Affected Assets', 'Linked Cases'
- Sección 'Evidence' con gráfico de nodos y controles + / − / centrar
- Sección 'Access Info' con tabla
- Columnas de la tabla: 'ISSUE DOMAIN', 'CATEGORY', 'OBSERVATION TIME', 'DESCRIPTION' y columna de casillas
- Barra de filtros '*All Issues', 'Observation Time = Last 1M', 'Status != Resolved', '+OR', papelera, guardar, recargar
- Botón 'Findings Table'
- Menú lateral con 'Cases & Issues' → 'Cases', 'Issues', 'Case Configuration'

**Distinto:**
- Al hacer clic en el issue se abre una ventana modal centrada con 6 campos y botones 'Cancel' / 'View Case ID-214', no un panel a la derecha con la tabla todavía visible
- Columnas de la tabla: Source, Host, User, Time (UTC), Status en vez de Issue Domain, Category, Observation Time, Description
- El menú izquierdo no tiene 'Case Configuration' dentro de Cases & Issues (muestra Starred Issues e Issue Exclusions)

**No se puede practicar:**
- No se puede ver el resumen, la descripción y la evidencia del issue en un panel lateral mientras la tabla sigue a la izquierda
- No se pueden recorrer las pestañas Overview / War Room / Work Plan del issue

**Arreglo:** Cambiar el clic en el nombre del issue para que abra un panel lateral derecho (la tabla queda a la izquierda, angosta) con: encabezado (badge de gravedad, ☆, #id, dominio, 'Open for N days', fuente), título, pestañas 'Overview', 'War Room', 'Work Plan'; en Overview: 'Description' + columna Assignee/Status/Action/Created/Updated, 'MITRE ATT&CK', 'Affected Assets', 'Linked Cases' (con enlace al caso) y 'Evidence' con un gráfico simple de nodos. Agregar columnas 'Issue Domain' y 'Category' a la tabla y la barra de filtros estilo Cortex.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

## misión estrella

### 7a956c1d758a2a · distinta · prioridad 1 · lección m10-l1

> Así se crea una regla de destacados. El botón Add Starring Configuration abre una ventana donde el nombre ya viene puesto, Star-11. La condición se arma con el filtro o con clic derecho sobre un valor: agregar los issues con gravedad crítica, o los que no la tengan.

**Falta:**
- Menú lateral 'CASE CONFIGURATION' con 'Automation Rules', 'Case Scoring', 'Starred Issues', 'Featured Fields' ('Hosts', 'Users', 'IP Addresses')
- Nombre por defecto 'Star - 11' en 'Configuration Name'
- Campo 'Comment' ('Define a value here...')
- Dentro del formulario, una tabla 'Issues' con 'Found N results' y constructor de condición 'Select field' / 'Search' / 'Value' con '+AND', '+OR' y papelera
- Menú de clic derecho sobre un valor: 'Copy text to clipboard', 'Copy entire row', 'Add issues with Critical to configuration', 'Add issues without Critical to configuration'

**Distinto:**
- El diálogo es chico con 'Configuration Name' (valor 'Servidor de archivos') y un selector 'Host'; la condición solo puede ser por equipo
- No hay tabla de issues dentro de la ventana

**No se puede practicar:**
- No se puede armar la condición con el filtro ni con clic derecho sobre un valor (gravedad crítica o no crítica)

**Arreglo:** Rehacer el diálogo 'Create New Issue Starring Configuration': 'Configuration Name' con valor 'Star - <n>', 'Comment', y debajo una mini tabla de Issues (Name, Severity, Issue Domain, Category) con barra de condición 'Select field / operador / Value' + '+AND' + '+OR'. Clic derecho en una celda debe ofrecer 'Add issues with <valor> to configuration' y 'Add issues without <valor> to configuration', que llenan la condición. Mover Starred Issues bajo 'Case Configuration' en el menú.

- [ ] arreglado

### 9b00c4cd940051 · distinta · prioridad 2 · lección m10-l1

> La tabla está filtrada con Starred = Yes, así que solo salen los destacados. La estrella junto al nombre es la señal visual. Úsalo al empezar el turno para ver primero lo prioritario.

**Falta:**
- Tabla de Issues filtrada con el chip 'Starred = Yes' en la barra de filtros
- Columna 'STARRED' con 'Yes'
- Estrella junto al nombre resaltada
- 'Choose View', '+OR', papelera, guardar

**Distinto:**
- La misión abre la página de reglas Starred Issues, no la tabla de Issues filtrada
- En Issues el filtro de destacados es el botón 'Con estrella', no un filtro 'Starred = Yes'

**No se puede practicar:**
- No se practica filtrar la tabla con Starred = Yes

**Arreglo:** Abrir esta imagen en la pantalla Issues con el filtro 'Starred = Yes' aplicado como chip en la barra de filtros, y agregar la columna 'Starred' (Yes/No). Reemplazar el botón 'Con estrella' por ese filtro.

- [ ] arreglado

### e054c078b112f4 · parecida · prioridad 2 · lección m10-l1

> Es la página de reglas para destacar issues, dentro de Case Configuration. Hay tres reglas, y la columna Description dice su condición: destacar los de gravedad crítica, media o alta. Todas están activas. Con el botón de arriba a la derecha se agrega otra.

**Falta:**
- Menú lateral 'CASE CONFIGURATION' con 'Automation Rules', 'Case Scoring', 'Starred Issues', 'Featured Fields' ('Hosts', 'Users', 'IP Addresses')
- Columnas 'STAR ID', 'MODIFICATION TIME', 'DESCRIPTION', 'COMMENT', 'USER' y casillas
- 'Found 3 results' e icono de refrescar

**Distinto:**
- Columnas 'Condición' e 'Issues que cumplen' en español en vez de 'Description' (severity = Critical)
- Solo 1 regla de ejemplo ('Críticos') en vez de tres por gravedad
- Starred Issues cuelga de Cases & Issues, no de Case Configuration

**Arreglo:** Renombrar columnas a Star ID, Modification Time, Name, Description, Comment, User, Status; mostrar la condición en Description como 'severity = Critical'. Sembrar tres reglas ('Star - 5' severity = Critical, 'Star - 3' severity = Medium, 'Star - 1' severity = High). Agrupar Starred Issues bajo 'Case Configuration' en el menú.

- [ ] arreglado

## guía exploit-sistema

### 042ce1b48c65b2 · parecida · prioridad 2 · lección m9-l4

> Es la sección del sistema operativo. Evita que un atacante consiga más permisos de los que tiene.

**Falta:**
- Descripción oficial en inglés bajo el título: "Attackers can leverage the operating system itself to accomplish a malicious action. By enabling this capability, XDR agent protects operating system mechanisms such as privilege escalation and prevents them from being used for malicious purposes."

**Distinto:**
- La descripción de la sección está en español y resumida ("Evita que un atacante consiga más permisos de los que tiene.") en vez del texto en inglés de la consola
- Con Use Default marcado el simulador muestra el valor como texto plano ("Block") en vez del menú desplegable Action Mode gris con el valor; en la imagen el menú está siempre visible

**Arreglo:** En console-screens.js (PROFILE_SECTIONS.Exploit) poner como descripción el texto oficial en inglés de cada sección (y dejar la explicación en español como ayuda aparte, p. ej. tooltip). Mostrar siempre el desplegable Action Mode (deshabilitado mientras Use Default (Block) está marcado).

- [ ] arreglado

## guía exploit-navegador

### 0aa5ec1d8217d7 · parecida · prioridad 2 · lección m9-l4

> Es la sección de navegadores: protege de páginas maliciosas.

**Falta:**
- Descripción oficial: "Browsers can be subject to exploitation attempts from malicious web pages and exploit kits embedded in compromised websites. By enabling this capability, XDR agent automatically protects browsers from common exploitation attempts."

**Distinto:**
- Descripción en español ("Protege de páginas maliciosas.") en vez del texto en inglés
- Con Use Default marcado se ve texto plano en vez del desplegable Action Mode

**Arreglo:** Usar la descripción en inglés de la consola para Browser Exploits Protection y mostrar siempre el desplegable Action Mode (deshabilitado si Use Default (Block) está marcado).

- [ ] arreglado

### 66db89d518a898 · parecida · prioridad 3 · lección m9-l4

> Son los tres modos: Block detiene y avisa, Report solo avisa y Disabled no hace nada. La diferencia entre los dos primeros es clásica de examen.

**Falta:**
- Descripción oficial de Logical Exploits Protection: "Attackers can use existing mechanisms in the operating system to execute malicious code. By enabling this capability, XDR agent automatically protects endpoints from attacks that try to leverage common operating system mechanisms for malicious purposes."

**Distinto:**
- La imagen muestra la sección Logical Exploits Protection, pero la guía lleva a Browser Exploits Protection
- El menú es un select nativo pequeño; en la imagen es una lista desplegable ancha con Block / Report / Disabled (las opciones y su orden sí calzan)
- Al elegir Report la imagen muestra un aviso en naranja bajo el menú; el simulador lo muestra con texto en español

**Arreglo:** Hacer que la guía de esta imagen use la sección Logical Exploits Protection, con su descripción en inglés. Opcional: menú desplegable ancho estilo consola en vez del select nativo.

- [ ] arreglado

### 8f5233af165f4f · parecida · prioridad 2 · lección m9-l4

> Los puntos rojos a la izquierda avisan qué secciones están sin completar. A la derecha se ve por qué: Please select an option. Mientras queden puntos rojos, no se puede guardar.

**Falta:**
- Punto rojo en el índice lateral junto a la sección incompleta (• Browser Exploits Protection, • Exploit Protection for Additional Processes)
- Sección 'Unpatched Vulnerabilities Protection' en el índice lateral y en el formulario
- Texto descriptivo real en inglés: 'Browsers can be subject to exploitation attempts from malicious web pages and exploit kits embedded in compromised websites. By enabling this capability, XDR agent automatically protects browsers from common exploitation attempts.'
- Bloqueo de Create mientras quede algún punto rojo (mensaje que diga que no se puede guardar)

**Distinto:**
- El punto rojo aparece solo en el título de la tarjeta, no en el índice lateral como en la imagen
- El menú Action Mode es un select chico con borde; en la imagen es un campo subrayado con placeholder 'Select' en gris y flecha
- La descripción de la sección es un resumen en español ('Protege de páginas maliciosas.') en vez del texto real
- El índice lateral es una lista de enlaces azules sin sección resaltada; en la imagen es una lista gris con la sección activa resaltada en fondo gris

**No se puede practicar:**
- Ver en el índice lateral qué secciones tienen punto rojo y saltar a ellas
- Que más de una sección pueda quedar marcada con punto rojo a la vez en el índice
- Comprobar que con puntos rojos no se puede guardar

**Arreglo:** En el formulario de perfil, replicar el punto rojo también en el índice lateral (span rojo antes del nombre de la sección) cuando la sección tenga un campo 'Please select an option'; resaltar la sección activa con fondo gris. Añadir 'Unpatched Vulnerabilities Protection' a PROFILES.Exploit. Usar el texto real en inglés como descripción de cada sección (la explicación en español puede ir como ayuda aparte). Deshabilitar Create (o mostrar error) mientras exista algún punto rojo.

- [ ] arreglado

### 9e47444c7d9023 · parecida · prioridad 2 · lección m9-l4

> El recuadro marca Use Default sin marcar. Como se eligió Report en vez de Block, sale el aviso de riesgo.

**Falta:**
- Aviso naranja con ícono de triángulo: 'Notice! Risks are associated with the action mode you selected.'
- Texto descriptivo real de Operating System Exploit Protection: 'Attackers can leverage the operating system itself to accomplish a malicious action. By enabling this capability, XDR agent protects operating system mechanisms such as privilege escalation and prevents them from being used for malicious purposes.'

**Distinto:**
- El aviso del simulador es rojo y en español ('⚠ Solo avisa: crea un issue, pero deja que siga.') en vez del aviso naranja 'Notice! Risks are associated with the action mode you selected.'
- La imagen muestra la sección Operating System Exploit Protection; la guía practica en Browser Exploits Protection
- El select Action Mode se ve como caja; en la imagen es campo subrayado con 'Report' y flecha

**No se puede practicar:**
- Desmarcar Use Default (Block) en Operating System Exploit Protection, elegir Report y ver el aviso 'Notice! Risks...'

**Arreglo:** Cuando el valor elegido sea Report (o Disabled donde el default es Block), mostrar debajo del select el aviso naranja con ícono ⚠ y el texto exacto 'Notice! Risks are associated with the action mode you selected.'; la explicación en español puede quedar como línea secundaria. Permitir que la guía o un modo libre apunte a Operating System Exploit Protection, que es la sección de la imagen.

- [ ] arreglado

## guía exploit-conocidos

### 4ab0e9f7e9323f · parecida · prioridad 2 · lección m9-l4

> Es la sección de programas conocidos, como Excel, Word o CMD.

**Falta:**
- Descripción oficial: "Common applications and process within the operating system can contain bugs and vulnerabilities that an attacker can exploit. By enabling this capability, XDR agent protects these processes from attacks which try to exploit known process vulnerabilities."

**Distinto:**
- Descripción en español ("Protege programas conocidos, como Excel, Word o CMD.")
- Con Use Default marcado se ve texto plano en vez del desplegable

**Arreglo:** Usar la descripción en inglés de la consola para Known Vulnerable Processes Protection y mostrar siempre el desplegable Action Mode.

- [ ] arreglado

### 84571c117620e6 · parecida · prioridad 2 · lección m9-l4

> El recuadro marca la descripción de la sección. Léela: dice qué protege. La lista de programas no la eliges tú, viene fija.

**Falta:**
- Texto de descripción oficial (lo marcado en la imagen): "Browsers can be subject to exploitation attempts from malicious web pages and exploit kits embedded in compromised websites. By enabling this capability, XDR agent automatically protects browsers from common exploitation attempts."

**Distinto:**
- La imagen muestra Browser Exploits Protection, pero la guía asociada lleva a Known Vulnerable Processes Protection
- La descripción, que es lo marcado en el recuadro, está en español y resumida ("Protege de páginas maliciosas.")

**No se puede practicar:**
- El alumno no puede leer la descripción real de la sección, que es justo lo que pide la imagen

**Arreglo:** Asociar esta imagen a la guía exploit-navegador (o una que resalte la descripción de Browser Exploits Protection) y poner la descripción oficial en inglés en esa sección; resaltar el párrafo de descripción en el paso de la guía.

- [ ] arreglado

## guía perfil-mineros

### ca04b79e57e322 · parecida · prioridad 2 · lección m9-l3

> Es contra quienes usan tu equipo para minar criptomonedas. Aquí está en Report, y por eso sale el aviso amarillo: en ese modo avisa, pero no frena.

**Falta:**
- Aviso amarillo 'Notice! Risks are associated with the action mode you selected.'
- Plegable 'FILES / FOLDERS IN ALLOW LIST (0)'
- Cuadro ⓘ 'The Allow Lists have been moved from the profile, and cannot be defined on this page.' + enlace 'Legacy Agent Exceptions'
- Nota 'Processes on the allow list will not be terminated by the agent when they are part of a malicious causality chain. Issues will be triggered regardless.'
- Breadcrumb 'Profiles / Malware - Windows (nombre)'
- Índice lateral agrupado 'Threat and Malware Protection' con: Global Behavioral Threat Protection Rules, Credential Gathering Protection, Anti Webshell Protection, Financial Malware Threat Protection, Cryptominers Protection, In-process shellcode protection, Malicious Device Prevention, UAC Bypass Prevention
- Texto real: 'Protection against Cryptominers'

**Distinto:**
- El aviso tras elegir Report es rojo y en español, no el amarillo 'Notice! Risks...'
- El índice lateral tiene solo 5 secciones planas y nombres distintos ('Behavioral Threat Protection')

**No se puede practicar:**
- Elegir Report y ver el aviso amarillo de riesgo

**Arreglo:** Usar el mismo aviso naranja 'Notice! Risks are associated with the action mode you selected.' al elegir Report; añadir a Cryptominers el plegable 'FILES / FOLDERS IN ALLOW LIST (0)', el cuadro ⓘ y la nota sobre allow list; agregar breadcrumb 'Profiles / Malware - Windows' y ampliar el índice lateral con el grupo 'Threat and Malware Protection' y las secciones de la imagen (aunque algunas solo tengan Action Mode).

- [ ] arreglado

## guía perfil-ransomware

### d1030900c4e218 · parecida · prioridad 2 · lección m9-l3

> Es la protección contra ransomware. En modo Aggressive hay más señuelos, pero el aviso dice que pueden afectar a algunos programas y que la gente podría verlos. De fábrica viene en Normal.

**Falta:**
- Sub-opción 'Quarantine Malicious Process' con 'Use Default (Disabled)'
- Cuadro con borde: 'Aggressive Protection Mode may have an impact on applications in your environment and users may view decoy files that they would not see in Normal mode.'
- Texto real: 'Targets encryption based activity associated with ransomware to analyze and halt ransomware before any data loss occurs.'

**Distinto:**
- La advertencia de Aggressive es una línea en español en vez del cuadro en inglés
- Protection Mode aparece al mismo nivel que Action Mode; en la imagen Quarantine Malicious Process y Protection Mode están anidados (barra gris a la izquierda)

**No se puede practicar:**
- Elegir Aggressive y leer el cuadro de advertencia exacto

**Arreglo:** En PROFILES.Malware['Ransomware Protection'] agregar ['Quarantine Malicious Process', ONOFF, 'Disabled'] entre Action Mode y Protection Mode, mostrar ambas anidadas con barra gris, y al elegir Aggressive mostrar el cuadro con borde con el texto 'Aggressive Protection Mode may have an impact on applications in your environment and users may view decoy files that they would not see in Normal mode.' (negrita en 'Aggressive Protection Mode').

- [ ] arreglado

## guía perfil-wildfire

### ed3ce9d06a9241 · parecida · prioridad 3 · lección m9-l3

> El cartel marca qué hacer si WildFire no conoce el archivo: Run Local Analysis. Déjalo así; si no, un archivo nuevo quedaría sin revisar.

**Falta:**
- Texto real: 'Analyze and prevent malicious executable and DLL files from running.'

**Distinto:**
- Quarantine Malicious Executables y Action when file is unknown to WildFire aparecen al mismo nivel que Action Mode; en la imagen están anidadas con barra gris a la izquierda
- La descripción está en español ('Revisa los programas antes de que se ejecuten.')

**Arreglo:** Mostrar las sub-opciones de Portable Executable and DLL Examination anidadas (sangría + barra gris) bajo Action Mode y usar la descripción real en inglés. El resto (opciones Run Local Analysis / Allow / Block y Use Default (Run Local Analysis)) ya calza.

- [ ] arreglado

## guía perfil-cuarentena

### f0e04b4f0032ad · parecida · prioridad 3 · lección m9-l3

> El cartel marca la cuarentena. Está en Disabled, que es como viene. Bloquear y poner en cuarentena no es lo mismo: lo primero impide que corra; lo segundo, además, lo mueve a otro lugar.

**Falta:**
- Texto real: 'Analyze and prevent malicious executable and DLL files from running.'

**Distinto:**
- Quarantine Malicious Executables no está anidada bajo Action Mode (en la imagen lleva sangría y barra gris)
- La descripción está en español

**Arreglo:** Igual que en la imagen de WildFire: anidar Quarantine Malicious Executables y Action when file is unknown to WildFire bajo Action Mode con barra gris y poner la descripción real en inglés. Campos, valores y Use Default (Disabled) ya calzan.

- [ ] arreglado

## guía qb-continue

### 0b79a422132a8f · parecida · prioridad 2 · lección m10-l8

> El botón Continue in XQL convierte lo que llenaste en la plantilla en una consulta XQL que puedes editar. Abajo, el XQL Helper explica comandos con ejemplos. Es una buena forma de aprender XQL: armas con formulario y miras cómo queda escrito.

**Falta:**
- Ícono de reloj (programar) entre 'Clear' y 'Run' en el formulario y en el editor
- Buscador con texto 'Search any value here...' y lupa
- Tarjetas con formato 'Use replace to replace a string in a field' + 'syntax examples:' + ícono de enlace externo
- Flecha '>' para pasar a más tarjetas del helper
- Botón '?' abajo a la derecha
- Switch 'Translate to XQL BETA' (interruptor)
- Rango de fechas en 'Time frame' (ej. 'Aug 17th 2025 17:52:56 - Aug 18th 2025 17:52:57')

**Distinto:**
- Translate to XQL es un botón, en la imagen es un interruptor
- Time frame es un desplegable 'Last 24H' en vez de rango de fechas
- El placeholder del buscador está en español ('Buscar un comando, por ejemplo: replace')
- Las tarjetas muestran descripción en español y el ejemplo completo en vez de 'Use <comando> to ...' y 'syntax examples:'
- El simulador tiene un botón 'Schedule' con texto en vez del ícono de reloj
- La consulta generada es mucho más corta que la de la imagen (que incluye ip, hostname, user y domain y una lista larga de fields)

**Arreglo:** En la pestaña XQL Helper: placeholder 'Search any value here...', tarjetas en inglés con el título 'Use replace to replace a string in a field', subtítulo 'syntax examples:' y ejemplo 'replace(field, "old_str", "new...')', ícono de enlace externo y carrusel con flecha '>'. Cambiar 'Translate to XQL BETA' a interruptor y poner el ícono de reloj junto a Run.

- [ ] arreglado

## guía qb-endpoint

### 2297a8570bf39f · parecida · prioridad 2 · lección m10-l8

> Es la plantilla de equipos. Pide cuatro cosas: nombre del equipo, IP, nombre del archivo o proceso, y su hash. No hace falta llenarlas todas.

**Falta:**
- Botón 'Add Field' con flecha
- Ícono de información (i) junto a 'FILE\PROCESS NAME'
- Ícono '?' junto a 'Run on: Default datasets'
- Selector TIME tipo desplegable 'LAST 24H (AUG 17TH 2025 12:50:52 - AUG 18TH 2025 12:50:52)'
- Ícono de reloj (programar) junto a Run
- Línea vertical con íconos (monitor para ENDPOINT, reloj para TIME)

**Distinto:**
- Orden de campos: imagen es HOST NAME, IP ADDRESS / FILE\PROCESS NAME, FILE\PROCESS HASH en 2 columnas; simulador pone 3 en una fila y HASH abajo
- TIME son radios 'Last 24H / Oct 14th 08:00 - 12:00 / Oct 14th 12:00 - 18:00' en vez de un desplegable
- 'Query builder helper' está a la derecha junto a Continue in XQL; en la imagen está abajo a la izquierda
- Run on está en la cabecera de la página, no dentro del formulario

**No se puede practicar:**
- No se puede agregar un campo extra con 'Add Field'

**Arreglo:** Formulario en 2 columnas con HOST NAME | IP ADDRESS y FILE\PROCESS NAME (i) | FILE\PROCESS HASH, cada uno con '=' y 'Empty values'; botón 'Add Field' desplegable con más campos; TIME como desplegable 'LAST 24H (rango)' con Last 7D/Last 1M/Custom; 'Run on: Default datasets ⌄ ?' dentro del formulario; 'Query builder helper' abajo a la izquierda y 'Continue in XQL', 'Clear', reloj, 'Run' a la derecha.

- [ ] arreglado

## guía qb-legacy

### 519f06d6004b9b · parecida · prioridad 2 · lección m10-l8

> El interruptor marcado cambia al modo antiguo, Legacy mode. Aquí eliges por tipo de dato: procesos, archivos, red, registro y otros. Fíjate en el aviso negro: el de red desaparecerá en la próxima versión.

**Falta:**
- Interruptor 'New mode' / 'Legacy mode' (marcado con recuadro) con ícono i
- Separador 'OR' entre los botones XQL Search / Graph Search y las tarjetas
- Aviso negro 'Deprecated in the next release' bajo Network

**Distinto:**
- El recuadro marca un switch; el simulador usa un botón 'Legacy mode: ON/OFF'
- Network dice 'deprecated' en pequeño junto al título en vez del aviso negro
- Descripciones de las tarjetas en español
- Image Load, Event Log, Network Connections y Authentication no se pueden abrir (grises)

**Arreglo:** Switch 'New mode' ⟷ 'Legacy mode' arriba a la derecha; en modo legacy, botones 'XQL Search' y 'Graph Search BETA' centrados, texto 'OR' debajo y luego las 9 tarjetas con descripciones en inglés; insignia negra 'Deprecated in the next release' bajo Network.

- [ ] arreglado

## guía qb-xql

### 7497edec785c6c · parecida · prioridad 3 · lección m10-l8

> El recuadro marca el ícono XQL, que abre el editor para escribir la consulta a mano. Al lado, Graph Search, que está en versión beta, sirve para buscar de forma visual.

**Falta:**
- Ícono de enlace externo junto a 'Graph Search' y 'XQL'
- Insignia verde 'BETA' bajo Graph Search
- Ícono de grafo para Graph Search

**Distinto:**
- Las tarjetas están apiladas una sobre otra; en la imagen están lado a lado
- Encabezado del panel 'Start free search' en fondo oscuro en la imagen
- Graph Search sale en gris (no se puede abrir)

**Arreglo:** Panel 'Start free search' con encabezado oscuro y dos tarjetas lado a lado: 'Graph Search' + ícono externo + insignia verde 'BETA', y '{</>} XQL' + ícono externo.

- [ ] arreglado

### c4c1aa404b6c8c · parecida · prioridad 2 · lección m8-l1

> Es Query Builder, dentro de Investigation & Response. Las tarjetas de la izquierda son formularios listos: por equipo, red, identidad. La del recuadro, XQL, abre el editor para escribir tu propia consulta.

**Falta:**
- Menú izquierdo con '← Back to main' y la sección 'Investigation & Response' con grupos 'Search' (Query Builder, Query Center, Scheduled Queries), 'Automation' (Playbooks, Scripts, Jobs, Playground), 'Response' (Action Center, Live Terminal), 'Forensics'
- Barra de íconos a la izquierda del menú
- Texto 'Choose a query template to start searching your data' con flecha
- Interruptor 'New mode / Legacy mode'
- Descripciones en inglés de las tarjetas (ej. XQL: 'Build an XQL query', Basic: 'Search by IP address, host name, user name and domain')

**Distinto:**
- El tercer panel se llama 'Start free search' y tiene Graph Search + XQL; en esta imagen se llama 'Query language' y solo tiene XQL
- Las tarjetas están en columnas verticales; en la imagen van en una fila horizontal
- El menú izquierdo es una lista plana y Query Builder no está bajo un grupo 'Search'

**Arreglo:** Reorganizar el menú izquierdo de Investigation & Response en grupos Search / Automation / Response / Forensics con '← Back to main'; poner las tarjetas en una fila (General Search: Basic, Free text | Templates: Asset Inventory, Identity, Endpoint, Network, Cloud | Query language: XQL 'Build an XQL query') con descripciones en inglés y el texto 'Choose a query template to start searching your data'.

- [ ] arreglado

### d4b154e259fe65 · parecida · prioridad 2 · lección m10-l8

> Es el Query Builder. El recuadro separa dos grupos: búsqueda general, básica o por texto libre, y plantillas para activos, identidad, equipos, red y nube. A la derecha están las opciones para escribir tú la consulta.

**Falta:**
- Interruptor 'New mode / Legacy mode' con ícono i
- Íconos de línea de cada tarjeta

**Distinto:**
- Las tarjetas están apiladas en columnas; en la imagen van en una sola fila horizontal (Basic, Free text | Asset Inventory, Identity, Endpoint, Network, Cloud) dentro del recuadro
- El panel derecho 'Start free search' tiene Graph Search y XQL apilados; en la imagen están lado a lado con encabezado oscuro, ícono externo e insignia 'BETA' verde
- Las tarjetas llevan descripciones en español que la imagen no tiene
- Free text, Asset Inventory, Identity, Network, Cloud y Graph Search salen en gris (no se pueden abrir)

**Arreglo:** Mostrar las tarjetas en una fila: grupo 'General Search' (Basic, Free text) y grupo 'Templates' (Asset Inventory, Identity, Endpoint, Network, Cloud) solo con ícono y nombre; a la derecha 'Start free search' con encabezado oscuro y Graph Search (BETA) y XQL lado a lado; switch 'New mode / Legacy mode'.

- [ ] arreglado

## guía qb-acciones

### ae66768dbc599e · parecida · prioridad 3 · lección m10-l8

> Cada tipo de dato tiene sus propias acciones. Proceso: ejecución o inyección. Archivo: crear, leer, renombrar, borrar o escribir. Registro: crear o borrar claves. Red: entrante, saliente o fallida. Marca solo lo que te interesa y tendrás menos ruido.

**Falta:**
- La guía no muestra las acciones de NETWORK (All, incoming, outgoing, failed, raw_packet) ni de PROCESS (Execution, Injection), que también salen en la imagen

**Distinto:**
- En la imagen File viene con solo create y write marcados; en el simulador vienen todas marcadas (diferencia menor de estado inicial)
- Falta el ícono de cada tipo de dato a la izquierda del título

**Arreglo:** Las acciones ya existen. Agregar a la guía un paso que abra Network para ver 'All, incoming, outgoing, failed, raw_packet' y otro para Process 'Execution, Injection', y poner el ícono de cada tipo junto al título.

- [ ] arreglado

## guía qb-helper

### c4b46487186a9c · parecida · prioridad 2 · lección m10-l8

> Al pulsar Query builder helper se abre la ayuda, con ejemplos. Puedes escribir una IP o una subred completa; el asterisco sirve como comodín; la barra vertical entre dos valores significa uno u otro; y Empty values busca campos vacíos.

**Falta:**
- Panel lateral titulado 'Help Center' con botón X
- Ejemplos numerados en inglés: '1. IP address field can be a full IP address or subnet.' (Example: IP Address = "10.128.240.0/24"...), '2. Use an asterisk (*) as a wild card.' ("Username" = "d*"), '3. Add a pipe character (|) between field values to search for all of them.' ("John | David"), '4. Select the Empty values option below the field...' ("User name" != Empty values)
- Ícono (i) junto a USER NAME y botón 'Add Field'

**Distinto:**
- Se abre una ventana modal centrada 'Query builder helper' con botón 'Entendido'; en la imagen es un panel lateral 'Help Center' que se cierra con X
- Textos y ejemplos en español y distintos a los de la imagen
- 'Query builder helper' está a la derecha junto a Continue in XQL; en la imagen está abajo a la izquierda

**Arreglo:** Al pulsar 'Query builder helper' (abajo a la izquierda) abrir un panel lateral 'Help Center' con X y los 4 puntos numerados con sus cuadros 'Example:' tal como en la imagen (IP Address = "10.128.240.0/24"; "Username" = "d*"; "Username" = "John | David"; "User name" != Empty values).

- [ ] arreglado

## guía guardar

### 0379a8642ec1cd · parecida · prioridad 2 · lección m8-l2

> El recuadro marca tres botones: el reloj para programar, Save as para guardar y Run para ejecutar ahora.

**Falta:**
- Ícono calendario-reloj (sin texto) a la izquierda de Save as
- Botones de tiempo 24H / 7D / 1M / Custom arriba a la derecha
- Divisor arrastrable (flecha ↕) entre editor y resultados
- Ícono de escudo junto al título de resultados
- Barra de íconos a la derecha de 'Save to Widget Library': exportar, refrescar, lupa (búsqueda), filtro (embudo) y ⋮
- Panel lateral FIELDS con 'Search Fields' y botón < para plegarlo
- Ícono de filtro (embudo) en cada encabezado de columna

**Distinto:**
- El programador es un botón con texto 'Schedule' en vez del ícono calendario-reloj
- Período elegido con un select 'Time frame: Last 24H' en vez de los botones 24H/7D/1M/Custom
- Translate to XQL es botón, no interruptor con etiqueta BETA

**Arreglo:** En la barra de acciones del editor reemplazar el botón 'Schedule' por un ícono calendario-reloj (aria-label 'Schedule') ubicado entre 'Clear' y 'Save as ⌄'. Arriba a la derecha poner 'Translate to XQL BETA' como interruptor y los botones 24H, 7D, 1M, Custom (Custom abre selector de fechas). En la vista de resultados agregar escudo junto al título, barra de íconos (exportar, refrescar, buscar, filtrar, ⋮), panel izquierdo FIELDS con 'Search Fields' plegable y embudo en cada encabezado.

- [ ] arreglado

### 32b4073216ff10 · parecida · prioridad 2 · lección m8-l11

> Es la misma consulta ya pegada en el editor, con Save as abierto.

**Falta:**
- Ícono calendario-reloj entre Clear y Save as
- Interruptor 'Translate to XQL BETA' y botones 24H/7D/1M/Custom (aquí en gris)
- Divisor arrastrable entre editor y resultados
- Estado deshabilitado (gris) de 'BIOC Rule' cuando la consulta no sirve como BIOC

**Distinto:**
- Orden del menú Save as: simulador BIOC Rule, Query to Library, Correlation Rule, Widget to Library; imagen BIOC Rule, Correlation Rule, Query to Library, (Widget to Library)
- BIOC Rule aparece activo aunque la consulta (con fields, comp, bin) no es válida para BIOC
- Botón 'Schedule' con texto en vez de ícono

**No se puede practicar:**
- Ver que BIOC Rule queda en gris cuando la consulta usa etapas no permitidas en BIOC

**Arreglo:** Ordenar el menú Save as como en Cortex: BIOC Rule, Correlation Rule, Query to Library, Widget to Library. Deshabilitar (gris, no clicable, con tooltip) 'BIOC Rule' cuando la consulta no cumple BIOC (dataset distinto de xdr_data/cloud_audit_logs o etapas distintas de filter/alter). Cambiar 'Schedule' por el ícono calendario-reloj.

- [ ] arreglado

### 925ac3cc2cf4ef · parecida · prioridad 2 · lección m8-l11

> Le pones nombre, 30-Day Agent. Ese nombre exacto es el que vas a llamar después. Share with others permite que otros también la usen.

**Falta:**
- Campo 'Query Description' (área de texto)
- Campo 'Labels' con 'Add Label...'
- Asterisco rojo de obligatorio en 'Query Name'
- X para cerrar la ventana

**Distinto:**
- 'Share with others' es una casilla; en la imagen es un interruptor (toggle)
- La lista de Query Library muestra en 'Query Description' el código XQL en vez de la descripción escrita

**No se puede practicar:**
- Escribir una descripción y etiquetas que luego se ven en Query Library

**Arreglo:** Ampliar el diálogo 'Save Query to Library': '* Query Name' (obligatorio), 'Query Description' (textarea), 'Labels' (input 'Add Label...' que crea chips), interruptor 'Share with others', botones Cancel / Save y X. Guardar description y labels y mostrarlos en la pestaña Query Library.

- [ ] arreglado

### d1c2d304ddd17a · parecida · prioridad 2 · lección m8-l2

> Al abrir Save as salen cuatro destinos: regla BIOC, regla de correlación, biblioteca de consultas y biblioteca de widgets. La misma consulta puede servir para cualquiera de ellos.

**Falta:**
- Indicador '✓ Valid BIOC' a la izquierda de Clear
- Botones 24H / 7D / 1M / Custom
- Interruptor 'Translate to XQL BETA'
- Ícono calendario-reloj

**Distinto:**
- Orden del menú: simulador BIOC Rule, Query to Library, Correlation Rule, Widget to Library; imagen BIOC Rule, Correlation Rule, Query to Library, Widget to Library
- La guía usa una consulta sobre xdr_data con fields/sort; la imagen usa cloud_audit_logs con filter, válida para BIOC

**No se puede practicar:**
- Ver el aviso 'Valid BIOC' cuando la consulta cumple las reglas de BIOC

**Arreglo:** Ordenar Save as: BIOC Rule, Correlation Rule, Query to Library, Widget to Library. Mostrar '✓ Valid BIOC' junto a Clear cuando la consulta es apta para BIOC (y BIOC Rule activo); si no, ocultar el aviso y poner BIOC Rule en gris. Cambiar 'Schedule' por el ícono reloj.

- [ ] arreglado

### fb15154e66a0da · parecida · prioridad 2 · lección m8-l11

> El recuadro marca Query to Library. BIOC Rule sale en gris: esta consulta no sirve para una regla de ese tipo.

**Falta:**
- 'BIOC Rule' en gris (deshabilitado) cuando la consulta no sirve para BIOC
- Ícono calendario-reloj junto a Save as

**Distinto:**
- BIOC Rule aparece activo
- Orden del menú: simulador BIOC Rule, Query to Library, Correlation Rule, Widget to Library; imagen BIOC Rule, Correlation Rule, Query to Library, Widget to Library
- Botón 'Schedule' con texto en vez de ícono

**No se puede practicar:**
- Comprobar que una consulta no apta deja BIOC Rule deshabilitado

**Arreglo:** Validar la consulta al abrir Save as: si no es apta para BIOC, mostrar 'BIOC Rule' en gris y no clicable (tooltip explicando por qué). Reordenar a BIOC Rule, Correlation Rule, Query to Library, Widget to Library. Usar el ícono calendario-reloj.

- [ ] arreglado

## misión rehacer

### 052072dbcdd441 · parecida · prioridad 2 · lección m10-l8

> Es una consulta abierta desde el historial. Arriba está el código: en los registros de Windows busca el evento 4724, que es un intento de cambiarle la clave a otra cuenta. Abajo, los 8 resultados. Con Save as la guardas y con Run la ejecutas otra vez.

**Falta:**
- Ícono calendario-reloj entre Clear y Save as
- Interruptor 'Translate to XQL BETA'
- Time frame como rango de fechas ('Aug 5th 2025 08:06:54 - Aug 6th 2025 08:06:54') con flecha
- Divisor arrastrable entre editor y resultados
- Barra de íconos de resultados (exportar, refrescar, lupa, embudo, ⋮)
- Panel FIELDS con 'Search Fields' y lista de campos (_time, version, event_id) con su tipo
- Embudo de filtro en cada encabezado de columna

**Distinto:**
- Botón 'Schedule' con texto en vez del ícono reloj
- Time frame es un select 'Last 24H' y no muestra el rango exacto de la consulta reabierta

**Arreglo:** Al reabrir una consulta del historial, mostrar en 'Time frame:' el rango de fechas con el que se ejecutó (desde - hasta) en un desplegable. Cambiar 'Schedule' por el ícono calendario-reloj. En la tabla de resultados agregar panel FIELDS (Search Fields + lista de campos con ícono de tipo, # para números, reloj para _time), embudos en encabezados y la barra de íconos junto a 'Save to Widget Library'.

- [ ] arreglado

### ccdfad20bfca21 · parecida · prioridad 3 · lección m10-l8

> Es el Query Center, el historial de consultas. El menú permite ver los resultados otra vez, copiar el enlace, guardarla en la biblioteca, cambiarle el nombre, programarla o eliminarla.

**Falta:**
- Casillas de selección por fila y en el encabezado
- Íconos refrescar y embudo junto a '+ New XQL Query'
- Embudos de filtro en encabezados
- Texto 'Found N results, 1 Selected (Clear Selection)' al seleccionar

**Distinto:**
- El menú se abre con ⋮ al final de la fila; en la imagen se abre con clic derecho sobre la fila seleccionada
- La pantalla inicial no muestra el menú abierto: el alumno debe encontrar el ⋮

**Arreglo:** Agregar casillas de selección, embudos en encabezados e íconos refrescar/embudo; permitir abrir el menú de fila con clic derecho (manteniendo ⋮). El contenido del menú ya coincide (Show results, Copy query url, Save query to library, Save query results, Rename, Schedule, Remove, Copy text to clipboard, Copy entire row, Show rows with…, Hide rows with…).

- [ ] arreglado

## guía escaneo-usb

### 214139c875812d · parecida · prioridad 2 · lección m9-l3

> El recuadro marca los USB y otros medios extraíbles. De fábrica no se escanean.

**Falta:**
- Descripción de la sección: 'Scan your endpoints and attached removable drives for dormant malware that is not actively attempting to run.'
- Bloque 'FOLDERS IN ALLOW LIST (0) +ADD' con campo de ruta (ej. C:\General\ExampleFolder), botón de confirmar (↵), ✕ y nota 'Wildcards (*) are allowed'
- Opciones de horario de Periodic Scan ('Run weekly at' / 'Run monthly at') que aparecen entre Periodic Scan y Scan Removable Media Drives

**Distinto:**
- La descripción de la sección está en español y resumida ('Busca malware dormido en el disco.')
- En la imagen el menú desplegable siempre está visible (gris con 'Select' cuando usa default) y 'Use Default (Disabled)' está marcado; en el simulador se muestra texto plano hasta desmarcar

**No se puede practicar:**
- Agregar una carpeta a la allow list del escaneo (+ADD)

**Arreglo:** En console-screens.js, sección 'Endpoint Scanning': poner la descripción en inglés 'Scan your endpoints and attached removable drives for dormant malware that is not actively attempting to run.' y añadir debajo de Scan Removable Media Drives un bloque plegable 'FOLDERS IN ALLOW LIST (n) +ADD' con input de ruta, ↵ para agregar, ✕ para quitar y la nota 'Wildcards (*) are allowed'; el contador (n) sube al agregar.

- [ ] arreglado

## guía escaneo-usuario

### 8df0a8d0e21d4b · parecida · prioridad 3 · lección m9-l3

> El recuadro marca si el usuario puede escanear por su cuenta. De fábrica sí puede.

**Falta:**
- Descripción en inglés de la sección 'Scan your endpoints and attached removable drives for dormant malware that is not actively attempting to run.'
- Bloque de horario de Periodic Scan y 'FOLDERS IN ALLOW LIST (0) +ADD'

**Distinto:**
- La opción marcada 'End-User Initiated Local Scan' con 'Use Default (Enabled)' existe y funciona igual; solo cambian textos auxiliares en español ('Encendido.')

**Arreglo:** La opción ya calza. Solo completar la sección como en 214139c875812d y 24e15d0a71d736 (descripción en inglés, bloque de horario, allow list de carpetas) para que la sección entera se vea como en la imagen.

- [ ] arreglado

## guía equipos

### c7cb0d239cee8a · parecida · prioridad 2 · lección m12-l1

> Son los equipos con agente. Las columnas útiles: tipo, si está conectado, sistema operativo y versión del agente.

**Falta:**
- Menú izquierdo 'Inventory' con grupos 'Assets' (All Assets, Groups, Network Configuration, Asset Roles Configuration, Asset Scores) y 'Endpoints' (All Endpoints, Groups, Installations, Host Inventory, Policy Management, Host Firewall, Device Control Violations, Disk Encryption Visibility, File Integrity Monitoring)
- Barra de filtro 'Endpoint Status = Connected, Disconnected', '+OR', papelera, disquete, ⋮
- Etiqueta 'PRO' en el nombre y iconos de tipo (nube Kubernetes Node, servidor, workstation) y de SO

**Distinto:**
- Columnas: imagen ENDPOINT NAME, ENDPOINT TYPE, ENDPOINT STATUS, OPERATING SYSTEM, AGENT VERSION; simulador Name, Type, Endpoint Status, Operational Status, OS, Agent, Group
- OS genérico ('Windows', 'Linux') en vez de versión ('Windows Server 2022', 'Ubuntu 24.04 LTS', 'Windows 10')
- Tipo solo Server/Workstation; falta 'Kubernetes Node'
- Menú izquierdo: 'Inventory' contiene All Endpoints y Prevention Policy Rules/Profiles en lista plana, sin subgrupos Assets/Endpoints

**Arreglo:** Renombrar columnas a ENDPOINT NAME, ENDPOINT TYPE, ENDPOINT STATUS, OPERATING SYSTEM, AGENT VERSION (mover Operational Status y Group a columnas opcionales), mostrar la versión de SO completa, iconos de tipo y la marca 'PRO'; añadir un equipo 'Kubernetes Node'. Reagrupar el menú Inventory en 'Assets' y 'Endpoints' con los nombres de la imagen (los que no se usan pueden abrir una pantalla vacía).

- [x] arreglado (tanda 3: Endpoints y respuesta)

## guía datasets

### 08870fe9bec065 · parecida · prioridad 2 · lección m7-l3

> El recuadro marca el nombre. Fíjate en el patrón: fabricante, producto y raw. Con eso sabes de dónde viene cada uno. Panw es Palo Alto Networks.

**Falta:**
- Título de tabla "Datasets" con "Found N results"
- Columna de casillas de selección a la izquierda
- Embudo de filtro en DATASET NAME
- Columnas LOG UPDATE TYPE, LAST UPDATED, TOTAL DAYS STORED
- Ícono de refrescar junto a "+ Lookup"

**Distinto:**
- La pestaña se llama "Datasets" en el simulador; en la imagen es "Dataset"
- Encabezados en el simulador sin el mismo set de columnas (Default, Hot Range, Cold Range en vez de Log Update Type / Last Updated / Total Days Stored de esta vista)

**Arreglo:** En Dataset Management renombrar la pestaña a "Dataset", poner el título "Datasets" + "Found N results", casillas por fila, embudo de filtro en DATASET NAME y TYPE, y agregar columnas LOG UPDATE TYPE (Logs/State), LAST UPDATED (fecha) y TOTAL DAYS STORED (31, 21...). Sumar más datasets de ejemplo con el patrón fabricante_producto_raw (panw_ngfw_url_raw, cwp_packages_raw, cloud_audit_logs).

- [ ] arreglado

### 1639e2f76548a1 · parecida · prioridad 2 · lección m7-l3

> El recuadro marca el tipo. Raw son datos que llegan de afuera; System los crea Cortex.

**Falta:**
- Embudo de filtro en la columna TYPE
- Casillas de selección
- Columna LOG UPDATE TYPE
- Flechas verdes de desplazamiento horizontal de la tabla

**Distinto:**
- Encabezado "Type" sin filtro; el recuadro de la imagen marca TYPE con su embudo

**No se puede practicar:**
- Filtrar la lista por tipo (Raw / System / Lookup)

**Arreglo:** Agregar embudo en TYPE que abra casillas Raw, System, System Audit, Lookup y filtre la tabla. Resto como en 08870fe9bec065.

- [ ] arreglado

### 2db19bcd38cb77 · parecida · prioridad 2 · lección m7-l3

> El recuadro marca si es el predeterminado. Aquí todos dicen No. El que dice Yes es xdr_data: ahí se busca cuando tu consulta no nombra un dataset.

**Falta:**
- Embudo de filtro en la columna de predeterminado

**Distinto:**
- La columna se llama "Default" en el simulador; en la imagen es "DEFAULT QUERY TARGET" (truncado "DEFAULT QUERY TA...")

**Arreglo:** Renombrar la columna "Default" a "Default Query Target" con su embudo de filtro (Yes/No). El flujo ⋮ > Set as default ya funciona.

- [ ] arreglado

### 6afeeec2b9a531 · igual · lección m7-l3

> Es la tabla para memorizar. Ver y dejar como predeterminado se puede con todos. Borrar, con todos menos System. Descargar, solo con Lookup.

- [ ] arreglado

### a25cd9b8135933 · parecida · prioridad 2 · lección m7-l3

> Es la lista de datasets. Arriba dice cuánto se guardan: los datos, 31 días; las alertas e incidentes, 186. Eso depende de la licencia.

**Falta:**
- Panel "Hot Storage License" arriba de las pestañas con: "Cortex XSIAM GB hot retention: 31 days", "Cortex XSIAM EP hot retention: 31 days", "Cortex XSIAM EP alerts and incidents hot retention: 186 days", "Cortex XSIAM GB alerts and incidents hot retention: 186 days"
- Menú lateral de Configurations con buscador "Search..." y la sección "Data Management" > Dataset Management, Parsing Rules, Data Model Rules, Compute Unit Usage
- Columnas LOG UPDATE TYPE, LAST UPDATED, TOTAL DAYS STORED
- Ícono (i) junto a xdr_data
- Título "Datasets" con "Found 107 results"

**Distinto:**
- En el simulador Dataset Management está bajo "Settings" en el menú principal; en la imagen está en Configurations > Data Management
- Pestaña "Datasets" en vez de "Dataset"

**No se puede practicar:**
- Leer cuántos días se guardan datos (31) vs alertas e incidentes (186)

**Arreglo:** Agregar sobre las pestañas el recuadro "Hot Storage License" con las cuatro líneas de retención. Renombrar la pestaña a "Dataset", poner "Datasets  Found N results" y las columnas LOG UPDATE TYPE / LAST UPDATED / TOTAL DAYS STORED. Opcional: agrupar en el menú izquierdo un encabezado "Data Management" con Dataset Management.

- [ ] arreglado

### daab0cd12afa95 · parecida · prioridad 3 · lección m7-l3

> El recuadro marca hasta dónde llegan los datos. Hot es rápido de consultar; Cold es más lento y barato. Aquí Cold está vacío: solo hay datos en caliente, unos 30 días.

**Falta:**
- Valores de rango como fechas ("Jul 13th 2025 - Aug 12th 2025")
- Columna LOG UPDATE TYPE a la derecha

**Distinto:**
- Hot Range dice "Últimos 31 días" (en español y sin fechas) en vez de un rango de fechas
- Cold Range muestra "—"; en la imagen está vacío

**Arreglo:** Mostrar Hot Range como rango de fechas en inglés ("Jul 13th 2025 - Aug 12th 2025", calculado a 31 días hacia atrás) y dejar Cold Range en blanco cuando no hay datos fríos.

- [ ] arreglado

## guía lookup

### 2c627b2e78a21c · parecida · prioridad 2 · lección m7-l3

> Es cómo subir un Lookup: un archivo CSV, TSV o JSON de hasta 30 megas. Sirve, por ejemplo, para una lista de empleados o de IP conocidas.

**Falta:**
- Texto "Upload a csv, tsv, or json file (max. 30MB) to be used as a dataset"
- Zona de carga con ícono de archivo y mensaje "File 'Dataset01.json' was uploaded successfully"
- Enlace "Remove uploaded file"
- Botón cerrar X en la esquina
- Botón Add deshabilitado (gris) hasta que haya archivo y nombre

**Distinto:**
- El simulador solo tiene el campo Name y un texto fijo en español "Archivo: empleados.csv (de ejemplo)"; no hay paso de subir el archivo
- El orden: en la imagen primero se sube el archivo y el Name se llena con el nombre del archivo; en el simulador el Name viene escrito

**No se puede practicar:**
- Elegir/subir un archivo CSV, TSV o JSON y ver el aviso de carga
- Quitar el archivo con Remove uploaded file
- Ver Add deshabilitado sin archivo

**Arreglo:** Rehacer el diálogo "Add Lookup": texto "Upload a csv, tsv, or json file (max. 30MB) to be used as a dataset", zona de arrastrar/elegir archivo (con archivos de ejemplo empleados.csv, Dataset01.json, y uno .xlsx o >30MB que dé error), al cargar mostrar "File '<nombre>' was uploaded successfully" + "Remove uploaded file", campo Name autollenado con el nombre del archivo, botones Cancel y Add (Add gris hasta que haya archivo).

- [ ] arreglado

## guía vista

### 4b7ee73ce4510b · parecida · prioridad 2 · lección m7-l3

> Los recuadros marcan el camino para crear una vista: Dataset Management, pestaña Dataset Views y New Dataset View. Una vista es un pedazo de un dataset.

**Falta:**
- Panel "Hot Storage License" sobre las pestañas
- Título "Dataset Views" con "Found 1 result"
- Columnas DATASET VIEW NAME, CREATED AT, CREATED BY, LAST MODIFIED, DESCRIPTION
- Casillas de selección y embudos de filtro
- Ícono refrescar, botón de filtro y ⋮ junto a "+ New Dataset View"
- Menú izquierdo Configurations > Data Management > Dataset Management

**Distinto:**
- Columnas del simulador: View Name, XQL, Filas (no existen en la consola real)
- Pestaña "Datasets" en vez de "Dataset"

**Arreglo:** Cambiar la tabla de Dataset Views a columnas Dataset View Name | Created At | Created By | Last Modified | Description, con título "Dataset Views  Found N results", y agregar el panel Hot Storage License y la pestaña "Dataset". El botón "+ New Dataset View" ya está.

- [ ] arreglado

### 6c5eafc66ff9b3 · parecida · prioridad 2 · lección m7-l3

> Son los pasos: nombre, descripción, la consulta XQL, Run para probar y Save. La vista muestra solo lo que esa consulta devuelve. El dataset del ejemplo es inventado.

**Falta:**
- Campo "Description" al lado de Name
- Texto "Start typing your query in the box below" y editor con números de línea
- Interruptor "Translate to XQL BETA" y botones 24H / 7D / 1M / Custom
- Botón "Clear" junto a Run
- Pestañas inferiores Query Results, XQL Helper, Query Library, Schema con tarjetas de ayuda (datamodel, dataset, search)
- Botón cerrar X

**Distinto:**
- El campo de consulta se llama "XQL" y es un textarea simple
- Run aparece a la izquierda bajo el textarea; en la imagen está a la derecha junto a Clear
- El resultado de Run sale como texto al lado; en la imagen va en la pestaña Query Results del propio diálogo

**No se puede practicar:**
- Escribir descripción de la vista
- Ver los resultados de Run en Query Results dentro de la ventana antes de Save

**Arreglo:** Ampliar el diálogo "New Dataset View" a ventana grande: fila Name + Description; debajo el mismo editor del Query Builder ("Start typing your query in the box below", Translate to XQL, 24H/7D/1M/Custom, Clear, Run); debajo pestañas Query Results / XQL Helper / Query Library / Schema reutilizando las del Query Builder; abajo Cancel y Save. Guardar Description en la columna Description de la lista.

- [ ] arreglado

## misión politica

### 54a75f9d4ea45a · parecida · prioridad 2 · lección m9-l5

> El recuadro marca las reglas que vienen de fábrica. Su Target es Any, cualquiera, y siempre van al final. Atrapan a los equipos que no calzaron con ninguna otra.

**Falta:**
- Columna PLATFORM con grupos plegables por plataforma: "Windows (7)", "macOS (1)" con ícono
- Regla "macOS Default" con Target Any
- Columna EXPLOIT
- Casillas de selección por fila

**Distinto:**
- El simulador muestra solo Windows y no agrupa por plataforma
- Columnas del simulador: #, Name, Target, Malware, Restrictions, Orden; en la imagen: PLATFORM, NAME (con número y flechitas), TARGET, EXPLOIT, MALWARE...
- Target en la imagen se escribe "endpoint = ..." / "endpoint in ..."; en el simulador "Platform = Windows" / "Group = Servidores"

**No se puede practicar:**
- Ver que cada plataforma tiene su propia regla Default al final

**Arreglo:** Agrupar la tabla por plataforma (Windows, macOS, Linux) con filas plegables "Windows (N)", cada grupo con su regla "<Plataforma> Default" Target Any al final y sin flechitas. Agregar columnas PLATFORM, EXPLOIT y casillas. Mantener el probador "Probar con el equipo".

- [ ] arreglado

### f76eba416a4145 · parecida · prioridad 2 · lección m9-l5

> El recuadro marca el orden. Se lee de arriba hacia abajo y gana la primera que calza; las demás no se miran. Las flechitas sirven para moverlas.

**Falta:**
- Número de orden y flechitas ↕ junto al nombre en cada regla (columna NAME), recuadro de la imagen
- Grupo macOS

**Distinto:**
- En el simulador el orden se cambia con botones ▲▼ en una columna "Orden" a la derecha; en la imagen es un control ↕ (arrastrar) a la izquierda del nombre, junto al número
- La regla Default dice "Siempre al final" en vez de simplemente no tener flechitas

**Arreglo:** Mover el control de orden a la izquierda del nombre: número + ícono ↕ (arrastrar, o ▲▼ al pasar el mouse) en cada regla, sin control en las reglas Default. Quitar la columna "Orden". Al cambiar el orden, mostrar la barra "Unsaved policy changes" con Save.

- [ ] arreglado

## guía corr-general

### e65528c5ca9b94 · parecida · prioridad 2 · lección m8-l1

> Es una regla de correlación llamada Portable AnyDesk Detected. AnyDesk es un programa de control remoto. La consulta del centro define qué buscar y Real Time indica que revisa en el momento, no por horario. Cada vez que calce, avisa.

**Falta:**
- Título "Edit Correlation Rule (Id: 6)": abrir una regla existente para editarla
- Enlace "Open full query mode" bajo la consulta
- Numeración de líneas y colores de sintaxis en el editor XQL
- Botonera inferior fija: casilla Disable, Cancel, Save

**Distinto:**
- En el simulador la guía crea una regla nueva (Create); la imagen muestra la edición de una regla ya creada
- El ejemplo tiene Real Time seleccionado; la guía usa Scheduled
- "Alert Suppression" en la imagen; el simulador dice "Issue Suppression" (nombre nuevo, aceptable)

**No se puede practicar:**
- Abrir una regla de la lista de Correlation (p. ej. Portable AnyDesk Detected) y ver/editar su consulta en Real Time

**Arreglo:** Agregar en la lista de Correlation una regla de ejemplo "Portable AnyDesk Detected" (Real Time, con la consulta de la imagen) y que al abrirla (clic o menú Edit) se muestre el mismo formulario con título "Edit Correlation Rule (Id: N)", botón Save en vez de Create, enlace "Open full query mode" (abre el Query Builder con la consulta) y el editor con números de línea.

- [ ] arreglado

## guía asignar

### 1c9bd0d299dcdf · parecida · prioridad 2 · lección m10-l2

> Al hacer clic en Unassigned se abre un buscador con los usuarios. Eliges uno y el caso queda a su cargo. Si es para ti, es más rápido Assign to me.

**Falta:**
- Desplegable 'Unassigned ⌄' con ícono de usuario
- Lista emergente con campo 'Search' y usuarios 'Nombre (usuario@...)' con scroll

**Distinto:**
- 'Unassigned' es texto plano; solo existe el enlace 'Assign to me'
- El responsable queda como 'Tú', no un usuario con nombre

**No se puede practicar:**
- Clic en Unassigned, buscar un usuario y asignarle el caso a otra persona

**Arreglo:** Convertir 'Unassigned' en un botón 'Unassigned ⌄' que abra un popover con input 'Search' y una lista de 6-8 usuarios ficticios ('Ana Lyu (alyu@...)', etc.) filtrable; al elegir uno se muestra su nombre como Assigned. Mantener 'Assign to me' debajo. Agregar un paso opcional en la guía para asignar a otra persona.

- [ ] arreglado

## guía cronologia

### 2cc6b483f0cdf9 · parecida · prioridad 2 · lección m10-l2

> Es la historia del caso, con lo más nuevo arriba. El 31 de julio se creó por un issue de comando y control. El 4 de agosto se sumó otro issue, y dice por qué: por el dominio involucrado. A la derecha está el espacio para comentarios del equipo.

**Falta:**
- 'Filter: All ⌄' y botón de orden ↓↑ arriba
- Orden con lo más nuevo arriba
- Íconos ⊕ y línea vertical de la cronología
- Entrada 'Case created by <issue> issue' al final
- 'Additional artifacts found ›' en cada entrada
- Panel lateral 'Case Discussion' con 'Search', 'Add a new comment here...' y 'No Comments'
- Íconos a la derecha de las pestañas (layout, lista, comentario, grupos) que abren ese panel

**Distinto:**
- Orden ascendente (lo más antiguo arriba)
- Texto de cada línea en español ('Entró al caso porque...') en vez de '<issue> from <host> was added to the case because it involves the same ...'
- Fecha solo como hora (09:13:02), sin día

**No se puede practicar:**
- Comentar en Case Discussion
- Filtrar la cronología y cambiar el orden

**Arreglo:** Rehacer la pestaña Timeline: barra 'Filter: All ⌄' + botón ↓↑; lista descendente con fecha 'Aug 4th 03:24', texto en inglés '<Issue> from <host> was added to the case because it involves the same domain: X / process causality chain / process command line' y la primera entrada 'Case created by <issue> issue'; cada una con '⚡ Additional artifacts found ›' desplegable. Agregar el ícono de comentario junto a las pestañas que abra el panel 'Case Discussion' con caja 'Add a new comment here...' funcional.

- [ ] arreglado

### ac965f7190c265 · parecida · prioridad 2 · lección m10-l11

> Es la cronología. Cada línea explica por qué se sumó algo al caso: por venir de la misma cadena de procesos o por usar la misma línea de comandos. Así entiendes el criterio con que Cortex agrupó.

**Falta:**
- 'Filter: All ⌄' y botón ↓↑
- Íconos ⊕ y línea vertical
- Fecha con día ('Jul 19th 20:31')
- Agrupación '2 alerts from xdr-test3 were added to the case because they relate to the same processes causality chain'
- 'Additional artifacts found ›'

**Distinto:**
- Orden ascendente, una línea por issue sin agrupar
- Motivo en español ('Entró al caso porque comparte la cadena de causalidad (mismo CID)') en vez de la frase en inglés de Cortex

**No se puede practicar:**
- Desplegar 'Additional artifacts found'

**Arreglo:** Mismo rediseño que 2cc6b483f0cdf9: entradas descendentes con fecha, agrupadas por host cuando varios issues entran por la misma razón ('N alerts from <host> were added to the case because they relate to the same processes causality chain' / 'because it involves the same process command line'), con '⚡ Additional artifacts found ›'. Se puede dejar la traducción al español como tooltip.

- [ ] arreglado

## guía renombrar

### 8d48aa643089e7 · parecida · prioridad 3 · lección m8-l2

> Arriba a la izquierda está el nombre que Cortex puso solo: XQL-QUERY-576. Si vas a reutilizar la consulta, cámbiaselo en Query Center por uno que diga algo.

**Falta:**
- Pantalla del editor de Query Builder con el nombre 'XQL-QUERY-576' arriba a la izquierda y la consulta numerada (config timeframe between ... | dataset = xdr_data | filter ... | limit 1000)

**Distinto:**
- La guía se queda en la tabla de Query Center y el modal Rename; no muestra dónde aparece el nombre en el editor

**No se puede practicar:**
- Ver que el nombre nuevo aparece arriba en el editor al abrir la consulta

**Arreglo:** Agregar un paso final a la guía 'renombrar': abrir la consulta renombrada (Show results / clic en el nombre) para que se vea en Query Builder el título con el nombre nuevo sobre el editor numerado. El editor ya muestra q.name; basta con que la guía lleve allí y que el nombre por defecto tenga el formato 'XQL-QUERY-<n>'.

- [ ] arreglado

## misión linea

### 313a487c8190ff · parecida · prioridad 2 · lección m10-l7

> Cada fila es un tipo de evento y cada ícono está puesto en la hora en que ocurrió. Aquí casi todo pasa a la vez, cerca del 20 de julio: un issue, en rojo, un proceso ejecutado y una conexión saliente, con datos que suben y bajan. Que coincidan en el tiempo sugiere que son parte de lo mismo.

**Falta:**
- Encabezado del proceso 'powershell.exe | 4152' y 'Showing 5 Instances' con botón de expandir
- Filas de tipos de evento con icono: 'Outgoing Connections', 'Upload', 'Download' (además de 'Issues' y 'Process Execution')
- Eje de fechas (20. Jul, 22. Jul, 24. Jul) con barra de rango arriba
- Barras verticales de volumen de datos en Upload/Download

**Distinto:**
- Solo hay dos filas: 'Issues' y 'Process Execution'
- El encabezado muestra el equipo y el rango de horas, no el proceso elegido con su PID

**No se puede practicar:**
- No se ve que un issue, una ejecución y una conexión saliente coinciden en el tiempo, porque no hay filas de red ni de subida/bajada

**Arreglo:** En la pantalla timeline agregar arriba a la izquierda '<proceso> | <PID>' y 'Showing N Instances', un eje de tiempo con barra de rango, y filas 'Outgoing Connections', 'Upload' y 'Download' (con icono) cuyos puntos o barras salgan a la misma hora que el issue (p. ej. la conexión de rundll32 a la IP C2 y la subida de rclone).

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### 64844020d7564e · parecida · prioridad 2 · lección m10-l7

> La flecha muestra la relación entre los dos paneles. Haces clic en el ícono rojo de arriba y la tabla de abajo se filtra: queda solo ese evento, uno de diez. Dice la hora, el usuario y el programa que lo inició, LLM.exe.

**Falta:**
- Barra de rango de fechas 'May 19th 2025 05:51:04 - May 19th 2025 06:03:04' y botones '60s', '1H', '24H', '7D', '1M', 'All'
- Encabezado de la tabla con el rango y 'Found 1 out of 10 results'
- Chip de filtro 'Row ID = 19' que aparece al hacer clic en el nodo, con '+OR', papelera y guardar
- Columnas 'TIMESTAMP', 'USER NAME', 'INITIATED BY', 'ACTION TYPE', 'PARENT PROCESS ID'
- Nombre del equipo + 'proceso | PID' + 'Showing 9 Instances'

**Distinto:**
- Al hacer clic en un punto la tabla no se filtra a una sola fila: solo se resalta la fila y cambia la explicación
- Columnas en español 'Proceso', 'Iniciado por', 'Command line'

**No se puede practicar:**
- No se ve que el clic en el ícono rojo filtra la tabla de abajo a 1 de N eventos

**Arreglo:** Al hacer clic en un punto del timeline, filtrar la tabla a ese evento: mostrar chip 'Row ID = <n>' (con × para quitarlo) y el texto 'Found 1 out of N results'. Renombrar columnas a Timestamp, User Name, Initiated By, Action Type, Parent Process ID y agregar los botones de escala '60s', '1H', '24H', '7D', '1M', 'All'.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

### 82e303d0c1e734 · parecida · prioridad 2 · lección m10-l7

> Los globos verdes señalan las partes de la línea de tiempo. Arriba a la izquierda, el proceso elegido, powershell.exe. Debajo, los tipos de evento. Arriba a la derecha, la escala de tiempo. Y los puntos del centro son los eventos en los que puedes hacer clic. Abajo está la tabla con el detalle.

**Falta:**
- 'Process section': equipo + 'powershell.exe | 8852' + 'Showing 9 Instances'
- 'Time span pane': eje de horas con barra de rango y botones '60s', '1H', '24H', '7D', '1M', 'All'
- Encabezado de tabla con rango de fechas y 'Found 10 results'
- Columnas 'TIMESTAMP', 'USER NAME', 'INITIATED BY', 'ACTION TYPE', 'PARENT PROCESS ID', 'PARENT THREAD ID'

**Distinto:**
- El encabezado muestra solo el equipo y el rango de horas, sin el proceso elegido
- Columnas en español 'Proceso', 'Iniciado por', 'Command line'

**Arreglo:** En la pantalla timeline separar las cuatro partes como en la imagen: bloque superior izquierdo del proceso ('<equipo>', '<proceso> | <PID>', 'Showing N Instances'), filas de eventos ('Issues', 'Process Execution') a la izquierda, eje de tiempo con botones de escala arriba a la derecha, puntos clicables en el centro y tabla abajo con las columnas en inglés de la imagen.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

## guía pivote

### 516cbd8b22dc51 · parecida · prioridad 2 · lección m10-l1

> Pivots to views significa saltar a otra vista. Desde aquí puedes ir al riesgo del equipo, al caso relacionado, al Work Plan, que es el playbook en marcha, o a la pantalla de investigación. Te ahorra buscar el mismo issue en otra página.

**Falta:**
- Opciones 'Open Host Risk View', 'View related case', 'Show Workplan', 'Investigate' en el submenú
- Ítem 'Retrieve Additional Data' del menú principal
- Ítems 'Change Assignee', 'Create Case', 'Copy text to clipboard', 'Copy entire row', 'Copy issue URL', 'Show rows with ...', 'Hide rows with ...'

**Distinto:**
- El submenú 'Pivots to views' solo tiene 'View Case ID-214'

**No se puede practicar:**
- No se puede saltar al riesgo del equipo, al Work Plan ni a la pantalla de investigación desde el issue

**Arreglo:** Completar el submenú 'Pivots to views' con 'Open Host Risk View' (abre una vista de riesgo del equipo o, mínimo, All Endpoints filtrado), 'View related case' (el actual View Case), 'Show Workplan' (abre Work Plan con ese issue) e 'Investigate' (abre la tarjeta de causalidad). Agregar 'Retrieve Additional Data' al menú.

- [ ] arreglado

## guía estado-issue

### 521bfa547cbdc3 · parecida · prioridad 3 · lección m10-l1

> Con clic derecho sobre el issue eliges Change Status, y aparecen los tres estados: New, In Progress y Resolved. New está en gris porque es el estado que tiene ahora.

**Falta:**
- Columna 'TAGS' con 'DS | PANW/XDR Agent' y columna 'STARRED'
- 'Choose View' y 'Add Filters'
- Ítems 'Change Assignee', 'Retrieve Additional Data', 'Create Case', 'Copy text to clipboard', 'Copy entire row', 'Copy issue URL', 'Show rows with ...'
- '1 Selected (Clear Selection)' y casilla marcada en la fila

**Distinto:**
- Se abre con el botón ⋮ de la fila; la imagen usa clic derecho sobre la fila (el simulador también lo acepta, pero la guía no lo enseña)

**Arreglo:** El submenú Change Status (New en gris, In Progress, Resolved) ya calza. Completar el menú principal con los ítems faltantes, agregar columnas 'Tags' y 'Starred' y que la guía diga 'clic derecho sobre la fila (o ⋮)'.

- [x] arreglado (tanda 2: Causalidad, Issues y Playbooks)

## guía columnas

### b9becdd5dee669 · distinta · prioridad 2 · lección m10-l8

> Es esa configuración. Arriba, las seis columnas que se ven ahora. Abajo, nueve más que puedes agregar, como quién creó la consulta, cuánto demoró o cuántas unidades de cómputo gastó.

**Falta:**
- Panel lateral con pestañas 'Layout' y 'Filters' y enlace 'Restore default layout'
- Sección 'APPEARANCE' con iconos de ancho de columna y densidad de filas
- Buscador 'Search column'
- Grupo 'IN VIEW (6)' con 'Remove all', candado, número de orden y asa para arrastrar
- Grupo 'ADD COLUMNS (9)' con 'Add all'
- Columnas disponibles 'BQL', 'Compute Unit Usage', 'Public API', 'Simulated Compute Units', 'XQL'

**Distinto:**
- Es una ventana modal con casillas y botones 'Cancel' / 'Apply' en vez de un panel con dos listas
- Solo ofrece 4 columnas extra (Created By, Duration (sec), Results Saved, Timestamp) en vez de 9
- No se puede cambiar el orden de las columnas

**No se puede practicar:**
- No se puede reordenar columnas ni agregar/quitar todas de una vez

**Arreglo:** Reemplazar el diálogo 'Layout' por un panel lateral con pestañas 'Layout' / 'Filters', 'Restore default layout', 'APPEARANCE', 'Search column', lista 'IN VIEW (n)' con 'Remove all', número de orden y arrastre, y lista 'ADD COLUMNS (n)' con 'Add all' y las 9 columnas (BQL, Compute Unit Usage, Created By, Duration (sec), Public API, Results Saved, Simulated Compute Units, Timestamp, XQL). Hacer clic en una columna la mueve de una lista a la otra.

- [ ] arreglado

### f6ddc59380ba34 · parecida · prioridad 3 · lección m10-l8

> El recuadro marca los tres puntos verticales. Ahí se abre la configuración de la tabla, para elegir qué columnas ver y en qué orden.

**Falta:**
- Icono de refrescar y botón de filtro (embudo) junto a '+ New XQL Query'
- Columna de casillas de selección
- Iconos de filtro en los encabezados

**Distinto:**
- Encabezados en tipo normal en vez de MAYÚSCULAS (detalle)

**Arreglo:** El botón ⋮ arriba a la derecha que abre la configuración de columnas ya existe y funciona. Solo faltan el icono de refrescar, el botón de filtro y la columna de casillas.

- [ ] arreglado

## misión caza

### dd6e6d0e8708d2 · parecida · prioridad 3 · lección m10-l8

> Desde los resultados también puedes investigar. Clic derecho en una fila, Investigate Causality Chain, y eliges la tarjeta o la línea de tiempo. Así pasas de un dato suelto a la historia completa.

**Falta:**
- Barra de filtros de resultados con chip 'event_type = FILE', '+OR', papelera, ⋮ y '↑XQL'
- Texto 'Found 32 out of 1,000 results, 1 Selected (Clear Selection)' y aviso 'Default limit reached. Read more.'
- Iconos de exportar, refrescar, buscar y filtro junto a 'Save to Widget Library'

**Distinto:**
- En la fila de la imagen el menú se abre con clic derecho sobre la celda; el simulador lo muestra con ⋮ (también acepta clic derecho)

**Arreglo:** El menú 'Investigate Causality Chain' con 'Open Card in new tab / same tab' y 'Open Timeline in new tab / same tab' ya calza. Faltan detalles de la barra de resultados: chip de filtro (p. ej. creado con 'Show rows with ...'), '+OR', papelera y '↑XQL' para pasar el filtro a la consulta, y el aviso 'Default limit reached'.

- [ ] arreglado

