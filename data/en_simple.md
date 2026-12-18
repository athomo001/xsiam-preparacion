## m11-l1
**La idea:** automatizar es dejar que Cortex haga solo los pasos que siempre repites, para que tú decidas lo importante.

**Imagínalo así:** el playbook es la receta, el script es un paso de la receta y la integración es el enchufe que conecta con otra herramienta. El Marketplace es la tienda donde bajas todo eso ya hecho.

- **Playbook:** la secuencia completa de tareas, con condiciones y bucles.
- **Script:** un comando o programa pequeño que hace una sola cosa.
- **Content pack:** la caja que trae playbooks, scripts, integraciones, reglas y dashboards juntos.

> **Ejemplo:** llega un correo de phishing. El playbook saca la URL, consulta su reputación, la bloquea y avisa al usuario. Tú solo revisas el resultado.

> **En el examen:** el motor de automatización son los **playbooks**. El contenido se busca, instala y actualiza en el **Marketplace**.

## m11-l2
**La idea:** el playbook es el plan general. El **Work Plan** es ese plan ejecutándose en un issue concreto, con cada tarea marcada como hecha, pendiente o fallida.

**Imagínalo así:** el playbook es el mapa; el Work Plan es el mapa con el punto que dice "usted está aquí".

- **Estándar:** hace algo, a mano o con un script.
- **Condicional:** pregunta y elige camino (si es malicioso, por aquí; si no, por allá).
- **Recopilación de datos (data collection):** manda preguntas a una persona y espera la respuesta.
- **Encabezado de sección:** solo ordena, no ejecuta nada.

**Entradas y salidas:** lo que una tarea produce (salida) lo usa la siguiente (entrada). Un **filtro** deja pasar solo lo que sirve; un **transformador** le cambia la forma.

> **Ejemplo:** una tarea devuelve 50 IP. El filtro deja las externas y el transformador quita las repetidas.

> **En el examen:** para cambiar de camino se usa una tarea **condicional**. La extracción de indicadores *inline* espera a terminar antes de seguir; la *out of band* corre en paralelo.

## m11-l3
**La idea:** una lista es una libreta compartida. Guardas datos una vez y los usan todos tus playbooks y scripts.

**Por qué sirve:** si 10 playbooks necesitan las mismas IP permitidas, no las escribes 10 veces. Cambias la lista y los 10 quedan al día.

- `getList`: la lee.
- `addToList`: agrega al final.
- `setList`: **reemplaza todo** el contenido.
- `removeFromList`: quita un elemento.

> **En el examen:** la trampa es `addToList` contra `setList`. *Add* suma; *set* sobrescribe.

## m11-l4
**La idea:** un Job es un despertador para un playbook. Lo ejecuta sin esperar a que llegue un issue. (El traductor lo llama "empleo" o "trabajo".)

- **Time triggered (por tiempo):** suena a una hora o cada cierto intervalo.
- **Feed triggered (por feed):** suena cuando un feed de inteligencia trae cambios.

> **Ejemplo:** revisar cada mañana si las integraciones funcionan es un Job por tiempo. Reaccionar cuando el feed trae vulnerabilidades nuevas es un Job por feed.

> **En el examen:** busca la pista en el enunciado. "Cada día" o "periódicamente" = tiempo. "Cuando el feed cambie" = feed.

## m11-l5
**La idea:** aquí unes las piezas con una frase: **SI** pasa esto, **ENTONCES** haz aquello.

- **Regla de automatización:** la frase completa. El SI es la condición del issue; el ENTONCES es un playbook o una acción rápida.
- **Acción rápida (Quick Action):** una sola tarea, como avisar por Slack o cambiar la gravedad.
- **Playbook:** varias tareas con lógica.
- **Adoptar:** hacer tuyo un playbook del catálogo para poder usarlo y editarlo.

> **Ejemplo:** SI el issue viene de las IP del equipo de pentest, ENTONCES márcalo y ciérralo. Se acabó revisar esos falsos positivos a mano.

> **En el examen:** una tarea simple = acción rápida. Varios pasos con decisiones = playbook.

## m10-l1
**La idea:** un **issue** es un aviso: "aquí pasó algo raro". Antes se llamaba *alert*. El traductor lo escribe como "problema" o "incidencia"; es lo mismo.

**Issue unido (stitched issue):** Cortex toma el aviso y le pega los registros relacionados de otras fuentes. Deja de ser un aviso suelto y pasa a contar una historia. No significa "cosido".

**Dos formas de destacar, que se confunden:**

- **Starred (estrella):** tú escribes una regla, y los issues que la cumplen reciben una estrella. También destaca su caso.
- **Featured fields (bandera):** tú dices qué hosts, usuarios o IP importan, y se marcan cuando aparecen.

> **Ejemplo:** "todo issue crítico de servidores" es una regla de estrella. "El portátil del gerente" es un featured field.

> **En el examen:** si un issue cumple a la vez una regla de estrella y una de exclusión, gana la **exclusión**.

## m10-l2
**La idea:** un **caso** es la carpeta donde Cortex junta los issues que parecen del mismo ataque. Antes se llamaba *incident*.

**Imagínalo así:** los issues son las pistas y el caso es el expediente. No investigas 40 avisos; investigas una historia.

**Cómo decide dónde va cada issue:** compara datos en común, como el Causality ID, la IP, el host o el hash. Si se parece bastante a un caso abierto, entra ahí. Si no, se abre uno nuevo.

**De dónde sale la puntuación, en este orden:**

1. La que pones a mano.
2. La de tus reglas de puntuación (scoring rules).
3. SmartScore, que calcula la IA.

> **En el examen:** lo **manual** siempre manda sobre las reglas, y las reglas sobre SmartScore.

## m10-l3
**La idea:** detectar no basta, hay que frenar el ataque. Las acciones de respuesta son tus manos a distancia.

