Explicación de cada imagen, en el contexto de su lección. Formato: "## lección" y luego "archivo: texto". La usa tools/build_study.js.

## m10-l7
b1d5fcf55f6173: Así se ve la Vista de Causalidad completa. Arriba está el equipo afectado, DC-20365, y el proceso, svchost.exe. A la izquierda, el resumen explica qué pasó: se creó una tarea programada rara, algo que no se había visto en los últimos 30 días. A la derecha está la cadena de procesos, que se lee de izquierda a derecha; el triángulo rojo del final marca dónde saltó el issue.
46f47ce35d6428: Es la tabla que aparece debajo del gráfico. Muestra todo lo que hizo el proceso elegido, aquí MpCmdRun.exe. Las pestañas separan sus 53 acciones por tipo: procesos, red, archivos y registro. Cada fila dice cuándo ocurrió, con qué usuario y qué proceso lo hizo. El menú marcado, All Events, sirve para cambiar a otras vistas de la tabla.
33c55178056ec1: Es la pestaña Forensics Highlights, al lado del resumen. Junta las pistas por grupo y dice cuántas hay en cada uno: técnicas de MITRE, motores de scripts, issues, procesos, red, archivos y registro. Sirve para saber por dónde empezar sin revisar miles de eventos.
2dbd413fb16f7f: Este es el camino para abrir la Vista de Causalidad. Haces clic derecho sobre el issue, eliges Investigate Causality Chain y luego Open Card in new tab. En ese mismo menú está Open Timeline, que abre la vista de línea de tiempo.
e7dd96a58a0219: Fíjate en el punto de la primera columna de la fila marcada: es verde. Eso significa que el issue está unido a sus registros, así que puedes abrir su tarjeta y ver la cadena completa.
89ebd1f7784de0: La fila marcada también tiene punto verde, pero es el caso con información limitada. La tarjeta se abre, aunque muestra pocos datos, porque el issue no se pudo unir a los registros. Deja el cursor sobre el punto para leer el motivo.
78bf8d376dc74a: Ahora el punto de la fila marcada es gris. Eso quiere decir que no hay cadena que mostrar, y la opción Open Card no está disponible. Regla rápida: verde, se puede abrir; gris, no.
14348b35fd5994: Es la ventana que ve el usuario cuando el agente bloquea algo. Dice que Cortex XDR bloqueó una actividad maliciosa. La aplicación es Windows Script Host, un programa legítimo de Microsoft, y el motivo es Behavioral threat detected: lo detuvo por su comportamiento, no por ser un archivo malo conocido.
fafaf2adbf63d5: Arriba está el script y abajo su resultado. El script abre dos programas normales de Windows, mshta.exe y PowerShell. La flecha indica la consecuencia: el agente lo ve como un ataque y lo bloquea. La idea es que un atacante puede usar herramientas legítimas para hacer daño.
a3a05770d91739: La tabla está filtrada para mostrar solo los issues cuyo CGO es wscript.exe. Salen cinco, todos de gravedad alta, de categoría malware y detectados por el agente XDR. Que los cinco compartan el mismo CGO es la pista: todos nacieron del mismo proceso.
c5da9bab861fab: Es un árbol de procesos; se lee de izquierda a derecha, del padre al hijo. Winlogon.exe abre la sesión, de ahí sale userinit.exe y luego explorer.exe, que es el escritorio de Windows. Desde explorer se abrieron notepad++, que es normal, y wscript.exe. Wscript lanzó powershell.exe y mshta.exe. Todavía no está marcado qué parte es el ataque; eso viene en la imagen siguiente.
8756bbbf74d587: Es el mismo árbol, pero ahora el recuadro naranja marca la región de ataque. Adentro quedan wscript.exe, que es donde empezó, y los dos procesos que lanzó: powershell.exe y mshta.exe. Afuera quedan winlogon, explorer y notepad++, porque son actividad normal del usuario. Así Cortex sabe qué cerrar sin tumbar todo el equipo.
9dc06829a8a214: Cada caja es un proceso y cada línea une a un padre con su hijo. Los recuadros punteados dividen el árbol en cuatro instancias de causalidad, de CI 1 a CI 4. Mira que la CI 4 cuelga de la CI 2, pero se cuenta como un grupo aparte.
ab1b9330635eac: Es el mismo árbol, ahora con los jefes de cada grupo en verde. El primer proceso de cada instancia es su CGO. La zona gris, la CI 4, es la responsable del ataque, y su causa raíz es el CGO 4. Los otros grupos no se tocan.
05400d953b672e: Aquí se ve quién crea los grupos. El Spawner 1 tiene tres hijos directos, y cada uno pasa a ser un CGO con su propia instancia. Dentro de la CI 2 hay otro generador, el Spawner 2, y su hijo es el CGO 4, que abre la CI 4. La regla: el hijo directo de un spawner siempre es un CGO.
8fa5743bc4d294: El recuadro marca el usuario con el que corre el proceso. Aquí es NT AUTHORITY\SYSTEM, la cuenta con más poder en Windows. Importa porque un proceso malicioso con esa cuenta puede hacer casi cualquier cosa en el equipo.
d6004939ad99df: Son dos nodos de malware; se sabe por el color rojo. El de arriba tiene el fondo blanco. El de abajo está relleno de rojo, que es como se ve un nodo cuando está seleccionado. El símbolo de prohibido indica que el proceso está en la lista de bloqueo.
46e82104997b60: El recuadro marca el número dentro del nodo, un 2. Significa que ese proceso tiene dos hijos. El borde azul indica que WildFire lo considera benigno.
11df3fddd11f76: Los recuadros marcan la etiqueta CGO. La tienen System y los dos smss.exe de la derecha, porque cada uno inicia su propio grupo. El smss.exe del centro no la tiene: solo pertenece a un grupo que empezó otro.
1e88624dde9d8f: El recuadro marca el nombre del proceso, System, debajo del círculo. Las dos flechas que giran a su lado significan que sigue en ejecución. Los smss.exe de la derecha no tienen flechas: ya terminaron.
b2f6b22625bb9c: Es la leyenda de colores del veredicto de WildFire. Azul: benigno. Amarillo: grayware, molesto pero no claramente malicioso. Rojo: malware. Gris claro: desconocido. Gris oscuro: no concluyente, se analizó pero no hay respuesta segura.
5e4d7f1ef4fc0f: Los íconos rojos de arriba son nodos de issues, cada uno unido al proceso que los causó. El triángulo con la B, sobre explorer.exe, son issues de tipo BIOC; el 6 dice cuántos hay, sin contar los informativos. El escudo sobre wscript.exe indica que esos issues los generó el agente XDR.
1d46bfb45ac429: A la derecha, el círculo azul con una persona es el nodo de usuario, unido a su equipo, a una dirección IP y a un issue. A la izquierda está su ficha: puntaje de riesgo 40, nombre, dominio y grupos. Más abajo, sus hábitos: se autenticó 602 veces en 30 días. Sirve para notar si el usuario hizo algo fuera de lo normal.
17a20fbd51d4af: Compara las dos mitades en las que puedes hacer clic. A la izquierda está elegida la flecha, que es la inyección: verás lo que svchost.exe hizo por encargo de los procesos de esta cadena, donde está Firefox. A la derecha está elegido el proceso normal: verás lo que hizo para procesos ajenos a la cadena.
d182cb9d7322e3: La flecha está en azul, o sea que está elegida la parte de inyección. Verás solo los eventos que svchost.exe hizo para los procesos de esta cadena, que aquí empieza en firefox.exe. Estos son los que te interesan al investigar.
5ca04aa2278799: Ahora es al revés: el círculo grande está en azul y la flecha en blanco. Está elegida la parte normal de svchost.exe, es decir, lo que hizo para otros procesos fuera de la cadena. No tiene que ver con el ataque.
cab03bec3af879: Al hacer clic en el último nodo, el de la derecha, el panel de la izquierda muestra sus datos: ruta, hashes, usuario, firma y línea de comandos. Aquí es svchost.exe, firmado por Microsoft y benigno para WildFire. Ojo: el texto del curso dice panel derecho, pero en esta captura aparece a la izquierda.
e25fe707991eb5: Es la misma pantalla, pero ahora el recuadro marca la tabla de abajo. Muestra los eventos del nodo elegido, svchost.exe, separados en pestañas de procesos, archivos y llamadas RPC. El gráfico te dice quién fue; la tabla te dice qué hizo, paso a paso.
2a87af804d503a: Aquí la cadena es de la nube, en AWS, y no hay programas. Hay una dirección IP, la identidad que actuó, con su triángulo de issue, y el recurso de la nube que tocó. A la izquierda están los datos de esa identidad, como la IP y el país desde donde llamó. Abajo, la tabla con los eventos de la nube.
82e303d0c1e734: Los globos verdes señalan las partes de la línea de tiempo. Arriba a la izquierda, el proceso elegido, powershell.exe. Debajo, los tipos de evento. Arriba a la derecha, la escala de tiempo. Y los puntos del centro son los eventos en los que puedes hacer clic. Abajo está la tabla con el detalle.
64844020d7564e: La flecha muestra la relación entre los dos paneles. Haces clic en el ícono rojo de arriba y la tabla de abajo se filtra: queda solo ese evento, uno de diez. Dice la hora, el usuario y el programa que lo inició, LLM.exe.
00d67d5eac5c85: Es la barra de tiempo. A la derecha están los botones de duración, desde 60 segundos hasta todo; está marcado 24H. La franja celeste se arrastra para moverte en el tiempo, y sus bordes sirven para agrandarla o achicarla. El aviso del centro dice que hay procesos en marcha y que puedes actualizar.
0a0b49ae47490f: Es la columna de tipos de evento. La barra roja son los issues. La barra azul son actividades informativas: ejecución de procesos, conexiones salientes, subidas y descargas. En esta captura no aparece la barra naranja de la que habla el texto, la de BIOC y reglas de correlación.
313a487c8190ff: Cada fila es un tipo de evento y cada ícono está puesto en la hora en que ocurrió. Aquí casi todo pasa a la vez, cerca del 20 de julio: un issue, en rojo, un proceso ejecutado y una conexión saliente, con datos que suben y bajan. Que coincidan en el tiempo sugiere que son parte de lo mismo.
1f4aa77e34a2b7: El recuadro marca tres puntos azules en la fila de ejecución de procesos. Son los tres programas que abrió el script: reg, mshta y powershell, con unos 5 segundos entre uno y otro. Arriba se ve lo que provocaron: un evento de descubrimiento, luego uno de evasión y la alerta del agente. Así se lee un ataque en orden.

## m10-l1
2426235e715210: A la izquierda está el menú: Cases and Issues, y dentro, Issues. En el centro está la tabla, con el nombre, la gravedad y el dominio de cada issue. La flecha muestra lo que pasa al hacer clic en una fila: se abre a la derecha un panel con el resumen, la descripción y la evidencia de ese issue.
5a0fb13863bdb5: Es una fila de la tabla de issues con un globo que explica cada columna: la categoría, la acción que se tomó, el ID, el nombre, el estado, la gravedad, la hora en que se observó y la descripción. El ícono de la izquierda avisa que algún campo cambió hace poco. Ojo: los globos dicen incidente, pero hablan del issue.
767d7f903ec890: Arriba está el ID externo del issue en la consola. Abajo, la carpeta Prevention dentro del equipo afectado. La flecha muestra que hay una subcarpeta con exactamente ese mismo nombre. Así puedes pasar del issue en la consola a los archivos que el agente guardó en el equipo.
1cf70a4dd15eab: Muestra el truco para ver todos los datos de un issue. Con Alt presionado y clic derecho aparece al final del menú la opción Debug issue. Al elegirla se abre una ventana con todos los atributos en formato JSON, incluso los que no salen en la tabla.
cb5cf297d0a7ff: Es el menú de clic derecho. En Investigate Causality Chain eliges cómo abrir la investigación: la tarjeta, que es la vista de causalidad, en otra pestaña o en la misma. Open Timeline aparece en gris, o sea que aquí no está disponible.
a99917a478a2ef: Dentro de Manage Issue hay dos opciones marcadas que suenan parecidas. Exclude Issue saca solo este issue de la investigación. Create exclusion rule crea una regla para que tampoco aparezcan los futuros que sean iguales. Una es puntual; la otra es permanente.
4a19646e3b169b: Dentro de Retrieve Additional Data hay dos opciones. Retrieve issue data trae datos de lo que pasó, como el volcado de memoria del proceso. Retrieve related files trae los archivos del ataque, sobre todo los ejecutables. Sirve cuando necesitas más pruebas del equipo.
516cbd8b22dc51: Pivots to views significa saltar a otra vista. Desde aquí puedes ir al riesgo del equipo, al caso relacionado, al Work Plan, que es el playbook en marcha, o a la pantalla de investigación. Te ahorra buscar el mismo issue en otra página.
e054c078b112f4: Es la página de reglas para destacar issues, dentro de Case Configuration. Hay tres reglas, y la columna Description dice su condición: destacar los de gravedad crítica, media o alta. Todas están activas. Con el botón de arriba a la derecha se agrega otra.
9b00c4cd940051: La tabla está filtrada con Starred = Yes, así que solo salen los destacados. La estrella junto al nombre es la señal visual. Úsalo al empezar el turno para ver primero lo prioritario.
7a956c1d758a2a: Así se crea una regla de destacados. El botón Add Starring Configuration abre una ventana donde el nombre ya viene puesto, Star-11. La condición se arma con el filtro o con clic derecho sobre un valor: agregar los issues con gravedad crítica, o los que no la tengan.
1d56e73e2c0e8d: El recuadro marca la columna del nombre. En estas filas, Contains Featured Host dice Yes: el equipo está en tu lista de valores importantes. El texto habla de una bandera roja, pero en esta captura lo que se ve es la estrella de destacado.
565b8632c78592: Ahora el recuadro marca las tres columnas Contains Featured. Responden sí o no a tres preguntas: si el issue toca un equipo, un usuario o una IP de tu lista importante. Aquí solo coincide el equipo. Puedes filtrar por Yes para ver primero esos issues.
f32f246584d518: Estos son los pasos para agregar un equipo importante. En Featured Fields eliges Hosts, pulsas Add featured Hosts y luego Create New. En la ventana escribes el nombre; se permiten comodines, como Windows con asterisco, para cubrir varios equipos de una vez.
172135309a4549: Es la tabla de casos con la columna Tags marcada. Cada etiqueta empieza con una sigla que dice de qué tipo es, por ejemplo DS para la fuente de datos. El texto más uno o más nueve indica que hay más etiquetas que no caben. Sirven para filtrar casos.
2926dbd77dfcfd: Es lo mismo, pero en la tabla de issues. Aquí todos tienen la etiqueta DS, PANW/XDR Agent: los detectó el agente XDR. Como casos e issues comparten etiquetas, puedes filtrar igual en las dos tablas.
521bfa547cbdc3: Con clic derecho sobre el issue eliges Change Status, y aparecen los tres estados: New, In Progress y Resolved. New está en gris porque es el estado que tiene ahora.
9ebab9fb3fe774: Son dos momentos. Atrás, el caso tiene gravedad alta y se abre Change Severity. Adelante, ya quedó en media, con el color naranja. Fíjate que la opción en gris siempre es la gravedad actual.

## m10-l2
64de1fd3525d13: Son dos issues distintos, el 6453 y el 6439, pero la columna Case IDs dice lo mismo en los dos: 2594. Eso significa que Cortex los juntó en un solo caso, porque comparten datos. Investigas una vez, no dos.
a2e56650500ad6: Es la página de casos en vista de tabla, una fila por caso con su estado, gravedad, puntaje y descripción. El botón marcado arriba a la derecha es el que cambia a la vista de panel dividido.
e3e867e4ccdbf5: Es la vista dividida. El panel izquierdo es la lista de casos; el derecho, el detalle del caso que elegiste. Aquí está abierto el 2561, con 17 issues críticos. Es cómoda para ir de un caso a otro sin cambiar de página.
517918cb8a2f85: El recuadro marca la estrella de un caso de la lista. Rellena quiere decir destacado; vacía, no. Con un clic la cambias.
19beaff29f4fb6: El recuadro marca el 40: es el puntaje del caso. Mientras más alto, antes hay que atenderlo. No lo confundas con la gravedad, que es la H roja de al lado.
34e9cef663d00b: El recuadro marca el ID del caso, 2673. Es su número único: sirve para buscarlo o para mencionarlo a otro analista, y no se puede cambiar.
ee8577b7fb3b69: El recuadro marca el ícono de los tres puntos, justo al lado del estado New. Según el curso, desde ahí se abren las acciones del caso sin salir de la lista.
1e86ff083cc280: El recuadro marca la letra de la gravedad. Aquí es H, de High, alta. Las otras son C de crítica, M de media y L de baja.
b6978a5ae8877f: El recuadro marca el estado del caso: New. Todavía nadie empezó a trabajarlo.
886a7eddd3fb28: El recuadro marca a quién está asignado. Unassigned quiere decir que no tiene dueño; ahí puedes tomarlo tú o pasárselo a otro analista.
1f7fbb932388ff: El recuadro marca las casillas de la izquierda, con dos casos elegidos a la vez. Sirve para aplicar la misma acción a todos juntos, por ejemplo asignarlos de una sola vez.
eff591fcc7fbbf: Es el panel de detalles del caso 2561. El recuadro marca Add case name, donde le pones un nombre que se entienda. Debajo están las pestañas y el resumen: cuántos issues hay, la automatización, los artefactos y los activos.
0f5ae561d43be2: Al hacer clic en la letra C se abre la lista de gravedades: crítica, alta, media y baja. La que está resaltada es la actual.
c0d7c2fb97e64d: El recuadro marca la estrella en el encabezado del caso. Está vacía, o sea que no es destacado. Un clic la rellena.
93c51791fa60da: Los tres puntos de la esquina abren las acciones del caso completo: cambiar estado o gravedad, crear una exclusión, manejar el puntaje y fusionarlo con otros casos. Merge Cases sirve cuando dos casos son en realidad el mismo ataque.
c3e8dd53f05a0d: El recuadro marca el pin junto a Issues and Insights. Al fijarla, esa pestaña será la primera que veas cada vez que abras un caso.
deef66ac593edb: Al dejar el cursor sobre el ícono de Sources aparece de dónde vienen los issues. Aquí dice VULNERABILITY_POLICY: los generó una política de vulnerabilidades.
bcf4f32e55e452: El recuadro marca la cantidad de issues del caso, 17. El color de la barra muestra su gravedad: toda rojo oscuro, o sea que todos son críticos.
0d6e8b5e07ffc7: Muestra cómo cambiar el estado desde el menú de tres puntos: eliges Change Status y luego New, In Progress o Resolved. Está resaltado New, que es el estado actual.
1c9bd0d299dcdf: Al hacer clic en Unassigned se abre un buscador con los usuarios. Eliges uno y el caso queda a su cargo. Si es para ti, es más rápido Assign to me.
66a49e1c8967a6: Es la pestaña Overview, el resumen del caso. Arriba, las tácticas de MITRE. Abajo, los cuadros con las alertas, las fuentes, los artefactos y los activos. Es una captura antigua: dice Alerts e Incident, que hoy se llaman issues y casos.
cb61823deb99e3: La pestaña separa dos cosas. A la izquierda, los artefactos, que participaron en el ataque, como archivos. A la derecha, los activos, que son los afectados: equipos y usuarios. El número rojo dice cuántas alertas tiene cada uno. Para el examen: artefacto participa, activo es afectado.
12cc947db2f7e0: Explica las partes de un artefacto, powershell.exe. Arriba van su hash y quién lo firmó. Abajo, el veredicto de WildFire, WF, con un ícono que abre el informe, el de VirusTotal, VT, y la cantidad de alertas. Los tres puntos abren acciones, como agregarlo a la lista de bloqueo.
93a27a2c792caa: Es el informe de WildFire de LLM.exe, con veredicto malware. A la izquierda están las pruebas: una estática, que mira el archivo sin abrirlo, y varias dinámicas, que lo ejecutan en Windows de prueba. Los dos íconos marcados sirven para descargar el informe y para avisar que el veredicto está mal.
fdd34e625d3216: Son las dos ramas del menú de un equipo. Open View solo abre información. Security Operations actúa sobre él: aislarlo, buscar malware, traer archivos o abrir Live Terminal.
5071a6dc577a16: La pestaña se divide en dos: 2 alertas y 5 insights. Abajo está el menú de clic derecho sobre un issue, con las mismas acciones que en la tabla general. Los insights son los issues de menor gravedad, que dan contexto.
9d00cb05a99965: Los pasos para sacar un issue de un caso: clic derecho, Manage Issue y Unlink from case. Se abre una ventana con los casos a los que pertenece; desmarcas el caso y guardas. Se usa cuando el issue no tiene que ver con ese ataque.
2cc6b483f0cdf9: Es la historia del caso, con lo más nuevo arriba. El 31 de julio se creó por un issue de comando y control. El 4 de agosto se sumó otro issue, y dice por qué: por el dominio involucrado. A la derecha está el espacio para comentarios del equipo.
d2fc55d6b7ef9f: Es la pestaña Executions, con las cadenas agrupadas por equipo. El punto verde dice que el equipo está conectado, y el escudo, que tiene agente XDR. A la derecha, cuántos issues tiene por gravedad. View issue details abre más detalle.
c44077db1ade17: Es el menú Case Configuration con sus cuatro partes: reglas de automatización, puntuación de casos, issues destacados y campos destacados. Todas sirven para lo mismo: que lo importante suba solo.
10348f1aa4530f: El mismo puntaje, 13, aparece en la lista de la izquierda y en el detalle de la derecha. Es un buen ejemplo de que gravedad y puntaje no son lo mismo: la gravedad es alta, H, pero el puntaje es bajo.
f340984c7ba015: Es el árbol de reglas de puntuación. Se lee de arriba abajo, desde Root. En verde están las que coinciden: la 10, su hija la 12, y la 20. Una subregla solo se revisa si su regla padre coincidió. La 21A no coincide porque tampoco coincidió la 21.
f5ce0984efaeb0: Son dos reglas encadenadas. La Rule1 cuelga de Root y da 25 puntos si el equipo es winpoint1. La Rule2 cuelga de la Rule1 y da 10 más si la categoría es Malware. Con las dos, son 35. Ojo: el texto junta ambas condiciones, pero la de malware es de la Rule2.
4fc366ab201d63: Con clic derecho y Manage Case Score se abre esta ventana, con las tres formas de puntuar: por reglas, con SmartScore o a mano. Aquí está elegido SmartScore, que dio 13 y explica por qué: la alerta es común. Si no estás de acuerdo, eliges Set score manually.

## m10-l3
76df3d4fdf6cd2: Son las ocho acciones que puedes mandar a un equipo desde la consola. Unas frenan el ataque: poner un archivo en cuarentena, terminar un proceso o aislar el equipo. Otras sirven para investigar: abrir Live Terminal o traer archivos y datos de la alerta. Las últimas son de administración: el proxy y los archivos de soporte.
dea658172d8a12: Es el asistente del Action Center. Arriba se ven los tres pasos: elegir la acción, elegir los equipos y revisar el resumen. El recuadro marca la lista de acciones; al elegir una, a la derecha aparecen los datos que pide.
f86146fa5caee1: Es la lista de endpoints. Al dejar el cursor sobre una fila aparecen a la derecha unos íconos, los del recuadro: son accesos rápidos a las acciones. Así actúas sobre ese equipo sin pasar por el Action Center.
133e05e97a5238: Files Retrieval trae archivos del equipo a tu consola. Úsala cuando quieras revisar tú mismo un archivo sospechoso.
190205c129e142: Retrieve Support File junta los registros del agente en un ZIP. No es para investigar ataques: es para cuando el agente falla y debes pedir ayuda a soporte. Por eso el ícono son unos audífonos.
9cc96ddedfdfb7: Malware Scan revisa el equipo buscando archivos maliciosos que estén guardados, aunque nadie los haya abierto.
1ac6ff22ec0cba: Abort Malware Scan detiene un análisis que está en marcha, por ejemplo si está poniendo lento un servidor importante.
e3ecc37bcb26dc: Isolate corta la red del equipo, para que el ataque no se propague. El agente sigue hablando con Cortex, así que puedes seguir investigando.
889ac4d6ba4054: Run Endpoint Script ejecuta un script de Python en uno o varios equipos a la vez. Sirve para tareas que no tienen botón propio.
d2c1491b87975b: Add to block list bloquea un archivo por su hash. Da igual cómo se llame o dónde esté: si el hash coincide, no se ejecuta.
de0abdfa699048: Add to allow list hace lo contrario: deja pasar un archivo por su hash, aunque WildFire lo marque como malo. Se usa con falsos positivos. Ojo: el texto del curso dice que asigna veredicto de malware, pero la lista de permitidos es para tratarlo como benigno.
af420562f976b0: Import Hash Exceptions carga muchos hashes de una vez desde un archivo CSV, en lugar de agregarlos uno por uno.
478f0eebcc277e: Agent Upgrade actualiza la versión del agente en los equipos, a distancia.
82229ee3073856: Agent Uninstall quita el agente del equipo. Después de eso, el equipo queda sin protección de Cortex.
0d8d91232807d8: File Search busca un archivo en los equipos, por su hash o por su ruta. Responde la pregunta: dónde más está este archivo.
ffba8d93299c17: Destroy file borra todas las copias de un archivo en el equipo, por ruta o por hash. Es distinto de la cuarentena: la cuarentena se puede deshacer; esto lo elimina.
b989f7b4d51bf5: Memory Collection copia la memoria RAM del equipo. Sirve para encontrar ataques que no dejan archivos en el disco. Fíjate que es solo para Windows.
acbf434d50cbb4: Es el perfil Agent Settings de Linux. El recuadro marca Revert Endpoint Isolation, que deshace el aislamiento solo, si el equipo pierde la conexión con Cortex. Aquí sería después de 24 horas. Evita que un servidor quede aislado para siempre sin que nadie lo pueda rescatar.
ac5906e814a31f: Es la tabla de todas las acciones. El recuadro marca la columna de estado. La mayoría terminó bien, una falló y otra sigue en curso. Mírala siempre: mandar la acción no significa que se cumplió.
f56081a19ec3ee: Es la lista de archivos en cuarentena. Con clic derecho eliges Restore all files by SHA256 y el archivo vuelve a su lugar. Lo hace por hash, así que restaura todas las copias. Se usa cuando era un falso positivo.
9b34f58d560dbc: En la lista de bloqueo, clic derecho sobre el hash y Move to Allow List: pasa de bloqueado a permitido en un solo paso. Si solo quieres dejar de bloquearlo, está Disable.
3e0274e5482f80: Es la lista de equipos aislados. Con Cancel Endpoint Isolation el equipo recupera su red normal. Se hace cuando ya está limpio.
db8d16e900a07f: La flecha muestra el recorrido: en la acción terminada eliges Additional data, se abre el detalle y ahí, con clic derecho, Download files. Así bajas lo que la acción trajo del equipo.
4995f1fa4259cd: Es un perfil de malware de Windows. El Action Mode puede ser bloquear, reportar o desactivado. El recuadro marca Report: avisa, pero no bloquea. Recuerda esta opción para entender la imagen siguiente.
0bada06c256c79: El interruptor Override Report mode está en la página Block List. Al activarlo, la ventana avisa la consecuencia: el agente bloqueará todos los hashes de la lista, aunque el perfil esté en modo reportar. O sea, la lista de bloqueo manda sobre el perfil.
b35a2a02e85dad: Es la confirmación antes de aislar un equipo. El texto rojo lo dice claro: se corta toda la red, menos el tráfico hacia Cortex XDR. Debes marcar I agree y puedes dejar un comentario con el motivo.
86050dcb257853: Es la sección Response Actions del perfil. Aquí agregas excepciones al aislamiento: direcciones IP con las que el equipo aislado sí podrá hablar. Con un asterisco permites todas.
6e11518e92e553: Es la forma de quitar el aislamiento desde la consola: clic derecho sobre el equipo y Cancel Endpoint Isolation. La otra forma es en el propio equipo, con la herramienta Cytool.
c6d2078204b979: Es el menú de Live Terminal. El punto verde indica que hay conexión con el equipo. Abajo están las herramientas: administrador de tareas, explorador de archivos, línea de comandos, Python y PowerShell. Disconnect cierra la sesión.
3308542b6cd5ed: Es el administrador de tareas remoto. El menú muestra lo que puedes hacerle al proceso csrss.exe: terminarlo, suspenderlo, ver su veredicto de WildFire o descargar el archivo. El botón azul cambia entre lista plana y árbol, que muestra quién abrió a quién.
c6e4b10e7786a0: Es el explorador de archivos remoto. Con el elemento marcado, el menú permite renombrarlo, moverlo, copiarlo, descargarlo o borrarlo. Es como estar sentado frente al equipo.
e58646ee2d7f20: Es el camino para quitarle funciones a un equipo: Endpoint Control y Disable Capabilities. En la ventana eliges qué apagar: Live Terminal, traer archivos o ejecutar scripts. El aviso rojo es clave para el examen: no se puede deshacer; hay que reinstalar el agente.

