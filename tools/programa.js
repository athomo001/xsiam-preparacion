// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/**
 * Programa de estudios oficial de Palo Alto (9 secciones, 59 lecciones + 57 evaluaciones = 116).
 * Cada lección: [título, bloque donde empieza dentro del módulo, subtemas del blueprint que cubre].
 * Los títulos son los de la web del curso, tal cual, para ubicar la misma lección; entre paréntesis, el término correcto.
 * Los id de sección y de bloque no se cambian: las notas y el progreso guardados dependen de ellos.
 */
const T = '01_Modulos_Teoricos/';
module.exports = [
  { id: 'm11', title: 'Automatización', file: T + '08_Automatizacion_y_Playbooks.md', lessons: [
    ['Cortex: fundamentos de la automatización', 'intro', '3.1 3.2'],
    ['Cortex: plan de trabajo y tareas Playbook', 'plan-de-trabajo-y-tareas-del-manual', '3.1 3.2 3.3 6.1'],
    ['Cortex: trabajar con listas', 'trabajar-con-listas', '3.2'],
    ['Cortex: creación y gestión de empleos (Jobs)', 'creating-jobs', '3.1 3.2 6.1'],
    ['Cortex: funciones de automatización', 'cortex-automation-features', '2.4 3.1 3.2'],
  ] },
  { id: 'm10', title: 'Gestión de casos', file: T + '07_Gestion_de_Casos_e_Incidentes.md', lessons: [
    ['Cortex: trabajar con problemas (issues)', 'trabajar-con-issues', '1.1 1.2 2.3 2.7'],
    ['Cortex: trabajar con casos', 'trabajar-con-casos', '1.2 1.3 2.1 2.3 2.6'],
    ['Cortex: acciones de respuesta', 'acciones-de-respuesta', '2.4 5.3 5.4'],
    ['Cortex: acciones de respuesta avanzadas', 'acciones-de-respuesta-avanzadas', '2.4 5.4'],
    ['Cortex: Exclusiones y Excepciones', 'exclusionesy-excepciones', '1.2 5.1 6.4'],
    ['Cortex: análisis integrado', 'analisis-integrado', '1.1 2.2 2.3'],
    ['Cortex: análisis de la causalidad del problema', 'analisis-de-la-causalidad-de-los-issues', '2.2 2.7'],
    ['Cortex: creación y gestión de consultas', 'creacion-y-gestion-de-consultas', '2.5 4.5'],
    ['Cortex: reglas básicas', 'basic-rule-reglas-basicas', '1.4 2.5 6.3'],
    ['Cortex: alerta y detección', 'alerta-y-deteccion', '1.1 1.4 2.5'],
    ['Cortex: Gestión de casos', 'gestion-de-casos-3', '1.2 1.3 2.1 2.3 2.6'],
    ['Cortex: análisis y colaboración', 'analisis-y-colaboracion', '2.6 3.3'],
    ['Cortex: Forense', 'forensics-en-cortex-xsiam', '2.2'],
  ] },
  { id: 'm4', title: 'Gestión de plataforma', file: T + '01_Gestion_de_la_Plataforma.md', lessons: [
    ['Cortex: descripción general de la cartera Cortex', 'cortex-descripcion-general-del-portafolio', ''],
    ['Cortex: Componentes', 'componentes-de-cortex', ''],
    ['Cortex: Gestión de consola', 'consola-de-administracion', ''],
    ['Cortex: Dashboards e informes', 'paneles-de-control-e-informes-dashboards-and-reports', ''],
    ['Cortex: Cumplimiento en Ciberseguridad', 'cumplimiento-en-ciberseguridad', ''],
    ['Cortex: Gestión de acceso e infraestructura Cortex', 'infraestructura-y-acceso', ''],
    ['Cortex XSIAM: Copilot Cortex', 'cortexcopilot', ''],
    ['Cortex: trae tus propias llaves (BYOK)', 'cortex-traiga-sus-propias-claves-byok', ''],
    ['Gestión de licencias Multi-Tenant Cortex Enterprise', 'administracion-de-licencias-multiusuario-de-cortex-enterpris', ''],
    ['Operaciones Multi-Tenant de Cortex Enterprise', 'cortex-enterprise-operaciones-multiusuario', ''],
  ] },
  { id: 'm8', title: 'Consultando (XQL)', file: T + '05_Lenguaje_Consulta_XQL.md', lessons: [
    ['Cortex: Introducción a XQL', 'cortex-introduccion-a-xql', '4.3 4.4 4.5'],
    ['Cortex XQL: conceptos básicos de sintaxis', 'cortex-xql-conceptos-basicos-de-sintaxis', '4.3 4.4 4.5'],
    ['Cortex XQL: bloques de construcción (stages)', 'cortex-xql-bluiding-blocks', '4.3 4.4'],
    ['Cortex XQL: Funciones', 'cortex-xql-funciones', '4.3 4.4'],
    ['Cortex XQL: manipulación de objetos JSON', 'cortex-xql-manipulacion-de-objetos-json', '4.3 4.4'],
    ['Cortex XQL: tipos de datos', 'cortex-xql-tipos-de-datos', '4.3 4.4'],
    ['Cortex XQL: Operadores', 'cortex-xql-operadores', '4.3 4.4'],
    ['Cortex XQL: visualización de resultados de consultas', 'cortex-xql-visualizacion-de-resultados-de-consultas', '4.3 4.4 4.5'],
    ['Cortex XQL: uniones de conjuntos de datos (join)', 'cortex-xql-union-de-conjuntos-de-datos', '4.3 4.4'],
    ['Cortex XQL: reglas Parsing', 'cortex-xql-reglas-de-analisis-sintactico-parsingrules', '4.1 4.3'],
    ['Cortex XQL: uso de la función de llamada (call)', 'cortex-xql-uso-de-la-funcion-call', '4.5'],
    ['Funciones de Cortex Cloud: búsqueda de gráficos (grafos)', 'cortex-cloud-busqueda-en-grafos', ''],
  ] },
  { id: 'm9', title: 'Seguridad Runtime empresarial', file: T + '06_Runtime_Security_y_Deteccion.md', lessons: [
    ['Cortex: protección y gestión Endpoint', 'proteccion-y-gestion-de-endpoints', '5.1 5.2 5.3 5.4'],
    ['Cortex: Seguridad Runtime Cortex', 'runtime-security', '5.1 5.2 5.3'],
    ['Cortex: protección Malware', 'malware-protection', '5.1 5.4'],
    ['Cortex: protección contra exploits', 'exploit-protection-proteccion-contra-exploits', '5.1'],
    ['Cortex: perfiles, reglas de políticas y optimización', 'profiles-policy-rules-and-optimization', '5.1'],
  ] },
  { id: 'm7', title: 'Ingestión de datos', file: T + '04_Modelos_de_Datos_XDM.md', lessons: [
    ['Cortex: fuentes de datos', 'data-sources', '4.1 4.4'],
    ['Cortex: trabajar con dominios', 'working-with-domains', '2.1'],
    ['Cortex: trabajar con conjuntos de datos (datasets)', 'working-withdatasets', '4.3 4.4'],
    ['Cortex: modelos de datos', 'data-models', '4.1 4.2'],
  ] },
  { id: 'm6', title: 'Máquina virtual del corredor (Broker VM)', file: T + '03_Broker_VM_y_Conectividad.md', outOfScope: true, lessons: [
    ['Descripción general de la máquina virtual del corredor (Broker VM)', 'broker-vm', ''],
    ['Configuración de la máquina virtual del agente (Broker VM)', 'broker-vmsetup', ''],
    ['Gestión de VM de intermediario (Broker VM)', 'cortex-xsiam-administracion-de-broekr-vm', ''],
  ] },
  { id: 'm12', title: 'Inventario', file: T + '09_Inventario_y_Superficie_Ataque.md', lessons: [
    ['Cortex: descubrimiento y gestión de activos de red', 'network-asset-discovery-and-management', '6.6'],
  ] },
  { id: 'm5', title: 'Licencias y complementos', file: T + '02_Licenciamiento_Cortex.md', lessons: [
    ['Cortex: Licencias de Cortex', 'cortex-licensing-plans', ''],
    ['Cortex: ITDR', 'cortex-itdr', '1.3 2.2'],
    ['Cortex: Threat Intel', 'threat-intel-management', '6.1 6.2 6.3 6.4 6.5'],
    ['Cortex: seguridad avanzada del correo electrónico', 'advanced-email-security', ''],
    ['Introducción a XSIAM', 'xsiam', ''],
    ['Cortex XSIAM: Attack Surface Management', 'attack-surface-management', '6.6 6.7 6.8'],
  ] },
];
