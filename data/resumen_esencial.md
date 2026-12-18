# Cómo usar este resumen

Este resumen sigue el blueprint oficial punto por punto (1.1, 1.2, …). Cada punto tiene lo mínimo que debes saber para el examen.

- **Lee una sección por sesión.** Son cortas a propósito.
- **Escúchala** con el botón 🔊. Leer y escuchar a la vez ayuda a recordar.
- **Al final de cada dominio hay tarjetas.** Intenta responder en voz alta antes de mirar la respuesta.
- **Marca la sección como estudiada** (✓) cuando puedas explicarla con tus palabras.
- Si algo no te queda claro, usa el buscador de la izquierda: te lleva al módulo largo donde se explica con capturas.

> **Nota:** El examen es en inglés. Aquí cada concepto lleva su nombre en inglés entre paréntesis, tal como aparece en la consola y en las preguntas.

> **Importante:** Las versiones nuevas de XSIAM renombran *alerts* como *issues* y *incidents* como *cases*. El examen usa los nombres del blueprint: **alerts** e **incidents**. Son lo mismo.

## Cómo es el examen

- 6 dominios. Los que más pesan: **D2 Incidentes (20 %)** y **D6 Threat Intel y ASM (20 %)**, luego **D1 Alertas (19 %)**.
- Preguntas de opción múltiple. Algunas piden elegir dos o tres respuestas (*Choose two*).
- Aprobación: **860** en una escala de 300 a 1000.
- Si rindes en un país de habla no inglesa tienes **30 minutos extra** (ESL).

> **En el examen:** Lee primero la última frase de la pregunta: ahí está lo que te piden. Luego descarta las opciones con nombres que no existen en XSIAM.

# Dominio 1 — Alertas y detección (19 %)

## 1.1 Tipos de alertas analíticas

El motor de **Analytics** aprende cómo se comporta normalmente tu red (una línea base o *baseline*). Luego alerta cuando algo se sale de lo normal.

Hay dos tipos de alertas analíticas:

- **Analytics:** detecta un patrón sospechoso a lo largo del tiempo, juntando muchos eventos. Ejemplo: muchos intentos de inicio de sesión fallidos desde un mismo host.
- **Analytics BIOC:** detecta **un solo evento** que es raro comparado con la línea base. Ejemplo: un proceso que nunca se había ejecutado en ese host.

Conceptos de los detectores:

- **Periodo de activación** (*Activation Period*): tiempo mínimo de datos que necesita un detector antes de poder alertar.
- **Periodo de entrenamiento** (*Training period*): datos que usa para aprender la línea base.
- Para que funcionen hacen falta datos: agente, firewall NGFW, logs de identidad, etc.

> **En el examen:** "Analytics BIOC" = un evento anómalo. "Analytics" = comportamiento anómalo en varios eventos.

## 1.2 Gestión y priorización de alertas

Cuatro herramientas para decidir qué mirar primero:

- **Puntuación del incidente** (*Incident scoring*): un número que indica qué tan grave es el incidente.
  - **SmartScore:** la calcula XSIAM con aprendizaje automático (*machine learning*). Solo funciona en el dominio **Security**.
  - **Reglas de puntuación** (*Scoring Rules*): las defines tú. Suman puntos cuando una alerta cumple condiciones (por ejemplo, un servidor crítico).
- **Destacar alertas** (*Alert starring*): una regla marca con estrella las alertas que cumplen un criterio. El incidente que las contiene queda destacado y puedes filtrarlo.
- **Campos destacados** (*Featured fields*): defines hosts, usuarios, IPs o grupos de Active Directory importantes (por ejemplo, los ejecutivos). Cuando aparecen en una alerta, se marcan con una bandera.
- **Dominios de incidentes** (*Incident domains*): clasifican los incidentes por tipo de trabajo. Los integrados son **Security**, **IT** y **Hunting**. Puedes editarlos o crear dominios propios, y limitar quién ve cada uno con permisos.