## m10-l4
934faa40ea84e2: Primera forma de pedir sugerencias: en la Vista de Causalidad, clic derecho sobre el proceso y Remediation Suggestions. Le estás pidiendo a Cortex que diga cómo deshacer lo que hizo ese proceso.
4144fdd69776ec: Segunda forma: en la misma Vista de Causalidad, con el botón Actions de arriba a la derecha.
b12f20693785e6: Tercera forma: desde el caso. En los tres puntos de la esquina, la última opción es Remediation Suggestions. Aquí las sugerencias son para todo el caso, no para un solo proceso.
8dfbe57379a30f: Es la ventana con las sugerencias. Arriba dice Completed: el análisis ya terminó. Cortex propone una cosa, borrar el archivo notes1.txt. Para aceptarla, clic derecho y Remediate. Nada se ejecuta solo: tú decides.
bd77e774f8d1f1: El recuadro marca Remediation Status, donde verás si la corrección se cumplió. Está vacío porque todavía no se aplica. La nota azul recuerda el requisito: equipos Windows con la recopilación mejorada de datos activada.
b9520f123137af: Es la biblioteca de scripts del Action Center. La columna marcada, Created by, muestra que estos 13 vienen listos de Palo Alto Networks. La última columna dice en qué sistemas funcionan: casi todos en los tres, y los de registro solo en Windows.
6be8581a34d25f: Hay dos cosas marcadas. Arriba, New Script, para subir el tuyo. En el centro, el menú de un script: ejecutarlo, descargarlo, descargar su definición, verlo o guardar una copia.
6ea8f4c559da1b: Muestra cómo se conecta el código con la pantalla, en tres columnas. A la izquierda, la función ping recibe una IP. En el centro, al subir el script, dices que esa función es la entrada y que la IP es un texto. A la derecha, al ejecutarlo, escribes la IP y recibes la respuesta: Connected to 192.168.1.2.
e7235e9adcc172: Paso uno: clic derecho sobre el script y Run. Fíjate en la columna Outcome: borrar archivos aparece como High Risk, riesgo alto, y solo consultar es Standard.
e20258d4c2f146: Paso dos: eliges el script y llenas sus datos. Aquí es file_exists, que revisa si un archivo existe, así que debería ir una ruta; el ejemplo del curso puso una IP. Debajo está el tiempo máximo, 30 segundos.
75c1ee82ea65a2: Paso tres: eliges en qué equipos se ejecuta. Hay uno marcado. La nota de abajo avisa el límite: hasta 100 equipos a la vez.
95089ba7f137bf: Paso cuatro: el resumen. Muestra qué script, en qué equipo y con qué datos. Revísalo, porque al pulsar Run se ejecuta de verdad.
ecb46c4602b5c2: Paso cinco: vuelves a All Actions y buscas la fila Endpoint Script Execution. Cuando esté completada, clic derecho y Additional data para ver el resultado.
2cb97e6ce90c36: Paso seis: el resultado. El círculo verde dice que el script se ejecutó bien. El azul dice False: el archivo no existe en ese equipo. No los confundas: ejecutarse bien no significa que encontró algo.
9b030c6d5182f9: Es la pantalla para activar el servicio EDL. Arriba, el usuario y la clave que usará el firewall. Al centro, el interruptor que lo enciende. Abajo, las dos direcciones web que el firewall consultará: una para IP y otra para dominios.
5c9003e1e1327f: Primera forma de agregar a la EDL: en el Action Center, en External Dynamic List. Ahí está la dirección de la lista de IP, que por ahora está vacía. El aviso azul pide no pasar el tamaño que soporta tu firewall.
0478c04ad794bf: Segunda forma: New Action y Add to EDL. Escribes la IP o el dominio, o subes un archivo con varios.
925b5d6cb2a38f: Tercera forma: buscas la IP en Cortex Copilot. Te dice de quién es, de qué país y en qué casos aparece. En la columna Respond está Add to EDL.
d45e87bcf48a5c: Cuarta forma: en la vista de la IP, el botón Actions y Add to EDL. La pantalla muestra las conexiones con esa IP, su reputación y los casos abiertos. Ojo: la 8.8.8.8 es el DNS de Google; aquí es solo un ejemplo, no algo que convenga bloquear.
60f0c01a546d9f: Es la EDL con datos: a la izquierda, dos IP; a la derecha, un dominio. Para sacar una, clic derecho y Delete. El firewall deja de bloquearla cuando vuelve a leer la lista.

## m10-l5
8fc4571c0a77d3: Es el menú Exceptions Configuration. Arriba están las que solo callan avisos: exclusiones de issues y supresión de reglas IOC y BIOC. Debajo de la línea están las que apagan protección: desactivar inyección, reglas de prevención, excepciones de soporte y las antiguas. Esa separación es la clave de la lección.
243204acd94d5b: Es la exclusión de un solo issue: clic derecho, Manage Issue y Exclude Issue. Solo afecta a ese issue; no crea una regla, así que mañana puede aparecer otro igual.
a4051c036f0537: Mira el recuadro: el caso quedó en Resolved, con motivo Auto Resolve. Cortex lo cerró solo porque ya no le quedaban issues activos. Es lo que pasa cuando excluyes todos los que faltaban.
72265963242161: Son las tres frases para memorizar. Una exclusión silencia el issue: la protección sigue. Una excepción apaga la protección: el equipo queda expuesto. No son lo mismo. Es pregunta segura de examen.
0d0d43a0c1f76e: Muestra cómo se conecta un perfil con una política. Abajo, el perfil de excepciones. Arriba, la política, con un espacio para cada tipo de perfil. La flecha indica dónde va: en el campo Exceptions. El perfil por sí solo no hace nada; funciona cuando una política lo usa.
da9820c2286ac2: Es una excepción para un proceso, putty.exe. A la derecha eliges qué módulos dejarán de protegerlo. Hay dos casillas marcadas: Select all, que los apaga todos, y Disable Injection, que apaga solo los de exploits. Mientras menos apagues, mejor.
49e7262b25e867: Es la ventana para cargar una excepción de soporte. Tú no la escribes: el equipo de soporte te manda un archivo y lo arrastras aquí. Abajo eliges si se aplica a ciertos perfiles o a todo, Global.
ed9c838ad4c016: Es la lista de otros tipos de excepción. Todos dicen que no hay ninguna creada. No tienen botón para agregar, porque nacen de otra parte: de un issue o del análisis avanzado, que es el marcado.
60eb630a9d16ca: Es el recorrido de un exploit bloqueado. Se abre un archivo con trampa, arranca su programa y el agente le mete sus módulos de protección, los EPM. Cuando el archivo intenta la técnica de ataque, el agente cierra el programa y guarda una copia de su memoria. Esa copia es la que usa el análisis avanzado.
181e8c56a2d033: Son las dos casillas del análisis avanzado. La primera sube los datos del bloqueo para revisarlos en la nube. La segunda aplica sola las excepciones que Cortex sugiera. En la captura está marcada solo la segunda.
0c4cdc51259d46: Es la otra mitad de la configuración, en el perfil del agente. Arriba, el tamaño del volcado de memoria: completo. Abajo, si se sube solo: por defecto está desactivado. Por eso hay que cambiarlo si quieres análisis avanzado automático.
9fcf551963d1ec: Para crear una excepción desde un issue: clic derecho, Manage Issue y Create issue exception. Debajo hay otra opción útil, agregar el hash del archivo a la lista de permitidos, que es lo que se usa con WildFire Malware.
46fb42f191dcc3: Los globos muestran que el tipo de issue decide el tipo de excepción. Un issue de Anti Webshell crea una excepción de webshell; uno de actividad de malware por etapas, una de comportamiento; una amenaza local, una de examen de archivos. WildFire Malware no tiene globo: ahí se usa la lista de permitidos.
50325c0624e8aa: Son excepciones ya creadas, vistas en el perfil. Arriba, tres de comportamiento; abajo, dos de Java. La última columna muestra el número del issue que dio origen a cada una, y puedes hacer clic para ver por qué se creó.
5c6234e62bb18f: Las dos opciones están en el mismo menú y hay que saber elegir. Create issue exception apaga la protección en el equipo. Exclude Issue solo lo esconde en la consola. Si dudas, la exclusión es menos riesgosa.
58d924de2af25f: Es la lista de reglas de prevención desactivadas. Hay una, para Linux, que afecta al programa sh. El recuadro marca la columna Profiles con el valor Global Exceptions: se aplica a todos los equipos.
875fee811cf20e: Es el asistente para crear esa regla. El recuadro marca Scope, el alcance: Global, para todos los equipos, o Exception Profiles, solo para los que tengan ese perfil. Elige perfil siempre que puedas, para dejar menos equipos expuestos.
77f9ce83d807ee: Es la lista de perfiles de prevención. El recuadro de abajo marca uno de tipo Exceptions. Desde ahí aplicas excepciones solo a los equipos cuya política usa ese perfil, en lugar de a todos.

## m10-l6
9bc692e2724f20: Es la opción que enciende la recopilación mejorada de datos, en el perfil del agente. El recuadro marca Monitor and Collect Enhanced Endpoint Data, en Enabled. Sin esto, Cortex recibe pocos datos y no puede armar bien las cadenas de causalidad.
dd1296cb2d5360: Compara las dos filas marcadas. La de arriba es un issue unido, o stitched: tiene CGO, firmante y CID. La de abajo no está unida: esas columnas están vacías. Ese es el truco para saberlo: mira si las columnas CGO tienen datos, no el punto verde.
c26c1a330455a4: Al ser un issue unido, el menú Investigate Causality Chain tiene todas sus opciones activas: abrir la tarjeta o la línea de tiempo. Aquí se elige Open Card in new tab, y la flecha sigue en la imagen siguiente.
e87776550bf8da: Este es el resultado de abrir la tarjeta. PowerShell es el CGO, en azul porque es un programa legítimo. Desde él se descargó y ejecutó LLM.exe, en rojo porque es malware. En una sola mirada ves quién empezó y qué trajo.
f78eb730ef3606: La tabla muestra qué detecciones puede hacer el motor según los datos que recibe. Cada columna es una fuente y cada visto es una detección posible. Por ejemplo, el escaneo de puertos se ve con casi todas, pero el túnel DNS necesita datos del firewall o de Prisma Access. La idea: más fuentes, más ataques detectados.
56af61d4b30e86: Es la pantalla del motor de análisis, ya activo. Está aprendiendo cómo se comportan los usuarios y equipos para detectar lo raro. Abajo está Identity Analytics, encendido; el aviso recomienda activar Cloud Identity Engine para sacarle todo el provecho.

## m10-l8
de9645355a8bab: Son los tres pasos de la búsqueda de amenazas, en orden. Primero buscas una pista con el constructor de consultas. Después la investigas con las vistas de causalidad y cronología. Al final creas una regla BIOC, para que la próxima vez Cortex avise solo.
d4b154e259fe65: Es el Query Builder. El recuadro separa dos grupos: búsqueda general, básica o por texto libre, y plantillas para activos, identidad, equipos, red y nube. A la derecha están las opciones para escribir tú la consulta.
7497edec785c6c: El recuadro marca el ícono XQL, que abre el editor para escribir la consulta a mano. Al lado, Graph Search, que está en versión beta, sirve para buscar de forma visual.
519f06d6004b9b: El interruptor marcado cambia al modo antiguo, Legacy mode. Aquí eliges por tipo de dato: procesos, archivos, red, registro y otros. Fíjate en el aviso negro: el de red desaparecerá en la próxima versión.
e69a14c569cd17: Es la plantilla básica. Los recuadros marcan lo que puedes ajustar: si el valor debe ser igual o distinto, si aceptas campos vacíos, agregar otra condición y en qué datos buscar, los datasets por defecto o todos.
c52a6308f82a51: Al dejar el cursor en el signo de pregunta aparece qué datasets se usan por defecto. Aquí es solo uno: xdr_data, que guarda lo que reporta el agente.
c4b46487186a9c: Al pulsar Query builder helper se abre la ayuda, con ejemplos. Puedes escribir una IP o una subred completa; el asterisco sirve como comodín; la barra vertical entre dos valores significa uno u otro; y Empty values busca campos vacíos.
0b79a422132a8f: El botón Continue in XQL convierte lo que llenaste en la plantilla en una consulta XQL que puedes editar. Abajo, el XQL Helper explica comandos con ejemplos. Es una buena forma de aprender XQL: armas con formulario y miras cómo queda escrito.
2297a8570bf39f: Es la plantilla de equipos. Pide cuatro cosas: nombre del equipo, IP, nombre del archivo o proceso, y su hash. No hace falta llenarlas todas.
ae66768dbc599e: Cada tipo de dato tiene sus propias acciones. Proceso: ejecución o inyección. Archivo: crear, leer, renombrar, borrar o escribir. Registro: crear o borrar claves. Red: entrante, saliente o fallida. Marca solo lo que te interesa y tendrás menos ruido.
4943c6896880d5: Es la búsqueda de procesos del modo antiguo. Arriba eliges si buscas ejecución o inyección. Abajo, los recuadros marcan campos para afinar: el hash MD5, quién lo firmó y el PID, que es el número del proceso.
e347708afb3585: Con el botón HOST sumas condiciones sobre el equipo: su nombre, IP, dirección MAC, sistema operativo y tipo de instalación. Así buscas, por ejemplo, un proceso solo en equipos Windows.
09ac7b89475118: El recuadro marca All Actions: busca en todos los tipos de eventos a la vez. Es útil cuando no sabes si la pista está en un archivo, en la red o en el registro.
7d1c904849b86b: Es la búsqueda All Actions por dentro. Puedes sumar condiciones de proceso y de equipo, y abajo eliges el período: 24 horas, 7 días, un mes o uno propio. Un período corto responde más rápido.
dd6e6d0e8708d2: Desde los resultados también puedes investigar. Clic derecho en una fila, Investigate Causality Chain, y eliges la tarjeta o la línea de tiempo. Así pasas de un dato suelto a la historia completa.
ccdfad20bfca21: Es el Query Center, el historial de consultas. El menú permite ver los resultados otra vez, copiar el enlace, guardarla en la biblioteca, cambiarle el nombre, programarla o eliminarla.
052072dbcdd441: Es una consulta abierta desde el historial. Arriba está el código: en los registros de Windows busca el evento 4724, que es un intento de cambiarle la clave a otra cuenta. Abajo, los 8 resultados. Con Save as la guardas y con Run la ejecutas otra vez.
1a009b5b38ba90: Con Schedule la consulta se ejecuta sola. Puedes elegir una fecha única o repetirla: aquí, todos los días a medianoche. También se puede asociar a tácticas de MITRE.
921111e9b665e4: El ícono marcado, dos flechas opuestas, indica que la consulta viene de una programación. Con Show Scheduled Query vas a ver su horario.
a40f3f861f2e40: El botón New XQL Query abre el editor vacío. Al empezar a escribir, te sugiere los comandos disponibles. También puedes fijar el período de tiempo a la derecha.
f6ddc59380ba34: El recuadro marca los tres puntos verticales. Ahí se abre la configuración de la tabla, para elegir qué columnas ver y en qué orden.
b9becdd5dee669: Es esa configuración. Arriba, las seis columnas que se ven ahora. Abajo, nueve más que puedes agregar, como quién creó la consulta, cuánto demoró o cuántas unidades de cómputo gastó.
b635fffc31371b: Es la página de consultas programadas. Los recuadros marcan lo importante de la primera: su nombre, cuándo corre, cada viernes a las 5, la próxima vez y su ID. A la derecha, las columnas que puedes agregar.

## m10-l9
d05b117e82d064: Son dos issues creados por una regla IOC. En Detection Method dice XDR IOC, que indica qué tipo de regla los detectó. La gravedad, Medium, no la decidió nadie a mano: viene copiada de la regla.
a71d9d8cb77023: Es la página de reglas BIOC, con 372 reglas. La columna Behavior muestra qué comportamiento busca cada una. Para traer reglas de otra instancia está el botón Import Rules, al lado de Add BIOC, que es el que aparece marcado y sirve para crear una nueva.
869f638012d095: Es la misma página, pero ahora el recuadro marca Content up to date: las reglas de Palo Alto Networks están al día. Si haces clic ahí, buscas actualizaciones a mano.
481777b918618b: Es el menú de una regla global, de las que hace Palo Alto. No trae la opción Edit, porque no se pueden modificar. La salida es la marcada, Save as new: haces una copia y editas la copia.
44238b86b79700: Es el primer paso para crear una regla BIOC. El recuadro marca XQL Search: escribir la condición con código. Debajo están los formularios por tipo, que es la otra forma.
0f8d123460918e: Es la misma pantalla, pero el recuadro marca los formularios: proceso, archivo, red, carga de imagen, registro, eventos y conexiones de red. Eliges uno y llenas campos, sin escribir código.
23b61b2ab20f72: Es el formulario de archivo, numerado. Uno, el nombre de la regla. Dos, el tipo. Tres, las acciones: crear, leer, renombrar, borrar o escribir. Cuatro, los datos del archivo. Cinco, qué proceso y en qué equipo. Seis, Test, para probarla con datos pasados. Siete, Save. Prueba siempre antes de guardar.
38910ea8920274: Es el segundo paso: ponerle nombre, tipo, gravedad y táctica de MITRE. Piensa bien la gravedad: con media o alta se crea un caso; con baja o informativa, no.
bdcb9a2da3cf8a: Es el paso uno para que una BIOC también bloquee. En el perfil de restricciones se activa Custom Prevention Rules. Debajo hay un seguro: si una regla salta más de 100 veces en 30 minutos, se apaga sola, por si quedó mal hecha.
2594a34e1c63c4: Es el paso dos: clic derecho sobre la regla BIOC, Add to restrictions profile, y eliges el perfil. Solo aparece un perfil de Windows, porque es el único que tiene la opción activada. Desde ahora la regla no solo avisa: bloquea.
7561f0dd057f93: Es el perfil ya con la regla adentro: MSBuild execution (Copy). Que aparezca en esta lista significa que está vinculada y previene. El cero de la derecha dice que todavía no ha generado issues.
8a5c7a80ba0894: Para desactivarla vuelves a la página BIOC, clic derecho sobre esa regla y Disable. La ventana que se abre es la de la imagen siguiente, y es donde eliges qué parte apagar.
1f45c8343fb88f: Son las dos partes de la regla. Agent apaga el bloqueo en el equipo. Server apaga la detección en la consola. Puedes apagar una y dejar la otra. Escribe el motivo: el que venga después lo va a agradecer.
1f275f6f54afe2: Es la página de reglas de supresión, dentro de Exceptions Configuration. Está vacía. Con Add Rule creas una para que ciertas condiciones no generen issues, sin apagar la regla entera.
ff57437fc400a0: Tiene dos mitades. A la izquierda, las condiciones: hash, nombre del proceso, quién lo firma, usuario. Se tienen que cumplir todas. A la derecha, dónde se aplica: a las IOC, a todas las BIOC o solo a las que elijas.
b37317687bc074: Es el comienzo de una regla de correlación: nombre y descripción. A la izquierda se ven las cuatro partes: general, búsqueda XQL, supresión y acción. El punto rojo indica las que son obligatorias.
2c997cb2aaf71f: Es el corazón de la regla: la consulta XQL. Debajo defines cada cuánto se ejecuta y cuánto tiempo hacia atrás revisa; aquí, una hora. Arriba eliges tiempo real o programada.
b6f6cb7e9b7143: Es la acción. Está elegido Generate issue, así que hay que decir qué gravedad y qué categoría tendrá. Más abajo está Drill-Down Query: una consulta que el analista podrá abrir desde el issue para ver más detalle.
f47234065b9fde: Es la ventana para importar reglas de correlación: arrastras el archivo JSON y listo. Atrás se ve la lista de reglas que ya existen.
eedb0bdadb0ff9: El recuadro marca la frecuencia: cada 10, 20 o 30 minutos, cada hora, cada día o personalizada. Más seguido detecta antes, pero también consume más.
688578cf66343f: Es la supresión, para no llenarte de issues repetidos. Está activada por una hora y eliges por qué campo. Por ejemplo, si eliges el usuario, recibes un solo aviso por usuario en esa hora.
c68d9911c1f856: El recuadro marca las cuatro acciones posibles: generar un issue, guardar en un dataset, agregar a una tabla lookup o sacar de ella. Para probar una regla nueva conviene guardar en un dataset: ves qué detecta sin molestar a nadie.
19d2f2e390114b: Aquí conectas los datos de tu consulta con los campos del issue: equipo, IP, usuario, comando. Si no lo haces, el issue llega casi vacío y Cortex no puede juntarlo bien con otros en un caso.
b2b3a80b67140c: Es la matriz de MITRE para asociar la regla. Cada columna es una táctica, el objetivo del atacante; cada casilla es una técnica, la forma de lograrlo. Se marca la que corresponda.

## m10-l10
22e24880f1741e: Son las etapas más usadas. Dataset dice de dónde salen los datos; fields, qué columnas ver; filter, qué filas dejar; join, unir con otros datos; y sort, en qué orden. Ojo: la imagen dice filters, pero el comando se escribe filter, en singular.
a63185298c576d: Es una función dentro de otra. Current_time da la fecha y hora de ahora; extract_time le saca solo la hora. El resultado se guarda en timepart. Se lee de adentro hacia afuera.
58a6cb9e155c3e: Pregunta si el puerto local está en la lista 1021, 9999. La respuesta es sí o no. Cuidado: son dos valores sueltos, no todo lo que hay entre ellos.
fd4a9d2ccb000e: El recuadro marca el editor con una consulta de cinco líneas: fija las fechas, elige xdr_data, filtra por un proceso y trae hasta 100 resultados. Cada etapa empieza con una barra vertical. En la captura, el nombre de PowerShell está mal escrito; si lo copias, corrígelo.
de97e6115d71ae: El recuadro marca config timeframe, que fija el período dentro de la misma consulta. La otra forma son los botones de la derecha: 24 horas, 7 días, un mes o personalizado.
c581c91792691e: Son las formas de ejecutar. Run la corre y esperas el resultado. Run in background te deja seguir trabajando. El reloj la programa. Save as la guarda, también como regla de correlación.
28cdab113e654a: Es el XQL Helper, la chuleta que viene incluida. Cada tarjeta explica un comando en una frase y da ejemplos: dataset, filter, fields, alter, join y comp.
7dca36149a9ece: Son los resultados en tabla. Los dos íconos de arriba cambian entre tabla y gráfico. Con Export to file los descargas.
1d11f230e21050: Es la biblioteca de consultas. A la izquierda, consultas listas con su explicación; a la derecha, su código con comentarios en cada paso. Aprender leyendo estas es más rápido que empezar de cero.
04be8c934523e3: Es la página de reglas IOC. Hay una, que busca la ruta de un archivo. Una IOC busca algo exacto: un hash, una IP, un dominio o una ruta. La última columna es la fecha de vencimiento; aquí dice Never, nunca.
2cc15b7616c020: Son las reglas BIOC. A diferencia de las IOC, no buscan un dato exacto sino un comportamiento. Por ejemplo: un proceso de Office que abre otro sin firma. La columna Type dice qué etapa del ataque representa.
b9e749222c2c28: Es una sola regla BIOC vista en detalle: copia remota de archivos, de tipo movimiento lateral, con gravedad informativa, creada por Palo Alto Networks y asociada a la táctica de MITRE.
56f69ee13c2b68: Son las reglas de correlación. La mayoría se crearon solas, al conectar productos como Jira o ServiceNow. Las dos de AnyDesk buscan ese programa de acceso remoto. Last Execution muestra si la regla es en tiempo real o programada.
b73eabf70f6339: Muestra lo que hay detrás de una alerta de correlación: un escaneo de puertos formado por 438 eventos. Cada uno por separado parece normal; juntos delatan el ataque. Esa es la gracia de correlacionar.
d92c1b89a6dec7: Es una consulta corta: toma xdr_data, deja solo los eventos de red y los cuenta. Con Save as podrías convertirla en regla de correlación.
21e348e34eb948: Aquí se elige cómo corre la regla. Real time revisa cada dato apenas llega. Scheduled corre cada cierto tiempo y mira hacia atrás; aquí, una hora. Está elegida la programada.
6add6556d394bb: Son los datos de contexto de una alerta, en forma de árbol. Incluye reputación de IP y datos de VirusTotal. Es la información que acompaña a la alerta y que luego usan los playbooks.
bcb9b31899be81: Es la opción de supresión, todavía sin activar. Con la casilla marcada eliges por cuánto tiempo callar los repetidos y según qué campo.
31eff662919cd6: Arriba, las tácticas de MITRE para asociar la regla; el cero indica que no se eligió ninguna. Abajo, la conexión de campos; está marcado que use la que Cortex trae lista, por eso los campos salen en gris.

## m10-l12
8b47aabb318d19: Es la pestaña Case War Room, dentro del caso. Las casillas separan lo que hay adentro: chats, notas, archivos, historial, resultados de comandos y etiquetas. Piensa en ella como el chat del equipo, donde además queda todo registrado.
777089fd93d5e5: Así se llega a la War Room de un issue. Al pasar el cursor por la fila aparecen íconos; el marcado, las cuatro flechas, es Investigate.
c1a03bba727ca5: Es la investigación de un solo issue, con tres pestañas: Overview, War Room y Work Plan. Fíjate en que tiene su propia War Room, distinta de la del caso: una es para ese aviso, la otra para todo el ataque.
10daac75e05c16: Son los filtros de la War Room. Marcas uno y ves solo eso. Por ejemplo, Notes para leer las conclusiones sin pasar por todo lo demás.
2be14b5986020a: La entrada con fondo marrón está marcada como nota. En el menú de la derecha dice Unmark note, que sirve para quitarle la marca. Se usa para destacar lo importante entre muchos mensajes.
b3fd924b312e9b: Es una sola entrada abierta en su propia pestaña, con buscador. Aquí es corta, pero conviene cuando un comando devuelve cientos de líneas.
379f791d332d4f: Muestra cómo unir una entrada a una tarea del playbook. Eliges la tarea en la lista, por ejemplo si se debe investigar más. Así la prueba queda junto a la decisión que respalda.
0af7518e0dafb2: Es el menú Actions de una entrada. Download artifact la descarga a tu equipo, útil para un informe. Arriba se ve el resumen de reputación: dos benignos y uno desconocido.
f2a9633bb3567d: En el mismo menú, abajo, está Tags. Escribes una etiqueta nueva o eliges una que exista. Después puedes filtrar por ella.
4176e580cbf812: El recuadro marca la línea de comandos, abajo en la War Room. Ahí escribes órdenes y mensajes, y el resultado queda en la misma sala, a la vista de todos.
37c26a435af034: Al escribir el signo de exclamación aparece la lista de comandos y scripts. Al elegir uno, la derecha explica qué hace y qué datos pide; los de asterisco rojo son obligatorios.
91f8cd29d4ce6a: Al escribir arroba aparece la lista de usuarios. Sirve para avisar a una persona, a un rol o a todo el equipo, y sumarlos a la investigación. Regla fácil: exclamación para comandos, arroba para personas.
4e611cdf582879: El ícono marcado en rojo abre los datos de contexto del caso: todo lo que se sabe, en formato JSON. Es la memoria compartida: una tarea guarda datos ahí y la siguiente los lee.