- **Sobre archivos y procesos:** terminar el proceso, poner el archivo en cuarentena.
- **Sobre el equipo:** aislarlo. Queda sin red, pero **sigue hablando con Cortex**.
- **Sobre la red:** bloquear IP o dominios.

**Live Terminal** abre una sesión en vivo en el equipo: procesos, archivos y línea de comandos. El **Action Center** es el registro: qué lanzaste, dónde y cómo terminó.

> **Ejemplo:** un portátil cifra archivos. Primero lo aíslas para que no contagie. Después entras con Live Terminal a ver qué corre.

> **En el examen:** si el equipo está apagado, la acción queda **pendiente** hasta que se conecte o caduque. No falla al instante.

## m10-l4
**La idea:** ya frenaste el ataque; ahora toca limpiar y evitar que vuelva.

- **Sugerencias de remediación:** Cortex sabe qué cambió el proceso malicioso y te propone deshacerlo (archivos y claves de registro). Lo que no pueda, lo haces a mano.
- **Biblioteca de scripts:** ejecutas un script en muchos equipos a la vez. Son scripts de **Python**.
- **EDL (External Dynamic List):** Cortex publica una lista de IP y dominios malos, y el firewall la lee solo. No tocas el firewall cada vez.

> **Ejemplo:** encuentras un dominio de comando y control. Lo agregas a la EDL y el firewall empieza a bloquearlo para toda la empresa.

> **En el examen:** EDL = **IP y dominios** para el firewall. Los hashes van a la lista de bloqueo del agente.

## m10-l5
**La idea:** las dos quitan ruido, pero en lugares distintos.

- **Exclusión:** esconde el **aviso**. El agente sigue bloqueando igual; solo dejas de verlo.
- **Excepción:** apaga la **protección** para ese caso. El agente ya no lo bloquea.

**Imagínalo así:** la exclusión es silenciar la alarma. La excepción es darle la llave de la casa a alguien.

> **Ejemplo:** un programa interno es bloqueado por error. Necesitas una **excepción** para que funcione. Si el escáner de vulnerabilidades solo genera avisos molestos, basta una **exclusión**.

> **En el examen:** pregúntate "¿quiero que deje de avisar o que deje de bloquear?". La excepción baja tu seguridad: hazla lo más específica posible.

## m10-l6
**La idea:** un aviso solo dice poco. Cortex lo une con los registros del agente, la red y la identidad para que se entienda completo. Eso es **stitching** (unir, no "coser").

**Antes de unir:** "PowerShell se conectó a una IP".

**Después de unir:** "Ana abrió un Word, el Word lanzó PowerShell y PowerShell se conectó a una IP que el firewall también vio".

**Cortex Analytics** hace otra cosa: aprende lo normal de cada usuario y equipo, y avisa cuando algo se sale de ahí. Primero necesita un tiempo para aprender.

> **En el examen:** no confundas. **Stitching** une *datos* del mismo evento. **Agrupar** junta *issues* en un caso. Una **correlation rule** es una consulta XQL que *genera* issues.

## m10-l7
**La idea:** la causalidad responde a una pregunta: **¿quién empezó todo esto?**

**Imagínalo así:** es el árbol genealógico del ataque. El proceso malo tiene un padre, un abuelo... y tú buscas al primero que encendió la mecha.

**Los nombres, en fácil:**

- **Instancia de causalidad (CI):** todos los procesos de la misma historia.
- **CID:** el número que los identifica. Mismo CID = misma historia.
- **CGO (Causality Group Owner):** el proceso raíz, el que inició la cadena.
- **Spawner:** un proceso normal del sistema que abre a otros, como explorer.exe. Cortex no lo culpa: el CGO es el que **cuelga de él**.

> **Ejemplo:** un usuario hace doble clic en un archivo. `explorer.exe` (spawner) abre `wscript.exe`, este abre `powershell.exe` y aparece el issue. El CGO es **wscript.exe**: ahí empezó.

**La frase difícil de la guía, en simple.** "Stitched issues can reveal all the processes involved" quiere decir esto: como el issue ya está unido a los registros del equipo, ves *todos* los procesos que participaron, no solo el que hizo saltar el aviso. Cuando sabes cuáles son los culpables, puedes ver qué tocó cada uno: archivos, registro y red.

**Qué vista abrir:**

- **Causality View:** quién abrió a quién.
- **Timeline View:** en qué orden pasó.

> **En el examen:** el proceso que *genera el aviso* no siempre es la *causa raíz*. La causa raíz es el **CGO**.

## m10-l8
**La idea:** además de esperar avisos, puedes salir a buscar. Eso es threat hunting y parte de una **pista (lead)**: algo que huele raro y hay que revisar.

- **Query Builder:** donde armas la consulta, con formulario o con XQL.
- **Query Center:** el historial de lo que ya ejecutaste. Desde ahí la repites.
- **Scheduled Queries:** las que se ejecutarán solas más tarde.

> **Ejemplo:** lees que un grupo usa cierto hash. Lo buscas en todos tus equipos. Si quieres vigilarlo, programas la consulta cada día.

> **En el examen:** si tu consulta no aparece en el Query Center, lo más probable es que esté **programada y aún no se haya ejecutado**.

## m10-l9
**La idea:** hay tres reglas para detectar, y cada una mira algo distinto.

- **IOC: la foto del delincuente.** Un dato fijo: hash, IP, dominio, nombre de archivo.
- **BIOC: la conducta.** Lo que *hace* un proceso, aunque cambie de nombre.
- **Correlation rule: la historia.** Una consulta XQL que une varios eventos, incluso de otros fabricantes.

> **Ejemplo:** "este hash es malo" = IOC. "Word abriendo PowerShell" = BIOC. "10 logins fallidos y luego uno correcto en Okta" = correlation rule.

**Para pasar de avisar a bloquear:** una BIOC se puede agregar a un perfil de Restricciones y se vuelve regla de prevención personalizada.

> **En el examen:** si el dato viene de un **tercero** o hay que unir **varios eventos**, es una correlation rule. Su resultado se vigila en el dataset `correlations_auditing`.