> **En el examen:** "Resaltar las alertas de los hosts de los ejecutivos" = **Featured fields**. "Que todo lo que toque el servidor X tenga puntaje alto" = **Scoring rules**.

## 1.3 Priorizaciones personalizadas

Lo que tú configuras para ordenar el trabajo:

- **Scoring rules** con sub-reglas: suman puntos por atributo, host, usuario o activo.
- **Starring configuration** para marcar alertas por criterios.
- **Featured fields** para tus activos y personas críticas.
- **Exclusiones de alertas** (*Alert exclusions*): ocultan alertas de ruido conocido. Las alertas excluidas **no se guardan** ni entran a incidentes. Puedes aplicar la exclusión también a alertas viejas: quedan en gris.

> **Trampa:** Una exclusión de alerta no es lo mismo que una excepción de prevención. La exclusión oculta la **alerta**. La excepción (*exception*) evita que el agente **bloquee** algo.

## 1.4 Fuentes de alertas y sus acciones

De dónde vienen las alertas:

- **Reglas de correlación** (*Correlation rules*): consultas **XQL** que corren cada cierto tiempo sobre cualquier dataset y generan alertas. Sirven para datos de terceros (firewall, nube, identidad).
- **Agente Cortex XDR** (*XDR Agent*): alertas de prevención en el endpoint, como malware, exploits, análisis local o protección contra amenazas por comportamiento.
- **BIOC** (*Behavioral Indicator of Compromise*): reglas de **comportamiento** sobre eventos del endpoint: procesos, archivos, red, registro, inyección. Se mapean a **MITRE ATT&CK**.
- **IOC** (*Indicator of Compromise*): indicadores **estáticos**: hash de archivo, IP, dominio, nombre o ruta de archivo.

Datos clave de las reglas IOC:

- Pueden **expirar**: nunca, 7, 30, 90 o 180 días.
- Se pueden cargar por archivo o por **API REST**.
- Una clave de registro **no** es un IOC: eso es un BIOC.

> **Mnemotecnia:** **B**IOC = **B**ehavior (lo que hace). IOC = la **huella** (lo que deja: hash, IP, dominio).

## Tarjetas del Dominio 1

| What is an Analytics BIOC alert? A single event that is anomalous compared to the learned baseline | ¿Qué es una alerta Analytics BIOC? Un solo evento anómalo comparado con la línea base aprendida. |
|---|---|
| Which feature flags alerts that involve executive hosts or users? Featured fields | ¿Qué función marca las alertas que involucran hosts o usuarios de ejecutivos? Featured fields (campos destacados). |
| Which mechanism lets you add points to an incident based on your own conditions? Scoring rules | ¿Qué mecanismo te deja sumar puntos a un incidente según tus propias condiciones? Las Scoring rules (reglas de puntuación). |
| In which incident domain does SmartScore work? Security | ¿En qué dominio de incidentes funciona SmartScore? En el dominio Security. |
| What language do correlation rules use? XQL | ¿Qué lenguaje usan las reglas de correlación? XQL. |
| Is a registry key an IOC or a BIOC? A BIOC | ¿Una clave de registro es IOC o BIOC? Es BIOC (comportamiento). |
| What happens to excluded alerts? They are not saved and do not join incidents | ¿Qué pasa con las alertas excluidas? No se guardan y no entran a incidentes. |

# Dominio 2 — Gestión y respuesta a incidentes (20 %)

## 2.1 Cómo se crean los incidentes

- Un **incidente** (*incident*, en versiones nuevas *case*) agrupa alertas relacionadas en una sola historia.
- Las alertas de severidad **Medium, High o Critical** pueden abrir un incidente nuevo.
- Las alertas **Low** e **Informational** no abren incidentes por sí solas: se suman como contexto a un incidente existente.
- El motor de incidentes agrupa por entidades en común: mismo host, mismo usuario, misma cadena de causalidad, en una ventana de tiempo.

Estados de un incidente:

- **New** → **Under Investigation** → **Resolved**.
- Al resolver eliges un motivo: por ejemplo *True Positive*, *False Positive*, *Known Issue*, *Duplicate* u *Other*.

> **Trampa:** "Pending", "Escalated" o "Closed" **no** son estados de incidente en XSIAM.

## 2.2 Revisar la evidencia

### Análisis forense (Forensics)

- Con el complemento **Forensics**, el agente recolecta artefactos del endpoint: historial del navegador, Prefetch, Amcache, Shimcache, registro, logs de eventos.
- Ejemplo de examen: **WordWheelQuery** guarda lo que se buscó en el Explorador de Windows. Sirve para saber **qué buscaba el atacante**.

### Amenazas de identidad (ITDR)

- **ITDR** (*Identity Threat Detection and Response*) detecta ataques contra cuentas: robo de credenciales, movimientos raros, privilegios nuevos.
- Usa analítica de usuario (*UEBA*) y da un **puntaje de riesgo** a usuarios y hosts.
- Necesita datos de identidad, por ejemplo Active Directory a través de **Cloud Identity Engine**.

### Cadena de causalidad (Causality chain)

- Muestra **quién lanzó a quién**: proceso padre, hijos, archivos, conexiones de red y cambios de registro.
- **CGO** (*Causality Group Owner*): el proceso **raíz** responsable de toda la cadena. Ejemplo: `winword.exe` abre `powershell.exe`; el CGO es `winword.exe`.
- Hay vistas de causalidad de red y de nube para datos que no vienen del agente.

### Línea de tiempo (Timeline)

- Ordena en el tiempo las alertas, eventos y acciones del incidente.
- Sirve para responder: ¿qué pasó primero?, ¿cuándo empezó?, ¿qué hizo el atacante después?

## 2.3 Analizar y responder

Un flujo típico de analista:

1. Revisar el resumen del incidente: puntaje, hosts, usuarios, MITRE.
2. Abrir las alertas y la cadena de causalidad.
3. Buscar más evidencia con XQL.
4. Contener: aislar el endpoint, terminar el proceso, poner el archivo en cuarentena.
5. Resolver el incidente con el motivo correcto.

## 2.4 Acciones de respuesta automáticas nativas

Acciones que XSIAM puede hacer sola o con un clic:

- **Aislar el endpoint** (*Isolate*): lo corta de la red, pero **mantiene la conexión con Cortex**. Por eso puedes seguir investigando.
- **Terminar proceso** o toda la causalidad (*Terminate process / causality*).
- **Cuarentena de archivo** (*Quarantine*).
- **Bloquear hash** (agregar a la *block list*).
- Bloquear IP o dominio a través del firewall, deshabilitar un usuario, etc., normalmente con **playbooks**.

Estas acciones se ven en el **Action Center**.

## 2.5 Pistas (leads) e IOCs

- Un **lead** es una pista para investigar: un hash, una IP o un usuario sospechoso.
- **Threat hunting:** buscar amenazas que todavía no generaron alertas. Se hace con **XQL**, con IOCs conocidos o con hipótesis basadas en MITRE.
- Desde una alerta puedes pivotar: ver el hash en otros endpoints, ver quién se conectó a esa IP.

## 2.6 Datos de contexto del incidente

Pestañas que te dan contexto:

- **Overview / resumen:** puntaje, severidad, MITRE, activos afectados.
- **Key Assets & Artifacts:** hosts, usuarios, hashes, IPs y dominios del incidente, con su veredicto y reputación.
- **War Room:** bitácora del incidente. Ahí se ven comandos, notas y resultados de automatizaciones.
- **Executions:** playbooks que corrieron en el incidente.

## 2.7 Agrupación de alertas vs. data stitching

Es una de las preguntas más confundidas. Aprende la diferencia así:

- **Agrupación de alertas** (*Alert grouping*): junta **alertas** distintas en **un incidente**. Trabaja a nivel de **alertas**.
- **Data stitching:** une **datos crudos** de distintas fuentes sobre el mismo evento. Ejemplo: la conexión que vio el firewall + el proceso del agente que la hizo + el usuario de identidad. Trabaja a nivel de **datos**.