## m10-l11
74fbb4a4f91e46: Es el nacimiento de un caso en cuatro pasos. Cortex ya trae reglas listas; esas reglas miran los datos de cada issue; ocurre un ataque; salta un issue y se crea el caso. Si ya había un caso abierto para la misma cadena, el issue se suma a ese.
80951db8742a7b: Es la lista de casos, filtrada por fecha, estado y automatización. De cada caso ves la estrella, la gravedad, el puntaje, quién lo tiene y su estado. Aquí hay uno nuevo, uno resuelto como prueba de seguridad y uno en curso.
fc9dacfdd0abc4: Es el detalle del caso 2270, con 13 issues y puntaje 94. El recuadro marca las pestañas. Debajo, las tácticas de MITRE con color son las que usó el ataque: ejecución, movimiento lateral, comando y control, y exfiltración. Puedes leerlo como la historia del ataque.
c2d9ee8bceaec6: Es la parte de MITRE desplegada. Cada columna es una táctica y debajo salen las técnicas detectadas, con un número que dice cuántas veces. Aquí hay 9 tácticas y 29 técnicas: un ataque grande, sobre todo de ejecución y evasión.
4ebfff8498aadb: A la izquierda, 41 artefactos; el primero ya figura como malware. A la derecha, los activos: un equipo y tres usuarios. Los puntos de color son los issues de cada uno por gravedad: rojo alta, naranja media, azul baja. Empieza por el que tenga más rojos.
a5f2e47042a226: Son los issues del caso: 8 alertas y 10 insights. Hay dos de gravedad alta, archivos sospechosos que ya están en curso, y seis de AnyDesk en media. Atiende primero los altos.
ac965f7190c265: Es la cronología. Cada línea explica por qué se sumó algo al caso: por venir de la misma cadena de procesos o por usar la misma línea de comandos. Así entiendes el criterio con que Cortex agrupó.
d272270635becb: Es la War Room del caso con actividad. DBot es el robot de Cortex: muestra cada comando que se ejecutó y su respuesta. Todo queda con fecha y hora, como un registro de la investigación.
ed564ab53a09ff: Es la pestaña Executions con una cadena abierta. Pertenece a un equipo Linux y empieza en sshd, el servicio de acceso remoto. Los íconos rojos muestran dónde saltaron issues. Con Expand la ves en grande.
ea7313cd4d578f: Son dos menús del caso: arriba, Change Severity; abajo, Change Status. En cada uno está resaltado el valor actual. En el mismo menú está Merge Cases, para juntar dos casos en uno.
a2ec2cea033db9: SmartScore le dio 100, el máximo, y explica por qué: alertas raras, de varios tipos y fuentes, y malware. Las flechas rojas son lo que sube el puntaje. Compáralo con el caso que tenía 13 por una alerta común.
c155b4221ba38e: Muestra quién tiene el caso y en qué estado está: sin asignar y nuevo. El aviso amarillo Out of sync dice que hubo cambios y que debes pulsar Refresh para ver lo último.
b911f4e7fed5da: Al elegir Resolved tienes que decir el motivo: issue conocido, duplicado, falso positivo, verdadero positivo, prueba de seguridad u otro. El botón Resolve and Create Exclusions, además de cerrar, evita que vuelva a aparecer: útil con falsos positivos.
44041da8a598f8: Es donde se crean campos propios para los casos. Con New Field eliges el tipo y le pones nombre. Por ejemplo, un campo para el número de ticket de tu empresa.
f4dc7dd1ebc865: Es la lista de diseños de la pantalla del caso. Los dos que dicen Yes en System vienen con Cortex; el tercero lo creó un usuario. Con New Layout haces el tuyo.
169b103c4efe27: Es el editor de diseños. Agregas una pestaña con New tab y, adentro, secciones: las arrastras desde la izquierda o pulsas New. Es como armar una página con bloques.
d83f36ecc34fc8: Es la configuración de una sección: nombre, descripción y si los datos se muestran en tarjetas o en filas. Se abre con Edit section settings.
95849f5da60cfc: Las flechas muestran cómo llenar la sección: arrastras campos desde la biblioteca, como la descripción del caso. También puedes poner un botón y decirle qué script ejecuta, para actuar con un clic.
dc6c701f210114: Son las reglas que deciden qué diseño se muestra en cada caso. La segunda, con Any, vale para todos: es la que se usa si ninguna otra coincide.
71c6bae9967273: Es una regla de diseño nueva. Arriba, el nombre y el diseño que se mostrará. Abajo, el filtro: solo casos con estado New. La tabla te enseña cuántos casos calzan, 944, para que compruebes antes de crear.
a6884196c9b60c: Es un caso con una sección de SLA, que es el plazo para responder. El temporizador dice que ya pasaron 22 minutos. El SLA dice que quedan 11 horas y 37 minutos. Uno sube y el otro baja.
bc6aa1f1dfafad: Es el paso uno: crear el temporizador. Los números marcan el orden: campo nuevo, tipo Timer, nombre, ayuda, a qué casos se aplica, cuándo empieza y cuándo termina, y guardar. En la captura termina cuando el caso está resuelto, aunque el texto pone otro ejemplo.
c4c05d3ca07f1c: Es el paso dos: crear el plazo. El tipo es SLA y se conecta al temporizador anterior. Abajo están los objetivos según gravedad: crítico, 60 minutos; alto, 120 minutos; medio, 12 horas. Más grave, menos tiempo.
b3178cae483f4a: Son los dos campos vistos en la tabla de casos. A la izquierda, el temporizador: 1 minuto pasado. A la derecha, el SLA: quedan casi 12 horas. Te sirve para ordenar por lo que vence antes.
280e427effe748: Es lo mismo, pero en una pestaña propia del caso, llamada SLA, hecha con un diseño personalizado. Eliges esta forma si quieres ver el plazo mientras trabajas el caso.
cb2dd7b4371716: Es la vista de una IP. El mapa muestra con qué países habló: los círculos más grandes son más conexiones. A la izquierda, el resumen: más de 55 mil operaciones en 7 días, y un caso abierto por un posible robo de credenciales de la memoria. Te ayuda a ver si ese tráfico tiene sentido.
94e94a02c7f277: Es el inventario de activos, con más de 4 mil. El menú del centro los separa por tipo: nube, aplicaciones, equipos, identidades, red. En la tabla ves dónde está cada uno y de qué clase es.
2bcf12e3291734: Es la vista de un hash. El punto azul del centro es el archivo; alrededor, los programas que lo usaron, como Outlook y Edge, con cuántas veces y en qué equipo. A la izquierda, el veredicto de WildFire: benigno, y firmado por Microsoft.

## m11-l1
f7470943cb97c4: La tabla sigue un caso de malware de principio a fin. Entra el incidente, eso dispara un playbook, el playbook ejecuta tareas y filtra los datos, avisa a los analistas, actualiza los campos y, al final, cierra el caso o lo pasa a una persona. Todo queda registrado para el informe. Léela como una receta completa.
ef2f4100355c0a: Compara dos versiones del Marketplace. La Lite, de Cortex Cloud y XDR, solo maneja paquetes que ya usas. La Full, de XSIAM, deja explorar e instalar. Y solo la Full incluye reglas, tipos y campos de issue, clasificadores e indicadores. Para el examen: XSIAM tiene la experiencia completa.
fc2cdf4f21c701: Es el Marketplace de XSIAM, la tienda de contenido. A la izquierda están los filtros por tipo; aquí se marcó Playbooks y aparecen 289. Cada tarjeta es un paquete, con su autor, fecha y una descripción corta.
132910938a9c49: Es el filtro de integraciones, buscando AWS. Cada línea es un servicio de Amazon con el que Cortex se puede conectar, y el número dice cuántos paquetes hay. Una integración es el enchufe con otra herramienta.
46cc1377698143: Es el contenido de un paquete, abierto por dentro. Trae seis playbooks de Chronicle listos, cada uno con su descripción. Así sabes qué vas a instalar antes de hacerlo.
4c311b87fc430c: Son los 14 scripts que trae ese mismo paquete. Cada uno hace una cosa puntual, por ejemplo convertir un dominio en dirección web. Los playbooks usan estos scripts como piezas.
7071fc3ad80a2f: Son los tipos de issue que agrega un paquete, tres en este caso. El tipo le dice a Cortex qué clase de problema es, por ejemplo credenciales comprometidas, y con eso se decide qué playbook usar.
d594fa8afc8eff: Son los campos que agrega un paquete: diez, cada uno con su formato, como texto corto, tabla o Markdown. Si el tipo es la etiqueta del problema, los campos son el formulario con los detalles.
e6ab7087207e20: Es una regla de correlación incluida en un paquete, para malware detectado por Microsoft Defender. Su función es avisar cuando se juntan ciertos eventos.
38c22adecef1e8: Es una regla de modelo de datos, para Microsoft 365 Defender. Su función es traducir los nombres de campos de ese producto al idioma común de Cortex. Así buscas igual en todas las fuentes.
89238db974cb07: Es una regla de parsing, de ManageEngine. Trabaja antes que todas: ordena y limpia el registro apenas llega. Para no confundirlas: parsing limpia al entrar, modelo de datos unifica nombres, correlación detecta.
de2164dcefce77: Es un dashboard incluido en un paquete, para la norma HIPAA, que protege datos de salud. El dashboard se mira en pantalla y cambia con los datos.
ab9d37264825ac: Es el informe de la misma norma HIPAA. Se parece al dashboard, pero sirve para guardar y compartir: es la foto que le entregas a otra persona.
0d7cdcc9a2097c: Es la lista de paquetes instalados, 42; el número naranja indica que 27 tienen actualización. El recuadro marca el filtro para ver solo esos. Recuerda: no se actualizan solos, tienes que hacerlo tú.
f15d904ef16d8f: Es la pestaña Version History. Muestra que tienes instalada la 1.2.11 y que existe la 1.2.12, con una nota de lo que cambió. Léela antes de actualizar.
eba19b4195f716: Es la pestaña Dependencies. Arriba, los paquetes obligatorios, que se instalan solos. Abajo, los opcionales, que eliges tú. Los vistos verdes indican que ya están instalados.
229066708218b4: Es la ficha de un paquete que todavía no tienes. El recuadro marca Install. Antes de pulsarlo mira a la derecha quién lo publica y si dice Certified, certificado.
87604a3223fbef: El recuadro marca el basurero, que elimina el paquete. Ojo: borra todo lo que trajo, incluso lo que tú personalizaste.
b1fcbe07338267: Ahora el recuadro marca Update, para pasar a la versión 1.2.12. La ficha muestra en naranja que hay una actualización disponible. Según el curso, tus personalizaciones se conservan.
2bb1c2d53c1d38: Es lo que ves después de actualizar. La 1.2.12 ya está instalada y en la anterior aparece Revert to this version, para volver atrás si algo dejó de funcionar.
b3582cd26136f1: Es la página de scripts, en Investigation and Response, Automation. A la izquierda, la biblioteca; a la derecha, el código del que elegiste. El candado significa que viene de un paquete y no se puede editar directo: primero haces una copia o lo desvinculas.
aa1277071e3223: Es la configuración de un script: nombre, lenguaje, descripción y dónde se ejecuta. Aquí es Python 3 y corre en el servidor. Los campos en gris no se pueden cambiar porque el script es del paquete Common Scripts.
bb8e281385ac74: Es CommonServerPython, un script que trae cientos de funciones listas. No se ejecuta solo: otros scripts lo usan para no escribir lo mismo. Si quieres agregar las tuyas, van en CommonServerUserPython, que no tiene candado.

## m11-l3
cd366aef189d0c: Es el paso uno. En Object Setup entras a Lists y pulsas Add a List, arriba a la derecha. En el centro se ven las listas que existen; por sus nombres ya sabes para qué son: dominios, equipos o usuarios que no se deben bloquear.
77a3095ce46a5c: Es el paso dos: le pones nombre, aquí CrtxEX, y eliges el tipo de contenido: texto, Markdown, HTML, JSON o CSS. Para una lista de direcciones IP basta con texto.
88faa7ae442105: Es el paso tres: escribes los datos a la izquierda, dos direcciones IP en este caso, y guardas con el ícono de la esquina. Si no guardas, se pierde.
0f9933147d89e2: Los globos explican los botones de arriba: crear una lista, ver el historial de versiones de todas y traer elementos desde un archivo.
7e8831697a9a8f: Estos botones son de la lista elegida: ver su configuración, volver a una versión anterior y hacer cambios. El de la flecha con reloj te salva si alguien borró algo.
35944e11cd9804: En los tres puntos están duplicar, descargar como archivo de texto y eliminar. Delete sale en gris porque esta lista viene con el sistema; se nota por el candado junto al nombre.
b5a8c6d2b12a8b: Muestra dónde se escriben los comandos: la línea de abajo en la War Room de un caso. Todo comando empieza con signo de exclamación.
38c0785aaeef3f: createList crea la lista. Lleva dos datos: listName, el nombre, y listData, lo que guardas. Aquí son dos direcciones IP separadas por coma.
5aa9fcd50c7c9f: getList trae el contenido. Solo necesita el nombre, porque no cambia nada: es solo leer.
2181b021a4d822: Quita un elemento: dices de qué lista y qué dato. Cuidado con la captura: dice removeFormList, pero el comando correcto es removeFromList.
55ca6e941caf5b: setList reemplaza todo. Después de este comando la lista tendrá solo estas dos direcciones; lo que había antes desaparece. Es la trampa típica del examen.
6301d9cbf2193a: addToList agrega al final y respeta lo que ya estaba. Compáralo con el anterior: add suma, set sobrescribe.

## m11-l4
7557fbc1ab2aec: Es la página de Jobs, las tareas programadas. Los globos marcan dos zonas: arriba, cuántos hay en cada estado; debajo, los botones de acción. Aquí hay uno solo, que se activa por tiempo y su última ejecución terminó con error.
2db2f083d4da95: El recuadro marca los contadores: en ejecución, en espera, con error, desactivados, por tiempo y por evento. Arriba están el botón para ocultarlos y el ícono que cambia a la vista detallada.
1932c8e60b3426: Ahora el recuadro marca la tabla. Las columnas importantes son dos: Job Status, qué hace ahora, que es Idle, inactivo; y Last Run Status, cómo le fue la última vez, que es Error. La última dice qué playbook ejecuta.
9cea72af030fd9: Es la vista detallada. A la izquierda, la lista de jobs; a la derecha, el elegido, con cada una de sus ejecuciones. Entra aquí cuando algo falló y quieres saber cuándo.
7e0aa9a52c722d: El recuadro marca las acciones: editar, ejecutar ahora, desactivar, activar, pausar, reanudar, cancelar y eliminar. Están en gris porque no hay ningún job marcado; primero tienes que elegir uno.

## m11-l2
c429fb9ffa9c3e: Es un caso abierto en Overview. El recuadro marca Automation, donde están los playbooks que se ejecutaron. El texto habla de dos recomendados y dos completos, pero en esta captura los cuatro están completos. Haces clic en uno para ver qué hizo.
b6c65da646f5f0: Es el Work Plan: el playbook ya ejecutado sobre este issue. Se lee de arriba abajo. Primero trajo los datos del equipo, después preguntó si la acción se reportó, y siguió por ELSE hasta cerrar la alerta. Lo verde se ejecutó; lo gris no, porque el camino fue por el otro lado.
1c086b1b7a2945: Al hacer clic en el nombre del playbook se abre la lista para elegir otro. Cuidado: si lo cambias, se borra lo que ya estaba hecho y no se puede deshacer.
f0410e513b09af: El recuadro marca la casilla Follow. Con ella activada, la pantalla va siguiendo al playbook paso a paso mientras corre.
1337c7949981ad: El recuadro marca la flecha circular: Run Again, ejecutar de nuevo. Se usa cuando algo falló por un motivo pasajero, como un servicio caído.
d206e6ccff4309: El recuadro marca los botones de tamaño: acercar, ajustar a la pantalla y alejar. El cuadro de la derecha es un mini mapa que muestra en qué parte del playbook estás.
491d205048ac04: El recuadro marca el ícono de imagen, que descarga el playbook como PNG. Ese formato es pregunta de examen.
0c4b809e395998: Es un sub-playbook dentro de otro más grande. El recuadro derecho muestra sus pestañas; está abierta Loop, donde se decide si se repite y cuándo parar. Sirve para hacer lo mismo con cada IP o cada archivo de una lista.
cb85b8e2ad6828: Es la configuración de una tarea de espera, o polling. Le dices qué comando usar para preguntar, Joe Analysis en este caso, cada cuánto y hasta cuándo. En la práctica pregunta una y otra vez: terminaste, terminaste, hasta que la respuesta es sí.
d742237ff229c5: Es una tarea que usa el script setIssue. Su trabajo es escribir datos en los campos del issue, como la gravedad. Arriba, los cuatro íconos son los tipos de tarea: estándar, condicional, recopilación de datos y encabezado.
5094d20e90d5b3: Es el Debugger Panel, para probar un playbook sin riesgo. Usa un issue de mentira, New Mock Issue, y abajo muestra los datos que va generando. Está vacío porque todavía no se ejecuta nada.
6346b45049d1e9: Son los cuatro pasos para agregar una tarea, numerados. Uno, entrar a Playbooks. Dos, elegir Blank Task. Tres, escoger el tipo, el nombre y el script. Cuatro, guardar.
b471738e17c04a: Es la War Room del caso 2465 con el comando ya escrito y la respuesta de DBot. Ese comando muestra cuántos datos maneja el playbook. Si uno está lento o pesado, aquí empiezas a buscar por qué. En la captura el dato se llama incidentId, aunque el texto lo escribe caseId.
058578a8937078: Es el historial de versiones de un playbook. Cada línea dice qué cambió, cuándo y quién, y Restore vuelve a esa versión. Es tu red de seguridad si una edición sale mal.
9f9cf0131a6769: Es un playbook real en el editor. Los rombos morados son preguntas; las flechas celestes, acciones; las barras grises, títulos de sección. El candado en la pestaña indica que viene de un paquete, así que para cambiarlo haces una copia.
18c732854f0dc3: Es el panel de una tarea nueva. Arriba eliges el tipo; según cuál sea, cambian las pestañas del segundo recuadro. Para una tarea manual puedes poner responsable, plazo y recordatorio.
994ac14c490019: Sirve para que las personas de afuera tengan que identificarse antes de responder una encuesta. Está activado, y los campos conectan Cortex con tu proveedor de identidad, por ejemplo Okta. Los de asterisco rojo son obligatorios.
5fa24c1faa0c6f: Es la pestaña de al lado, Login Options, que controla otra cosa: cómo entran los usuarios internos de XSIAM. No las confundas: esta es para el equipo, la anterior es para quien responde una encuesta.
7ee12b2ff3498a: Es una tarea automática. Se reconoce por la palabra script debajo de la flecha. La ejecuta la máquina, sin ayuda.
d210d852c678d4: Es una tarea manual. Flecha celeste, sin la palabra script. Alguien tiene que hacerla, aquí buscar y borrar correos, y después marcarla como lista.
04aced286ab0da: Es una tarea condicional. Rombo blanco sobre morado. Hace una pregunta, si bloquear los indicadores automáticamente, y según la respuesta sigue por un camino u otro.
4f0dec931a0040: Es una tarea de recopilación de datos. El globo de conversación lo dice todo: le pregunta algo a una persona, aquí que confirme la gravedad, y espera la respuesta.
39f06b274216e9: Es una tarea terminada. El fondo verde significa listo. Como conserva la flecha, sabes que era de tipo estándar.
f3b908783297f1: Es la misma tarea, pero en naranja y con una persona en la esquina: el playbook está detenido esperando a un analista. Si ves naranja, hay algo por hacer.
1737212dc45fc4: El triángulo rojo indica que la tarea no se completó. Aquí se saltó porque falta contenido: no está instalado lo que necesitaba. Hay que revisarla.
87ef1dde7a1882: Es una tarea que en realidad es otro playbook completo, un sub-playbook. Lo indica el ícono de cajas conectadas. Está en verde, o sea que ya terminó.
648cde0c21b362: Es el detalle de una tarea ya hecha. El recuadro marca Add comment, para dejar una nota al equipo. Abajo están los resultados, errores y cuánto demoró.
82c2a5e4d18d1f: Es la misma pantalla más de cerca. La descripción dice qué hace la tarea, traer datos de los equipos, y debajo aparece el comando que usó.
4da6cf0d1fb7ca: Es el editor del playbook. El recuadro marca Default assignee: quién se encargará de esta tarea cada vez que corra.
a9926458ab3254: Es el mismo panel de cerca. Fíjate en la casilla de abajo: si la marcas, solo esa persona podrá terminar la tarea, y el playbook se quedará esperándola.
9ed3c43788aff1: Ahora el recuadro marca el recordatorio. Eliges en cuántas semanas, días, horas o minutos debe avisar. Es distinto del Task SLA de arriba, que es el plazo máximo.
d1a80b68019417: Es el recordatorio visto de cerca. Por ejemplo, si el plazo es un día, puedes poner el recordatorio a las 20 horas para no llegar tarde.
be1529b258bfb4: Es una tarea manual pendiente, en naranja. El recuadro marca Mark Completed: al pulsarlo, la tarea queda lista y el playbook continúa. Antes puedes escribir una nota de lo que hiciste.
c1beb5c469c1ba: El recuadro marca Reopen task, que vuelve a abrir una tarea terminada. Úsalo si te equivocaste o si quieres repetirla.
3c6024598f2074: Es el detalle de una tarea que contiene otro playbook. Open sub-playbook te muestra las tareas de adentro. La descripción resume para qué sirve: investigar el equipo afectado.
6252df8bc6b1d8: Es el paso uno para agregar una tarea ad hoc, o sea, solo para este caso: entras a Cases y eliges el caso. En Automation dice que hay un playbook esperando a un analista.
3415fd7c0f2122: Es el paso dos: en Issues and Insights pasas el cursor por el issue y pulsas Show Workplan, el ícono marcado.
ab8217bf027b39: Es el paso tres: sobre la tarea aparece un signo más. Al pulsarlo se agrega una tarea nueva justo debajo, que es la naranja de la imagen pequeña. El playbook original no cambia.
ea27922edc4602: Es una tarea estándar en el editor, para evaluar el alcance del impacto. El recuadro de la derecha marca su tipo, la flecha. Como no tiene script elegido, es manual.
686e04ef4d06cd: Es una tarea condicional. Pregunta si la gravedad es mayor o igual a 3, que significa alta. Si es así, la asigna a un analista de nivel 3; si no, a uno de nivel 1. ELSE es el camino para todo lo demás.
bcfdff5fc02d0d: Es una tarea de recopilación de datos. Arma una encuesta web con una pregunta: qué gravedad tiene este issue. La respuesta la usarán las tareas siguientes.
83cd9afdc64326: El recuadro de abajo marca un encabezado de sección, End Playbook, la barra gris. No ejecuta nada: ordena y señala dónde termina. También puedes ver aquí los otros tres tipos juntos.
bfd96fb26de79c: Son las entradas de un playbook. Esta se llama SrcIP, la dirección IP de origen, y toma su valor del campo alert.src. Piensa en las entradas como los ingredientes.
2d25fb6cdcaf85: Son las salidas del mismo playbook: lo que entrega al terminar, como el correo de la cuenta o la reputación de un indicador. Si las entradas son los ingredientes, esto es el plato hecho.
97f3a1d8695fd0: Es la Cheatsheet, la chuleta de campos. En vez de escribir la ruta de un dato, eliges en la lista, por ejemplo IP maliciosas, y Cortex la escribe por ti. Evita errores de tipeo.
479e337cb0c3ae: Es el comando extractIndicators con sus datos. El signo peso con llaves significa: usa el valor guardado en el contexto. Aquí se le pide sacar indicadores de un texto con IP.
8fee1d4133d760: Es una tarea que abre un correo y saca sus partes: destinatario, remitente, asunto, adjuntos. Son salidas, y cada una queda disponible para lo que sigue. Es la base de los playbooks de phishing.
548c1ee76a7eda: Es la pestaña Advanced. En Extend Issue context se indica qué dato extra guardar; aquí, el nombre visible del usuario John. Más abajo está Ignore outputs, para guardar solo eso y no llenar la memoria.
16a7594c529378: Desde el selector de datos, el botón marcado abre los filtros y transformadores. La ventana de abajo muestra el orden de trabajo: tomar el dato, filtrarlo y transformarlo.
2fa814ab237662: Es esa ventana en grande. Uno, Get, de dónde sale el dato. Dos, Filter, qué dejas. Tres, los transformadores, qué forma le das. A la derecha puedes probar con datos de ejemplo antes de guardar.
f1ac08a82a27a3: Es un filtro que deja solo los archivos con extensión exe. Debajo están las comparaciones que puedes usar, separadas en generales, de texto y de número.
12f23d26fed565: Es el mismo filtro ya armado, agregando una segunda condición. El signo más suma condiciones y el menos las quita. Ignore case hace que no importe si está en mayúsculas o minúsculas.

## m11-l5
e841f41f12dcd5: Es el catálogo de playbooks listos. Se buscó AWS IAM, la gestión de usuarios de Amazon, y salen cuatro tarjetas. Léelas antes de elegir: la segunda dice Deprecated, o sea que ya está reemplazada por otra. La casilla Show Adopted muestra los que tu organización ya usa.
25a96899a27779: Es un playbook visto antes de usarlo. Hace dos cosas a la vez: lista las claves de acceso del usuario y trae su información. Es corto y con un fin claro, completar datos de un usuario. A eso se refiere el curso con estar pensado para un caso de uso.
61fff07d9fb534: Al hacer clic en una tarea se abre a la derecha lo que necesita. userName lleva asterisco rojo: es obligatorio, y sale del dato username que recibe el playbook. Revisa esto antes de adoptarlo, para saber si tienes esos datos.
f4281941193bd3: La flecha muestra lo que pasa al pulsar Adopt this playbook: entra a la lista de tu organización, Org Playbooks, y ya aparece activado. El cero en Automatically triggered indica que todavía nada lo ejecuta solo.
985d79da6a11c3: El original tiene candado y no se puede cambiar. En los tres puntos eliges duplicar y se abre una copia en otra pestaña, terminada en copy 1. Esa sí la puedes editar. Adoptar, duplicar, editar: ese es el orden.
d56b2333922983: El recuadro marca la biblioteca de tareas. Desde ahí arrastras lo que necesites: acciones rápidas, comandos, otros playbooks, tareas manuales o encabezados.
2085cfa512bfda: Es una regla de automatización en tres pasos. Uno, nombre y que esté activada. Dos, el filtro: issues con IAM User en el nombre y gravedad alta. Tres, crear. La tabla muestra qué issues calzan hoy, ocho, para que compruebes el filtro.
4b8650a07bc024: Son las reglas que Cortex te recomienda. Cada fila une una alerta con su playbook, y la última columna explica por qué lo sugiere. Marcas las que quieras y listo.
e74176423face7: Es la regla por dentro y se lee como una frase. Cuando se crea un issue, si el nombre contiene IAM User y la gravedad es alta, entonces ejecuta este playbook. When, if, then: cuándo, si, entonces.
f691c847315c50: Es un Job nuevo. Uno, qué lo activa: la hora, o un cambio en una fuente de datos, que se llama delta in feed. Dos, el horario: aquí, todos los sábados a las 5. La última S de la fila de días es sábado.
bfb363a55cf04d: Sigue el mismo Job. Tres, qué playbook ejecuta. Cuatro, qué hacer si la vez anterior no ha terminado: no empezar otra, cancelar la anterior o correr las dos a la vez. Aquí está la más prudente, no empezar.
d8d0c37c43a98a: Empieza un ejemplo completo. Se busca Lambda en el catálogo y salen dos playbooks: uno para instalar la función en Amazon y otro para quitarla.
3131e25039506c: Es el playbook elegido, con su descripción paso a paso. Como sirve, se pulsa Adopt this playbook.
4f6c8177715c77: Aparece el problema típico: cada tarea tiene un triángulo rojo con el aviso Integration setup required. Falta conectar Cortex con Amazon. El playbook está bien; lo que falta es el enchufe.
45578a4bcf898e: Es la solución: crear la conexión con Amazon EKS. Pide un nombre, la región y las claves de acceso. Con eso guardado, los triángulos desaparecen.
6bd0756795e6cd: Muestra cómo usar una acción rápida en tres pasos. Uno, filtras los issues; aquí, críticos del último mes. Dos, clic derecho y Run Automation. Tres, Select Automation.
cfb4b3a8fbd0e8: Son las 15 acciones rápidas. Los recuadros marcan las más usadas: aislar un equipo, poner un archivo en cuarentena, mandar un mensaje de Slack o un correo con el resumen. Cada una es un solo paso, sin armar un playbook.
c1dfe9566921ab: Se eligió mandar el resumen por correo. Solo pide el destinatario; Cortex escribe el resto. El visto verde indica que la acción se ejecutó bien.
2630819e8d9bca: Aquí es un mensaje de Slack. Dices el canal y el texto: problema crítico de identidad, por favor corregir cuanto antes. Para que funcione, Slack tiene que estar conectado antes.
3e59360c62cd53: Empieza otro ejemplo: cerrar solos los avisos de una prueba de seguridad. Primer paso: en Automation Rules, pulsar Add Automation Rule.
cbecb5866fd787: Segundo paso: le pones nombre y descripción. Luego pulsas Add Condition, para decir qué issues entran en la regla.
df68e82b643ef4: La condición es que la descripción contenga run_while_u_can, el nombre de usuario que usan en las pruebas. La tabla confirma que calzan cinco issues, todos de ese usuario. Al ver que está bien, se guarda.
5107ad67b7bde3: La condición ya quedó puesta. Falta la parte del THEN: qué hacer. Para eso está Add Automation.
d76fc13d2b8375: Se elige la acción Set issue status y, en la lista, Resolved - Security Testing. Es el motivo correcto: no es un falso positivo cualquiera, es una prueba planificada.
756e5c41061827: Es la regla terminada. Cuando se crea un issue, si la descripción contiene ese usuario, entonces cambia su estado. Pulsas Create y los próximos avisos de la prueba se cerrarán solos, sin quitarle tiempo a nadie.