## m10-l10
**La idea:** esta lección junta todo lo que detecta en Cortex y te enseña a pensar una regla antes de escribirla.

**Cuatro formas de detectar:**

- **IOC:** ya sé que esto es malo.
- **BIOC:** esta conducta es sospechosa.
- **Correlation rule:** estos eventos juntos son sospechosos.
- **Analytics:** esto no es normal *para este usuario o equipo*.

**Para crear una buena regla:** define qué quieres detectar, escribe la consulta, pruébala con datos viejos y ajústala hasta que haga poco ruido. Varias reglas sencillas suelen ser mejores que una gigante.

> **Ejemplo:** que Juan baje 50 GB a las 3 a. m. no coincide con ningún hash malo. Solo Analytics lo nota, porque conoce cómo trabaja Juan.

> **En el examen:** **issue** = un evento de seguridad. **Caso** = varios issues relacionados.

## m10-l11
**La idea:** el caso es tu mesa de trabajo. Aquí aprendes qué hay en cada pestaña y cómo adaptarla a tu equipo.

- **Key Assets & Artifacts:** los equipos y usuarios afectados, y las pruebas (hashes, IP, dominios).
- **Executions:** la cadena de procesos que llevó al issue.
- **Timeline:** qué pasó y cuándo.
- **War Room:** el chat y la bitácora del caso.

**Activo o artefacto:** el activo es *lo que proteges* (equipo, usuario). El artefacto es *la huella del ataque* (archivo, IP).

**Cuándo deja de recibir issues:** a los **30 días** de creado, o tras **14 días** sin issues nuevos.

> **En el examen:** las **Layout Rules** deciden qué diseño se muestra en cada caso. El temporizador mide; el **SLA** pone el límite.

## m10-l12
**La idea:** la investigación se hace en equipo y debe quedar escrita. Para eso está la **War Room**.

**Imagínalo así:** es un chat de grupo donde también puedes dar órdenes a las herramientas.

- `!` ejecuta un comando o script.
- `/` ejecuta una acción del sistema.
- `@` llama a un compañero.

**Datos de contexto:** la memoria del caso, en formato **JSON**. Lo que encuentra un comando se guarda ahí para que lo use el siguiente.

**Playground:** lo mismo, pero para practicar sin ensuciar un caso real.

> **En el examen:** cada caso activo tiene **su propia** War Room. Para probar un comando sin afectar un caso, usa el **Playground**.

## m10-l13
**La idea:** el análisis forense reconstruye lo ocurrido con las huellas que quedaron en el equipo, incluso si nadie lo estaba mirando.

**Los dos tipos de recolección:**

- **Hunt: una pregunta a muchos equipos.** "¿Quién ejecutó este archivo?"
- **Triage: todo sobre pocos equipos.** "Dame todo lo de este servidor."

**Imagínalo así:** Hunt es preguntarle lo mismo a todo el barrio. Triage es registrar a fondo una casa.

**El camino habitual:** Hunt para encontrar los equipos afectados, Triage para estudiarlos y Timeline para contar la historia. Trabaja en hora **UTC** para no confundirte entre países.

> **En el examen:** muchos equipos = **Hunt**. Profundidad en pocos = **Triage**. Al cerrar una investigación tienes **24 horas** para reabrirla antes de que se elimine.

## m4-l1
**La idea:** Cortex es una familia de productos. Lo importante es saber qué hace cada uno.

- **Cortex XDR:** protege equipos, y detecta y responde.
- **Cortex XSOAR:** automatiza con playbooks.
- **Cortex Xpanse:** mira lo que tienes expuesto en internet.
- **Cortex Cloud:** protege la nube.
- **Cortex XSIAM:** junta todo lo del SOC en una sola plataforma y le suma IA.

**El dolor que resuelven:** demasiadas alertas, en demasiadas herramientas que no se hablan.

> **En el examen:** XSIAM ahorra porque **consolida muchos productos en uno**. Lo que más acorta la investigación es **unir (stitch)** datos de varias fuentes en una sola historia.

## m4-l2
**La idea:** hay tres puertas y cada una sirve para algo distinto.

- **Customer Support Portal (CSP):** cuentas, licencias y tickets de soporte.
- **Cortex Gateway:** activar instancias y asignar roles.
- **Consola de Cortex:** el trabajo diario de investigar, crear políticas y ver informes.

**Imagínalo así:** el CSP es la administración del edificio, el Gateway es la recepción que entrega las llaves y la consola es tu oficina.

> **En el examen:** "activar una instancia nueva" = **Cortex Gateway**. "Abrir un caso de soporte" = **CSP**.

## m4-l3
**La idea:** un recorrido por la consola para que encuentres todo rápido.

**Casi todo son tablas**, y funcionan igual: filtras, ordenas, eliges columnas y haces clic derecho para ver las acciones.

- **Layout:** muestra u oculta columnas.
- **Filtrar desde una celda:** clic en el dato y filtras por él, sin escribir.
- **Favoritos:** un atajo a tus páginas habituales.
- **Allowed Sessions:** solo se entra desde las IP o dominios que permitas.

> **En el examen:** la página inicial por defecto es el **Dashboard**. Los widgets personalizados salen de una **consulta XQL guardada**.

## m4-l4
**La idea:** el **dashboard** se mira en vivo; el **informe** se guarda o se envía.

**Imagínalo así:** el widget es una ficha, el dashboard es el tablero con las fichas y el informe es la foto del tablero.

- **Widget Library:** donde creas y editas widgets (con XQL).
- **Dashboard Manager:** donde eliges el dashboard por defecto.
- **Report Templates:** donde editas las plantillas de informe.
- **Reports:** los informes que ya se ejecutaron.

> **Ejemplo:** tu jefe quiere cada lunes los casos abiertos. Haces el widget, lo pones en una plantilla y programas el envío por correo.