> **Mnemotecnia:** *Stitching* = **coser** retazos de datos en una sola historia. *Grouping* = **meter** alertas en una misma carpeta (el incidente).

## Tarjetas del Dominio 2

| Which alert severities can open a new incident? Medium, High and Critical | ¿Qué severidades de alerta pueden abrir un incidente nuevo? Medium, High y Critical. |
|---|---|
| What are the incident statuses in XSIAM? New, Under Investigation and Resolved | ¿Cuáles son los estados de incidente en XSIAM? New, Under Investigation y Resolved. |
| What is the CGO? The root process responsible for the whole causality chain | ¿Qué es el CGO? El proceso raíz responsable de toda la cadena de causalidad. |
| Which forensic artifact shows what the attacker searched for in Windows Explorer? WordWheelQuery | ¿Qué artefacto forense muestra lo que el atacante buscó en el Explorador de Windows? WordWheelQuery. |
| Can you still run actions on an isolated endpoint? Yes, isolation keeps the connection to Cortex | ¿Puedes seguir ejecutando acciones en un endpoint aislado? Sí, el aislamiento mantiene la conexión con Cortex. |
| What does data stitching combine? Raw data from different sources about the same event | ¿Qué une el data stitching? Datos crudos de distintas fuentes sobre el mismo evento. |
| What does alert grouping combine? Different alerts into one incident | ¿Qué une la agrupación de alertas? Alertas distintas en un solo incidente. |

# Dominio 3 — Automatización y playbooks (15 %)

## 3.1 Playbooks para respuesta automática

- Un **playbook** es un flujo de tareas automático: enriquecer, investigar, contener, notificar.
- Se ejecuta solo cuando una alerta cumple un **disparador** (*playbook trigger*): una regla con filtros sobre la alerta.
- XSIAM puede **sugerir** disparadores recomendados que vienen en los paquetes de contenido. Si **no agregas** el disparador, el playbook **no corre** solo.
- También puedes ejecutar un playbook **a mano** sobre una alerta o incidente.
- Los paquetes de contenido (*content packs*) del **Marketplace** traen playbooks, scripts e integraciones listos.

> **En el examen:** "El playbook sugerido no se ejecutó" → casi siempre falta configurar el **playbook trigger**.

## 3.2 Componentes de un playbook

### Tipos de tareas

- **Estándar / automática** (*Standard*): ejecuta un script o un comando de integración sin intervención.
- **Manual:** la completa un analista (por ejemplo, "llamar al usuario").
- **Condicional** (*Conditional*): divide el flujo en ramas (sí / no, o varias opciones). Puede decidir sola o preguntarle al analista.
- **Recolección de datos** (*Data collection*): pregunta algo a una persona, por ejemplo por correo o formulario, y espera la respuesta.
- **Encabezado de sección** (*Section header*): ordena el playbook en bloques. Puede iniciar, pausar o detener **temporizadores** (*timers*) para medir tiempos.

### Sub-playbooks

- Un **sub-playbook** es un playbook que se usa **dentro** de otro, como una pieza reutilizable.
- Recibe **entradas** (*inputs*) y devuelve **salidas** (*outputs*) en el **contexto** (*context data*).
- Puede repetirse para cada elemento de una lista (bucle o *loop*).

### Manejo de errores

En la configuración de cada tarea decides qué pasa si falla:

- **Detener** el playbook (*Stop*).
- **Continuar** (*Continue*) como si nada.
- **Seguir por la ruta de error** (*Continue on error path*): una rama especial para manejar el fallo.
- Además puedes configurar **reintentos** (*retries*) y el tiempo entre ellos.

## 3.3 Playground

- El **Playground** es un **espacio de pruebas** parecido al War Room, pero **sin un incidente real**.
- Sirve para probar comandos, scripts e integraciones, y depurar playbooks **sin afectar incidentes de producción**.
- Los comandos se escriben con **!**, por ejemplo `!extractIndicators text="..."` para ver si un texto extrae bien los indicadores.