## m4-l1
4408dd2892b737: Es el SOC antiguo. A la izquierda, cada herramienta guarda lo suyo aparte: alertas, red, equipos, identidad y nube. Todo le cae encima a una sola persona. Los números rojos son el resultado: unas 11 mil alertas al día, más de 4 días para investigar y 212 días con el atacante adentro sin ser visto.
128b0cea3d7083: Es la solución, y se lee de izquierda a derecha. Los datos de todas las fuentes se unen, la máquina detecta, investiga y responde, y al analista le llega solo lo importante. Compárala con la imagen anterior: por eso el dibujo es un embudo.
70b2a645a86936: Muestra qué cubre Cortex Cloud. Arriba, cuatro etapas: evitar problemas en el código, reducir riesgos en la nube, frenar ataques en ejecución, y detectar y responder en el SOC. Abajo, los datos que las alimentan a todas. La idea central es una sola base de datos, del código a la nube y al SOC.
060bf45df96146: Es el centro de mando con tres carteles. A la izquierda, detectar: une datos de cualquier fuente. Al centro, priorizar: 2565 alertas se juntan en 105 incidentes. A la derecha, responder: 82 los resolvió la automatización y solo 20 quedaron para personas.
dee0e23ece9f60: Es un ciclo de cuatro pasos. Uno, automatizar la solución con más de mil playbooks incluidos. Dos, sugerir playbooks nuevos. Tres, actuar para corregir o contener. Cuatro, aprender de lo anterior. Es un círculo porque cada vuelta mejora la siguiente.

## m4-l2
d0fcd61f7c4e27: Muestra quién controla cada cosa. El usuario entra una sola vez, con single sign-on. El portal de soporte, CSP, maneja las cuentas y el doble factor. Cortex Gateway maneja los permisos dentro de Cortex. Los dos llevan a la consola, en la nube, y debajo de la línea están los equipos de tu empresa.
0d06982b8a246a: Es la portada del portal de soporte. A la izquierda están las tareas de cuenta: activar productos, licencias, miembros y actualizaciones. Al centro, Create a Case abre un ticket de soporte con Palo Alto. No lo confundas con un caso de seguridad de Cortex.
6b62b0b11d6ae1: Es Cortex Gateway al entrar. El recuadro dice Available Tenants, dos: las instancias que este usuario puede abrir, una de XSIAM y otra de XDR. Haces clic en la que necesitas y entras a su consola.
5dde8dd87d06cb: Al pasar el mouse por una instancia aparece su ficha: si está activa, la región, el número de serie y la licencia. Sirve para ver esos datos sin entrar.
fdc197b02deefe: Al hacer clic en tu nombre, arriba a la derecha, salen dos cosas: cerrar sesión y elegir tema claro u oscuro.
3dd4610e42d480: El recuadro marca Permission Management, arriba a la derecha, al lado del nombre. Desde ahí se reparten los roles de cada usuario en las instancias.

## m4-l3
2014ae869fa491: Es un panel de inicio. El curso habla del panel de incidentes, pero la captura muestra Agent Management, el de los agentes. Hay 12: 11 conectados y 1 desconectado. También se ve qué sistema y qué versión tiene cada uno, y los equipos con más casos.
85668254b05973: Es el menú principal de XSIAM. Aprende qué hay en cada parte: casos e issues, investigación y respuesta, amenazas, postura, inventario, módulos y Marketplace. El texto del curso usa nombres más antiguos; guíate por los de la imagen.
967344f21819a9: El recuadro marca la estrella junto a Query Builder. Al hacer clic en ella, la página queda guardada en Favoritos, arriba en el menú.
6b340b7c8b69b2: Es el camino completo: Settings, abajo a la izquierda, luego Configurations y luego Security Settings. La flecha une los dos menús.
d28bf3f6c6343d: El recuadro es Session Expiration, cuánto dura la sesión. El ingreso vence a las 8 horas. El panel puede durar lo mismo o quedarse 7 días, útil si lo tienes en una pantalla fija del SOC.
d60e5416d4d97f: El recuadro es Allowed Sessions, desde dónde se puede entrar. Puedes limitarlo por dominio de correo o por rango de IP. Ojo: ambos vienen desactivados, así que de fábrica no hay restricción.
b8068c2dfbf5e9: El recuadro es User Expiration. Apaga el acceso de quien lleva mucho tiempo sin entrar. También viene desactivado. Diferencia clave: Session Expiration cierra la sesión; User Expiration desactiva al usuario.
e05738f22e8973: Es otro panel ya hecho, el de inventario. Muestra 88176 activos repartidos por clase, categoría, proveedor y región. A la izquierda está el menú completo de esta sección: Dashboard, Reports, Dashboard Manager, Report Templates y Widget Library.
0cb8d405e9a268: Es Dashboard Manager con el menú del clic derecho abierto. Set as default deja ese panel como el primero que ves al entrar. Ahí mismo está Save as report template, que lo convierte en plantilla de informe.
328ef0abda499f: La flecha muestra el camino para una plantilla desde cero: Report Templates y luego New Template. El párrafo de arriba explica la otra forma, que parte de un panel ya hecho.
e9636be0f883e6: Clic derecho sobre la plantilla y Generate Report: el informe se crea en ese momento. La columna Scheduling Policy dice Not Scheduled, o sea que ninguno sale solo. Para eso hay que editar la plantilla.
2c6f4295b75311: Es la biblioteca de widgets, las piezas con que se arma un panel. El recuadro marca Create an XQL widget, hecho con una consulta. La otra opción usa un script.
189c8be42f44ce: Arriba pones el nombre, que es obligatorio, y al medio la consulta. XQL Helper te da ejemplos si no sabes cómo escribirla. Preview la ejecuta para ver qué trae.
eb7c5099efd490: Ya hay resultados. En Table, Graph o Advanced eliges cómo se ven. Cuando te guste, Save widget. Fíjate en el aviso: se llegó al máximo de un millón de resultados, señal de que a la consulta le falta un filtro.
d3fe75247d3ba8: El widget Test-1-MA ya aparece en la lista de la izquierda, y a la derecha muestra sus datos. Arriba puedes alternar entre Mock Data, datos de ejemplo, y Real Data, los reales.
d719e7a625dd3c: El recuadro marca los iconos que aparecen al final de la fila cuando pasas el mouse: aislar el equipo, abrir Live Terminal, ver el activo y ver sus incidentes. Son atajos, sin clic derecho.
7055973e5f89af: Los carteles explican los iconos de arriba: la llave es para tokens y contraseñas, la hoja con flecha exporta a un archivo y las flechas en círculo actualizan. Los tres puntos sirven para elegir columnas.
16dc99cf729b92: Hay dos equipos marcados y un solo menú, que aplica la acción a ambos. El cartel avisa que las opciones cambian según lo que elegiste. Revisa bien la selección antes de actuar, sobre todo si vas a aislar.
8516086129e432: Explica los filtros. Arriba modificas la condición y la guardas. Las flechas del título ordenan. El icono negro en una columna indica que ahí hay un filtro activo: si te faltan equipos en la lista, mira eso primero.

## m4-l4
e178892ccfa9bb: Es el XSIAM Command Center. Se lee de izquierda a derecha: las fuentes generan 10 issues, que se juntan en 7 casos. Uno lo tomó la automatización y seis quedaron manuales. Abajo está el total abierto, 949, separado por gravedad.
03b11ce312ef67: Clic derecho sobre un panel que trae Palo Alto. Edit, Disable y Delete salen en gris: no se pueden usar en los predefinidos. Sí puedes usar Save as new, que hace una copia tuya editable. Esa diferencia suele preguntarse.
5ce23244a198ce: Las flechas siguen el camino: Report Templates, New Template y se abre el asistente de tres pasos: definir, armar y configurar. En el primero pones el nombre, el período de los datos y si partes de una plantilla hecha o en blanco.
d963d2ddae1564: Se eligió Generate Report y arriba a la derecha sale el aviso: se está generando y te avisarán cuando puedas descargarlo. Luego lo buscas en la página Reports, no en Report Templates.
484f426d24226c: Es la biblioteca de widgets. El recuadro marca Create custom widget, el botón con el signo más. Debajo están los widgets que ya trae Palo Alto.
02c286636534d8: Al empezar a escribir la consulta, Cortex te sugiere comandos en una lista y explica el que tienes marcado. Arriba está Translate to XQL, que ayuda a traducir consultas hechas en otro lenguaje.
cb87069aba4c68: La consulta termina con view graph y tipo gauge, por eso el resultado sale como un medidor con un solo número: 3815975. En Chart Editor, a la derecha, puedes cambiar el tipo de gráfico sin escribir. Luego guardas.
2eb9896fd07443: El widget guardado ya aparece primero en la lista, con su autor y la fecha. Desde aquí se puede usar en paneles e informes.
7bc9373370bf18: Los recuadros marcan las dos acciones. Export está en el clic derecho de una plantilla y saca el archivo. Import está arriba y lo carga. El archivo es JSON; sirve para copias de seguridad o para llevarla a otra instancia.

## m4-l5
8e6a10903b090c: Es una pirámide con los niveles de PCI DSS, la norma para quien maneja tarjetas. Arriba, nivel 1: más de 6 millones de transacciones al año, la revisión más exigente. Nivel 2, de 1 a 6 millones. Nivel 3, de 20 mil a 1 millón. Nivel 4, menos de 20 mil. La trampa: el número más bajo es el más estricto.

## m4-l6
5fc6b18ebb84fe: Son dos pantallas, una encima de la otra. Atrás, el portal de soporte, en la página Manage Users, donde se administran las cuentas. Adelante, Cortex Gateway, con las instancias disponibles y el botón de permisos.
e0b62546d70621: Es el Hub de Palo Alto. Funciona como una vitrina: arriba las aplicaciones que ya tienes y abajo las que puedes activar. La que importa aquí es Cloud Identity Engine, que se administra desde este sitio.
d59f70448c0aeb: Sigue las flechas de abajo hacia arriba. En la empresa, los controladores de dominio, DC, entregan sus datos a un agente CIE. Hay un agente por dominio. Los dos agentes suben a una sola instancia en la nube, y esa se los pasa a Cortex.
dbeaadb85e59d7: Es el emparejamiento. En Configurations, Integrations, Cloud Identity Engine ves la instancia conectada, KaunosDSS, en Europa. Edit abre una ventana donde eliges la instancia de una lista.
e613c16b4e1195: La tabla compara dos roles. Los dos asignan roles y ven todos los datos. La única diferencia es la primera columna: solo Account Admin puede activar una instancia nueva. Con eso respondes la pregunta.
037ecc8d41fd45: Es la página para crear un rol. Pones el nombre y, en cada función, eliges None, sin acceso; View, solo mirar; o View Edit, mirar y cambiar. Da lo mínimo que la persona necesite.
765657d7e1fdea: Es la página Users. La columna Endpoint Scope dice a qué equipos alcanza cada usuario; aquí, a todos. Al final de la fila están los iconos para editar o borrar. Recuerda: el rol dice qué puede hacer y el ámbito dice sobre qué equipos.

## m4-l7
01f8c0977285d0: Es el recorrido de una pregunta a Copilot. El recuadro marca la primera parte: tú escribes en lenguaje normal y Copilot lo recibe. Las imágenes que siguen avanzan por el mismo dibujo.
375045b156ab0d: Ahora el recuadro está en Copilot. Tiene dos caminos: traducir tu frase a una orden de API, que Cortex entiende, o buscar la respuesta en el Centro de ayuda.
75280c66abb8ec: La última parte es el sistema central de Cortex. Desde ahí puede hacer tres cosas: leer los datos guardados, actuar sobre los equipos en vivo o abrir un ticket de soporte. Por eso es más que un chat: también ejecuta acciones.
2b9c1319c9503a: Primer paso para activarlo: Settings, abajo a la izquierda, y luego Configurations. Los recuadros marcan los dos clics.
d926ce488e7ea3: Segundo paso: en General, eliges Server Settings. Arriba ya se ve el atajo de teclado de Copilot: Control, Shift y X.
827f345b92598b: Tercer paso: bajas hasta Cortex Copilot. Hay dos interruptores: el primero enciende Copilot y el segundo permite preguntar al Centro de ayuda. Debajo avisa que tus preguntas podrían procesarse fuera de tu región, dato importante si tu empresa lo prohíbe.
9a02fda7254a2a: El recuadro marca el botón Copilot, abajo a la izquierda, justo sobre Settings. Un párrafo del curso dice abajo a la derecha, pero la captura lo muestra a la izquierda.
3d0f2421832ca8: Así se ve abierto. Arriba está la barra donde escribes; si partes con una barra inclinada, te lleva a otra pantalla. Copilot se abre encima, así que no pierdes lo que estabas mirando.
9e1da5fedcc39d: Es donde se cambia el atajo. El recuadro marca el de Copilot: Control, Shift y una letra que tú eliges; aquí, la X. El de arriba, con la E, es otro: abre la ficha de un archivo o equipo.
1b6a9c5183bc39: El recuadro es el resumen del día: 165 incidentes nuevos, 11 fuentes de datos y 227 playbooks ejecutados. Lo azul se puede abrir. Abajo, 159 de los 165 incidentes se resolvieron solos.
dd3e4adef0f0f1: Son tres marcas. Arriba, la pregunta: qué son los indicadores de comportamiento. A la derecha, la opción Ask the Help Center. Abajo, la respuesta con enlaces a la documentación, para que puedas comprobarla.
51910e31ec1af2: Es el formulario para pedir ayuda a Palo Alto. Los asteriscos son obligatorios: describir el problema, dejar un teléfono y elegir el impacto, desde Low, una consulta menor, hasta Critical con riesgo para la vida o la operación.
3711cbc9b004b5: Es el mismo formulario más abajo. Como la categoría es Agent, eliges el equipo y Cortex adjunta solo su archivo de diagnóstico, llamado TSF. El texto aclara que el equipo tiene que estar conectado o desconectado; con otro estado no se puede.

## m4-l8
f8614dec40bd1a: Muestra cómo tu llave viaja segura hasta la nube. Uno, creas la tarea de importación. Dos, descargas la llave pública. Tres, con ella envuelves tu propia llave. Cuatro, la subes ya protegida. Lo importante: tu llave nunca viaja sin envolver.
7b9f04c47d18f9: Es Cortex Gateway con las licencias sin activar. El recuadro marca Activate en una de XSIAM. Ahí empieza el asistente. Más abajo están los tenants que ya existen.
fd0cd60fcf049b: Los recuadros marcan lo que se llena: nombre, subdominio y, en Advanced, BYOK, trae tu propia llave. Fíjate en que la opción recomendada es la otra, Default encryption. La nota amarilla avisa que el subdominio es público, así que no pongas datos delicados.
72148b2f74362d: A la derecha, en la terminal, se crea la llave con un solo comando de OpenSSL: 32 bytes al azar, guardados en un archivo. Luego marcas la casilla que dice que ya la tienes lista.
b6ef82d3e87f03: Son tres pasos de izquierda a derecha: descargar la llave que envuelve, envolver la tuya con el comando y subir el resultado. El recuadro dice Re-Download porque ya se bajó una vez, y debajo avisa cuándo vence.
90e72d23b77650: Las dos secciones están listas, con su aviso verde. Arriba, la llave de los datos, Data lake. Abajo, la de los demás servicios. Recuerda que son dos llaves y hay que repetir el proceso con cada una.
1ad38e15815fa7: Solo queda esperar: la activación está en curso y puede tardar cerca de una hora.

## m4-l9
df72313956fc67: Es la idea básica, como un árbol. El administrador entra al tenant principal y desde ahí maneja los tres secundarios, llamados child.
9e54ad2f0591fd: Es el modelo donde cada cliente paga lo suyo. Arriba, la empresa que da el servicio, el MSSP. Abajo, tres clientes, cada uno con su propia licencia. La barra del medio dice Manual Pairing: la unión se pide y se acepta a mano.
1ee90d7b729d1d: Es el modelo de licencia central. La empresa compra una sola bolsa, 7000 usuarios y 750 GB por día, y la reparte entre sus filiales. Si sumas las tres, da el total justo. Compárala con la anterior: allá cada uno tenía su licencia; aquí hay una para todos.
c2e15810504466: Primer paso: entrar a Cortex Gateway con Sign In, usando la cuenta del administrador del tenant principal.
cbf85c4577b44e: El recuadro grande es el tenant principal; se reconoce por la etiqueta Main Account. En sus tres puntos eliges Add Child Tenant. Arriba ves cuánto has repartido: por ahora, cero.
28723c0de43298: Son los datos del tenant nuevo: nombre, región, subdominio, y cuántos empleados y gigabytes le das de la bolsa. Lo que tiene asterisco es obligatorio.
c76a24587d6c1d: Es la sección Add-Ons, lo extra que compraste. Compute Unit y Forensics se reparten por cantidad. Host Insights y Attack Surface Management ya vienen marcados.
0140f677e889d5: Es el formulario completo: 100 empleados, 100 gigabytes y los extras. Abajo eliges el cifrado, en este caso el recomendado, y pulsas Activate.
416c88fc005df0: El tenant se está creando. Puede tardar cerca de una hora; no es un error.
92c973a796b84b: Activación lista. El primer enlace lleva al tenant nuevo. El segundo, a conectar fuentes de datos, que es lo que toca ahora.
97ac31e7c2fc59: De vuelta en Gateway, DemoTest ya cuelga del principal y las barras subieron a 10 por ciento. En los tres puntos puedes cambiar su cuota con Edit Tenant Allocations o borrarlo.
cb3c66b94b5af7: Empieza el otro modelo, donde el cliente ya tiene su licencia. Aquí no se crea nada, se une: en Tenant Management pulsas Pair Tenant, arriba a la derecha.
4389a4d92b5bed: En la ventana eliges el tenant de la lista y pulsas Pair. Solo salen los que tienes permiso de unir.
e57482b01385e3: El estado dice Pending: la solicitud salió, pero el cliente todavía no responde.
a7451838120044: Ahora estamos en la consola del cliente. En Notifications aparece la solicitud, con Approve para aceptar y Decline para rechazar. Nadie puede administrar tu tenant sin que lo apruebes.
c1167504b04a7a: De vuelta en el principal, el estado cambió a Paired. Ya están unidos. Las demás columnas dicen Unmanaged: todavía no le administras ninguna configuración.
3ce818343136a0: Aquí dice Declined. Puede ser que el cliente rechazó la solicitud, o que aceptó antes y después pidió separarse.

## m4-l10
af21496c1caa1f: Resume para qué sirve el tenant principal. Dos círculos, dos beneficios: visibilidad, ver lo que pasa en los secundarios, y seguridad, aplicarles configuraciones desde arriba.
093a1b32e90c88: Muestra la visibilidad. En el filtro Tenant Name eliges el secundario y la lista deja solo sus incidentes. El nombre del tenant también sale junto al ID.
41092926d6d9cd: Muestra la seguridad, vista desde el cliente. El cartel azul dice Read Only Mode: sus reglas las maneja otro. El botón para agregar está en gris y el clic derecho solo deja copiar o filtrar.
7d838368c64f44: El recuadro marca las cinco áreas que se pueden administrar: reglas BIOC, alertas destacadas, exclusiones, perfiles y listas. Todas dicen Unmanaged: el cliente sigue a cargo. Apréndete las cinco.
f927113b6da1de: Es la misma tabla, pero ahora cada área tiene el nombre de una configuración. Ya las administra el principal. Compárala con la anterior y verás el cambio.
350da4e445e64a: Estamos en el tenant secundario. Se crea un playbook llamado Child Tenant Print. Fíjate en el nombre, porque sale en la imagen que sigue.
534d46ab4eb571: Ahora, desde el principal, se abre una alerta del secundario. En Work Plan aparece ese mismo playbook y se puede ejecutar. O sea: lo creó uno y lo usa el otro.
1e55ff78f2b960: Tenant Navigator, abajo a la izquierda, te lleva al tenant secundario para trabajar dentro de él. La etiqueta Active Session indica en cuál estás. Úsalo cuando verlo desde arriba no te alcance.
b5a1328108b005: Son las dos vistas juntas. Atrás, el principal con el filtro puesto. Adelante, el secundario. Muestran los mismos incidentes y las mismas 56 alertas.
4876e62439e483: Hay dos formas de ver las alertas de un cliente. A la izquierda, el filtro Tenant Name. Al centro, arriba, el menú negro que cambia de tenant.
a06635e4090a77: Desde el principal se abrió una alerta del secundario y el botón Investigate está disponible. Ves el mismo detalle que vería el cliente.
a2795c2b447370: Es la cadena de causalidad de un equipo del cliente: de izquierda a derecha, qué proceso abrió a cuál. El cartel señala el botón que copia el enlace, útil para pegarlo en un ticket.
b7f89a25b87e67: Es un trabajo forense del cliente visto desde el principal. Las barras muestran el avance: verde, terminado; rojo, con error. Solo aparece si el cliente tiene la licencia de Forensics.
9fd22cc13251b9: Une causa y efecto. Abajo, el principal dejó las reglas BIOC en Unmanaged. Arriba, por eso el cliente sí tiene activo Add BIOC. Compárala con la imagen del cartel Read Only Mode.
5c39f1945cc461: Sigue la flecha. A la derecha, el cliente tiene conectada la fuente AlienVault. A la izquierda, el principal ve los indicadores de esa fuente dentro de la alerta.
84acc5d6800902: Es una consulta hecha desde el principal. Arriba eliges en qué tenants buscar. Si eliges varios, los resultados salen mezclados; por eso el segundo cartel te pide agregar la columna Tenant.
5d57eee339e288: Es el proceso en cuatro flechas: ver si hace falta administrar al cliente, revisar qué configuración conviene, crearla y aplicarla. Crear no basta: si no la aplicas, no hace nada.
b41f0e847dcc26: Es el paso de crear. El signo más, Create New, abre la ventana donde pones nombre y descripción. Este ejemplo es para las reglas BIOC.
0a84603e3114bf: Es la configuración por dentro. A la izquierda eliges BIOC Rules dentro de ella, no la de tu propio tenant. Luego, clic derecho en la regla y Disable para apagarla.
b204501125b930: Es lo mismo, para alertas destacadas. La configuración se llama VIP Endpoints y se entra por Alert Inclusions. En los tres puntos puedes borrarla, renombrarla o copiarla.
abd149c2665593: Es lo mismo, para exclusiones. La regla del ejemplo, Exclude Kiosk endpoints, deja de mostrar las alertas de los equipos de uso público.
cbd5249a3a5c94: Es lo mismo, para perfiles de prevención, en Endpoints y Policy Management. La de abajo, Specific Entity A, es para un solo cliente. El triángulo amarillo avisa que ese perfil tiene un riesgo.
820faf3e2988e2: Es lo mismo, para las listas. Block List bloquea archivos y Allow List los permite. Cada archivo se anota con su hash, su huella única.
52de2132451356: Es el paso de aplicar. En Tenant Management, clic derecho sobre el cliente y Edit Configurations. Arriba de esa opción está Request Unpairing, que pide separarlos: cuidado con confundirlas.
2aac285b588837: Son las cinco áreas en una ventana, todas en Unmanaged. Puedes administrar una y dejar las demás al cliente; no es todo o nada.
461630f55810a8: Al abrir un área aparecen las configuraciones creadas antes. El recuadro marca Unmanaged, que significa que el cliente la maneja solo. Para administrarla, eliges otra, como Global_BIOC_Config, y pulsas Update.

## m8-l1
2bf888243cf1b8: Es una consulta XQL en el editor, pero con errores: mira las marcas rojas y el botón Run apagado. Falta la barra vertical al inicio de la línea 2, antes de fields, y eso arruina lo que sigue. Y un detalle: el curso dice que XQL trabaja con XML; en realidad consulta los registros y eventos guardados en Cortex.
ba5277a0ff4950: Muestra para qué sirve XQL. Salen cuatro ramas: consultar fuentes de datos, correlacionar registros y alertas, guiar investigaciones y crear paneles. De las investigaciones salen reglas de detección, como las BIOC. Casi todo termina en dos cosas: responder mejor y buscar amenazas.
517417ebc5d8c5: Es el proceso en tres pasos. Primero, en Query Builder buscas una pista. Después, en Causality y Timeline ves qué tocó y cuándo. Por último, conviertes lo aprendido en una regla BIOC, para que la próxima vez avise sola.
c4c1aa404b6c8c: Es Query Builder, dentro de Investigation & Response. Las tarjetas de la izquierda son formularios listos: por equipo, red, identidad. La del recuadro, XQL, abre el editor para escribir tu propia consulta.
06205d9a54c1bb: Al escribir dataset igual y dos letras, el editor ya propone xdr_data. Arriba a la derecha, en Timeframe, eliges el período. Abajo, XQL Helper explica cada comando con ejemplos.
5c08e86dfb02c2: Es una consulta leída paso a paso. Dataset: de dónde salen los datos. Fields: qué columnas quiero. Filter: solo lo que viene de powershell. Dedup: sin repetidos. Limit: máximo 4 filas. Cada paso recibe lo que dejó el anterior.
d63478ec2588a0: Arriba se ejecuta ahora con Run, y el reloj la programa para después. En la ventana, la primera opción corre una sola vez y la segunda se repite. Ojo: el cartel dice que Run trabaja en segundo plano, pero la lección siguiente dice que es en primer plano.
6e2976ae1ba061: Es la tabla de resultados. Arriba eliges tabla, gráfico o avanzado, y el otro recuadro exporta. El recuadro del centro marca una celda: ahí se cruzan una columna, la gravedad, y una fila, un evento.
8a33f8e6a8f88e: Es una búsqueda de amenazas. Mira un mes de registros de Windows buscando consultas al directorio, LDAP, que pidan datos delicados, como contraseñas o cuentas de administrador. Las últimas líneas sacan el ruido. No la memorices; quédate con la idea: nadie dio una alerta, el analista salió a buscar.
42900881479edb: Aquí sí hay algo concreto que investigar: un archivo, identificado por su hash. La consulta pregunta dónde se ejecutó y salen 8 resultados en dos equipos Linux. Así sabes hasta dónde llegó.
d0eb0df458bda1: La consulta cuenta qué equipos piden nombres de dominio que no existen, y los muestra en un gráfico. Uno solo, el 192.168.1.20, hace casi el 99 por ciento. Eso es sospechoso: un programa malicioso suele probar muchos dominios falsos. Con Save to Widget Library lo guardas para tus paneles.
e65528c5ca9b94: Es una regla de correlación llamada Portable AnyDesk Detected. AnyDesk es un programa de control remoto. La consulta del centro define qué buscar y Real Time indica que revisa en el momento, no por horario. Cada vez que calce, avisa.
42ede9c96fb345: Son las reglas de parsing, que ordenan un registro crudo al llegar. A la izquierda, las reglas sacan del texto la hora, la IP o el mensaje. A la derecha hay registros de muestra para probarlas con Simulate antes de usarlas.
60b393d590c1e8: Es el resultado de esa prueba: los 10 registros ya procesados. Revisa aquí que los campos salgan bien antes de guardar la regla.