> **En el examen:** lee bien si preguntan por la **plantilla** o por el informe **ya ejecutado**.

## m4-l5
**La idea:** cumplir es poder **demostrar** que sigues las reglas. El auditor no pide promesas, pide pruebas.

- **SOX:** datos financieros.
- **PCI DSS:** tarjetas de crédito.
- **RGPD:** datos personales en Europa.

**Dónde ayuda Cortex:** guarda registros y genera informes que sirven de evidencia. El contenido de cumplimiento se baja del **Marketplace**.

> **En el examen:** quien decide si la evidencia sirve es el **auditor**. En PCI DSS, el nivel de revisión depende de **cuántas transacciones** con tarjeta haces al año.

## m4-l6
**La idea:** no todos deben ver ni hacer todo. Dos controles trabajan juntos.

- **RBAC (rol): QUÉ puedes hacer.** Por ejemplo, aislar equipos.
- **SBAC (alcance): SOBRE QUÉ puedes hacerlo.** Por ejemplo, solo los equipos de Chile. Se define con **tags**.

**Cloud Identity Engine (CIE):** trae de Active Directory quién es cada usuario y a qué grupo pertenece. Necesita un agente Windows dentro de tu red.

> **Ejemplo:** Marta es analista (rol) y solo ve la sucursal norte (alcance).

> **En el examen:** acción = **RBAC**. Alcance = **SBAC**. La instancia y sus servicios deben estar en la **misma región**.

## m4-l7
**La idea:** Copilot es un ayudante dentro de XSIAM. Le escribes en lenguaje normal y te ayuda a investigar.

- Resume un caso.
- Escribe una consulta XQL por ti.
- Busca en la documentación.
- Propone el siguiente paso: **Investigate, Respond o Navigate**.

**Su límite:** solo ejecuta una acción si **tú la confirmas** y **tienes permiso** para hacerla. No se salta tu rol.

> **En el examen:** su ventaja frente a otros asistentes es que está **conectado al backend de XSIAM**. En regiones sin soporte, la ayuda del Help Center viene **desactivada**.

## m4-l8
**La idea:** tus datos en Cortex siempre van cifrados. Con **BYOK**, la llave del cifrado la pones tú.

**Imagínalo así:** guardas cosas en una bodega ajena, pero con tu propio candado.

- Se usan **2 llaves**: una para BigQuery y otra para el resto de servicios.
- Cada una debe ser **simétrica, de 32 bytes y binaria sin codificar**.
- Se pueden **rotar** (cambiar cada cierto tiempo) y quedan registros de auditoría.

> **Nota:** si desactivas la llave, nadie puede abrir los datos y el tenant **deja de funcionar**.

> **En el examen:** quédate con 2 llaves, 32 bytes, simétricas.

## m4-l9
**La idea:** un **tenant** es tu espacio propio de Cortex. **Multi-tenant** es tener un tenant principal que administra a varios secundarios.

**Imagínalo así:** el edificio (principal) y sus departamentos (secundarios). Cada uno tiene su puerta, pero hay una sola administración.

**Quién lo usa:** los **MSSP**, empresas que cuidan la seguridad de muchos clientes, y las compañías con muchas filiales.

**Quién paga la licencia:**

- **Central:** la compra el principal y la reparte.
- **Propiedad del cliente:** cada cliente trae la suya.

> **En el examen:** el emparejamiento entre tenants **empieza en el Cortex Gateway** y el secundario debe aceptarlo.

## m4-l10
**La idea:** ya emparejados, el principal puede **ver** y **configurar** a los secundarios sin iniciar sesión en cada uno.

- **Ver:** casos, issues, causalidad, consultas y forense.
- **Configurar:** reglas BIOC, perfiles, exclusiones y listas de permitidos o bloqueados.

**Administrado o no administrado:** si el principal administra un área, el secundario solo puede **leerla**. Si no la administra, el secundario tiene el control.

> **Ejemplo:** el MSSP crea una BIOC y la aplica a 20 clientes de una vez.

> **En el examen:** área *managed* = **solo lectura** para el secundario. Al consultar varios tenants, agrega el campo **Tenant** para distinguirlos.

## m8-l1
**La idea:** XQL es la forma de hacerle preguntas a tus datos.

**Imagínalo así:** una línea de filtros de agua. Entra todo, y cada etapa (*stage*) deja pasar menos, hasta que queda lo que buscabas. El símbolo `|` separa una etapa de otra.

```
dataset = xdr_data
| filter action_process_image_name = "powershell.exe"
| fields _time, agent_hostname
```

En español: "de los datos del agente, quédate con PowerShell y muéstrame hora y equipo".

- **Dataset:** la tabla completa. La principal es `xdr_data`.
- **Preset:** la misma tabla con solo los campos útiles para un tema. Es más rápido.

> **En el examen:** el dataset por defecto es **xdr_data**. Cada paso de una consulta es un **stage**.

## m8-l2
**La idea:** las reglas básicas para escribir sin errores.

- `|` separa etapas.
- `//` es un comentario: Cortex lo ignora.
- El texto va entre **comillas**; los números, no.
- Los saltos de línea no importan: úsalos para leer mejor.

**Cuidado con las mayúsculas:** la lección explica que `"PowerShell.exe"` y `"powershell.exe"` no son iguales al comparar. Para ignorar la diferencia, empieza con:

```
config case_sensitive = false
```

**Ejecutar o segundo plano:** con *Run* esperas el resultado; en segundo plano sigues trabajando.

> **En el examen:** si el botón Run está apagado, tienes un **error de sintaxis**.

## m8-l3
**La idea:** son los verbos de XQL. Con pocos haces casi todo.

- `config`: ajustes. Si se usa, va **primero**.
- `dataset`: de dónde salen los datos.
- `filter`: elige **filas**.
- `fields`: elige **columnas**.
- `alter`: crea o cambia una columna, solo en el resultado.
- `comp`: calcula: cuenta, suma, promedia.
- `sort`, `limit`, `dedup`: ordena, recorta y quita repetidos.