> **En el examen:** "Probar sin tocar incidentes reales" → **Playground**. "Bitácora del incidente" → **War Room**.

## Tarjetas del Dominio 3

| Why did a suggested playbook not run automatically? Its playbook trigger was not added | ¿Por qué un playbook sugerido no se ejecutó solo? Porque no se agregó su playbook trigger. |
|---|---|
| Which task type lets an analyst choose between branches? Conditional task | ¿Qué tipo de tarea permite al analista elegir entre ramas? La tarea condicional. |
| What can a section header control besides organizing tasks? Timers | ¿Qué puede controlar un section header además de ordenar tareas? Los temporizadores (timers). |
| Where do you test commands without affecting real incidents? The Playground | ¿Dónde pruebas comandos sin afectar incidentes reales? En el Playground. |
| How does a sub-playbook exchange data with the parent playbook? Through inputs and outputs in context | ¿Cómo intercambia datos un sub-playbook con el playbook padre? Con entradas y salidas en el contexto. |
| Which error option sends the flow to a special branch? Continue on error path | ¿Qué opción de error manda el flujo a una rama especial? Continue on error path. |

# Dominio 4 — Análisis de datos con XQL (14 %)

## 4.1 y 4.2 Modelo de datos XDM

- **XDM** (*Cortex Data Model*) es **un solo esquema unificado** para datos de distintos fabricantes.
- Los campos empiezan con `xdm.`, por ejemplo `xdm.source.ipv4` o `xdm.event.type`.
- Los datos llegan a un **dataset** y las **reglas de modelado** (*data model rules*) los traducen al formato XDM.
- Ventaja: una sola consulta sirve para firewalls de marcas distintas.
- Se consulta con la etapa `datamodel`.

> **Trampa:** No hay "un modelo distinto por tipo de dato". XDM es **un** esquema.

## 4.3 Consultar datasets con XQL

Estructura básica: una etapa por línea, unidas con `|`.

```
dataset = xdr_data
| filter event_type = ENUM.PROCESS and action_process_image_name contains "powershell"
| fields agent_hostname, action_process_image_command_line
| sort desc _time
| limit 50
```

Datasets reales que conviene reconocer: `xdr_data`, `panw_ngfw_traffic_raw`, `panw_ngfw_threat_raw`, `msft_azure_ad_raw`, `amazon_aws_raw`.

## 4.4 Estructura de XQL

### Etapas principales (sintaxis)

- `dataset` — de dónde leer. `dataset in (a, b)` lee de varios.
- `filter` — deja solo las filas que cumplen la condición.
- `alter` — crea o cambia un campo calculado.
- `fields` — elige qué columnas mostrar.
- `comp` — agrega: `count`, `sum`, `min`, `max`, `avg`, `count_distinct`, con `by` para agrupar.
- `sort`, `limit`, `dedup` (quita duplicados).
- `join` — une con otra consulta por un campo. `union` — suma los resultados de otra consulta.
- `config` — opciones, por ejemplo `config case_sensitive = false` o el rango de tiempo.

Operadores útiles: `=`, `!=`, `contains`, `in (…)`, `incidr` (IP dentro de una red), `~=` (expresión regular), `and`, `or`, `not`.

> **Trampa:** En XQL **no** existen `LIKE`, `BETWEEN`, `distinct`, `append` ni `starts_with`. Usa `contains`, `>=` y `<=`, `dedup` y `union`.

### Esquemas y tipos de campo

- Cada dataset tiene su **esquema**: nombres de campos y tipos (texto, número, booleano, fecha, IP, arreglo o *array*, JSON).
- El panel de esquema muestra los campos disponibles mientras escribes.

### Almacenamiento caliente y frío (Hot / Cold storage)