## m8-l2
452345c6c18f2e: Son las cinco etapas más usadas. Dataset dice dónde buscar, fields qué columnas ver, filter qué filas dejar, join une dos fuentes y sort ordena. En la imagen dice filters, pero al escribirlo es filter, sin la ese.
0bdf95e83e1930: Se lee desde adentro hacia afuera. Primero current_time da la hora actual. Después extract_time saca solo la hora. El resultado se guarda en un campo nuevo, timepart. Los colores ayudan: verde, la etapa; morado, las funciones.
030c6d145be91a: El operador in pregunta si el valor está en la lista. Aquí pasan los eventos cuyo puerto es 1024 o 9999. Ojo: es una lista de dos valores, no un rango; el 2000 no pasa.
b9dd9c0e4826b7: Es una consulta completa. Busca en xdr_data, deja solo powershell, muestra dos columnas, quita repetidos y corta en 4. Fíjate en que cada paso nuevo parte con la barra vertical.
7af1619bb29405: Es la misma consulta escrita en dos líneas, con varias etapas juntas. Funciona, pero cuesta leerla.
be21e09c9fbe91: Es igual, con más espacio entre líneas. El resultado no cambia, porque XQL ignora los saltos de línea.
55ec2b27b359aa: Ahora va una etapa por línea. Compárala con las dos anteriores: hace lo mismo, pero aquí se entiende de un vistazo. Escribe las tuyas así.
6a3513d949c6aa: Es un comentario de una línea. Parte con dos barras, y todo lo que sigue en esa línea no se ejecuta.
dc1816faeed015: Es un comentario de varias líneas. Se abre con barra y asterisco, y se cierra al revés, con asterisco y barra.
87eb12ec86181b: Son los dos juntos. En la primera línea, el comentario va después del código y no lo afecta. En el medio hay uno de dos líneas. Lo verde no se ejecuta; todo lo demás, sí.
dd8a9a64b512f4: Las dos líneas hacen lo mismo. Filter y el nombre del campo se pueden escribir en mayúsculas o minúsculas.
716aff6b39bf64: Estas dos no son iguales. Lo que cambia está entre comillas: exe en minúsculas y en mayúsculas. El texto entre comillas sí distingue. Esa es la trampa: los comandos no, los valores sí.
812cc4c7da0f0e: Es la solución a lo anterior. La primera línea, case_sensitive igual a false, apaga esa diferencia. Así POWERshell.EXE encuentra cualquier powershell, escrito como sea.
22e9e0ee821d57: El recuadro marca el editor, arriba. Aquí el período va escrito en la consulta, en la línea config timeframe. Abajo están los resultados.
523793374008a6: El recuadro marca los botones de tiempo: 24 horas, 7 días, 1 mes o Custom, para poner tus fechas. Compárala con la anterior: son dos formas de hacer lo mismo.
920e4cebcdaf1d: La flecha une la consulta con su resultado. Se pidió action_upload con el nombre up, y action_download con el nombre down, y esas son las columnas que aparecen. Las demás, como la hora, las agrega Cortex.
0379a8642ec1cd: El recuadro marca tres botones: el reloj para programar, Save as para guardar y Run para ejecutar ahora.
05bd447ccb730c: Es la pestaña Schema, el índice de lo que puedes consultar. Xdr_data tiene 976 campos, cada uno con su tipo y qué significa. Búscalos aquí cuando no sepas cómo se llama uno.
8d48aa643089e7: Arriba a la izquierda está el nombre que Cortex puso solo: XQL-QUERY-576. Si vas a reutilizar la consulta, cámbiaselo en Query Center por uno que diga algo.
6f570530c66e27: La línea 3 está en rojo porque dice fieldsx, con una equis de más. La marca te muestra dónde mirar, y Run queda apagado hasta corregir.
b5f046eafa0ebd: Son los colores del editor. Verde, las etapas, como filter. Celeste, los operadores, como in. Morado, las funciones, como coalesce, que toma el primer valor que no esté vacío. Si una palabra no toma color, quizás está mal escrita.
59e01aa608d357: Después de dataset igual, el editor abre la lista de los que existen. El círculo rojo es normal: la línea todavía está incompleta.
28a7d4f4c2b038: El recuadro marca Run. La consulta busca a alguien apagando o borrando los registros de la nube, algo típico de un atacante que esconde huellas. A la izquierda dice Valid BIOC: sirve para hacer una regla.
50d7ad718b46e4: El reloj abre New Scheduled Query. La primera opción corre una vez, en la fecha que elijas. La segunda se repite.
d1c2d304ddd17a: Al abrir Save as salen cuatro destinos: regla BIOC, regla de correlación, biblioteca de consultas y biblioteca de widgets. La misma consulta puede servir para cualquiera de ellos.
687c49dce133b6: Se repite el ejemplo de la flecha: lo que escribes en fields decide las columnas. Aquí hay 31586 resultados, con lo subido y lo bajado.

## m8-l3
fa60728b4a4e80: Es una consulta por etapas, separadas por la barra vertical. El texto dice que son cuatro, pero en la imagen hay cinco, porque también está fields. Además hay dos errores de escritura: dice field y event_sub-type; lo correcto es fields y event_sub_type.
ffad18ffa167b2: Dataset necesita un signo igual y un nombre. Es como decir: busca en esta carpeta.
300f2e7ffaa1d9: Filter necesita una condición que sea verdadera o falsa. Cada fila que la cumpla, pasa; las otras se descartan.
198c5a8cf185bb: Fields necesita una lista separada por comas. La palabra as cambia el nombre de la columna: event_sub_type se verá como SUBTYPE.
73c16fbb66d02b: Limit solo necesita un número: cuántas filas quieres como máximo.
fa88a7d2e8a3af: Son las dos cosas que ajusta config. A la izquierda, si distingue mayúsculas: true o false. A la derecha, el período: un número y una unidad, por ejemplo 24h.
cb5b2b3fcb1687: Busca powershell en las últimas 24 horas. Como no se desactivó case_sensitive, distingue mayúsculas: un PowerShell.exe escrito con mayúsculas no saldría.
1e9e1400724f65: Aquí el período va de una fecha a otra, con between y and. Recuerda lo que dice el texto: sola no funciona, le falta al menos otra etapa.
8fd32dbea56612: Es el interruptor general de mayúsculas, en Server Settings. Lee el aviso: cambia todas las consultas, menos las reglas BIOC. Esa excepción es un buen detalle para el examen.
86928ccb601ffc: Son las dos formas de dataset. Con el signo igual eliges uno. Con in y paréntesis eliges varios, separados por comas.
719dc115c8a469: Es la forma simple: una sola fuente, xdr_data.
e078501475a3f5: Es la forma con varias: busca en xdr_data y en onelookup a la vez.
8e0e5b21d27345: Es la fórmula de target, que guarda el resultado. Type dice si será dataset o lookup. Append decide si se agrega a lo que había, true, o lo reemplaza, false.
709711b918a0dd: Son tres pasos. Toma DL3, convierte CNT de texto a número y guarda todo como DL4. Sin la última línea verías el resultado, pero no quedaría guardado.
5309a45ed62974: Es la fórmula de fields. Lo que va entre corchetes es opcional. El guion quita columnas en vez de mostrarlas, y as les cambia el nombre.
5f4ad3b0a60b13: El asterisco significa todo lo que empiece así: trae todas las columnas action_process_image. Después agrega una más, con el nombre actProcess.
14067ea849bc5a: Hay dos etapas fields seguidas. La primera pide muchas columnas; la segunda, solo los dos hash, MD5 y SHA256. Vale lo último: verás esos dos.
19578edec24666: La fórmula de filter es corta: una condición que dé verdadero o falso.
c224373d6202a5: Arriba, un solo valor con el signo igual. Abajo, varios con in. La de abajo deja pasar powershell y también wscript, dos programas que usan mucho los atacantes.
f5a28a05241aaf: Es lo mismo que la línea con in, escrito a lo largo con or. Los dos funcionan; con muchos valores, in es más corto.
f58d01efbff301: Son tres filtros seguidos, y una fila tiene que cumplir los tres. Encadenar filtros equivale a unirlos con and.
31eb1dc2c4af5d: Esta consulta tiene un filtro, solo eventos de red, y dos columnas. La imagen siguiente muestra qué hace cada línea en la tabla.
36b2f781ed6f2a: Aquí se entiende de una vez. Filter, la flecha vertical, elige filas. Fields, la horizontal, elige columnas. Lo pintado, donde se cruzan, es lo que recibes.
5c22a3fab83321: Es la fórmula de alter: un nombre, el signo igual y un valor. Crea una columna nueva, o cambia una que ya existe.
2070c133fd1ca6: Alter saca el día del mes y lo guarda en timeDay. El asterisco mantiene todas las columnas, y se agrega la nueva. Al final quedan solo los días 1, 5 y 6.
5c8af632d9ae9d: Es la misma consulta de recién, ahora con comentarios en verde que explican cada paso. Léela junto con la anterior.
37f3c3e64a819f: Crea dos columnas con valores fijos, x igual a 1 e y igual a 2, y las muestra. No sirve para investigar, pero muestra que alter puede inventar columnas.
090716a1ac1695: Es el resultado: todas las filas tienen 1 y 2. Fíjate en que aparecen columnas que no pediste, como la hora y el fabricante; Cortex las agrega solo.
b4382446d064df: Es la fórmula de comp, que calcula por grupos. Se lee empezando por by: primero por qué agrupo, después qué calculo, por ejemplo sumar.
d8fea5ca1d7c07: A la izquierda, suma lo subido y lo bajado por proceso. A la derecha, cada proceso sale una sola vez, con su total. Así ves rápido cuál mueve demasiados datos.
691b70eba86d3d: Sigue las flechas. Hay seis filas. Se agrupan por ID: cuatro de S1 y dos de S2. Después se suma cada grupo: 240 y 50. Dos grupos, dos filas.
6dc31aa0c6e4c7: Son los mismos datos, agrupados por ID y por producto. Ahora hay cuatro grupos, así que salen cuatro filas. Hay un error en la imagen: en S2 con A55 dice 2, y debe decir 25.
fcb138b9e720ef: Son tres fórmulas. Limit, cuántas filas. Sort, en qué orden: asc de menor a mayor, desc de mayor a menor. Dedup, quitar repetidos; by asc o desc decide cuál de los repetidos se queda.
a1acd1aa4f8ccb: Se quitan los repetidos, se corta en 4 y se ordena al revés del abecedario: RPC, PROCESS, FILE. Verás FILE dos veces, y está bien: su subtipo es distinto.
7c87941b81ede9: Es view, que decide cómo se ve la tabla. Con column order igual a populated, las columnas con más datos van primero y las vacías, al final. Solo cambia la vista, no los datos.
8264db667c9218: Es getrole. Le das la columna de un usuario o equipo y te dice qué rol tiene, por ejemplo administrador. Así sabes si lo que investigas es importante.
5d1538add6ed87: Aquí hay un error de orden. Se crea timeDay, pero fields deja pasar solo dataUp, así que timeDay desaparece. Cuando filter lo busca, ya no existe; por eso está subrayado.
ce40642abafb12: Está corregida. Filter va antes que fields: primero usas timeDay y después lo sueltas. Compárala con la anterior: son las mismas líneas en otro orden.
ef3ab0b1a58685: Otro error de orden: config va en la segunda línea, y tiene que ser la primera. Por eso sale en rojo desde ahí.
a669c12e9ef17b: Está corregida: config primero y dataset después. El texto habla de mover alter y fields, pero lo que se movió en realidad es config.

## m8-l4
d43e128dd97b45: Es la forma de toda función. A la derecha, el nombre y, entre paréntesis, lo que le entregas. A la izquierda, dónde guardas lo que te devuelve. Los corchetes dicen que a veces no hay que entregarle nada.
fd85879760760e: Se lee desde adentro: current_time da la fecha y hora de ahora, extract_time saca solo el día, y eso queda en timeDay.
4c84e4b5785d4c: También va desde adentro: divide los bytes por 1024 para tener kilobytes, y round deja un número entero. El nombre dataUp sale a los dos lados: toma el valor viejo, lo calcula y lo reemplaza.
fb48b5f397a2a2: Len cuenta las letras. Aquí deja solo las consultas DNS con más de 100 caracteres. Un nombre tan largo es raro; puede ser alguien sacando datos escondidos por DNS.
f212e6d049e62a: Es la consulta completa: de dónde, qué columna y qué filtro. El anterior era solo la última línea.
6955406af409e0: En la línea 5, to_integer va con alter y funciona. En la línea 6 va con comp y da error, porque comp solo acepta funciones que resumen muchas filas en una, como sum o count. El texto habla de las líneas 3 y 4; en la imagen son la 5 y la 6.
249c8d5b05ee43: Las dos consultas son iguales, salvo lo marcado. Array_any pregunta si al menos uno es network. Array_all pregunta si lo son todos. Any, alguno; all, todos.
060ca8b63b086e: El recuadro marca windowcomp con count. Se diferencia de comp en algo clave: comp junta las filas y deja una por grupo; windowcomp mantiene todas y le agrega el cálculo a cada una.
a6f3d9c7f9e055: Los carteles muestran cómo leer una función en la documentación. Arg1 no tiene corchetes: es obligatorio. Arg2 sí los tiene: es opcional. Los puntos suspensivos dicen que puedes seguir agregando.
5d9ec41320faca: Es la misma fórmula, sin los carteles. Pruébate: uno obligatorio y todos los demás opcionales.
ccb607cf0c6282: Da error porque los paréntesis están vacíos, y arraycreate pide al menos un valor.
8cbe240031491d: Ahora sí funciona: tiene un valor, el 10, que es el mínimo.
b32247286bc3db: Con dos valores o con cinco también funciona. Eso era lo que significaban los puntos suspensivos.
f96abef841bd2c: Da error por mezclar. El 10 y el 20 van entre comillas: son texto. El 30 no las tiene: es número. Manda el primero, así que todos tenían que ser texto.
0f6da47e58345d: Es el error al revés. El primero es número, así que se esperaban números, y el 20 entre comillas es texto.
0322dcce079705: Aquí cada lista está bien por separado: una de textos, otra de números. El error sale al unirlas con arrayconcat, porque las dos tienen que ser del mismo tipo.
ff166ef0b9b00e: Pasa de bytes a kilobytes: divide por 1024 y redondea. Es la misma idea de antes, pero guardada en un campo nuevo, upKB.
ad1bb12d6e0f93: Arriba, concat une hello y world, y uppercase lo pasa a mayúsculas. Después len cuenta 11, porque el espacio también cuenta. Abajo ves las dos columnas que se crearon.
694fa4fa19802a: Es la fórmula de split, que corta un texto. Recibe el texto y, si quieres, el separador. Si no lo pones, corta por los espacios.
cd0de837fae614: Corta la dirección 192.168.1.20 en cada punto. Queda una lista de cuatro pedazos: 192, 168, 1 y 20.
7afa225ecaa255: Son las funciones que cambian el tipo de un dato. Todas empiezan con to, y el resto dice a qué lo cambian: to_integer a entero, to_string a texto, to_timestamp a fecha.
b32e00f1ba9958: Da error: compara el número 100 con 50 entre comillas, que es texto. A la vista parecen iguales, pero para XQL no lo son.
d286630a5d0ded: Es la solución: to_integer convierte el texto 50 en número y ahora sí se puede comparar.
ec72585f5fbf6d: True sin comillas es un valor lógico. True con comillas es una palabra. Por eso, al compararlos, la última línea muestra el error.
01db3dbc4167a8: Léela desde adentro: split corta la IP, arrayindex toma el primer pedazo, to_integer lo vuelve número y por fin se compara con 192. Sin to_integer estarías comparando texto.
eb4689a841ab4c: Arraycreate hace una lista con dos direcciones y array_length dice cuántas hay. En la tabla solo se ve la primera; haces clic en + 1 More para ver la otra.
c2a5ce69e0d4a8: Son las funciones para listas. Arraycreate crea, arrayconcat une, arrayindex toma una posición y arraydistinct quita repetidos. Al escribirlas van en minúsculas.
621b368d96dff9: Arrayindex pide dos cosas: la lista y la posición. Recuerda que se cuenta desde cero.
9d2b1d21b649be: La IP se cortó en cuatro. La posición 0 da 192 y la posición 3 da 20. Como se parte de cero, el cuarto pedazo es el 3. Es un error muy común en el examen.
89a7117a0dd32b: Son las funciones para JSON. Object_create crea un objeto, y las tres que empiezan con json_extract sacan datos de él. La próxima lección las ve en detalle.
f285cfda433486: Crea un objeto con user y pass. Luego la flecha, ax1 flecha user, entra al objeto y saca ese dato. Es una forma corta, en vez de escribir una función entera.
7d8d9432174516: Es el resultado. AX1 tiene el objeto completo y AX3 solo el usuario, Sar.
024c7653264983: Son las funciones que quedaban. El grupo claro trabaja con fechas. Afuera están if, para decidir, y regextract, para buscar un patrón. En los ejemplos del curso se usan como current_time y extract_time, no con los nombres de este cuadro.
c2af498946cdfa: Saca el día del mes de la fecha de hoy.
ba804f51f1ef69: If tiene tres partes: la pregunta, qué devolver si es cierto y qué devolver si no. Con val igual a 15 devuelve first; con 8, second.
42cd36ec964607: Es el resultado del patrón: encontró a4b y a5b. La consulta que lo produce está en la imagen siguiente.
171f5a75419b58: Busca una a, un dígito y una b en ese texto. Calzan a4b y a5b; aaa no tiene número, y ab9 y ab4 tienen otro orden. Aquí sale una sola barra antes de la d; la nota pide escribir dos.

## m8-l5
3217d526b2225e: Muestra las interfaces de red de los equipos, saltando los registros donde ese dato está vacío. Not equal null quiere decir que no esté vacío.
eee748b133c590: Arriba, Schema filtrado por tipo: 61 de los 821 campos son JSON. Abajo, uno abierto por dentro: la tarjeta de red, con su dirección MAC y su IP.
9126739fdccbbc: Crea un objeto JSON. Los valores van de a pares: user vale SAR y pass vale MER.
9fdf9f51d45316: Son dos pasos. Primero se convierte el campo a JSON. Después se saca un dato con su ruta: la primera interfaz, posición 0, y su segunda IP, posición 1. Si el equipo tiene una sola IP, queda vacío.
62669120c85d65: Es un ejemplo de JSON con carteles. LastName es un texto simple. Phones es una lista de objetos, cada uno con tipo y número. Children es una lista de nombres. Aprende las señales: corchetes, lista; llaves, objeto.
d1fe670a51decf: Son las cinco funciones de JSON. Elige según lo que busques: scalar para un valor suelto, array para una lista y json_extract a secas para un objeto. Las otras dos crean o convierten.
f38304fa52a8d0: Es la versión corta de lo mismo, con una flecha. Mira el final: sin nada es un valor, con corchetes es una lista y con llaves es un objeto.
1a65a1e74e4cf3: Es un mapa de rutas. El signo pesos es la raíz, y cada punto entra un nivel más. Para llegar al 40: pesos, B, D, posición 1, E. Síguelo con el dedo; este mismo ejemplo se usa en toda la lección.
3d44bad8bb43c1: Es el mismo mapa escrito de otra forma, con corchetes y comillas en vez de puntos. Los destinos no cambian.
305767e54a98a2: Las dos líneas sacan lo mismo. Arriba, la ruta con punto; abajo, con corchetes. Puedes usar la que prefieras.
528d2b464e9f03: Aquí se comprueba. Cada dato se pide de las dos formas y abajo salen parejas iguales: 10 y 10, 20 y 20, 40 y 40, 70 y 70.
a477cfd82cfc57: Saca tres valores sueltos con json_extract_scalar. Antes de ver la imagen siguiente, intenta adivinar cuáles son.
b4a0d85d2c3d03: Son 20, 40 y 70. Si no te dio, recuerda que D[1] es el segundo elemento y F[2] es el tercero.
df71904c4e1443: Los recuadros muestran de dónde salió cada uno: C vale 20, la segunda E vale 40 y el último de F vale 70.
7902f4284e5f78: Todo lo que saca json_extract_scalar llega como texto. Si vas a calcular, lo envuelves en to_integer, como aquí.
4b8c0071f1310e: Primero saca la lista F completa y después toma la posición 2. En la tabla, F1ARR muestra 50 y dos más; F1 muestra 70.
187e5e0430ff3d: El recuadro marca la lista que se sacó: 50, 60 y 70.
2db0adddd199c5: Aquí la lista tiene objetos adentro, así que son tres pasos: sacar la lista D, tomar el segundo objeto y sacar su E. El resultado es 40. La tabla muestra cada paso en una columna.
78dcae18a7d5d5: Va en dos pasos: primero saca el bloque B completo y después, desde B, busca el 40. La segunda ruta es más corta porque ya estás dentro de B.
86fd4363d4d547: Hace lo mismo en un solo paso, con la ruta completa desde la raíz. En la práctica se usa esta.
388d076f29d6f0: Los dos caminos dan 40.
c8b2a9eccfbe1a: El recuadro grande es el bloque B, que se sacó entero. El chico es el 40, al que se quería llegar.
64a2cb91d05df1: Es lo que no hay que hacer: usar json_extract a secas con D y F, que son listas. No da error, y ahí está la trampa.
8557aaf26b907c: Es el resultado. Parece una lista, pero es un solo texto, así que no puedes tomar sus elementos. Para listas usa json_extract_array.
33177c891228bd: Las flechas muestran que son iguales: root flecha A es lo mismo que la función entera. Fíjate en que el signo pesos y el punto desaparecen.
ee6408d29cd2d7: La primera línea usa la función; las demás, la flecha. Dan los mismos valores, con mucho menos que escribir.
c394fb05899b03: Los recuadros muestran los cuatro datos que se sacaron: 10, 20, 40 y 70.
cd3a877a154f18: Los corchetes vacíos al final, F[], traen la lista entera. Con un número, F[1], traen solo ese. Por eso F1 y F2 dan 60.
b668b628b35efc: El recuadro marca la lista F, la que se trajo con los corchetes vacíos.
e0e08c03e0fdd6: Arriba va en dos pasos: trae B con llaves y después entra a D. Abajo, directo. Las llaves se usan porque B es un objeto.
0521e9e9c81b9e: El recuadro marca B entero: eso es lo que traen las llaves.
7103e06e72a50e: Es la comprobación: los dos caminos dan 30. Esta vez es D[0], el primero; antes era D[1], que daba 40.
6be3f2d59ece24: Otra vez el bloque B. Para cerrar, quédate con tres finales: nada para un valor, corchetes para una lista, llaves para un objeto.

## m8-l6
f84f801706df71: Busca el tipo de la segunda respuesta DNS de cada registro. La posición 1 es la segunda, y el recuadro muestra que vale A. El filtro array_length mayor que 1 asegura que haya al menos dos.
6110438d06e887: Es la pestaña Schema, siempre con las mismas cinco columnas: dataset, nombre, tipo, si es lista y descripción.
cf1a537d4f8432: Es la misma tabla, con el filtro de la columna Type abierto a la derecha. Sirve para ver solo los campos de un tipo, por ejemplo los enum.
83456c7ecf8232: Los carteles marcan dos cosas: los siete tipos de datos que existen y la columna Is Array, que dice si un campo guarda una lista. Dfe_labels, por ejemplo, es texto, pero puede tener varios.
c3827b9c7b60e1: Son tres partes unidas con el signo más: un texto fijo, una función y un dato de un JSON. Se pueden juntar porque las tres terminan siendo texto.
aea85a9d0fadbb: Arriba, la fórmula de alter; abajo, el ejemplo. Puedes crear varias variables en una sola etapa, separadas por comas.
d810af4f8f8ec5: Son los seis tipos que alter puede crear: entero, decimal, texto, lógico, JSON y fecha. Falta enum, y es a propósito: solo sirve para comparar en filter.
3d58b27031f5d7: Cómo se escribe cada uno: 20 es entero, 30.5 decimal, hello va entre comillas porque es texto, y false va sin comillas porque es un valor lógico.
8e53724591b93d: Estos dos no se escriben a mano, se crean con una función: object_create para JSON y current_time para la fecha.
ca3f92ac600f31: Crea dos listas. Una sale de cortar la IP por los puntos; la otra se arma a mano con arraycreate.
7acae72a4bb707: La tabla muestra solo el primer valor de cada lista. Al hacer clic en + 3 More aparecen los otros; la flecha muestra los de la IP.
c2a644aec35f43: En filter puede haber una expresión a cada lado del signo igual. Primero se calculan las dos y después se comparan.
5bd7d7accb8464: Son tres ejemplos que siempre dan verdadero: 2 más 3 es 5, unir los textos 2 y 3 da 23 de las dos formas, y dos objetos iguales son iguales. Son solo para entender la idea.
b4d745e23cf1d9: Es un truco para probar una condición: la metes en if y guarda true o false en una columna, para que lo veas.
8234dcd977248c: Las dos líneas son iguales: puedes escribir ENUM.FILE o solo FILE. No lleva comillas, porque no es un texto, sino un valor de una lista fija.
5864e8d8c6bd70: Al escribir event_type igual, el editor muestra todos los valores posibles. Eliges uno y no tienes que memorizarlos.
6d0feebf472bb8: Es el mismo ejemplo de arriba, que el curso repite: con ENUM o sin ENUM, da igual.
b3136ccfe1bc60: También está repetida: la lista que se abre sola con los valores de event_type.
9717f537f5d9cb: Trae eventos de archivo, red o proceso, deja uno por subtipo, muestra dos columnas, ordena de mayor a menor y corta en 10.
6088d8c9e18f45: Es el resultado. Los grupos van al revés del abecedario: PROCESS, NETWORK, FILE. Ningún subtipo se repite, gracias a dedup.
17d6388965d415: Dentro de in también puedes escribir los valores con ENUM o sin él.
782333bf60c495: Son otras dos formas iguales: in con la lista, o repetir la comparación con or. La primera es más corta.

## m8-l7
14e9904bb86c26: Une dos textos con una función, concat.
6275eb77b8282c: Hace lo mismo con un operador, el signo más. Es más corto y más fácil de leer.
b9242eda767f27: Es la tabla de comparación. Igual y distinto sirven para cualquier tipo. Mayor y menor, solo para números. Todos devuelven verdadero o falso.
d7b5daff2628f7: Busca subidas de 1 mega o más. Pow de 1024 a la 2 es un mega, así no escribes el número largo. Ojo: la tercera línea repite filter, y debería decir fields.
1e91c48133d4c8: Son And y Or. And exige que se cumplan las dos condiciones; con Or basta una.
afdb71f7af22d8: Es la idea escrita en matemáticas: entre 1 y 10 megas. Así no se puede escribir en XQL; la imagen siguiente muestra cómo.
d99ca236685adc: El rango se arma con dos condiciones unidas por AND: mayor o igual a 1 mega, y menor o igual a 10. La cuarta línea tiene el mismo error de antes: donde dice filter debería decir fields.
67dcd0b6d78e98: Son los operadores de pertenencia. In pregunta si está en una lista. Incidr, si una IP versión 4 está en un rango. Incidr6, lo mismo para la versión 6. Con not adelante, todo se invierte.
3c53f919cbd2d3: Deja pasar los registros donde el proceso es powershell o wscript. Van entre comillas porque son textos.
afc374e35d6ee6: Con not in es al revés: salen todos los eventos, menos los de archivo, red y proceso.
6416349757cba5: Aquí in se usa con dataset para buscar en dos fuentes. Los nombres van sin comillas.
fd05059f9e9c05: Pregunta si el 10 está entre s1, s2 y s3. Como s1 vale 10, bool1 es verdadero. Muestra que la lista puede tener variables.
40c8b0060c3021: Deja solo las conexiones hacia direcciones de la red 192.1.1, de la 0 a la 255. Eso significa el 24 del final.
1e5ece7f064dd4: Prueba dos direcciones contra un rango muy chico: un 31 incluye solo dos, la .0 y la .1. Piensa el resultado antes de seguir.
c7af2128afa746: La .1 está dentro, true. La .2 queda fuera, false.
e1d4340a9e01f7: Son los operadores de texto. Contains busca un pedazo dentro de un texto o de una lista. El otro, el de la curvita con el igual, compara con un patrón.
ea38c74857bc7b: Busca psexec, una herramienta para ejecutar cosas en otros equipos. Antes pasa el nombre a minúsculas con lowercase, para no perderse un PsExec con mayúsculas.
49cdc2f2d9c6fd: Busca ef en la lista. Está dentro de def, así que da verdadero. Contains no necesita la palabra completa.
916b853b9aabca: El signo más une tres textos: XSIAM is fun. Los espacios van escritos dentro de las comillas; si no, quedaría todo pegado.
87864ff90f0417: Da error: el signo más solo une textos, no suma números. Para sumar se usa la función add.
11cc81f4c27bae: Arriba, el patrón; abajo, lo que encontró. Cualquier comienzo, la palabra Test, luego Dog o Cat, lo que sea, y al final punto exe. Todos los resultados calzan con Dog.