**El orden importa.** `fields` borra las columnas que no nombras. Si después filtras por una de ellas, falla.

```
// Mal: filtra por un campo que ya borraste
dataset = xdr_data | fields agent_hostname | filter event_type = ENUM.PROCESS
// Bien
dataset = xdr_data | filter event_type = ENUM.PROCESS | fields agent_hostname
```

> **En el examen:** **filter = filas, fields = columnas**. `alter` **no** modifica los datos guardados.

## m8-l4
**La idea:** la etapa es el verbo; la función es la herramienta que usas dentro. Le das algo y te devuelve otra cosa.

```
| alter nombre = lowercase(agent_hostname)
```

- **Texto:** `lowercase`, `concat`, `replace`, `split`, `len`.
- **Listas (arrays):** `arrayindex`, `array_length`.
- **Buscar un patrón:** `regextract`.
- **Fecha:** `current_time`, `format_timestamp`.

**El error típico es mezclar tipos.** `"30"` es texto y `30` es número. En una misma lista todos deben ser del mismo tipo.

> **En el examen:** lo que va entre `[ ]` en la ayuda de una función es **opcional**. `split()` y `regextract()` devuelven un **array**.

## m8-l5
**La idea:** algunos campos traen una caja con más cajas dentro. Eso es JSON, y aquí aprendes a sacar lo que hay en el fondo.

```
{ "usuario": { "nombre": "Ana", "ips": ["10.0.0.1", "10.0.0.2"] } }
```

- `{ }` es un **objeto**: datos con nombre.
- `[ ]` es un **array**: una lista. Se cuenta **desde 0**.
- Un valor suelto, como "Ana", es un **escalar**.

**Dos formas de llegar al nombre:**

- Larga: `json_extract_scalar(campo, "$.usuario.nombre")`
- Corta (*syntactic sugar*): `campo -> usuario.nombre`

**En la forma corta, el final dice qué quieres:** nada = un valor, `[]` = una lista, `{}` = un objeto.

> **En el examen:** la segunda IP es `ips[1]`, no `ips[2]`. `$` significa "desde la raíz".

## m8-l6
**La idea:** cada campo tiene un tipo, y solo puedes comparar cosas del mismo tipo.

- **String:** texto, entre comillas.
- **Number:** número, sin comillas.
- **Boolean:** `true` o `false`, sin comillas.
- **Timestamp:** fecha y hora.
- **Array:** varios valores en un solo campo.
- **Enum:** una opción de una lista fija. Se escribe `ENUM.PROCESS`.

**`null` no es lo mismo que vacío.** `null` es "no hay dato"; `""` es "hay un texto sin letras". Para limpiar, quita los dos:

```
| filter usuario != null and usuario != ""
```

> **En el examen:** el signo `=` **asigna** en `alter` y **compara** en `filter`. Los tipos de cada campo se ven en la pestaña **Schema**.

## m8-l7
**La idea:** los operadores son las preguntas que haces en `filter`. Casi todos responden sí o no.

- `=` y `!=`: igual, distinto.
- `>`, `<`, `>=`, `<=`: mayor, menor.
- `in (...)`: ¿está en esta lista?
- `contains`: ¿tiene este texto dentro?
- `~=`: ¿cumple esta expresión regular?
- `incidr`: ¿esta IP pertenece a esta red?
- `and`, `or`, `not`: para combinar.

```
| filter action_remote_ip incidr "10.0.0.0/8" and action_remote_port in (80, 443)
```

**Usa paréntesis** al mezclar `and` con `or`, para que se lea lo que quieres decir.

> **En el examen:** redes = **incidr**. Expresión regular = **~=**. Si sabes el valor exacto, usa `=`: es más rápido que `contains`.

## m8-l8
**La idea:** el mismo resultado se puede ver de varias formas. Elige la que responda tu pregunta.

- **Table:** filas y columnas, para revisar.
- **Graph:** columnas, líneas o torta, para comparar.
- **Advanced:** cada registro completo, para leer o copiar.

**Histograma del panel Fields:** te dice cuántas veces aparece cada valor (Value, Count, Percentage). Sirve para ver lo raro: si un valor aparece una sola vez entre miles, míralo.

**La etapa `view`** guarda el gráfico dentro de la consulta, para que siempre se vea igual.

> **En el examen:** el histograma funciona con campos **String** y **ENUM**. El modo Table agrega solo `_insert_time` y `_product`.

## m8-l9
**La idea:** `join` pega dos tablas usando un dato en común, como un número de cliente.

**Imagínalo así:** tienes una lista de equipos y otra de dueños. Las unes por el nombre del equipo y ya sabes de quién es cada uno.

- **inner:** solo lo que está en **las dos**.
- **left:** todo lo de la izquierda, más lo que coincida.
- **right:** todo lo de la derecha, más lo que coincida.

**Izquierda** es tu consulta principal. **Derecha** es la que va entre paréntesis en el `join`.

**No confundas `join` con `union`:** `join` agrega **columnas** al lado; `union` agrega **filas** debajo.

> **Ejemplo:** quieres ver todos los procesos, marcando los que corrieron en equipos VIP. Como no quieres perder ninguno, usas **left**.

> **En el examen:** "solo los que coinciden" = **inner**.

## m8-l10
**La idea:** la regla de parsing limpia y ordena el registro **antes de guardarlo**. El traductor la llama "análisis".

**Imagínalo así:** es la persona que abre el correo en la entrada: bota la propaganda y archiva lo que sirve.

**Para qué:** ahorrar espacio, corregir la hora y etiquetar los datos.

**La frase clave: "Parsing is forever".** Lo que se descarta aquí **no se recupera**.

- **Parsing rule:** actúa al **entrar** el dato. Es permanente.
- **Data model rule:** actúa al **leer** el dato. No borra nada.