- **Hot storage:** datos recientes, búsqueda rápida y completa. La licencia trae un periodo base que se puede ampliar.
- **Cold storage:** datos antiguos guardados más tiempo y más barato. Las consultas son más lentas y consumen unidades de cómputo (*compute units*).

## 4.5 Herramientas de XQL

- **Biblioteca de consultas** (*Query Library*): guarda consultas para reutilizarlas o compartirlas. Se llaman con la etapa `call`. Para usar `call`, la consulta **ya debe existir** en la biblioteca.
- **XQL Helper:** ayuda dentro de la consola con la sintaxis, funciones y ejemplos mientras escribes.
- **Consultas programadas** (*Scheduled queries*): una consulta que corre sola cada cierto tiempo. Sus resultados se revisan en el **Query Center**.

Formas de guardar en la Query Library: desde **Query Center** (clic derecho → guardar en biblioteca) o desde **XQL Search** (*Save as* → *Query to Library*).

## Tarjetas del Dominio 4

| What prefix do XDM fields use? xdm. | ¿Qué prefijo usan los campos XDM? xdm. |
|---|---|
| Which stage aggregates results such as count by host? comp | ¿Qué etapa agrega resultados, como contar por host? comp. |
| Which stage creates a calculated field? alter | ¿Qué etapa crea un campo calculado? alter. |
| How do you search for a substring in XQL? With the contains operator | ¿Cómo buscas un texto dentro de un campo en XQL? Con el operador contains. |
| How do you combine results of two different queries? With the union stage | ¿Cómo combinas los resultados de dos consultas distintas? Con la etapa union. |
| What must be true to use the call stage? The query must already exist in the Query Library | ¿Qué se necesita para usar la etapa call? Que la consulta ya exista en la Query Library. |
| Which storage tier is slower and cheaper for old data? Cold storage | ¿Qué almacenamiento es más lento y barato para datos antiguos? Cold storage. |

# Dominio 5 — Seguridad de endpoints (12 %)

## 5.1 Perfiles y políticas

- Un **perfil** (*profile*) es un conjunto de ajustes. Una **política** (*policy*) asigna perfiles a un grupo de endpoints.
- Las políticas se evalúan **de arriba hacia abajo**: se aplica la primera que coincide.

Perfiles de prevención más preguntados:

- **Malware:** protección contra malware, WildFire, análisis local, protección por comportamiento y **protección contra robo de credenciales** (bloquea volcados de LSASS, como Mimikatz).
- **Exploit:** protege contra exploits de aplicaciones y del sistema.
- **Restrictions:** limita ejecución desde ubicaciones como USB o carpetas de red.
- **Agent Settings:** ajustes del propio agente (por ejemplo, protección contra manipulación o *tampering*).

> **En el examen:** "Bloquear Mimikatz / volcado de LSASS" → perfil de **Malware** (protección de credenciales). No es el perfil de Exploit.

## 5.2 Estado del agente

Estados de conexión del agente:

- **Connected:** conectado.
- **Disconnected:** sin conexión reciente.
- **Connection Lost:** sin contacto durante mucho tiempo (por defecto **30 días**).
- **Uninstalled:** desinstalado.
- **VDI Pending Login:** escritorio virtual esperando que alguien inicie sesión.

Estado de protección: **Protected**, **Partially protected** o **Unprotected**.

> **Trampa:** "Offline" o "Inactive" **no** son estados del agente.

## 5.3 Monitorear endpoints en tiempo real

- La vista **All Endpoints** muestra estado, versión del agente, sistema operativo, último contacto y perfil.
- Puedes filtrar endpoints, agruparlos y lanzar acciones desde la tabla.
- Las acciones lanzadas se siguen en el **Action Center**.

## 5.4 Responder en el endpoint