## m8-l8
e2b74b2cb84997: Los carteles muestran las partes. Arriba a la izquierda, los modos de vista. A la derecha, guardar como widget y los botones de siempre. Abajo a la izquierda, el panel de campos. La tabla es la vista normal.
edec4ab9e21775: Es el modo Table: una columna por cada dato.
3faa1cfcce7075: Es el modo Advanced con los mismos registros. Queda la hora en una columna y todo lo demás junto en otra, EVENT.
72d6d8371bdb9e: Es el modo Graph. Aquí, un gráfico circular con los procesos que más aparecen. Se ve de un vistazo que uno solo ocupa más de la mitad.
69ce7260a66e9a: Es la consulta del ejemplo. El recuadro marca fields, la que elige las columnas, aunque el texto diga filter. Un detalle: hay dos barras seguidas, al final de la primera línea y al inicio de la segunda; va una sola.
3e2393eea586e9: En modo Table, los recuadros marcan las columnas pedidas, más la hora. Las de la derecha, como _product, las agrega Cortex.
5b4dcf12d1db89: Es lo mismo en modo Advanced: solo _TIME y EVENT. Compara la primera fila con la imagen anterior; son los mismos datos.
5c7ae5af8e5473: Es lo que se copia en cada modo. Arriba, desde Advanced: cada valor lleva su nombre. Abajo, desde Table: solo los valores. Si lo vas a mandar a alguien, el primero se entiende mejor.
6e705b3ebc0edc: Es el menú de los tres puntos, pestaña Layout. En Log Format eliges cómo ver cada registro: RAW, JSON o TREE.
62768b4ed4995f: Es el formato de árbol: abres una fila y cada dato va en su propia línea. Evita moverte de lado cuando hay muchas columnas.
2555e2c86cf242: Es una fila abierta en JSON View, con llaves y comillas. Copy to clipboard la copia entera, útil para llevarla a otra herramienta.
589086e7c15fb7: Es la misma fila en Tree View: más limpia, sin llaves y con buscador arriba. Úsala para leer; la otra, para copiar.
65555359bc2cc2: Es el panel de campos. Escribes una letra y la lista se reduce. El símbolo dice el tipo: gato para número, T para texto, reloj para fecha. Al hacer clic en uno se abre su histograma.
ab8be0f40d6c61: Es la consulta del ejemplo: eventos de red con algo subido, de hace entre 12 y 11 meses. El nombre largo del proceso queda como process.
4cf467d5b1166b: Son 12170 resultados. Los recuadros unen el campo process del panel con su columna. Haz clic en el del panel para resumirla.
0b931afc1be517: Es el histograma: cada valor, cuántas veces aparece y qué porcentaje es. Svchost ocupa el 66 por ciento. Arriba dice Top 10: solo muestra los diez más repetidos, no todos.
eefb06bcd5b4b2: Es el editor de gráficos. En Main eliges el tipo y el título. En Data, qué va en cada eje: X para los nombres, Y para las cantidades. Los asteriscos son obligatorios.
b287bd036c6b80: Cuenta conexiones por país. La etapa nueva es iploc, que convierte una IP en su país. Después cuenta, ordena y deja los 15 primeros.
01f510cb1cb528: El resultado en un mapa: a mayor círculo, más conexiones. Como los datos son países, se entiende de inmediato.
49f91d75c043fa: Son los mismos datos en columnas. Estados Unidos, cerca de 200 mil, aplasta a los demás. Cada gráfico sirve para algo: este compara cantidades, el mapa muestra dónde.
b07aa3ac050bea: El recuadro marca Add to query. Escribe por ti la etapa view, con todo lo que configuraste en el editor.
1aea4ff0b92066: Mira la última etapa, view graph: dice que sea circular, con qué título y qué va en cada eje. Como ya está escrito, al ejecutar sale directo el gráfico.
7229214bc267b2: Es el resultado: los cinco procesos con más eventos y su cantidad.
63064b6f468ed4: Es otra forma de usar view: highlight, que pinta las palabras chrome y explorer en la columna process.
26d7f2ba80195e: Aquí se ven pintadas. Fíjate en que sigue siendo una tabla: highlight marca, no hace gráficos.

## m8-l9
9c1d37eb117a6e: Son las dos tablas que se van a unir. A la izquierda, los eventos con su equipo. A la derecha, una lista que explica cada tipo de evento. Cada una tiene la mitad de la historia; join las junta.
21932de3d26df9: Es la unión escrita. Entre paréntesis va la segunda tabla. As e le pone un apodo corto. Después viene la condición: el type de esa tabla tiene que ser igual al event_type de la primera.
39141bbff4b032: Es lo que se busca: cada evento con su equipo y ahora también con su descripción, que venía de la otra tabla.
d4270863002283: Son las cinco partes de join. Las que tienen corchetes son opcionales: el tipo y qué hacer si dos columnas se llaman igual. Las otras tres son obligatorias: la consulta, el apodo con as y la condición.
2084cd43e6d184: Es un join con las cinco partes puestas y el nombre de cada una al lado. Úsalo como plantilla.
45b0f5736eafe8: Aquí el apodo es rt. Por eso después se escribe rt.type: el campo type de la tabla rt.
7cf44bde9024d9: Es la misma línea; ahora fíjate en el final: rt.type igual a event_type. Esa es la condición que decide qué filas hacen pareja.
9d25ede6ac9dc6: Son los dos errores típicos. As is missing: te faltó el apodo. Expression is missing: te faltó la condición.
728de803877dcb: Es el join más corto posible, solo con lo obligatorio: consulta, apodo y condición. Como no dice el tipo, es inner.
f5055b210c0b16: Dentro del paréntesis cabe una consulta con varias etapas. Aquí filtra primero, dejando los tipos mayores que 4, y une menos datos.
cd03897bd7b857: Es la consulta completa: los eventos, la unión con su filtro adentro y, al final, dedup para dejar uno por tipo.
36f6cd07c380f4: Tiene todas las opciones. Type right conserva todo lo de la tabla derecha. Conflict strategy right dice que, si dos columnas se llaman igual, gana la de la derecha.
df8f2fd19b44dd: Sigue las flechas. Las etapas 1 a 3 forman el conjunto izquierdo. El paréntesis del join forma el derecho. Se unen en uno solo, y las etapas 5 y 6 trabajan sobre esa unión. Izquierdo es lo que ya tenías; derecho, lo que traes.
d385be4326a9c8: Es el producto cartesiano: cada elemento de A con cada uno de B. Tres por tres, nueve parejas.
2b1fba7c7738f1: Son las dos tablas de los ejemplos que vienen. El recuadro marca lo que tienen en común: 2 con B y 3 con C. Recuerda que a la izquierda hay 4 filas y a la derecha 3.
0b9d9b46016969: Es el producto cartesiano de esas tablas: 4 por 3, 12 filas. Cada recuadro repite la tabla derecha entera al lado de una fila de la izquierda.
63a9854742ee9b: Arriba, los dos círculos llenos: el cartesiano usa todo. Abajo, solo el centro: inner se queda con lo que coincide.
72d1ac2da2a4e4: Son los tres tipos con la condición true igual a true, que siempre se cumple. Por eso los tres dan lo mismo: todas las parejas, 12 filas. El tipo se nota recién cuando algo no coincide.
c3a7bfe289122f: Es inner con una condición que nunca se cumple. Como inner solo guarda coincidencias, el resultado queda vacío: cero filas.
7436f53e166dd7: Es inner con una condición real: que R1 sea igual a L1.
932b830a614ee2: Es el resultado: solo coinciden el 2 y el 3, así que quedan dos filas. El 1, el 4 y el 5 se pierden.
1d6b6f88931726: Es left con una condición que nunca se cumple. No hay coincidencias, pero left guarda toda la tabla izquierda: 4 filas.
1944e3741df6d4: Es left con la condición real.
f14a5a827f434a: La flecha 1 trae las dos filas que coinciden. La 2 agrega las que sobran a la izquierda, 4 y 5, con el lado derecho vacío. Total: 4 filas.
82383f617f9a43: Es right con una condición que nunca se cumple. Guarda toda la tabla derecha: 3 filas.
7eca70ad95fa5c: Es right con la condición real.
f2b0dc3ea87c5a: Es el espejo de left: las dos que coinciden más el 1 de la derecha, con el lado izquierdo vacío. Total: 3 filas. Para memorizar, con estas tablas: inner 2, left 4, right 3.

## m8-l10
e770e558b4e767: Es una regla de parsing. El primer bloque, INGEST, dice a qué registros se aplica, dónde guardarlos y, con no_hit igual a drop, qué botar. Las otras líneas sacan del texto el protocolo, la IP de origen y la de destino.
5d6ca0de498939: Es la página Parsing Rules. El recuadro marca las cuatro pestañas: las tuyas, las que vienen de fábrica, las dos juntas y Simulate, para probar.
73eae0084be708: Muestra el camino. Las reglas se guardan arriba, en la nube, y bajan a los Broker VM y XDR Collector de la empresa. Ahí se aplican, antes de que el registro suba.

## m8-l11
c6ed251a2d108d: Es la forma del comando call: el nombre de la consulta guardada, entre comillas, y después los parámetros si los tiene. El texto lo traduce como LLAMAR, pero en XQL se escribe call.
3a15ea99fb7916: Es solo la parte de los parámetros: nombre, igual, valor, y así uno tras otro.
5dab5409976788: Primer paso: en Query Center, pulsa New XQL Query, arriba a la derecha.
cfaba0876c8d40: Es la consulta que se va a guardar. Primero cuenta los eventos de cada equipo por día y después saca el promedio de 30 días. Por eso hay dos comp: uno cuenta y el otro promedia.
32b4073216ff10: Es la misma consulta ya pegada en el editor, con Save as abierto.
fb15154e66a0da: El recuadro marca Query to Library. BIOC Rule sale en gris: esta consulta no sirve para una regla de ese tipo.
925ac3cc2cf4ef: Le pones nombre, 30-Day Agent. Ese nombre exacto es el que vas a llamar después. Share with others permite que otros también la usen.
11c2aa71d58285: Es la segunda consulta. Cuenta los eventos de cada equipo por día, llama a la guardada para traer su promedio y los resta. Así ves qué equipo manda mucho más o mucho menos que lo normal.
e07e84663fd1b6: El recuadro marca la línea 12, donde está todo el truco: join con call dentro del paréntesis. Una línea reemplaza a las doce de la otra consulta.

## m8-l12
5cd61e03fb4bd6: El recuadro marca Investigation & Response en el menú. Por ahí se parte.
4bdfb6e808da86: Dentro de Query Builder, a la derecha, está Graph Search, al lado de XQL. La flecha muestra lo que se abre: una pantalla para explorar conexiones. Dice BETA, así que puede cambiar.
94e8ba7974c48b: Es la ventana para guardar la búsqueda. Solo el nombre es obligatorio. Share with others viene apagado: si no lo enciendes, la ves solo tú.
ef15a53dece7ee: Arriba se lee casi como una frase: busca máquinas virtuales expuestas a internet que tengan vulnerabilidades. Abajo, el dibujo: internet llega a la máquina docker, que tiene 50 hallazgos de gravedad alta. Se ve el camino que usaría un atacante.
a67d994e8dd902: Es la misma búsqueda en tabla: 20176 resultados. Cada fila es un camino, por eso docker se repite tantas veces: una por cada vulnerabilidad.
39dc65ffbe06a2: Al seleccionar un punto del dibujo, More Info abre una ficha con el proveedor, la región y cuándo se vio. View details muestra el resto.

## m9-l1
a006d805247efa: Es el perfil Restrictions de fábrica. Todo dice Disabled: no limita nada hasta que tú lo cambies. Controla desde dónde se puede ejecutar un archivo: carpetas, red, USB o discos.
6f63ee8bb95c5c: Es el perfil Exploit de fábrica. Casi todo dice Block: protege desde el primer día contra quien aprovecha fallas de un programa. Compáralo con el anterior, que venía apagado.
cab90e27a4071f: Es el perfil Agent Settings. No bloquea ataques, ajusta el agente: cuánto disco usa, 5000 megas, qué ve el usuario y cómo se actualiza.
1348095a9a073b: Es el perfil Malware. Bloquea ejecutables, macros de Office y ransomware. Fíjate en que PowerShell sale Disabled; el triángulo amarillo avisa que el perfil tiene algo que revisar.
936fc80ff0eb37: Es el perfil Exceptions, vacío de fábrica. Aquí van los permisos especiales. Cada excepción es un hueco en la protección, así que mientras menos, mejor.
95e07f53616b8f: Muestra la protección contra exploits. Alguien abre un archivo que no es ejecutable, como un documento, y Cortex mete su código en el programa que lo abre. Pone trampas en cuatro etapas: reconocimiento, memoria, ejecución de código y kernel. Basta con cortar una para frenar el ataque.
d82b13184b2504: Muestra la protección contra malware, cuatro controles en orden: procesos hijos, restricciones, listas con veredicto de WildFire y comportamiento. Puede frenarse en cualquiera. Ojo: el dibujo dice archivo no ejecutable, pero aquí se trata de archivos ejecutables, como explica el texto.
16474f21e4eb95: Es la casilla que permite al agente mandar sus propios registros, para revisar su estabilidad. Viene marcada. No son los datos de ataques, son los de su salud.
c93fc34459a12a: Es la lista de todos los equipos, en Inventory, Endpoints, All Endpoints. Muestra tipo, estado, sistema y versión del agente. Ojo: dice 13 de 18, porque hay un filtro puesto.
eaa9bc7f47075a: Al hacer clic en un equipo, se abre a la derecha su ficha, con cuatro secciones: el equipo, el agente, la red y la política.
8d3a73f9468eda: Es la ficha con Agent Details abierto. Mira Operational Status: dice Protected. Que un equipo esté conectado no significa que esté protegido; eso se comprueba aquí.
fb4d2eb6395ded: Pasas el mouse por un icono y te dice qué hace. Este abre los casos relacionados con el equipo. Con Control y clic, en otra pestaña.
f73d6dfa15f223: Es el menú del clic derecho. Tiene tres grupos: Endpoint Control, Security Operations y Endpoint Data. Las imágenes siguientes abren uno por uno.
0c26ac0ba17b5c: Es Endpoint Control: todo lo que administra el agente, como actualizarlo, cambiar el alias o desinstalarlo.
6da42b782f7c94: Es Security Operations: cuatro acciones para responder a un ataque. Traer archivos, buscar malware, abrir Live Terminal y aislar el equipo. Es el grupo que más usa un analista; apréndetelo.
04d990efad3d04: Es Endpoint Data: solo para mirar. Ves el activo, su riesgo, sus casos, su política y sus registros. Nada de esto cambia el equipo.
de80f1b95326b4: Hay dos equipos marcados, uno Windows y otro Linux, con un solo menú. Si la acción no sirve para uno, Cortex lo salta.
3dc53d43c77eef: Es Action Center, donde queda anotado todo lo que se hizo: cada acción y sobre qué equipo. Si lanzaste algo y quieres saber cómo va, es aquí.
6f0bdecef0d4ce: Es la lista de grupos. La columna Group Type dice si es Static, hecho a mano, o Dynamic, que se llena solo. Members Count dice cuántos equipos tiene.
618f3706a9e4ae: Es la ventana para crear un grupo, todavía vacía. El botón del recuadro está apagado porque falta el nombre, que es obligatorio.
1dc8ddf98bdec4: Aquí se marcaron dos equipos con la casilla. Con eso el botón cambió a Create Static Group. Marcar a mano es igual a estático.
6b33c1beebdcc4: Aquí, en vez de marcar, se puso un filtro: sistema Windows 11. El botón ahora dice Create Dynamic Group, y todo equipo nuevo con Windows 11 entrará solo. El texto dice grupo estático dinámico, pero es un error.
086b5d79f0e5e5: Es Agent Installations, los paquetes para instalar el agente. Uno dice Outdated: es una versión vieja; conviene crear otro.
29b9ec43d046f1: Es la ventana para crear el paquete. Nombre, plataforma y versión son obligatorios.
d47e388bbd9dcb: Es la misma ventana con dos listas abiertas. A la izquierda, las versiones. A la derecha, el tipo de paquete: uno normal, uno para actualizar desde el sistema antiguo, ESM, y dos para Kubernetes.
b951b84b3e8fb1: Clic derecho en un paquete para descargarlo. El msi es solo el instalador. El zip trae además las últimas firmas; es mejor si el equipo tiene mala conexión.
9e3aea256e0619: Es el mismo menú. Distingue Delete, que borra el paquete, de Hide this row, que solo lo esconde de la lista. Borrarlo puede impedir que se registren los agentes instalados con él.
e19a03a8184771: Es Delete Endpoint: saca el equipo de la lista de la consola. No es lo mismo que desinstalar.
0ba45dfbfce1b5: Es Uninstall Agent: quita el agente del equipo, que queda sin protección en el momento. Por eso avisa en rojo y pide marcar I agree. Compáralo con el anterior; es una confusión clásica.
83fac33234bf74: Es Assign Endpoint Tags. Le pones una etiqueta al equipo, por ejemplo contabilidad, y después la usas para armar grupos o políticas.
aaf8337b4a99c9: Es View Token. Muestra una clave que sirve en lugar de la contraseña del agente, y hasta cuándo vale.
ec2b730ff0d089: Es Retrieve Support File: pide al equipo un archivo con datos para diagnosticar. La nota avisa que para abrirlo necesitas una contraseña.
8554fecf1bbe4d: Es otra vez la lista de grupos, con el menú del clic derecho: ver sus equipos, editar, borrar, copiar o exportar.
e126d2a639eaf0: El recuadro marca la columna Group Type: dos dinámicos y uno estático.
15fed7d5909f54: Es un grupo dinámico: hay filtro, ninguna casilla marcada, y el botón dice Create Dynamic Group.
39049a7fddd4e9: Es un grupo estático: hay una casilla marcada y el botón dice Create Static Group. El botón siempre te dice cuál estás creando.

## m9-l2
19670b263507ac: Es el agente por capas. Arriba, lo que usa la persona: la consola y Cytool. En el medio, las protecciones y la comunicación con la nube. Abajo, los controladores de kernel, la parte más profunda del sistema. Fíjate en que la consola gráfica no existe para Linux; ahí solo está Cytool.
056ab823c6866c: Es la consola del agente en Windows. Se abre desde el icono junto al reloj. Los carteles marcan Events, las alertas; Scan, los análisis; y Check In Now, que lo obliga a comunicarse en ese momento. Los dos vistos verdes confirman que protege.
21e2ce7703ee6a: Es Cytool en la línea de comandos. Arriba, ver el estado no pide contraseña. Abajo, detener el agente sí. Esa es la regla: mirar es libre, cambiar pide clave.
eabd3535a067d7: Es la tabla de lo que manda el agente. Los issues salen de inmediato, porque son ataques. Los registros salen cada cierto tiempo, porque son vigilancia normal. Esa diferencia suele preguntarse.
8b179a96b3d2eb: El recuadro marca Use Default, Disabled: la actualización automática viene apagada.
c9bf84694dfd73: Al quitar la marca de Use Default se abre la lista, donde eliges Enabled para encenderla.
ab5b8ac4380c10: El recuadro es para las actualizaciones menores de contenido. Son chicas y llegan más seguido. Si apagas esto, solo recibes las grandes, y quedas más tiempo sin las últimas protecciones.
09eb4701d0946c: Es la casilla para que el agente mande sus registros. Viene encendida y se recomienda dejarla así.
593b773a3f8109: Primer paso para instalar: crear el paquete, con nombre, plataforma y versión, y pulsar Create.
6b2dddfd6d7a66: Segundo paso: clic derecho en el paquete y descargarlo. Msi es solo el instalador; zip incluye las últimas firmas.
2e44f23c8f4343: Tercer paso: ejecutarlo en el equipo. Es un asistente común de Windows: Next hasta terminar.
91c9f56ac9186f: El recuadro muestra el truco: si agregas una barra y un signo de pregunta después de una opción, Cytool te explica cómo se usa. Traps, que sale ahí, es el nombre antiguo de Cortex XDR.
dd9d4424a006f0: Son las opciones de Cytool. No hace falta saberlas todas. Quédate con runtime, iniciar o detener; checkin, comunicarse; log, registros; scan, analizar; e isolate, que libera un equipo aislado.
31b15282e8906e: Es el Registro de Windows. El agente guarda su configuración en la carpeta Cyvera, el nombre de la empresa que creó este producto.
0bf1a0c869a8a3: Son cuatro usos de persist, las bases de datos del agente: list muestra los nombres, print el contenido, export la saca a un archivo e import la carga.
906ead68e9c3ed: Es la salida de print sobre la base cloud_frontend: la versión del agente y las direcciones a las que se conecta. Sirve cuando un equipo no logra comunicarse.
f6f75b22dff9de: Es el registro trapsd.log, con una línea desarmada abajo. Primero la hora, luego el nivel, el equipo, el proceso, el componente y el mensaje. Con eso puedes leer cualquier línea.
1930b9f01d6b77: Son los niveles de detalle, del 1, solo lo fatal, al 8, todo. Viene en 6, Info. Cada nivel incluye los anteriores, y el 0 apaga el registro.
9056e402a11697: Es la página de problemas conocidos. Mírala antes de abrir un caso: si tu falla está ahí, a veces trae cómo evitarla.
861642ae8bd5aa: Es lo que trae por dentro un archivo de soporte: registros, red, servicios, hardware. Con eso Palo Alto puede revisar sin entrar al equipo.
3dda12a95d74c0: Es la forma desde la consola de Cortex. Pides Retrieve Support File y, cuando dice Completed Successfully, clic derecho y Download files. El equipo tiene que estar conectado.
78f1ef4a06f8d5: Es la forma desde el propio equipo, para cuando está desconectado. Al terminar, se abre la carpeta con el archivo zip.
a2769f45310e68: Es la tercera forma, con Cytool: cytool log collect. La última línea dice dónde quedó el archivo.
1c6f063ed4c544: El recuadro marca View Token, dentro de Endpoint Control. Sirve para dar acceso al agente sin entregar la contraseña.
740be0e1c3924d: Es el portal de soporte. Get Help, en el recuadro, abre un caso nuevo con Palo Alto.

## m9-l3
1a6c71620c5834: Son las secciones del perfil Malware en Windows, Mac y Linux. Windows tiene muchas más. Fíjate en lo propio de cada uno: macros de Office y UAC en Windows, archivos DMG en Mac, contenedores y ELF en Linux.
6d0f5a1313bf6e: Las flechas unen la configuración con el issue. El modo Block del perfil aparece como Blocked en la columna Action. El nombre del módulo aparece en la columna Name. Así, al ver un issue, sabes qué módulo lo creó.
0075b5efaae4a8: Es el mapa de toda la lección. A la izquierda, antes de ejecutar: se revisa el proceso hijo, las restricciones, WildFire y el análisis local, y se bloquea. A la derecha, cuando ya corre: se vigilan red, ransomware y comportamiento, y se detiene. Antes es Block; después es Stop.
3482b6db0b9d62: Es la forma rápida de permitir un archivo. Clic derecho en el issue, Manage Issue y Add initiator SHA256 to Allow List. Vale para todos los equipos, así que úsalo solo si estás seguro.
becf75b4b081f2: Es la forma más fina. Creas una regla para un solo módulo, una carpeta y un perfil. Aquí, la carpeta CustomApp queda libre solo de Behavioral Threat Protection. Los demás módulos la siguen vigilando.
a1ee9287fbd8ec: Se lee de arriba hacia abajo, en orden de prioridad. Si un paso decide, los demás no se miran. Primero la ruta permitida, luego lo que dijo el administrador, las firmas, WildFire, y al final el análisis local. El orden es pregunta de examen.
bf2b724c08f0be: Es WildFire por dentro. Un archivo desconocido pasa por cuatro análisis: estático, sin abrirlo; dinámico, ejecutándolo en un ambiente aislado; heurístico; y en una máquina real, para el malware que se esconde cuando nota que es virtual. Abajo, el agente consulta el resultado.
cacecd1bbfb667: Muestra cuándo actúa el análisis local: cuando no hay conexión con WildFire, o cuando WildFire no conoce el archivo. Es el plan B, y su respuesta es temporal.
7933ef3c152a83: Sigue el archivo desde la izquierda. Se calcula su hash y se busca en la memoria local. Si está, se decide al instante. Si no, se pregunta a WildFire, y si tampoco sabe, al análisis local. Abajo salen los finales: permitir, bloquear o cuarentena.
2ee85697ff5232: Es la misma lista de antes. En rojo están los tres pasos que miran la firma: la de confianza, la no confiable y la conocida. Fíjate en que la no confiable se revisa antes que WildFire, y la conocida después.
20f749baa47874: El cartel marca Action Mode, la acción principal. Las opciones de abajo dependen de ella: si la apagas, no se revisa nada.
f0e04b4f0032ad: El cartel marca la cuarentena. Está en Disabled, que es como viene. Bloquear y poner en cuarentena no es lo mismo: lo primero impide que corra; lo segundo, además, lo mueve a otro lugar.
ed3ce9d06a9241: El cartel marca qué hacer si WildFire no conoce el archivo: Run Local Analysis. Déjalo así; si no, un archivo nuevo quedaría sin revisar.
1fb9946bc4928d: Es la casilla general que permite a WildFire decir que un archivo es benigno, pero con poca certeza. Afecta a todos los equipos. El aviso dice que apagarla puede tardar hasta una semana en llegar a los agentes que ya están.
44c611abf6d399: Son las opciones que faltaban: qué hacer con un benigno de baja confianza, si se suben archivos desconocidos, si el grayware cuenta como malware, y las listas permitidas. Los carteles están un poco corridos; guíate por el nombre de cada opción.
5a29a9bc8ae9fb: Son las piezas de BTP. Abajo, el kernel registra lo que hacen los procesos. BTP lo compara con sus reglas, que llegan en las actualizaciones de contenido. Si algo calza, manda una alerta a Cortex.
80bb8afdcc86b2: Es un ataque minuto a minuto. El proceso A crea un archivo y luego a B; B toca el registro y abre PowerShell; PowerShell se conecta afuera. Cada paso por separado parece normal. Juntos forman el ataque, y eso es lo que BTP ve.
e4d9ab9c108924: Son acciones que por sí solas no prueban nada: iniciar con el equipo, usar CMD, conectarse al puerto 443. Cualquier programa las hace. BTP sospecha cuando se juntan varias.
a3221d52aa5d06: Es la configuración de BTP: la acción, la cuarentena, los controladores vulnerables y la lista permitida. Lee la última línea: lo que esté permitido no se detiene, pero igual genera un issue.
92e1aff39aa30c: Es el motor que mira los paquetes de red. Tiene una sola opción, y de fábrica viene en Block.
39a2a2d7616465: Es un ejemplo de lo que detecta: un programa que usaba la página Pastebin para recibir órdenes. Dice Prevented, Blocked. Abajo ves el módulo, la IP y el puerto.
5655cfa681b621: Es el aviso que ve la persona en su equipo. Los recuadros muestran quién lo detuvo y por qué. Sale Chrome porque la conexión pasó por ahí; no quiere decir que Chrome sea malo.
f5f0e2982e1da0: Es la revisión de macros en Word y Excel. Son casi las mismas opciones que para los ejecutables, más una: revisar archivos en carpetas de red.
b6a8991534d02c: Es el ataque que frena el módulo de procesos hijos. Un Word con una macro abre PowerShell, y PowerShell baja e instala malware. Un Word no tiene por qué abrir PowerShell: se corta ahí.
c2d95908bcfb38: Es para permitir una excepción. Llenas tres datos: el proceso que abre, el que es abierto y con qué parámetros. Mientras más exacto, más seguro.
0c16680e7ecfb9: Son los archivos señuelo, la trampa contra el ransomware. Unos empiezan con signos de exclamación y otros con zetas, para quedar primeros y últimos en la carpeta. El ransomware los toca primero y queda descubierto.
d1030900c4e218: Es la protección contra ransomware. En modo Aggressive hay más señuelos, pero el aviso dice que pueden afectar a algunos programas y que la gente podría verlos. De fábrica viene en Normal.
1822eeb9d1b569: Es la protección contra Mimikatz, la herramienta más conocida para robar contraseñas de la memoria. Solo se enciende o se apaga. Recuerda la nota: al bloquear no genera ningún issue.
e50cad26bab2d2: Cuando hay una cadena maliciosa que viene de afuera, corta la conexión y bloquea esa IP. Abajo puedes anotar direcciones que nunca se deban bloquear.
cf4ac3c61969ca: Es la protección contra webshells, archivos que un atacante deja en un servidor web para controlarlo. De fábrica: bloquea y pone en cuarentena.
33592f0194a94d: Es la protección contra el robo de credenciales. También viene bloqueando. No la confundas con la de Mimikatz: esta vigila cualquier proceso que busque contraseñas.
6f9d97a5be47d1: Es contra malware bancario. Además de bloquear y poner en cuarentena, protege las billeteras de criptomonedas con Crypto Wallet Protection.
ca04b79e57e322: Es contra quienes usan tu equipo para minar criptomonedas. Aquí está en Report, y por eso sale el aviso amarillo: en ese modo avisa, pero no frena.
7128351bb5a80f: Es contra código malicioso que vive solo en la memoria, sin archivo. Tiene dos extras: procesos de 32 bits y detección con inteligencia artificial.
62a0458b3ee933: Es la protección de IIS, el servidor web de Windows. Solo tiene la acción y la cuarentena, las dos activas.
f9f9d340550087: Es el orden de revisión durante un escaneo. Lo gris no se usa: ni restricciones, ni procesos hijos, ni análisis local. Es lógico: el archivo no se está ejecutando, solo se está mirando.
b767f5a4cb6f0f: Es un issue que viene de un escaneo. Dice Detected y no Blocked, porque no había nada corriendo. Y la columna Initiated By está vacía, porque nadie lo abrió. Con esas dos pistas lo reconoces.
8df0a8d0e21d4b: El recuadro marca si el usuario puede escanear por su cuenta. De fábrica sí puede.
47d26adc8c0d08: El recuadro marca el escaneo periódico. Aquí está encendido, pero de fábrica viene apagado.
24e15d0a71d736: Eliges cada semana o cada mes, con día y hora. En el ejemplo, los domingos a medianoche.
214139c875812d: El recuadro marca los USB y otros medios extraíbles. De fábrica no se escanean.
a2d877d389131f: El recuadro marca las carpetas que se saltan. Si quieres la carpeta completa, la ruta tiene que terminar en barra y asterisco.
be10a1883fc403: Así escanea un usuario: clic derecho en la carpeta y Scan with Cortex XDR.
51dc18ec04c171: Es el avance en la consola del agente, pestaña Scan: cuándo empezó, cuánto lleva y cuántos archivos. Aquí espera la respuesta de WildFire. Abort lo detiene.
c4e048589adbe6: Es el perfil para iPhone. URL Filtering bloquea enlaces maliciosos. La nota explica que, en mensajes de texto, manda el mensaje a la carpeta de no deseados.
875b6b82079385: Permite al usuario reportar una llamada o un mensaje como spam. Viene encendido.
e6ad84300c9922: Bloquea llamadas y mensajes de números conocidos por hacer spam. Compáralo con el anterior: ese reporta, este bloquea.
58defe9f01c31e: Es la protección en el navegador Safari. Ojo: obligar a usarla viene apagado, y el dueño del teléfono tiene que dar permiso.
5871516c4048f8: Es el módulo de red para iPhone. Puedes bloquear por aplicación o por IP. Lee los requisitos: el equipo tiene que ser supervisado, estar configurado con MDM y tener la versión 8.4 o superior.