> **En el examen:** la sección obligatoria es **INGEST**. Las etapas permitidas son `alter`, `fields` y `filter`. Pueden ejecutarlas la **Broker VM** y el **XDR Collector**.

## m8-l11
**La idea:** `call` usa una consulta guardada dentro de otra, para no copiar y pegar.

**Imagínalo así:** en vez de escribir la receta de la salsa en cada plato, pones "agregar la salsa de la página 5".

1. Guardas la consulta en la **Query Library**.
2. La llamas por su nombre:

```
call "Logins sospechosos"
| filter agent_hostname = "SRV-01"
```

**Ventaja:** corriges la consulta original una vez y cambia en todas partes.

> **En el examen:** la consulta **debe existir antes** en la Query Library.

## m8-l12
**La idea:** en vez de tablas, aquí ves un mapa de relaciones: qué está conectado con qué en tu nube.

**Imagínalo así:** el mapa del metro. Cada activo es una estación y las líneas muestran por dónde podría moverse un atacante.

- **Círculo:** un activo (máquina, base de datos, identidad).
- **Rombo:** un hallazgo (una vulnerabilidad, una mala configuración).
- **Línea:** la relación entre ellos.

> **Ejemplo:** "muéstrame máquinas abiertas a internet, con Log4Shell y con acceso a datos sensibles". Cada cosa sola preocupa; las tres juntas son urgentes.

> **En el examen:** **círculo = activo, rombo = hallazgo**. El modelo normalizado hace que dé igual de qué proveedor de nube vengan los datos.

## m9-l1
**La idea:** el **endpoint** es cualquier equipo donde trabaja la gente. El **agente** es el guardia que vive en cada uno.

**Los dos grandes perfiles de protección:**

- **Malware:** frena **archivos y programas malos**.
- **Exploit:** frena el **abuso de un programa bueno** que tiene una falla.

> **Ejemplo:** abres `factura.exe` y es un virus: lo frena Malware. Abres un PDF y ataca una falla del lector: lo frena Exploit.

**Grupos de endpoints:**

- **Dinámico:** entran solos los equipos que cumplen una condición.
- **Estático:** la lista la pones tú.

**Cómo hablan:** el agente avisa cada pocos minutos (HTTPS). Para órdenes inmediatas, Cortex usa **WebSocket**.

> **En el examen:** si borras un endpoint, sus datos se conservan **90 días**.

## m9-l2
**La idea:** aquí cuidas al guardia: instalar, actualizar, revisar su salud y saber qué hacer si falla.

**Revisión de salud, tres preguntas:**

1. ¿La **versión del agente** está al día?
2. ¿El **contenido** de seguridad está al día?
3. ¿El **estado operativo** dice Protected?

**Cytool** es la herramienta de línea de comandos del agente en el equipo. Las órdenes delicadas piden la contraseña de desinstalación.

**Método DIReC para resolver fallas:** lo importante es ir en orden: define bien qué pasa, aíslalo y confirma que quedó arreglado. No saltes a la solución sin saber la causa.

- **Endpoint ID:** identifica el **agente** instalado.
- **Machine ID:** identifica el **equipo** (hardware).

> **En el examen:** órdenes en vivo, como Live Terminal = **WebSocket**. Para que los agentes se pasen la actualización entre sí = **P2P**. Para enviar todos los registros a soporte = **support file**.

## m9-l3
**La idea:** el agente revisa un programa **antes** de abrirlo y lo sigue vigilando **después**.

**Antes de ejecutar:**

1. ¿Está en la lista de permitidos?
2. ¿Qué dice **WildFire** (la nube)?
3. Si nadie lo conoce, **Local Analysis** decide con IA en el propio equipo.

**Después de ejecutar:**

- **Behavioral Threat Protection (BTP):** mira la *cadena* de acciones, no un hecho aislado.
- **Anti-ransomware:** pone archivos señuelo. Si alguien los toca, es ransomware.
- **Password Theft Protection:** frena a ladrones de contraseñas como Mimikatz.

**Imagínalo así:** primero el control de pasaportes en la puerta, después las cámaras dentro.

> **En el examen:** sin conexión decide **Local Analysis**. Archivos señuelo = **ransomware**. El veredicto oficial lo da **WildFire**.

## m9-l4
**La idea:** hay miles de fallas, pero pocas **técnicas** para aprovecharlas. Cortex bloquea la técnica, así que también frena ataques que nadie conocía (día cero).

**Imagínalo así:** en vez de memorizar la cara de cada ladrón, bloqueas las pocas formas de forzar una cerradura.

**Las técnicas, en fácil:**

- **Buffer overflow:** meter más datos de los que caben, para pisar la memoria vecina.
- **Heap spray:** llenar la memoria de copias del código malo, para acertar en alguna.
- **NOP sled:** un tobogán: caigas donde caigas, resbalas hasta el código malo.
- **ROP:** armar el ataque con trocitos de código **legítimo**.

**Cómo protege:** al abrirse un programa, Cortex le inyecta módulos (**EPM**) que vigilan esas técnicas. El ataque encadena varias; si rompes **una**, falla todo.

> **En el examen:** abusa de funciones legítimas = **ROP**. El programador no controló el tamaño = **buffer overflow**.

## m9-l5
**La idea:** el **perfil** dice *cómo* proteger. La **regla de política** dice *a quién*.

**Los cinco perfiles de prevención:**

- **Exploit:** abuso de fallas.
- **Malware:** archivos maliciosos.
- **Restrictions:** *desde dónde* se puede ejecutar (USB, Descargas, red).
- **Agent Settings:** cómo se comporta el agente.
- **Exceptions:** a qué le apagas la protección.

**Las reglas se leen de arriba hacia abajo** y se aplica la primera que coincide. Si ninguna coincide, queda la política por defecto.

**Device Control** va aparte, en Extensions: controla USB y Bluetooth.

> **Ejemplo:** un servidor recibe un perfil equivocado. Casi siempre hay una regla más general **arriba** de la correcta.