- **Terminal en vivo** (*Live Terminal*): acceso remoto al endpoint: línea de comandos, administrador de procesos y explorador de archivos.
- **Aislar** (*Isolate*): corta la red del endpoint, pero sigue conectado a Cortex.
- **Escaneo de malware** (*Malware scan*): revisa el endpoint bajo demanda, buscando ejecutables y archivos de Office con macros.
- **Recuperar archivos** (*File retrieval*): descarga archivos del endpoint para analizarlos. Límites: hasta **20 archivos**, **500 MB** en total y **10 endpoints** por solicitud.
- **Archivo de soporte** (*Retrieve support file*): logs del agente para soporte técnico. **No** es evidencia forense.

## Tarjetas del Dominio 5

| In which order are endpoint policies evaluated? Top to bottom, first match wins | ¿En qué orden se evalúan las políticas de endpoint? De arriba hacia abajo; gana la primera que coincide. |
|---|---|
| Which profile blocks LSASS credential dumping? The Malware profile | ¿Qué perfil bloquea el volcado de credenciales de LSASS? El perfil de Malware. |
| After how many days without contact is an agent in Connection Lost by default? 30 days | ¿Tras cuántos días sin contacto un agente queda en Connection Lost por defecto? 30 días. |
| Is Offline a valid agent status? No | ¿Offline es un estado válido del agente? No. |
| How many files can you retrieve per request? Up to 20 files and 500 MB | ¿Cuántos archivos puedes recuperar por solicitud? Hasta 20 archivos y 500 MB. |
| Which action gives a remote shell and process manager on the endpoint? Live Terminal | ¿Qué acción te da una consola remota y administrador de procesos en el endpoint? Live Terminal. |

# Dominio 6 — Threat Intel y superficie de ataque (20 %)

## 6.1 Importar y gestionar indicadores

- **TIM** (*Threat Intelligence Management*) guarda y gestiona los **indicadores**: IPs, dominios, URLs, hashes, correos, etc.
- Los indicadores llegan por **fuentes** (*feeds*): integraciones que traen listas de inteligencia de forma periódica.
- También se crean a mano o se **extraen** del texto de las alertas (*indicator extraction*).
- Cada feed tiene una **confiabilidad de la fuente** (*source reliability*, de A a F) y una **expiración** para sus indicadores.

## 6.2 Veredictos, reputación e impacto

- **Veredicto** (*verdict*): la conclusión sobre un indicador: **Malicious**, **Suspicious**, **Benign** o **Unknown**.
- **Reputación:** se calcula a partir de las fuentes y del enriquecimiento (comandos como `!ip`, `!domain`, `!file`).
- **Veredictos de WildFire** para archivos: **Benign**, **Grayware**, **Malware** y **Phishing**.
- **Impacto:** cuántos activos y alertas de tu red tocaron ese indicador.

## 6.3 Reglas de indicadores (prevención y detección)

- **Detección:** reglas **IOC** que alertan cuando aparece un hash, IP o dominio.
- **Prevención:** hashes **SHA256 o MD5** en la **lista de bloqueo** (*block list*) que aplica el agente.
- La **lista de permitidos** (*allow list*) **sobrescribe** el veredicto de WildFire y del análisis local.

## 6.4 Gestión de veredictos y exclusiones

- Un analista puede **cambiar el veredicto** de un indicador a mano cuando tiene más información.
- **Lista de exclusión** (*exclusion list*): indicadores que TIM debe **ignorar** (por ejemplo, IPs o dominios internos) para no crear ni enriquecer indicadores falsos.

> **Trampa:** Excluir un indicador en TIM no es lo mismo que excluir una alerta. Uno evita el indicador; el otro oculta la alerta.

## 6.5 Relaciones entre indicadores

- Los indicadores se **relacionan** con otros objetos de inteligencia: **actores de amenaza** (*threat actors*), **malware**, **campañas** y **técnicas de ataque**.
- La vista de **relaciones** muestra estos vínculos como un grafo.
- **Fusión** (*merge*): si dos indicadores representan lo mismo, por ejemplo el SHA256 y el MD5 del **mismo archivo**, XSIAM los consolida en uno.

## 6.6 Inventario de activos

