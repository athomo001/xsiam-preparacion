// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/**
 * Desafíos del Laboratorio XQL — investigación guiada del caso "Operación Factura".
 * Cada desafío se valida ejecutando la solución y comparando el resultado
 * (validación semántica), no buscando texto en la consulta.
 *
 *  check.cols      columnas que deben coincidir (por defecto, las de la solución)
 *  check.ordered   el orden de filas importa (para desafíos con sort)
 *  require         [regex, mensaje] que la consulta debe cumplir
 *  forbid          [regex, mensaje] que la consulta NO debe contener
 */
(function (root) {
  'use strict';

  const CHALLENGES = [
    {
      id: 'x01', level: 1, blueprint: '4.3', title: 'Primer contacto con xdr_data',
      story: 'Llegas al turno y el incidente #214 está abierto. Antes de investigar, conoce la forma de los datos.',
      task: 'Devuelve exactamente 5 eventos del dataset xdr_data.',
      hints: ['Toda consulta empieza por la fuente de datos: dataset = ...', 'La etapa que recorta la cantidad de filas es limit.'],
      solution: 'dataset = xdr_data | limit 5',
      check: { cols: [], rowsOnly: true },
      require: [[/\blimit\s+5\b/i, 'Usa la etapa limit para recortar a 5 filas.']],
      learn: 'Las etapas se encadenan con |. En XSIAM real, sin config timeframe la consulta usa el rango de tiempo elegido en la interfaz.',
    },
    {
      id: 'x02', level: 1, blueprint: '4.3', title: 'Procesos PowerShell',
      story: 'La alerta 1001 habla de un PowerShell sospechoso. Ubica todos los inicios de powershell.exe.',
      task: 'Filtra eventos de tipo proceso cuyo action_process_image_name sea "powershell.exe" y muestra agent_hostname y action_process_image_command_line.',
      hints: ['Filtra por tipo con event_type = ENUM.PROCESS.', 'Combina condiciones con and, y proyecta columnas con fields.'],
      solution: 'dataset = xdr_data | filter event_type = ENUM.PROCESS and action_process_image_name = "powershell.exe" | fields agent_hostname, action_process_image_command_line',
      check: { exactColumns: true },
      learn: 'Salen 3 filas: por defecto XQL no distingue mayúsculas, así que también aparece "PowerShell.exe". Filtrar por event_type primero reduce el volumen y evita mezclar eventos de red, archivo y registro.',
    },
    {
      id: 'x03', level: 2, blueprint: '4.4', title: 'Mayúsculas y minúsculas',
      story: 'El desafío anterior devolvió también "PowerShell.exe" de WS-HR-03: XQL no distingue mayúsculas por defecto. Un analista quiere aislar solo esa variante exacta.',
      task: 'Devuelve solo los procesos cuyo nombre sea exactamente "PowerShell.exe" (P y S mayúsculas). Debe salir 1 fila. Muestra agent_hostname.',
      hints: ['Por defecto config case_sensitive = false: "powershell.exe" y "PowerShell.exe" son iguales.', 'Antepón config case_sensitive = true, que va ANTES de dataset.'],
      solution: 'config case_sensitive = true | dataset = xdr_data | filter event_type = ENUM.PROCESS and action_process_image_name = "PowerShell.exe" | fields agent_hostname',
      check: { exactColumns: true },
      require: [[/case_sensitive\s*=\s*true/i, 'Resuelve este desafío con config case_sensitive = true.']],
      learn: 'XQL compara texto sin distinguir mayúsculas por defecto, salvo las expresiones regulares (~=), que sí las distinguen. config va siempre primero.',
    },
    {
      id: 'x04', level: 2, blueprint: '4.4', title: 'PowerShell codificado (contains)',
      story: 'Los atacantes suelen ocultar comandos con -enc (Base64).',
      task: 'Lista agent_hostname y actor_process_image_name de los procesos cuya línea de comando contenga "-enc".',
      hints: ['= exige igualdad total; para buscar un fragmento usa contains.', 'El campo es action_process_image_command_line.'],
      solution: 'dataset = xdr_data | filter event_type = ENUM.PROCESS and action_process_image_command_line contains "-enc" | fields agent_hostname, actor_process_image_name',
      check: { exactColumns: true },
      learn: 'contains es útil pero más costoso que =. En consultas programadas o reglas de correlación prefiere igualdad o in() cuando sea posible.',
    },
    {
      id: 'x05', level: 2, blueprint: '2.2', title: 'Cadena de causalidad',
      story: '¿Qué proceso originó la cadena? El Causality Group Owner (CGO) es la raíz de la cadena de causalidad.',
      task: 'Para los eventos de WS-FIN-07 cuyo actor fue powershell.exe, obtén los valores distintos de causality_actor_process_image_name (una fila por valor).',
      hints: ['Filtra por agent_hostname y actor_process_image_name.', 'Para quedarte con valores únicos usa dedup o comp count() by.'],
      solution: 'dataset = xdr_data | filter agent_hostname = "WS-FIN-07" and actor_process_image_name = "powershell.exe" | dedup causality_actor_process_image_name | fields causality_actor_process_image_name',
      check: { cols: ['causality_actor_process_image_name'] },
      learn: 'actor_* es el proceso que ejecutó la acción; causality_actor_* es el CGO (aquí WINWORD.EXE). Esto es lo que dibuja la Causality View.',
    },
    {
      id: 'x06', level: 2, blueprint: '4.4', title: 'Conexiones fuera de la red interna',
      story: 'Necesitas ver hacia qué IPs externas se conectaron los endpoints.',
      task: 'Sobre eventos de red, excluye destinos en 10.0.0.0/8 y cuenta conexiones por action_remote_ip en una columna llamada conexiones, ordenada de mayor a menor.',
      hints: ['incidr(ip, "10.0.0.0/8") devuelve true si la IP está en el rango; niégalo con not.', 'comp count() as conexiones by action_remote_ip | sort desc conexiones'],
      solution: 'dataset = xdr_data | filter event_type = ENUM.NETWORK and not incidr(action_remote_ip, "10.0.0.0/8") | comp count() as conexiones by action_remote_ip | sort desc conexiones',
      check: { cols: ['action_remote_ip', 'conexiones'] },
      learn: 'incidr también existe como operador: action_remote_ip not incidr "10.0.0.0/8".',
    },
    {
      id: 'x07', level: 2, blueprint: '2.5', title: 'Geolocalizar el C2',
      story: 'Dos IPs externas no son de Microsoft ni Google. Enriquece con geolocalización.',
      task: 'Toma las IPs remotas únicas de eventos de red que NO estén en 10.0.0.0/8, aplica iploc y muestra action_remote_ip, loc_country y loc_asn_org.',
      hints: ['Primero reduce a IPs únicas con dedup action_remote_ip.', 'iploc action_remote_ip agrega columnas loc_*.'],
      solution: 'dataset = xdr_data | filter event_type = ENUM.NETWORK and not incidr(action_remote_ip, "10.0.0.0/8") | dedup action_remote_ip | iploc action_remote_ip | fields action_remote_ip, loc_country, loc_asn_org',
      check: { cols: ['action_remote_ip', 'loc_country', 'loc_asn_org'] },
      learn: '185.220.101.47 (hosting sospechoso) y 45.137.21.9 (almacenamiento cloud) son las pistas para la siguiente fase.',
    },
    {
      id: 'x08', level: 2, blueprint: '4.4', title: 'Limpieza de nulos y vacíos',
      story: 'Algunos eventos de sistema no tienen usuario: unos vienen null y otros como texto vacío.',
      task: 'Cuenta cuántos usuarios distintos (actor_effective_username) hay, excluyendo null y "" — columna usuarios.',
      hints: ['Necesitas dos condiciones: != null y != "".', 'comp count_distinct(campo) as usuarios'],
      solution: 'dataset = xdr_data | filter actor_effective_username != null and actor_effective_username != "" | comp count_distinct(actor_effective_username) as usuarios',
      check: { cols: ['usuarios'] },
      learn: 'En XQL null y "" son valores distintos: para excluir ambos hay que unir las condiciones con and.',
    },
    {
      id: 'x09', level: 3, blueprint: '4.4', title: 'Exfiltración con alter',
      story: 'El firewall registra bytes enviados. Busca subidas gigantes.',
      task: 'En panw_ngfw_traffic_raw calcula mb = bytes_sent / 1048576 redondeado a 2 decimales, deja solo las sesiones con mb > 100 y muestra source_ip, dest_ip, app y mb.',
      hints: ['alter crea columnas calculadas: alter mb = round(bytes_sent / 1048576, 2)', 'Después de alter puedes filtrar por la nueva columna.'],
      solution: 'dataset = panw_ngfw_traffic_raw | alter mb = round(bytes_sent / 1048576, 2) | filter mb > 100 | fields source_ip, dest_ip, app, mb',
      check: { cols: ['source_ip', 'dest_ip', 'app', 'mb'] },
      require: [[/\balter\b/i, 'Este desafío pide calcular la columna con alter.']],
      learn: 'alter no modifica los datos almacenados: calcula columnas al vuelo durante la consulta.',
    },
    {
      id: 'x10', level: 3, blueprint: '4.1', title: 'Tráfico normalizado con XDM',
      story: 'Quieres una consulta que funcione igual para cualquier firewall: usa el modelo de datos XDM.',
      task: 'Con datamodel sobre panw_ngfw_traffic_raw, filtra el tráfico hacia 185.220.101.47 y muestra xdm.source.ipv4 y xdm.target.port, una fila por combinación única.',
      hints: ['La fuente es: datamodel dataset = panw_ngfw_traffic_raw', 'Los campos normalizados empiezan con xdm. — usa dedup para combinaciones únicas.'],
      solution: 'datamodel dataset = panw_ngfw_traffic_raw | filter xdm.target.ipv4 = "185.220.101.47" | dedup xdm.source.ipv4, xdm.target.port | fields xdm.source.ipv4, xdm.target.port',
      check: { cols: ['xdm.source.ipv4', 'xdm.target.port'] },
      require: [[/datamodel/i, 'Debes consultar a través de datamodel (XDM).']],
      learn: 'XDM es un esquema unificado: las reglas de modelado mapean cada fuente a campos xdm.* para consultar distintos proveedores con la misma consulta.',
    },
    {
      id: 'x11', level: 3, blueprint: '2.2', title: 'Fuerza bruta en Okta (ITDR)',
      story: 'La alerta 1009 indica fuerza bruta seguida de login exitoso.',
      task: 'Con datamodel sobre okta_sso_raw cuenta los fallos (xdm.event.outcome = "FAILURE") por xdm.source.user.username y xdm.source.ipv4 en una columna fallos, y deja solo los grupos con 5 o más.',
      hints: ['comp count() as fallos by usuario, ip', 'Puedes filtrar después de comp: | filter fallos >= 5'],
      solution: 'datamodel dataset = okta_sso_raw | filter xdm.event.outcome = "FAILURE" | comp count() as fallos by xdm.source.user.username, xdm.source.ipv4 | filter fallos >= 5',
      check: { cols: ['xdm.source.user.username', 'xdm.source.ipv4', 'fallos'] },
      learn: 'Filtrar después de comp equivale a un HAVING de SQL. cvaldes tiene 3 fallos desde Chile: ruido normal que tu umbral descarta.',
    },
    {
      id: 'x12', level: 2, blueprint: '1.4', title: 'Fuentes de alerta',
      story: 'El jefe del SOC quiere saber qué motores generan las alertas graves.',
      task: 'En el dataset alerts, cuenta las alertas de severidad high o critical por alert_source (columna total), ordenadas de mayor a menor.',
      hints: ['severity in ("high", "critical")', 'comp count() as total by alert_source | sort desc total'],
      solution: 'dataset = alerts | filter severity in ("high", "critical") | comp count() as total by alert_source | sort desc total',
      check: { cols: ['alert_source', 'total'] },
      learn: 'Fuentes de alerta del blueprint (1.4): Correlation, XDR Agent, BIOC e IOC, además de Analytics e Identity Analytics.',
    },
    {
      id: 'x13', level: 2, blueprint: '5.2', title: 'Agentes que no reportan',
      story: 'Antes de aislar hosts necesitas saber qué agentes no están conectados.',
      task: 'En endpoints, lista endpoint_name, endpoint_status y agent_version de los agentes cuyo estado no sea CONNECTED.',
      hints: ['filter endpoint_status != "CONNECTED"'],
      solution: 'dataset = endpoints | filter endpoint_status != "CONNECTED" | fields endpoint_name, endpoint_status, agent_version',
      check: { exactColumns: true },
      learn: 'Estados del agente: Connected, Disconnected, Connection Lost (sin contacto 30 días por defecto) y Uninstalled.',
    },
    {
      id: 'x14', level: 3, blueprint: '2.6', title: 'Contexto del incidente con join',
      story: 'Para responder al incidente #214 necesitas el estado del agente de cada host involucrado.',
      task: 'Une alerts (incident_id = 214) con endpoints por nombre de host y muestra host_name y endpoint_status, una fila por host.',
      hints: ['join type = inner (dataset = endpoints | fields endpoint_name, endpoint_status) as ep ep.endpoint_name = host_name', 'Usa dedup host_name para una fila por host.'],
      solution: 'dataset = alerts | filter incident_id = 214 | join type = inner (dataset = endpoints | fields endpoint_name, endpoint_status) as ep ep.endpoint_name = host_name | dedup host_name | fields host_name, endpoint_status',
      check: { cols: ['host_name', 'endpoint_status'] },
      require: [[/\bjoin\b/i, 'Resuelve este desafío con join.']],
      learn: 'Los dos hosts del incidente están CONNECTED: puedes aislarlos (Endpoint isolation) desde el incidente o el Action Center.',
    },
    {
      id: 'x15', level: 3, blueprint: '2.7', title: 'Data stitching con network_story',
      story: 'El preset network_story une la conexión del endpoint con la sesión del firewall (data stitching).',
      task: 'Con preset = network_story, filtra las conexiones a 185.220.101.47 y muestra actor_process_image_name, fw_app y fw_rule_matched.',
      hints: ['La fuente es: preset = network_story'],
      solution: 'preset = network_story | filter action_remote_ip = "185.220.101.47" | fields actor_process_image_name, fw_app, fw_rule_matched',
      check: { exactColumns: true },
      require: [[/preset\s*=\s*network_story/i, 'Usa el preset network_story.']],
      learn: 'Data stitching une datos de distintas fuentes sobre el MISMO evento (endpoint + firewall). Alert grouping, en cambio, agrupa alertas distintas en un incidente.',
    },
    {
      id: 'x16', level: 3, blueprint: '4.4', title: 'Línea de tiempo por hora',
      story: 'Vas a armar la línea de tiempo del ataque en WS-FIN-07.',
      task: 'Agrupa los eventos de WS-FIN-07 en ventanas de 1 hora sobre _time y cuenta eventos (columna eventos), ordenado por _time ascendente.',
      hints: ['bin _time span = 1h redondea el tiempo al inicio de cada hora.', 'comp count() as eventos by _time | sort asc _time'],
      solution: 'dataset = xdr_data | filter agent_hostname = "WS-FIN-07" | bin _time span = 1h | comp count() as eventos by _time | sort asc _time',
      check: { cols: ['_time', 'eventos'], ordered: true },
      learn: 'bin + comp es la base de los widgets de series de tiempo en dashboards.',
    },
    {
      id: 'x17', level: 3, blueprint: '4.4', title: 'Regex: volcado de LSASS',
      story: 'La alerta 1005 menciona comsvcs.dll. Confirma el volcado de memoria.',
      task: 'Busca procesos cuya línea de comando coincida con la regex "comsvcs.*MiniDump" y muestra _time, agent_hostname y action_process_image_command_line.',
      hints: ['El operador de regex es ~=', 'filter action_process_image_command_line ~= "comsvcs.*MiniDump"'],
      solution: 'dataset = xdr_data | filter event_type = ENUM.PROCESS and action_process_image_command_line ~= "comsvcs.*MiniDump" | fields _time, agent_hostname, action_process_image_command_line',
      check: { exactColumns: true },
      require: [[/~=/, 'Este desafío es para practicar el operador ~= (regex).']],
      learn: 'MITRE T1003.001. Ojo: las regex distinguen mayúsculas aunque el resto de XQL no. La protección contra robo de credenciales del perfil de Malware es la que bloquearía esto.',
    },
    {
      id: 'x18', level: 4, blueprint: '2.5', title: 'Reto final: alcance del incidente',
      story: 'Para el informe necesitas todos los hosts que hablaron con CUALQUIERA de las dos IPs maliciosas.',
      task: 'Desde xdr_data (eventos de red), cuenta conexiones por agent_hostname y action_remote_ip hacia 185.220.101.47 o 45.137.21.9 (columna conexiones).',
      hints: ['action_remote_ip in ("185.220.101.47", "45.137.21.9")'],
      solution: 'dataset = xdr_data | filter event_type = ENUM.NETWORK and action_remote_ip in ("185.220.101.47", "45.137.21.9") | comp count() as conexiones by agent_hostname, action_remote_ip',
      check: { cols: ['agent_hostname', 'action_remote_ip', 'conexiones'] },
      learn: 'Siguiente paso real: agregar ambas IPs como IOC en TIM con veredicto Malicious y lanzar una búsqueda retroactiva.',
    },
  ];

  const SANDBOX = {
    id: 'sandbox', level: 0, blueprint: '4.3', title: 'Sandbox libre',
    story: 'Explora libremente todos los datasets. No hay validación.',
    task: 'Prueba cualquier consulta. Ideas: dataset = alerts | top 5 alert_name · dataset = panw_ngfw_threat_raw | fields threat_name, severity',
    hints: ['Abre el panel Esquema para ver campos.'],
    solution: 'dataset = alerts | comp count() as total by severity | sort desc total',
    check: null,
  };

  const api = { CHALLENGES, SANDBOX };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.XQL_CHALLENGES = api;
})(typeof window !== 'undefined' ? window : this);