> **En el examen:** bloquear lo que se ejecuta desde Descargas = **Restrictions**. El perfil por defecto **no se puede borrar**. Que nadie manipule el agente = **Agent Security**.

## m7-l1
**La idea:** Cortex solo detecta lo que ve. Las fuentes de datos son sus ojos.

**Quién trae los datos:**

- **Agente XDR:** desde el equipo, y además lo protege.
- **XDR Collector:** solo recoge registros de Windows y Linux. **No protege**.
- **Broker VM:** reúne lo que hay dentro de tu red y lo manda a la nube.
- **Integraciones:** servicios en la nube, como Okta o Microsoft 365.

**Formatos comunes:** CEF, LEEF, JSON y delimitados (CSV). Son distintas maneras de escribir lo mismo.

> **Ejemplo:** un firewall de otra marca envía syslog a la Broker VM, y ella lo lleva a Cortex.

> **En el examen:** dentro de tu red = **Broker VM**. La Broker VM **recoge** datos; los **engines** ejecutan integraciones. El **Data Onboarder** te guía paso a paso para conectar una fuente.

## m7-l2
**La idea:** aquí "dominio" **no** es un dominio de internet. Es un cajón para separar casos según el tipo de trabajo.

- **Security:** ataques.
- **IT:** fallas de sistemas, como un servidor lento o caído.
- **Hunting:** búsqueda proactiva de amenazas.
- **Health:** estado de la propia plataforma.

**Por qué sirve:** un disco lleno no debería estorbar entre los casos de ransomware. Cada equipo ve lo suyo.

**Otras reglas de la lección:**

- **Starred:** destaca lo importante.
- **Layout rules:** qué campos se muestran.
- **Exclusiones:** quitan lo que no aporta.
- **Reenvío de notificaciones:** avisa por correo, Slack o syslog.

> **En el examen:** un escaneo de vulnerabilidades **propio** se relaciona con **Hunting**. Lo que no cumple ninguna regla usa el **diseño por defecto**.

## m7-l3
**La idea:** un **dataset** es una tabla donde se guardan los registros de una fuente.

**Imagínalo así:** carpetas en un archivador: una para el agente (`xdr_data`), otra para el firewall (`panw_ngfw_traffic_raw`).

**Dónde se guarda según la edad:**

- **Hot storage:** reciente, rápido y totalmente consultable.
- **Cold storage:** antiguo y barato, pero más lento.

**Vista de dataset:** una ventana limitada a la tabla. Deja que un rol vea solo una parte.

> **Ejemplo:** Recursos Humanos puede consultar los accesos de su sede, pero no los de toda la empresa. Le das una vista, no el dataset.

> **En el examen:** la retención por defecto es de **31 días**. El dataset por defecto es **xdr_data**. Para cold storage, en XQL se escribe `cold_dataset`.

## m7-l4
**La idea:** cada marca llama distinto a lo mismo. El **XDM** pone un nombre común a todo.

- El firewall A dice `src_ip`.
- El firewall B dice `SourceAddress`.
- En XDM los dos son `xdm.source.ipv4`.

**Imagínalo así:** un traductor en una reunión internacional. Cada uno habla su idioma y todos se entienden.

**Para qué:** escribes **una** consulta y sirve para todas las marcas.

```
datamodel dataset = *
| filter xdm.source.ipv4 = "10.0.0.5"
```

- **Source:** quien empieza la comunicación.
- **Target:** quien la recibe.

> **En el examen:** el modelo de datos se aplica **después** de guardar, al leer. El parsing, **antes**. Normalizar se puede de dos formas: **predefinida (OOTB)** o **personalizada**.

## m6-l1
**La idea:** la **Broker VM** es una máquina virtual dentro de tu red que sirve de puente hacia Cortex.

**Imagínalo así:** un mensajero de confianza. En vez de que 500 equipos salgan a internet, todos le entregan a él y él hace un solo viaje cifrado.

**Cada tarea es un applet (miniaplicación):**

- **Syslog Collector:** recibe registros de firewalls y otros equipos.
- **Windows Event Collector (WEC):** eventos de Windows.
- **Network Mapper:** busca equipos que no administras.
- **Database, CSV, Files, Kafka Collector:** datos de esas fuentes.
- **Local Agent Settings:** proxy para agentes sin salida a internet.

> **En el examen:** terceros por syslog = **Syslog Collector**. Equipos sin agente en tu red = **Network Mapper**.

## m6-l2
**La idea:** cómo poner en marcha la Broker VM.

1. Descargas la imagen desde la consola. Para VMware ESXi es un archivo **OVA**.
2. La instalas en tu hipervisor.
3. Generas un **token** en Cortex.
4. Pegas el token en la web de la Broker VM. Así se registra en tu tenant.
5. **Activas** los applets que necesites.

**Clúster:** dos o más Broker VM juntas. Si una cae, otra sigue trabajando (**alta disponibilidad**) o se reparten la carga (**balanceo**).

> **Nota:** el token es la invitación. Sin él, Cortex no sabe que esa Broker VM es tuya.

> **En el examen:** lo que asocia la Broker VM con el tenant es el **token**. Un applet inactivo solo muestra la opción **Activate**.

## m6-l3
**La idea:** el mantenimiento diario: ver cómo está, leer sus registros y entrar a distancia.

- **Configuración:** red, proxy, hora (NTP) y acceso SSH.
- **Registros:** se descargan todos juntos en un archivo comprimido (*tarball*).
- **Monitorización:** entrega métricas en formato Prometheus.
- **Live Terminal:** una línea de comandos remota. Escribes en la ventana de **abajo** y ejecutas con **Shift+Enter**.

> **Nota:** la hora correcta (NTP) importa mucho. Con la hora mal, los eventos quedan desordenados y la historia no cuadra.

> **En el examen:** si reinicias la Broker VM, queda **inaccesible por un momento**. Es normal.

## m12-l1
**La idea:** no puedes proteger lo que no sabes que tienes. El inventario te dice qué hay en tu red.