- **Inventario unificado** (*All Assets*): junta activos locales, en la nube y expuestos a internet en una sola vista.
- **Activo gestionado** (*managed*): tiene el agente Cortex XDR. **No gestionado** (*unmanaged*): no lo tiene.
- Se descubre con rangos de IP definidos por ti y con datos del agente, ARP, DHCP, firewall y el Network Mapper de la Broker VM.
- Con **ASM** (*Attack Surface Management*) se ven los activos **externos**: IPs, dominios, certificados y servicios expuestos.

## 6.7 Attack Surface Threat Response Center

- Centro con **amenazas emergentes** (por ejemplo, una vulnerabilidad nueva muy explotada), preparado por investigadores de Palo Alto Networks (**Unit 42**).
- Para cada amenaza muestra: descripción, **qué activos tuyos están afectados**, consultas para buscarla y pasos o playbooks para remediarla.
- Flujo: **identificar → revisar → evaluar → investigar → remediar**.
- En versiones nuevas aparece como **Emerging Vulnerabilities**.

## 6.8 Reglas de superficie de ataque (ASM rules)

- Reglas que detectan **exposiciones** en tus activos externos. Ejemplos: un servidor RDP abierto a internet, un certificado vencido, TLS inseguro.
- Puedes **activarlas o desactivarlas** y ajustar su severidad.
- Cuando se cumplen generan **alertas de superficie de ataque** con una guía de remediación.

## Tarjetas del Dominio 6

| What are the possible indicator verdicts in TIM? Malicious, Suspicious, Benign and Unknown | ¿Cuáles son los veredictos posibles de un indicador en TIM? Malicious, Suspicious, Benign y Unknown. |
|---|---|
| What are the WildFire verdicts? Benign, Grayware, Malware and Phishing | ¿Cuáles son los veredictos de WildFire? Benign, Grayware, Malware y Phishing. |
| What overrides the WildFire and local analysis verdict of a file? The allow list | ¿Qué sobrescribe el veredicto de WildFire y del análisis local de un archivo? La allow list (lista de permitidos). |
| What happens when an MD5 and a SHA256 belong to the same file? The indicators are merged into one | ¿Qué pasa cuando un MD5 y un SHA256 son del mismo archivo? Los indicadores se fusionan en uno. |
| What is a managed asset? An asset with the Cortex XDR agent installed | ¿Qué es un activo gestionado? Un activo con el agente Cortex XDR instalado. |
| Where do you see emerging threats and the assets they affect? The Attack Surface Threat Response Center | ¿Dónde ves las amenazas emergentes y los activos que afectan? En el Attack Surface Threat Response Center. |
| What do attack surface rules detect? Exposures on external assets | ¿Qué detectan las reglas de superficie de ataque? Exposiciones en tus activos externos. |

# Antes del examen

## Lista de control final

- Puedo explicar la diferencia entre **Analytics** y **Analytics BIOC**.
- Sé para qué sirven **SmartScore**, **Scoring rules**, **starring**, **featured fields** y **dominios**.
- Distingo **correlación**, **agente**, **BIOC** e **IOC** como fuentes de alertas.
- Conozco los **estados de incidente** y qué severidad abre incidentes.
- Puedo leer una **cadena de causalidad** y decir cuál es el **CGO**.
- Explico **alert grouping** vs. **data stitching** sin dudar.
- Conozco los **tipos de tareas**, los **sub-playbooks**, el **manejo de errores** y el **Playground**.
- Escribo una consulta XQL con `dataset`, `filter`, `alter`, `comp` y `fields`.
- Sé qué es **XDM**, la **Query Library**, el **XQL Helper** y las **scheduled queries**.
- Conozco los **perfiles**, los **estados del agente** y las **acciones de respuesta** con sus límites.
- Distingo **veredicto**, **reputación**, **allow list**, **block list** y **exclusiones**.
- Sé usar el **inventario**, el **Threat Response Center** y las **reglas ASM**.

> **Consejo:** Cuando todas las casillas te salgan solas, haz 3 simulacros de 60 preguntas. Si superas el 75 % en los tres, estás listo.