## m9-l4
87767a9c54c82d: Son dos ataques distintos, uno a Internet Explorer y otro a Adobe Reader. Los recuadros muestran que usan las mismas dos primeras técnicas. Esa es la idea de la lección: cambian los ataques, se repiten las técnicas.
17eafe485b705b: Cada año aparecen miles de exploits, pero de cero a una técnica nueva. Por eso Cortex bloquea técnicas y no ataques: son pocas y cambian poco.
367f0042d0fa18: Es un equipo sin Cortex. Los círculos son defensas, y los espacios son sus fallas. La línea roja pasa por las tres: llena la memoria, evita DEP y usa una función del sistema. Al salir, el malware ya puede robar.
dd99786dad71d7: Es el mismo ataque con Cortex. Los anillos verdes, los EPM, tapan los huecos. La línea roja choca en el primero y no pasa nada más.
b133bdffcc2610: Aquí el atacante logró pasar el primer anillo, pero choca en el segundo. Necesita que le resulten todas las técnicas; a Cortex le basta con frenar una.
e39b89cb2f9f0e: Ahora hay tres ataques, con Flash incluido. Los recuadros marcan lo repetido. Flash usa otras dos técnicas al principio, pero termina igual que los demás.
77fc1218a39c8a: Es la misma tabla, con la defensa al lado de cada técnica. Heap Spray se frena con Memory Limit Heap Spray Check; ROP, con ROP Mitigation; las funciones del sistema, con DLL Security.
a60fc25ee03a31: Son dos caminos al mismo lugar. Arriba, el atacante entra por un programa y necesita una cadena de técnicas para llegar al kernel. Abajo, ataca el kernel directo. Este último es más difícil de detectar.
a9efd8f575afed: Son las tres capas de un computador. Abajo, el hardware. Al medio, el sistema operativo, el único que lo maneja. Arriba, los programas, separados entre sí.
0eee9d39fc6837: Es la memoria de un programa. Arriba, el stack, con datos de cada función; abajo, el código. El stack crece hacia abajo y el heap hacia arriba, y comparten el espacio verde del medio.
7cb2ea07539583: Es un desbordamiento. El nombre del autor es más largo que su casilla, y lo que sobra, los cincos, cae en la casilla de al lado, la que dice dónde sigue el programa.
c6b87abbb8ec8c: Es lo que pasa después. La casilla debía decir 12345678, pero quedó con cincos, y en esa dirección espera el código del atacante. El programa salta ahí creyendo que es lo normal.
4253d6a85dd893: Es la defensa. Entre las dos casillas se pone un testigo, la C. Si los datos se desbordan, lo pisan primero, el sistema lo nota y se detiene. Se llama stack canary, por los canarios que avisaban del gas en las minas.
89900f17d1c637: Es un tobogán. El atacante llena la memoria de instrucciones que no hacen nada y al final pone su código. Caiga donde caiga, se desliza hasta el final. Así no necesita puntería.
677817558409ef: Es cómo se ve en la memoria de verdad: puros 90, uno tras otro. El 90 es la instrucción de no hacer nada. Si ves una pared de 90, sospecha.
7513168324c789: Es heap spray: en vez de un tobogán, el atacante pone muchos. Mientras más memoria ocupa, más fácil es caer en uno.
5d57a67124f4b8: Es DEP. Marca la zona de datos como no ejecutable. El código del atacante está ahí, pero no puede correr; por eso el último paso sale tachado.
a8322c7edddcf6: Es ROP, la respuesta del atacante a DEP. En vez de traer su código, usa pedacitos del que ya existe. A la izquierda, la lista de direcciones; a la derecha, los pedazos. Cada uno termina en RET, que salta al siguiente.
840c4d08604b03: Es ASLR, la defensa contra ROP. En cada reinicio, las piezas cambian de lugar. El atacante necesita direcciones exactas, y las que tenía ya no sirven.
4583c5c198e488: Es la tabla para memorizar: cada ataque con su defensa. Heap Spray, JIT Spray y ROP son fáciles, porque la defensa lleva casi el mismo nombre. Apréndete las otras dos: funciones del sistema con DLL Security, y evitar DEP con UASLR.
d1319e7e42a2d2: El recuadro marca el inicio: alguien abre un documento infectado, el sistema abre el programa y Cortex mete sus protecciones en ese momento.
ebd8366442ff8a: El recuadro marca que ahora corren dos cosas juntas: las tareas del programa y la de Cortex, que vigila desde adentro.
dd2c9a22dff972: El recuadro marca el final: se intenta la técnica, se bloquea, se cierra el programa y el agente informa y guarda una copia de la memoria para investigar.
0923a4f314feae: Es el resumen del perfil Exploit: cada sección, contra qué protege y un ejemplo. La última es para los programas propios de tu empresa.
8f5233af165f4f: Los puntos rojos a la izquierda avisan qué secciones están sin completar. A la derecha se ve por qué: Please select an option. Mientras queden puntos rojos, no se puede guardar.
9e47444c7d9023: El recuadro marca Use Default sin marcar. Como se eligió Report en vez de Block, sale el aviso de riesgo.
66db89d518a898: Son los tres modos: Block detiene y avisa, Report solo avisa y Disabled no hace nada. La diferencia entre los dos primeros es clásica de examen.
84571c117620e6: El recuadro marca la descripción de la sección. Léela: dice qué protege. La lista de programas no la eliges tú, viene fija.
9e06d99c543134: El enlace documentation lleva a la lista completa de programas protegidos. Abajo se ve la de navegadores: Chrome, Firefox, Edge, Safari y Opera.
0aa5ec1d8217d7: Es la sección de navegadores: protege de páginas maliciosas.
4ab0e9f7e9323f: Es la sección de programas conocidos, como Excel, Word o CMD.
042ce1b48c65b2: Es la sección del sistema operativo. Evita que un atacante consiga más permisos de los que tiene.
a0830257d25d1b: Es la sección de exploits lógicos. Aquí puedes prohibir que un programa cargue cierta DLL. En el ejemplo, example.exe no puede cargar example.dll.
6d2d9d60cc6d20: Aquí agregas tus propios programas. Viene apagada, así que son dos pasos: ponerla en Block y anotar los nombres. En el ejemplo, putty.exe.
52df8a30445fad: Son las propiedades de cyvrtrap.dll, la pieza que Cortex mete en los programas para protegerlos. Si la ves en System32, es legítima.
a5e85e1356e470: Es Process Explorer mirando Chrome por dentro. En amarillo, las tres DLL de Cortex. Que estén ahí prueba que Chrome está protegido.
70fbe71b817679: Son dos comandos. Cytool enum muestra qué procesos están protegidos, solo con número. Cytool policy query, con el nombre, muestra qué defensas tiene: terminado en 1, encendida; en 0, apagada.
fccb9f47e3f9f7: Muestra los controladores de Cortex en el kernel. Lo que importa es que State diga Running en los cuatro.
e1ea962ada6c99: Es la forma corta de revisar lo mismo, con Cytool. Todos tienen que decir Running.
d2a0f279b4ac2a: Es donde se crea una excepción: Exceptions Configuration, Disable Prevention Rules y Add Rule. Las dos que aparecen ya existían.
f7a03498aaf47d: Es la excepción por dentro: plataforma, a qué archivo, qué módulo apagar y dónde aplica. Abajo tienes que marcar I understand the risk. Estás abriendo un hueco, así que apaga un solo módulo y en el menor alcance posible.
8299f1b881db48: Es otra cosa: una exclusión de issues. Filtras por campo y valor, y ves cuáles calzan. Revisa esa lista antes de seguir.
2844188e0d0203: Último paso: Create. No confundas las dos: la excepción apaga una protección; la exclusión solo oculta issues, y el equipo sigue protegido igual.

## m9-l5
b37df237437511: Es el menú de políticas, en tres bloques. Prevention protege contra malware y exploits. Extensions controla USB, Bluetooth, firewall y cifrado. Settings sirve para agregar tipos de dispositivo propios.
050ebf804060ca: Es el bloque Prevention de cerca. Profiles dice cómo proteger. Policy Rules dice a qué equipos. Global Exceptions son excepciones para todos, sin necesidad de una regla.
bcac74d75d0230: Es la lista de perfiles. Summary resume lo que hace cada uno, y Usage Count dice en cuántas reglas se usa. Si ese número no es cero, el perfil no se puede borrar.
2f6d84f9848cbf: Para crear un perfil eliges primero el sistema y después el tipo. La flecha muestra lo que se abre. El nombre es obligatorio.
027ff46ec55d95: Es cómo traer un perfil que ya tenías: Add Profile, Import from File y arrastras el archivo.
960d928eb1bc8f: Es lo contrario: clic derecho en el perfil y Export Profile. En ese mismo menú puedes copiarlo con Save As New o crear una regla con él.
05c3bc0e73e134: Es el control de dispositivos. Todo viene en Allow, permitido. Al poner Print Jobs en Custom, se abre la ventana donde eliges qué impresiones bloquear: en la red de la empresa, fuera de ella, locales o a un archivo.
1e5ed1a5a3acbd: Es la tabla de infracciones. Show more abre el detalle en formato JSON. Aquí se ve el nombre de la impresora.
1536f7be575177: Con clic derecho en una infracción puedes permitir ese dispositivo. Hay tres formas: para siempre, por un tiempo o solo en un perfil.
f3020a0a0dc83a: Aquí anotas la excepción permanente. Tipo y fabricante son obligatorios. Producto y número de serie son opcionales, pero mientras más llenes, más exacta queda.
66e08df445da0d: Paso uno. Los recuadros marcan el camino: Policy Management, Profiles y Add Profile. Ojo: es el Profiles de Extensions, no el de Prevention.
a5bfb1e48205dd: Paso dos: Windows y Device Configuration. Fíjate en los otros tipos de esta parte: excepciones, firewall, cifrado de disco y vigilancia de archivos.
1672ea46c5e6be: Paso tres: en Bluetooth Devices eliges Custom. Block bloquearía todo, hasta los audífonos. Custom te deja elegir.
25115cef91060d: Paso cuatro: marcas lo que quieres bloquear. A la izquierda, las clases; a la derecha, el detalle. Aquí se bloquean solo computadores. Lee el título: lo marcado se bloquea, no se permite.
e746e38f4ebb5f: Paso cinco: revisas el resumen y haces clic en Create. El perfil existe, pero todavía no hace nada; falta ponerlo en una regla.
00e3aa1f0d8168: Los recuadros marcan las tres partes de una regla: el nombre, a qué equipos va y qué perfiles usa.
f76eba416a4145: El recuadro marca el orden. Se lee de arriba hacia abajo y gana la primera que calza; las demás no se miran. Las flechitas sirven para moverlas.
54a75f9d4ea45a: El recuadro marca las reglas que vienen de fábrica. Su Target es Any, cualquiera, y siempre van al final. Atrapan a los equipos que no calzaron con ninguna otra.
69437a9e95d2b9: Paso uno de una regla: nombre, plataforma y un perfil de cada tipo. Si no quieres cambiar alguno, déjalo en Default.
d33bd1d49e9730: Paso dos: a qué equipos. Puedes marcarlos a mano o usar filtros. Para muchos equipos, conviene filtrar por grupo.
9c830eeec7a016: Paso tres: revisas y haces clic en Done. Todavía no queda guardada.
1180af41307987: Este es el paso que se olvida. Abajo dice Unsaved policy changes. Ordena la regla y haz clic en Save; si no, se pierde.
d5442046a9d577: Compara las dos listas: Windows, a la izquierda, tiene más opciones que Linux. Por ejemplo, Linux no tiene contraseña de desinstalación ni interfaz de usuario.
25a976cacc386c: Es la lista completa para Windows. No la memorices entera. Quédate con Agent Security, Uninstall Password, XDR Pro Endpoints y Response Actions.
e36db950aa0774: Es la protección del propio agente, para que nadie lo apague. La primera opción es la principal. Debajo se protegen el servicio, los procesos, los archivos y el registro. Todo viene encendido.
055d49e0ac7744: El primer recuadro es el interruptor de las funciones Pro, y viene apagado. Al encenderlo aparecen las otras: recolectar más datos y buscar vulnerabilidades.
f5df2c264826b6: Son las secciones del perfil Restrictions. Este perfil limita desde dónde se puede ejecutar: carpetas, red, USB o discos. No mira si el archivo es malo.
a266729db3ef94: El recuadro marca la acción. Aquí, Block: nada de la lista se puede ejecutar.
56df403370a9ea: El recuadro marca el valor de fábrica: Disabled. O sea, las restricciones vienen apagadas; tienes que encenderlas tú.
52b37a90e468c0: El recuadro marca qué se bloquea. El ejemplo quiere bloquear la carpeta Descargas. Ojo: en la captura la variable está mal escrita; lo correcto es USERPROFILE. El asterisco quiere decir todo lo que hay adentro.
6a4e78b2f7585e: El recuadro avisa que la lista permitida ya no está aquí. El enlace te lleva a Legacy Agent Exceptions.
1d06e4c01181f2: Son las otras tres: red, USB y discos ópticos. La diferencia es que aquí no hay lista de bloqueo: se bloquea todo, menos lo permitido.
9125355288e167: El recuadro marca dónde poner los correos de contacto. Ahí llegan avisos de mantenimiento y versiones nuevas. Pon al menos uno.
51b1486556afd5: El recuadro marca las actualizaciones menores. Enciéndelas: así la protección nueva llega de inmediato y no hay que esperar una versión grande.
71deb5907efd4a: Al activarlo, los issues de BTP traen nombres y descripciones más claros. La nota advierte algo: si tienes filtros o reglas que buscan el texto antiguo, actualízalos antes.
785fe21c9133fc: Es el resumen al crear un aviso. Eliges qué se envía y por dónde: correo, Slack o un servidor Syslog. Ten al menos uno para los issues graves.

## m7-l1
a45c5d8b427c77: Es el mapa de cómo llegan los datos a Cortex. Lo que está en tu empresa entra por la Broker VM. Los equipos y la nube pueden ir directo. Los firewalls de Palo Alto pasan por CLCS, el almacén de logs. Cuadro naranja: un equipo sin internet puede usar la Broker VM como intermediario.
270596f74d2c79: Es la conexión con Kafka, un sistema que reparte mensajes. Arriba, a qué servidor conectarse y con qué clave. Abajo, qué temas leer. Vendor y Product importan mucho: con ellos se forma el nombre del dataset.
e00d9f6faf26b0: Es la conexión a una base de datos. Arriba, servidor, puerto y clave. Abajo, la consulta SQL y cada cuánto se repite, aquí 30 segundos. Rising Column es la columna que siempre crece: con ella Cortex sabe qué filas son nuevas y no repite las viejas.
37b72d4c0832ee: Es un clúster con dos Broker VM. La que dice Primary es la principal; la otra entra si esa falla. Fíjate en que las dos están conectadas, pero el clúster dice Critical: hay que revisar el grupo, no solo cada máquina.
80ae318a87e415: Es la comparación para el examen. Broker VM: recolecta datos, y sí permite clúster. Engine: automatiza dentro de tu red, y no permite clúster.
3fb7e1a5148583: El recuadro marca Administration. Ahí ves los recolectores instalados, si están conectados y su versión. En el ejemplo hay uno en Windows y cuatro en Linux.
05af7155c369bf: Son las reglas de los recolectores. Target dice en qué equipo; las últimas columnas dicen qué perfil usa: Filebeat para archivos y Winlogbeat para eventos de Windows.
e82b319b7fc72d: Es un perfil por dentro. El código dice dónde está el log del servidor DHCP y cómo separar cada dato: fecha, IP, nombre del equipo. No lo escribes desde cero: arriba hay plantillas en Select template.
4d8a14dd15e567: Es Filebeat leyendo los logs de IIS, el servidor web de Windows. Hay dos bloques: accesos y errores. En cada uno, la ruta dice dónde están los archivos. Arriba puedes descargar ejemplos.
4dded600237f10: Es Winlogbeat. Compáralo con el anterior: aquí no hay ruta de archivo, hay un nombre de registro de Windows. Al final se agregan el fabricante y el producto.
1119c6c3560604: Es el Marketplace, la tienda de paquetes. A la izquierda, los filtros; en la pestaña de al lado, lo que ya instalaste. La franja verde avisa que, para agregar una fuente de datos, es mejor usar la página Data Source.
cc6d88a1f87604: Es el catálogo para agregar una fuente. Buscas el producto y haces clic. Si no está, usa las tarjetas Custom: una con Filebeat y otra con HTTP.

## m7-l2
38a003defe613d: Es un paquete por dentro, pestaña Content. Cada fila es un disparador: cuando llega ese tipo de alerta, lanza su playbook. Ya vienen hechos, por eso conviene partir de aquí.
26bde9235f01af: Es la entrada que controla la contención automática. Está en False, o sea, apagada: el playbook investiga, pero no aísla equipos solo. Lee la descripción: si no la tocas, viene encendida.
1cfee9fd60bf8c: Al lado de cada caso hay una estrella. Aquí está vacía, así que el caso no está destacado. El color y la letra son la gravedad, y el número es el puntaje.
25c0f53a1c59c9: Son las tres formas de poner el puntaje: por reglas, con SmartScore o a mano. SmartScore explica por qué. Aquí dio 5, bajo, porque hay una sola alerta, una sola fuente y nada grave.
14054bb8c1fdf1: El recuadro marca Starred Issues. Cada fila es una regla: aquí se pone estrella a todo issue cuyo nombre contenga dz.
2d0f642dd50cd3: Es el resultado. El recuadro marca el filtro Starred igual a Yes: de más de cinco mil issues quedan cinco. Para eso sirve la estrella.
c68da7e8679833: Es la forma rápida de crear la regla: clic derecho en un issue. La primera opción marcada incluye los que se parecen; la segunda los deja fuera.
e92e3def8d8009: Son las reglas de diseño: según el tipo de issue, deciden qué pantalla se muestra. El número es el orden. Se usa la primera que calza.
7562cef08bbd62: El recuadro marca el diseño Default. Es el que se usa cuando ninguna regla calza.
eb7d40f1cce6b2: Es una regla ya creada, abierta para editarla. Arriba, su nombre y el diseño que muestra. Abajo, el filtro. Save está en gris porque todavía no cambias nada.
5e260c2ca47c2d: Es la lista de usuarios. El recuadro marca el tipo, el rol y los grupos. Aquí todos dicen No-Role. La columna Scope, de la que habla el texto, no se ve en esta captura. El rol dice qué puedes hacer; el Scope, sobre qué.
8083852d85c1b4: Es la ventana para crear una regla de diseño. Nombre, diseño y filtro. Los asteriscos rojos son obligatorios.
1bc328e24a1b68: Es una regla de exclusión. Esta oculta los issues de Posture, de gravedad baja y ya resueltos. Los tres tienen que cumplirse, por eso dice AND.
6de8e7bc73f8a0: Es la página de avisos. Cada fila dice qué se envía: una manda registros de auditoría y la otra, alertas. Se crean con Add Forwarding Configuration.
501d0188cf58e3: Es el clic derecho sobre un aviso: editar, desactivar o borrar. Si solo quieres pausarlo, usa Disable.
efd0d6b9ca524c: Son los cinco dominios que vienen: Health, Hunting, IT, Posture y Security. El aviso de arriba dice que crear otros puede afectar lo que el sistema aprende.
b4d5adba5c3d2c: Es la ventana para crear un dominio. Lo importante está abajo, en naranja: una vez creado, no se puede borrar ni cambiar de nombre. Piensa bien el nombre antes.

## m7-l3
472f8955eb27a8: Es el menú de configuración. Los recuadros marcan lo que trabaja con datos: los primeros cuatro los traen, Data Management los ordena, Integrations conecta con otros y Access Management decide quién los ve.
08870fe9bec065: El recuadro marca el nombre. Fíjate en el patrón: fabricante, producto y raw. Con eso sabes de dónde viene cada uno. Panw es Palo Alto Networks.
2db19bcd38cb77: El recuadro marca si es el predeterminado. Aquí todos dicen No. El que dice Yes es xdr_data: ahí se busca cuando tu consulta no nombra un dataset.
1639e2f76548a1: El recuadro marca el tipo. Raw son datos que llegan de afuera; System los crea Cortex.
daab0cd12afa95: El recuadro marca hasta dónde llegan los datos. Hot es rápido de consultar; Cold es más lento y barato. Aquí Cold está vacío: solo hay datos en caliente, unos 30 días.
0888bdaa65de0e: Aquí se ven todos los tipos como lista: System, Lookup, Raw, User, Correlation y otros. Es la pantalla de crear un rol; por eso, cada uno tiene casillas para dar permiso.
6afeeec2b9a531: Es la tabla para memorizar. Ver y dejar como predeterminado se puede con todos. Borrar, con todos menos System. Descargar, solo con Lookup.
2c627b2e78a21c: Es cómo subir un Lookup: un archivo CSV, TSV o JSON de hasta 30 megas. Sirve, por ejemplo, para una lista de empleados o de IP conocidas.
f6b108770a60d8: Los recuadros marcan tres cosas: la pestaña Datasets, el interruptor y la elección. Select access deja elegir uno por uno; Access all los da todos. Si el interruptor está apagado, no hay límite.
732f28d0c80e6c: Es una regla de parsing. No tienes que entender cada línea. Busca dos cosas: INGEST, que dice de qué fabricante y producto es, y time, que saca la fecha del log.
df3551af8096dc: Sigue las flechas. Lo verde es la regla de parsing, y actúa antes de guardar. Por eso lo guardado ya no está en bruto. Recuérdalo, porque el modelo de datos funciona al revés.
926be876d673c4: Paso uno del simulador: a la izquierda está la regla que quieres probar. No cambia nada real, es un ensayo.
252f2111ddb5eb: Paso dos: a la derecha marcas los logs de prueba y haces clic en Simulate. Fíjate en que los elegidos son del mismo fabricante que la regla.
3151fea368b349: Paso tres: abajo sale el resultado. Compara Input, cómo entró, con Output, cómo quedó. Si está bien, guardas.
a25cd9b8135933: Es la lista de datasets. Arriba dice cuánto se guardan: los datos, 31 días; las alertas e incidentes, 186. Eso depende de la licencia.
4b7ee73ce4510b: Los recuadros marcan el camino para crear una vista: Dataset Management, pestaña Dataset Views y New Dataset View. Una vista es un pedazo de un dataset.
6c5eafc66ff9b3: Son los pasos: nombre, descripción, la consulta XQL, Run para probar y Save. La vista muestra solo lo que esa consulta devuelve. El dataset del ejemplo es inventado.
8865c775a49641: Para dar esa vista a alguien se usa un rol. El recuadro marca Roles y New Role. Los de Palo Alto Networks ya vienen hechos.
af751f95fc6195: Es la parte final: enciendes el interruptor y marcas solo lo que ese rol puede ver. Lo que no marques no lo podrá consultar.

## m7-l4
8a8ffd16ab8915: Es la idea completa. La nube, la red y los equipos mandan logs, cada uno a su manera. El engranaje los pasa a un solo idioma, y así llegan a Cortex.
45a67ea6ead5f7: Son los papeles de un evento. Source lo empieza, Target lo recibe, Intermediate está en el medio y Observer solo mira y lo anota. Aquí, un computador llega a un servidor por un switch, y el EDR observa.
27fb6e956f0c47: Es el ejemplo clave. Una fuente llama src a la IP de origen y la otra la llama Source. Es lo mismo con dos nombres. XDM los deja en uno solo: xdm.source.ipv4. Así buscas una vez y salen las dos.
920c49a785c000: Es lo mismo, mirado como capas. Abajo están los logs originales, que no se tocan. Al medio, la capa que traduce. Si cambias la traducción, los datos siguen intactos.
034b540312ce96: Compárala con la de parsing. Aquí los datos se guardan en bruto, y lo verde va al final: se traducen recién cuando alguien consulta. Parsing, antes de guardar; modelo de datos, al consultar.
3d851840242b5e: Es una regla en tres partes. Primero, de qué dataset. Segundo, sacar los datos del log. Tercero, ponerlos en campos que empiezan con xdm. Reconoce las tres y la regla se entiende.
acac3d372e617c: Es el ciclo de trabajo: revisar, analizar, escribir, probar, mapear, agregar, usar, finalizar y volver a probar. Es un círculo porque siempre se vuelve a revisar.
f6d7fea631b8f1: Son tres pasos con alter. Saca la IP del log. Luego pregunta si tiene dos puntos: si los tiene, es IPv6; si no, IPv4. Al final la pone en su campo xdm.
dc5dc76914ed71: Aquí filter separa eventos. La primera parte trata los de Login. La segunda, todos los que no sean HeartBeat, el latido que solo avisa que el equipo está vivo. El punto y coma termina una regla y empieza la otra.
c89c1c18dd15c6: Es un caso real. Arriba separa los hash por su largo: 32 letras es MD5, 64 es SHA256. Abajo pone cada dato en su campo xdm: equipo, archivo, proceso y usuario.
6e269f12751d1c: Paso uno: en la página de GitHub, dentro de Packs, buscas tu fuente. El ejemplo es AlibabaActionTrail.
55f9cdfbe23286: Paso dos: entras a ModelingRules. No la confundas con ParsingRules, que está un poco más abajo.
51b7afba9e2f14: Paso tres: abres el archivo que termina en xif. Ahí está la regla; los demás son de apoyo.
ffe149a0e0e5e6: Paso cuatro: copias esta regla y la adaptas. Fíjate en que tiene la misma forma que ya viste: MODEL, filter y alter con campos xdm.

## m6-l1
1d5d1bf713390b: Es el papel de la Broker VM: un puente. A la derecha está tu red, con equipos y firewalls; a la izquierda, Cortex en la nube. La línea verde es la única salida. Así, los equipos internos no necesitan internet.
8d0d5b972c5de6: Son los applets, las tareas que puede hacer. Casi todos dicen Collector: traen datos de un origen, como Syslog, Kafka, CSV o NetFlow. Los distintos son Local Agent Settings, que ayuda a los agentes, y Network Mapper, que busca equipos en la red.
16024e0165c0d9: Son los servicios internos, lo que la Broker VM usa para funcionar: actualizarse, manejar la red, su página web y sincronizar con la nube. La diferencia: los applets los activas tú; los servicios vienen adentro.
937e54d36aed25: Son los tres pasos antes de activar el recolector de CSV: configurar la Broker VM, compartir los archivos y saber la ruta completa de la carpeta. Si la ruta está mal, no llega nada.