- **Administrado:** tiene el agente de Cortex.
- **No administrado:** está en la red, pero **sin agente**. Es un punto ciego.

**Cómo los encuentra:** tú defines los rangos de IP internos, y el **Network Mapper** de la Broker VM los escanea. Los propios agentes también pueden hacerlo.

**Evaluación de vulnerabilidades:** Cortex compara los programas instalados con la lista pública de fallas (**CVE**). No ataca el equipo; compara listas.

> **Ejemplo:** aparece una impresora desconocida. El inventario te la muestra y tú decides si es legítima.

> **En el examen:** la evaluación de vulnerabilidades requiere **Host Insights**, y la comparación con CVE se repite **cada 4 horas**.

## m5-l1
**La idea:** qué incluye cada licencia. No memorices tablas; entiende los escalones.

**Cortex XDR**

- **Prevent:** bloquea ataques en el equipo.
- **Pro:** lo de Prevent, más recopilar datos, investigar y buscar amenazas.

**Cortex XSIAM**

- **NG-SIEM:** la base: reunir registros, detectar y buscar.
- **Enterprise:** suma más capacidades del SOC.
- **Premium:** suma la **superficie de ataque externa**.

**Complementos (add-ons):** se compran aparte, como el análisis forense o Host Insights.

> **En el examen:** diferencia entre Enterprise y Premium = **visibilidad externa**. Lo que está expuesto en internet = **Xpanse**. Automatizar procesos = **XSOAR**.

## m5-l2
**La idea:** muchos atacantes ya no rompen la puerta: entran con la llave robada. **ITDR** vigila las **identidades**, no los archivos.

**Cómo lo nota:** compara a cada usuario con dos cosas:

- **Su propio pasado:** ¿Juan suele hacer esto?
- **Sus compañeros (peer group):** ¿alguien de contabilidad hace esto?

Si se sale de lo normal, sube su **puntuación de riesgo**.

> **Ejemplo:** una cuenta de ventas entra a las 4 a. m. desde otro país y copia datos a un USB. La contraseña era correcta, así que el antivirus no ve nada. ITDR sí.

**User Risk View** muestra la ficha del usuario: puntuación, accesos, lugares habituales y alertas.

> **En el examen:** comparar con compañeros del mismo rol = **Peer Profile**. La puntuación de riesgo sirve para **priorizar** a quién investigar.

## m5-l3
**La idea:** la inteligencia de amenazas (**TIM**) es saber de antemano qué IP, dominios y archivos son malos, gracias a lo que otros ya vieron.

**Cómo fluye:**

1. Un **feed** trae indicadores.
2. Se **normalizan** y se quitan los repetidos.
3. Cada uno recibe un **veredicto**: Malicious, Suspicious, Benign o Unknown.
4. Se usan para detectar, bloquear o dar contexto a un caso.

**Palabras que confunden:**

- **Veredicto:** si es bueno o malo.
- **Fiabilidad (reliability):** cuánto confías en *quien lo dijo*.
- **Lista de exclusión:** indicadores que Cortex debe ignorar (por ejemplo, tu propio dominio).
- **Relaciones:** qué indicador se conecta con cuál.

> **Ejemplo:** dos feeds opinan distinto sobre una IP. Gana el de mayor **fiabilidad**.

> **En el examen:** un indicador caducado **no se borra**; solo cambia su estado a *Expired*.

## m5-l4
**La idea:** el phishing hecho con IA ya no tiene faltas de ortografía. Este módulo entiende la **intención** del correo, no solo sus enlaces.

**Cómo funciona:**

1. Se conecta a tu correo por API.
2. Un modelo de lenguaje analiza tono, urgencia y quién escribe.
3. Lo cruza con datos de identidad y de equipos.
4. Crea el issue y lo une al caso.

> **Ejemplo:** "Soy el gerente, transfiere hoy y no se lo digas a nadie". No hay virus ni enlace, pero la urgencia y el secreto lo delatan.

**Acciones rápidas:** bloquear al remitente y eliminar o recuperar el correo de los buzones.

> **En el examen:** lo que debes recordar es que combina el correo con **identidad y endpoint**. Sus datos se guardan en `email_data`.

## m5-l5
**La idea:** por qué existe XSIAM y en qué se diferencia de lo que ya había.

- **SIEM:** junta registros de todo. Da la visión general, pero hace mucho ruido y exige trabajo manual.
- **XDR:** muy bueno detectando y respondiendo, sobre todo en el equipo. Limitado con datos de terceros.
- **SOAR:** automatiza, pero no detecta.
- **XSIAM:** une los tres y usa IA para que el analista reciba **pocos casos bien explicados**.

**Imagínalo así:** el SIEM es una bodega llena de cajas. XSIAM es la misma bodega con alguien que ya abrió las cajas, las ordenó y te trae las tres que importan.

> **En el examen:** ventaja de XSIAM sobre el SIEM = **menos ruido**. Limitación de XDR = no puede **crear modelos de datos** para registros de terceros. Objetivo de XSIAM = **consolidar** productos.

## m5-l6
**La idea:** **ASM** mira tu empresa **desde afuera**, como la vería un atacante: qué puertas tienes abiertas en internet.

**La diferencia con el agente:** el agente mira *desde dentro* los equipos que conoces. ASM encuentra los que **olvidaste**.

**Attack Surface Rules:** cada regla describe algo riesgoso, como "un RDP abierto a internet". Si lo encuentra, crea un issue.

**Threat Response Center:** cuando sale una vulnerabilidad famosa, te dice si te afecta, qué activos tienes expuestos y qué hacer.

> **Ejemplo:** alguien montó un servidor de pruebas hace dos años y quedó abierto. No tiene agente ni está en ninguna lista, pero ASM lo ve.

> **En el examen:** la superficie de ataque **se actualiza a diario**. Para saber si una amenaza nueva te afecta = **Threat Response Center**.