## m6-l2
bceda7467dab2f: Sigue las flechas: Settings, Broker VMs, Add Broker y OVA. Los demás formatos son para otros programas de virtualización. OVA es el de VMware.
9fa22cb17dfbce: El recuadro marca Generate Token, en el mismo menú. El token es la clave que une tu Broker VM con tu Cortex. Dura 24 horas.
7d183779bfa945: El recuadro marca el botón de copiar. Cópialo ahora: el aviso dice que, al cerrar la ventana, no lo vuelves a ver.
2879d65f07913c: Es la página de la propia Broker VM, no la de Cortex. Se abre con su IP y el puerto 4443. Aquí va la contraseña inicial.
6b07927f5163d8: Te obliga a cambiar la contraseña. La escribes dos veces y haces clic en Apply.
786334c1e44254: Es la configuración local. Revisa la red, que aquí recibe su IP por DHCP, y haz clic en Register, abajo.
298272f21ce27f: Aquí pegas el token que copiaste y haces clic en Register.
cdfdd5dda17503: Registration Complete: ya quedó conectada. De ahora en adelante se maneja desde la consola de Cortex.
7720a7bc84d969: Son tus Broker VM en Cortex. El primer recuadro muestra nombre, estado y versión; el segundo, los applets. Fíjate en que solo una está conectada y que el aviso pide reiniciar ocho.
406be382f0eccb: Es el menú del clic derecho. Desde aquí se hace casi todo: configurar, agregar applets, sacar logs, reiniciar o armar un clúster.
e721afaf753dd9: Es la página Configure. A la izquierda están las secciones y a la derecha sus datos. Para cambiar el nombre, usa el lápiz.
34fdacde7e2d31: Sirve para copiar la configuración de otra Broker VM, con sus applets. Ojo: reemplaza lo que tenías. Aquí el aviso dice que no hay ninguna disponible para copiar.
fe1eb9f3e040d4: Es cómo activar un applet: clic derecho, Add App y CSV Collector. Abajo se abre la ventana: carpeta, usuario, contraseña y a qué dataset van los datos.
9d40dd620650df: El mismo camino para Syslog: Add App, Syslog Collector. Fíjate en que Pathfinder está en gris y dice Deprecated: ya no se usa.
cbc10e3493e32e: Viene listo con el puerto 514 por UDP y detección automática del formato. Si te sirve así, haz clic en Activate.
20cb9670ebd74d: Los recuadros muestran que funcionó: el aviso de éxito y Syslog con punto verde. Verde es activo y conectado.
37003e46de9779: El recuadro marca la pestaña Clusters. Está vacía porque todavía no hay ninguno.
a0373bad53a7c5: Forma uno: Add Cluster crea un clúster vacío. Después le agregas las Broker VM.
a250e0405343b9: Forma dos: clic derecho en una que ya existe y Create a Cluster from this Broker. Así, la primera ya queda adentro.

## m6-l3
232d03eedf1add: Cada fila es una Broker VM. De cinco, solo una está conectada. Las rojas con triángulo necesitan atención.
1e81f831d30d6e: El recuadro marca las columnas. Las primeras que conviene mirar: Status, Version y Apps. Hacia la derecha siguen CPU, memoria y disco.
9dd93b754f462f: Es la columna Apps. Verde es que funciona, rojo es que hay un problema. Si el cuadro está en gris claro, es porque esa Broker VM está desconectada.
7049c3d2b87458: Así se entra a la configuración: clic derecho y Configure.
b4e7fcd55ad0da: Es el nombre del equipo. FQDN es el nombre completo en la red. Si tienes dudas, el ícono de la i lo explica.
556d23edf30297: Es la red: nombre, IP y cómo la recibe. Fíjate en la casilla Admin: al menos una interfaz tiene que tenerla, porque por ahí entras a su página web.
e0237b5cd4893e: Es el espacio para guardar datos por un tiempo. Sirve si se corta la conexión con Cortex: se guardan aquí y se mandan después.
c4a832e9a116d0: Es el proxy, por si la Broker VM no puede salir directo a internet. Aquí está en Disabled. Puede ser HTTP, SOCKS4 o SOCKS5.
147ba89f09d18d: Es el puerto de su página web: 4443. Es dato de examen.
58f8fd14d6f7e6: Son los servidores de hora. Trae dos puestos, y puedes agregar el tuyo. Si la hora está mal, los logs quedan con mala fecha.
34e69022da06a7: Es la red que usa por dentro la Broker VM. Cámbiala solo si tu empresa ya usa ese mismo rango; si no, déjala igual.
41a585890e6a95: Es la actualización automática. Viene encendida. Puedes elegir días y horas; la ventana tiene que durar al menos cuatro horas.
715c4837cffa49: Es para que otra herramienta, Prometheus, lea su uso. Viene apagada. Si la enciendes, los datos salen por el puerto 9100.
e8e0ca62d1c644: Es el acceso por SSH. No usa contraseña, usa llaves. Aquí se pega la pública; la privada la guardas tú y no se comparte.
6c92198065c25c: Es para cambiar la contraseña de la página web. Mínimo ocho caracteres.
8bf901a883d340: Son los certificados. Arriba, el propio de la Broker VM, con su llave. Abajo, el de una autoridad en la que debe confiar, por ejemplo, la de tu firewall.
b51cf0dc1c5a5c: Sigue la flecha: Generate New Logs los pide y sale el aviso. Cuando están listos, aparece Download Logs, justo debajo. Son dos pasos.
5aa1480e74a72f: Es la carpeta stats: cómo estaba la máquina. Hay archivos de disco, red y estado de los applets. Es buena para partir.
639f586c5cfee0: Es la carpeta auth: quién entró y salió. Las flechas van de la carpeta al archivo y a su contenido. Cada línea dice fecha, usuario y si la sesión se abrió o se cerró.
94553e180caa57: Es la carpeta logs del archivo descomprimido. Ojo: el texto habla de las carpetas de applets, como anubis, pero la captura muestra archivos sueltos, casi los mismos de los servicios.
f8561809f3d51e: Son los logs de los servicios. El nombre te guía: clean install es la instalación; cloud sync, la conexión con la nube; y webui, la página web.
69c4bbff58aac6: Es el log de la consola. En amarillo se ve que alguien apagó la página web y la volvió a encender segundos después. Más abajo hay un error: así se ven los problemas.
0c8caa95b73623: Sigue las flechas: Reboot VM, confirmas y sale el aviso. No es instantáneo. Mientras reinicia no recolecta, así que hazlo solo si hace falta.

## m12-l1
884de2908a081d: Es el menú del inventario. A la izquierda, All Assets; a la derecha, las formas de agrupar: nube, identidad, red, datos y más. Un activo no es solo un computador: también es una cuenta o una página web.
b1bbab6e5017ae: Arriba hay tres gráficos, y cada uno se puede cambiar: el recuadro muestra la lista para elegir qué cuenta. Abajo está la tabla con todos, más de 75 mil.
9ef4e7be6909f2: Son solo los activos de nube: casi 72 mil, todos de AWS. El recuadro marca las pestañas para agrupar. Aquí está en Region; por eso la tabla muestra 18 filas, una por región.
c7cb0d239cee8a: Son los equipos con agente. Las columnas útiles: tipo, si está conectado, sistema operativo y versión del agente.
7edd1d84244d36: El recuadro marca las otras vistas. Aquí está abierta Installations, donde se crean los instaladores del agente. Completed quiere decir que ya se puede descargar.
3b2d69a8bfd24b: La diferencia es una sola: el agente. Managed tiene el agente de Cortex instalado. Unmanaged está en tu red, pero sin agente. Es pregunta segura.
2841bbd292bce4: Es donde le dices a Cortex cuál es tu red: qué direcciones IP son internas, cuáles externas y qué dominios son tuyos.
b2544152dc0476: Son los rangos internos. Cada uno tiene una primera y una última IP. Mira Private Network: 36 activos y solo 9 administrados. O sea, 27 equipos sin agente.
33296e3cc8af49: Sigue la flecha: Create New abre la ventana. Pones un nombre y las direcciones. El 24 al final es la forma corta de decir de la 0 a la 255.
9b72e54eb406b2: Es Network Mapper, que busca equipos en la red. Eliges el método, la hora y los rangos. La flecha explica que esos rangos salen de la lista que creaste antes, aunque el nombre del ejemplo no coincide.
f88d085d97dfc3: Es el camino: Posture Management y Vulnerability Management. A la derecha puedes mirar las vulnerabilidades por issue, por activo o por CVE.
f2abe384f0ff2e: El recuadro marca Enabled. Viene apagada, así que hay que encenderla. Este cambio es para todo el tenant.
13cb0376c5acf2: No basta con lo anterior: también se encienden dos cosas en el agente, XDR Pro Endpoints Capabilities y Host Insights. Sin eso, no llegan datos.
6dcd7e56f87d64: Es el resultado: cada programa con sus CVE y su gravedad. Wireshark tiene una nota de 9.8, crítica: se actualiza primero. N/A aquí es bueno: no se encontró ninguna.

## m5-l1
885b8f55583cbd: Es lo que viene incluido en cada producto. Mira las tres columnas de XSIAM. NG-SIEM trae datos y automatización. Enterprise agrega XDR. Premium agrega la nube, inteligencia de amenazas y superficie de ataque. Premium lo tiene todo.
781407e825bd43: Son los complementos. Available quiere decir que se paga aparte; Included, que ya viene. Para el examen: en Premium, TIM y ASM vienen incluidos, pero ITDR y Forensics se pagan aparte en todos.

## m5-l2
2ad085e3fccb51: Son dos ejemplos para distinguir. Identity Threat: alguien ya adentro borró su historial. Identity Analytics: un primer ingreso desde una red nueva. Uno mira lo que haces adentro; el otro, cómo entras.
d35b24cae1eaa9: A la izquierda, lo gratis: ataques para entrar. A la derecha, lo pagado, ITDR: cuentas ya tomadas y empleados peligrosos. Fíjate en que lo pagado además mira la nube y los logs de SaaS.
daf111ba3d1a67: Son las tres ventajas del módulo: encontrar lo raro con aprendizaje automático, investigar más rápido y medir el riesgo de usuarios y equipos.
f52b2a291fead8: Es cómo decide que algo es raro. Toma lo que haces ahora y lo compara con tres cosas: tu pasado, tus compañeros y el tipo de usuario o equipo que eres.
02587c47a6255b: Son los cuatro pasos, en orden. Los dos primeros los hace el sistema: aprende y pone puntajes. Los dos últimos, tú: revisas los roles de alto riesgo y el panel.
3192405f050ac5: El recuadro marca los números de arriba: 36 usuarios, 24 equipos y 1265 alertas de identidad. Haz clic en un número para ver la lista.
a5858008cae8c2: Es el riesgo de toda la empresa, día por día. Lo importante es el cambio: la línea salta de golpe a principios de marzo. El tamaño de la burbuja es la cantidad de alertas.
0392b25dcfe2e8: Son los diez incidentes más importantes. Van por puntaje. El primero, con 100: muchos ingresos fallidos desde varios lugares y después uno que sí resultó. Es una cuenta robada casi segura.
f139df95b3c620: Son los cinco equipos y los cinco usuarios con más riesgo. Watchlist es tu lista propia: pones a quien quieras vigilar. Aquí está vacía.
c0657dba89a6c6: Es la ficha de un usuario: puntaje 30, que subió 10. Abajo están sus horas normales por día. Eso sirve para saber si trabajar a las tres de la mañana es raro para esa persona.
1198b4c57d8cfe: Es su puntaje día a día. Sube sin parar, de cero a más de 500 en una semana. Una subida así pide investigar.
e5ae9100a8dd33: Arriba, sus incidentes; abajo, sus alertas, separadas por táctica. Mira la franja: las 100 caen en Exfiltration, sacar datos. Cada alerta dice Low, pero juntas cuentan otra historia.
b6c4822b0a892f: Cada cuadro es una hora. Los números son las alertas en esa hora. Aquí hay varias entre las tres y las nueve de la mañana. Abajo irían los intentos de ingreso; en este caso no hay.
d61868207ed7e4: Es la ficha de un equipo. Lo distinto con el usuario es lo de abajo: sus vulnerabilidades. Tiene 64 de gravedad alta y ninguna crítica.
a8c6a77ad03202: Es el puntaje del equipo en el tiempo. Se lee igual que el del usuario: importa hacia dónde va.
7369f8739e4d27: Son los incidentes y alertas del equipo. Aquí las tácticas son varias: ejecución, persistencia, más permisos y esconderse. Parece un ataque que avanza.
e6756927a233f2: Son tres tablas. Ingresos: 2 fallidos y 37 buenos. Autenticaciones: ocho mil fallidas, eso llama la atención. Y abajo, las vulnerabilidades del equipo.
fa0c529df002d0: Son los roles. Type dice si es de usuario o de equipo, y Count, cuántos hay. Cortex los asigna solo. Se corrigen con clic derecho.
3504e05d6f0fef: Es la lista de puntajes de usuarios, de mayor a menor. Se empieza por arriba. El filtro esconde a los que tienen cero.
4c544dff6f71a0: Lo mismo, pero de equipos. Fíjate en la última columna: los dos de abajo no tienen agente, y aun así tienen puntaje.
2fcce30368c62e: El recuadro naranja marca las cuentas privilegiadas: aquí hay 12. Son las primeras que conviene vigilar, porque si se las roban, el daño es mayor.
299b4fada56d75: Es el caso de ejemplo. En la Watchlist, Newman tiene 299 y el siguiente, 44. Esa diferencia es la pista.
7f6d08741f434b: Es la ficha de Newman. El cargo importa: es asistente personal del jefe máximo. Tiene acceso a cosas delicadas.
5ed2405915d00f: Su puntaje estaba parejo, en unos 70, y salta a 200 en dos días. Algo cambió ahí. Después baja, pero el salto ya es motivo para revisar.
a17f65c7bfbb4b: Son sus horas de trabajo. Mira las dos últimas filas: una hora el sábado y una el domingo. Según el texto, para Newman eso es raro.
cc93fd4fb13870: Son las pruebas que cierran el caso: copió datos a un USB, abrió demasiados archivos y subió mucho a un sitio raro. Junto con que se va de la empresa, es robo de datos probable.

## m5-l3
e90089400a5506: Son cinco cosas que puedes hacer con los indicadores: importarlos, crearlos mientras investigas, usarlos en reglas, mandarlos al agente para bloquear y compartirlos con otros.
a007b3f68d8fa1: Es la vida de un indicador, de izquierda a derecha: se crea, se clasifica, se enriquece con más datos, se usa y vence. La flecha de abajo dice que, al usarlo, aparecen otros nuevos. Al vencer no se borra.
2ab08adbc81c30: El recuadro marca el veredicto: 70 sospechosos y 40 maliciosos. Los maliciosos van primero.
ebc56310974679: El recuadro marca Hits, las veces que un indicador apareció en tu red. Aquí es cero: los conoces, pero ninguno se ha visto.
e5e9a28237fe34: El recuadro marca New hits, solo las apariciones recientes. Si este número sube, el ataque sigue activo.
376997c479d073: El recuadro marca los indicadores que más se repiten. Mientras más larga la barra, más veces aparece.
b5ee6acf6b94b3: El recuadro marca el tipo. Aquí todos son Attack Pattern, una forma de atacar. Otros tipos son IP, dominio, archivo y correo. El tipo decide qué datos se muestran.
68f1c6aace3677: Son las reglas de indicadores. La columna Type es la clave: Prevention bloquea; Detection solo avisa.
74bbd75c543d24: Son los tipos que vienen hechos. Regex es el patrón con que Cortex reconoce cada uno dentro de un texto.
778c470b07c5d3: Apréndete esta tabla. 0, desconocido, gris. 1, benigno, verde. 2, sospechoso, naranja. 3, malicioso, rojo.
1c7bf650d71fb7: Es a quién se le cree más. Primero lo que pone una persona a mano, con tres más. Luego un script, luego un servicio externo y al final los feeds, de la A a la F. Si hay empate, gana el peor veredicto.
9ceeae4ca14f24: Es el perfil de cada tipo. Reputation Command es el comando que averigua si es malo. Si está vacío, ese tipo no se consulta solo.
220df06ea09937: Paso uno para relacionar: haz clic en el nombre del indicador, marcado en el recuadro.
4e99ba20539c99: Paso dos: arriba buscas el otro indicador; abajo dices cómo se relacionan. Por defecto es related-to. Al final, Save.
8792b0ccbde639: Es la fusión en tres pasos. Llega un archivo con un hash SHA256. Después llega otro con MD5. Cortex nota que es el mismo archivo y deja uno solo. Es automático.
a91bf68ff54bd3: El recuadro marca los campos para buscar: valor, veredicto, si ya creó issues y más. Se combinan con AND.
dd76cf37d839c1: Es dónde se crean las reglas: Threat Management, Indicator Rules. No la confundas con IOC, que está en el mismo menú.
5bf18be6682413: Paso dos de una regla de detección: elegir los indicadores. Hay archivos e IP. Recuerda: para prevenir solo sirven los hash de archivo; para detectar, también IP y dominios.
9aa87841912607: Para compartir indicadores, buscas Generic Export Indicators Service y haces clic en Add instance.
b5d5857eeed5a6: Es su configuración: nombre, puerto y clave. La ayuda de la derecha advierte que, si creas varias, cada una necesita un puerto distinto.
1fe5f5aa43a6cf: El camino para importar: Automation and Feed Integrations, y en Types eliges TIM. Así ves solo las de inteligencia.
57a5f85e7d9b55: Paso dos: en la que quieras, Add instance. Fíjate en que Unit 42 ya trajo más de nueve mil indicadores, y en que la de triángulo rojo tiene un error.
c88c9e8c364c3c: Paso tres: nombre y clave API. A la derecha te dice cómo conseguir la clave. Prueba con Test antes de Save and Exit.

## m5-l4
e8a2e269a98848: El recuadro marca la entrada. Cortex se conecta a tu Microsoft 365 por una API y trae los correos cifrados. No hay que cambiar por dónde viajan los correos, y esa es la ventaja.
c731a641f370a0: Ahora los recuadros marcan el proceso. Al medio: recibir, detectar y alertar. Abajo: guardar, y el modelo de lenguaje que lee el mensaje. Arriba: se revisan los enlaces, y WildFire revisa los archivos.
cf2f53361446a4: Es lo que se junta de cada correo: datos del envío, contenido, enlaces y adjuntos. Y dos menos obvios: quién es el usuario y si el remitente pasó la autenticación.
ef60cddca47b64: Son los tres motores. Artifact mira enlaces y adjuntos. Metadata mira quién escribe a quién, y si es normal. LLM lee el texto y capta la urgencia o el engaño. Este último sirve cuando el correo no trae ni enlace ni archivo.
0e4c84c8635a96: Los tres motores entregan su resultado, se pone todo en el mismo formato, salen issues y los que se parecen se juntan en un caso.
b38b1b1e33c2f0: Son los dos caminos para responder. Arriba, el automático: una regla lanza acciones rápidas o playbooks. Abajo, el manual: tú usas acciones rápidas o la War Room.
1be2e18b5dad67: Es la licencia que pide cada producto. Para XSIAM: NG es X1, Enterprise es X3 y Premium es X5. Los números suben con el plan.
7e7676ac6ca494: Es lo que ves la primera vez: no hay recolector. Configure Here te lleva a crearlo.
2a11e30bb6af00: Son los permisos que pide: leer y escribir correos, leer contactos y leer usuarios y grupos. Escribir hace falta para poder borrar un correo malo. Necesitas una cuenta de administrador.
a810f90d022669: Avisa que te va a mandar a Microsoft 365, para que entres como administrador y aceptes.
390ba8945236a0: La ampliación muestra la elección: toda la organización o solo algunos grupos. Los grupos deben tener una dirección de correo.
059201aa67c795: Así compruebas que llegan datos. Este es el dataset email_data, con los datos de seguridad ya procesados. Si salen filas, funciona.
2282a2ae5e391d: Este es el de usuarios, en bruto. Account Enabled en true quiere decir que la cuenta está activa.
8518ef52e0e19b: Y este es el de correos, en bruto. Puedes ver si fue leído o si era un borrador. Si uno de los tres sale vacío, ahí está la falla.
7904c620be8ccc: Es la página de configuración, mitad de arriba. Protected Domains son los dominios que cuidas. Block List, lo que siempre se bloquea.
154a8531d1fa8a: La mitad de abajo. Allow List es lo de confianza, que no genera issues. Phishing Email Address es el buzón donde los empleados reenvían correos raros.
0dcd2216a09908: Son los dominios protegidos, con cuántos buzones tiene cada uno. Mira la última columna: solo uno tiene fecha. Los otros dos no muestran datos recibidos; hay que revisarlos.
ff0cc7a58eb6c7: A la izquierda, permitir; a la derecha, bloquear. Las dos piden lo mismo: tipo e indicador. El tipo puede ser enlace, remitente o archivo.
fb7823d2d090cb: Es lo que hay que instalar para cada acción. Bloquear y borrar usan el mismo paquete, Exchange Online, pero con distinta integración. Enviar correos usa Microsoft Graph Mail.
b5a5b0e2f1c9a7: Son las reglas de correo. Casi todas dicen Informational, muy baja. No importa: solas valen poco, pero juntas descubren un ataque.
9b6e4befc8a73a: Es el resumen de la detección en tres partes: reglas de comportamiento, análisis con inteligencia artificial y controles que ajustas tú.
4cf80f3bd9c552: El recuadro marca las dos primeras. Una mira señales: nombre falso, dominio parecido, adjunto raro. La otra mira las palabras: tono, urgencia e intención.
28207f12951d0b: El recuadro marca la tercera: los controles. Aquí el administrador decide cuándo avisar y qué ignorar, para tener menos avisos falsos.
f0f961d3cf34e2: Es lo que trae cada issue: nombre, descripción, resumen, qué busca el atacante, qué investigar y variantes. Parte por Investigative Actions: ahí te dice qué hacer.
731491283080b2: Es cómo nace el caso: mismo formato, varios issues, y se juntan por remitente, artefacto o usuario. El caso sale con una línea de tiempo y un puntaje.
bfce435509f886: Son cuatro tipos más. WildFire, adjuntos. AURL, páginas falsas que roban claves. IOC, cosas ya conocidas como malas. Y lo que reportan los usuarios.
16989432f0c927: Es el clic derecho en un issue. Investigate Causality Chain abre la cadena: cómo empezó y qué pasó después. Elige Card para el dibujo o Timeline para el orden en el tiempo.
b6a3441a94dc4b: Es el manual público de alertas. Buscas la alerta por su fuente y te explica qué significa y qué hacer.
7d81fec1beae19: Son las tres razones del aumento de ataques con inteligencia artificial: llegan a más gente, van más rápido que las defensas y engañan mejor.
02d32e21edb8f7: Es un correo de factura falso, con las pistas marcadas en colores: el dinero, el enlace, la urgencia y el remitente. Apréndete esas cuatro: son las mismas que debes buscar tú.
fe003a33aad071: Es la cadena de un correo: quién lo mandó, quién lo recibió y qué más pasó. La idea es que no ves solo el correo, ves todo el camino del ataque.
838d872f7785c0: Arriba, el correo falso: dice que tu cuenta va a vencer y te apura. Abajo, lo que vio Cortex. Otros dos filtros lo dejaron pasar; Cortex sumó señales débiles y lo detectó.
2563b0300a390c: A la izquierda, Cortex recomienda un playbook y explica por qué; con Run lo ejecutas. A la derecha, el playbook corriendo, con el paso de bloquear la cuenta.
d47281049673f0: Es la misma pantalla, con sus resultados: aísla equipos, desactiva cuentas robadas y saca los correos malos. Casi todo solo; tú ves el resto.

## m5-l5
34911f7207a169: Es el problema antes de XSIAM. Cinco herramientas, cada una con sus datos, y una persona que tiene que juntar todo a mano. A la derecha, el resultado: 11 mil alertas al día y más de cuatro días para investigar.
e116268a6505e6: La curva verde es cuánto tarda un atacante en sacar datos: de 44 días a menos de cinco. La línea roja es cuánto tardas en reparar: seis. Donde se cruzan, el atacante ya gana.
839d38ddadf83c: Se lee como un embudo. Muchos datos a la izquierda, se juntan, la máquina detecta e investiga, y a la persona le llega solo lo importante.
1616089e22f694: Son los tres pilares: datos, inteligencia artificial y automatización. Al medio, todo lo que reemplaza en un solo lugar. El texto aclara que cuatro se pagan aparte: UEBA, ASM, CDR y TIP.
eeca4c57abc875: Es un SIEM tradicional. La A verde es un agente. En cada zona, los agentes mandan sus logs a un recolector, la cajita verde.
bff8a9d8f855e3: Es el paso siguiente: las líneas punteadas van de cada recolector hacia el SIEM, a la izquierda. Entonces son dos saltos: agente a recolector y recolector a SIEM.
474c0277402d44: Son las tres ventajas: juntar productos en uno, integrar datos de cualquier fuente y trabajar mejor con menos esfuerzo.
20727cf66092ca: Son las dos pirámides. A la izquierda, la base es la persona: carga con todo. A la derecha, la base es la automatización y la persona queda arriba, solo para decidir. Es la idea central de XSIAM.
78d65e3b809728: El recuadro marca las fuentes de Palo Alto: firewalls, IoT y GlobalProtect, entre otras. Muchas pasan primero por el Data Lake y de ahí a XSIAM.
4410b5cb1fd9e6: El texto habla de los agentes XDR, pero el recuadro marca otro ícono, el de inteligencia de amenazas. Los agentes son el que dice Endpoint, abajo, y van directo a la capa de datos.
83c21032d14444: El recuadro marca los equipos y los datos de terceros. Los de terceros entran por la Broker VM, el recolector XDR o HTTP.
743a53b506c3bf: El recuadro marca tres módulos. Aquí importa el primero, Threat Intel Management: trae listas de indicadores y las comparte.
743a53b506c3bf: Es la misma imagen. Ahora mira el tercero, Attack Surface Management: ve tu empresa desde afuera, como la vería un atacante.

## m5-l6
25df5221c3b159: Es todo lo que puede ser atacado: nube, móviles, gente que trabaja en casa, páginas web, proveedores y empresas recién compradas. Las dos últimas son las que más se olvidan.
c07c99279523ad: Es el panel de superficie de ataque. Arriba, 612 incidentes abiertos; más de la mitad, de gravedad media. Abajo, cuántas cosas tuyas se ven desde internet: casi 3800.
d81d9e27e66a19: El recuadro marca Estimated Alert Count: cuántas alertas saldrían si enciendes esa regla. Míralo antes, para no llenarte de avisos de golpe.
1437110948c4cc: Con clic derecho puedes cambiar la gravedad o apagar la regla. Tú decides qué te importa.
b7de4d40c6f111: El recuadro marca el estado. Las primeras están encendidas; las demás vienen apagadas. Fíjate en cuáles son: escritorio remoto, archivos compartidos, correo. Cosas que no deberían verse desde internet.
27faa1f7e5aacb: El recuadro marca la gravedad. Casi todas las que vienen encendidas son High; solo una es Medium.
5be1ef929970b8: Son las pruebas. La diferencia con las reglas: aquí Cortex lanza un ataque inofensivo para confirmar la falla. Las reglas sospechan; las pruebas confirman. Necesitan tu permiso.
e658a549f7b17f: El recuadro marca los tipos de activos: en tu empresa, en la nube, IP sin dueño claro, dominios y certificados. Las IP sin dueño merecen una revisión.
e12cf9b4d25780: Es donde defines tus rangos. Para superficie de ataque importa External: lo que se ve desde internet.
0229d5d7f736c3: Es el inventario. Mira las dos últimas columnas: si tiene agente y si tiene servicios a la vista. Lo peligroso sería que el agente diga No y los servicios digan Yes.
a28717aa709d7e: Es para guardar un filtro y no armarlo de nuevo. Share this filter lo comparte con tu equipo.
b92421f8d58dba: Es el centro de amenazas mundiales. Cada fila es una falla famosa, con su nota. Lo que importa es Active Alerts: si es cero, no tienes alertas activas por esa falla.
c6322f4231388f: Es el paquete de superficie de ataque en el Marketplace. Trae 22 playbooks. A la derecha, con qué se conecta. Aquí avisa que hay una actualización.
b16d9b14068a58: Es el paquete de ServiceNow, para manejar tickets. Se copia de ida y vuelta: lo que cambias en uno aparece en el otro.
eec81900c20f46: Es el paquete de Anomali, que trae inteligencia de amenazas: te dice si una IP o un archivo ya se conoce como malo.
f9ef10e775e816: Es el paquete de Google Cloud Compute, para manejar las máquinas de la nube de Google. Todos estos dicen Free: son gratis.
44c4b74daf3af6: Es un playbook. Pregunta si antes ya fue falsa alarma. Si es sí, lo permite y cierra. Si no, consulta a WildFire y decide. El rombo es una pregunta.
112d33dd8b6194: Es la biblioteca. A la izquierda, todos los playbooks; a la derecha, el que elegiste. El que tiene candado es de fábrica: para cambiarlo, haces una copia.
