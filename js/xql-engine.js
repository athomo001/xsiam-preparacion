// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/**
 * Mini motor XQL (Cortex Query Language) para entrenamiento.
 * Implementa un subconjunto realista: tokenizer + parser + intérprete en memoria.
 *
 * Soporta:
 *   Fuente:  dataset = x | dataset in (a, b) | preset = x | datamodel [dataset = x]
 *   Etapas:  config, filter, fields, alter, comp, sort, limit, dedup, top, join,
 *            union, arrayexpand, iploc, bin
 *   Operadores: = != < > <= >= ~= !~= contains, not contains, in, not in, incidr,
 *               and, or, not, + - * /
 *
 * Funciona en el navegador (window.XQL) y en Node (module.exports) para tests.
 */
(function (root) {
  'use strict';

  class XQLError extends Error {
    constructor(message, hint) {
      super(message);
      this.name = 'XQLError';
      this.hint = hint || null;
    }
  }

  // ------------------------------------------------------------------
  // Tokenizer
  // ------------------------------------------------------------------
  const MULTI_OPS = ['!~=', '!=', '<=', '>=', '~='];
  const SINGLE_OPS = ['=', '<', '>', '(', ')', ',', '+', '-', '*', '/', '|', '[', ']'];

  function tokenize(src) {
    const toks = [];
    let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '/' && src[i + 1] === '/') {
        while (i < src.length && src[i] !== '\n') i++;
        continue;
      }
      if (c === '/' && src[i + 1] === '*') {
        const end = src.indexOf('*/', i + 2);
        i = end < 0 ? src.length : end + 2;
        continue;
      }
      if (c === '"' || c === "'") {
        let j = i + 1;
        let s = '';
        while (j < src.length && src[j] !== c) {
          if (src[j] === '\\' && (src[j + 1] === c || src[j + 1] === '\\')) {
            s += src[j + 1];
            j += 2;
            continue;
          }
          s += src[j];
          j++;
        }
        if (j >= src.length) {
          throw new XQLError(`Cadena de texto sin cerrar (falta ${c}).`, 'Revisa las comillas: cada valor de texto debe abrir y cerrar con el mismo tipo de comilla.');
        }
        toks.push({ t: 'str', v: s, pos: i });
        i = j + 1;
        continue;
      }
      if (/[0-9]/.test(c)) {
        const m = /^\d+(\.\d+)?/.exec(src.slice(i));
        toks.push({ t: 'num', v: parseFloat(m[0]), pos: i });
        i += m[0].length;
        continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        const m = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(src.slice(i));
        toks.push({ t: 'id', v: m[0], pos: i });
        i += m[0].length;
        continue;
      }
      // Flecha JSON: root->A, root->B.D[1].E, root->F[], root->B{}
      if (c === '-' && src[i + 1] === '>') {
        const m = /^->\s*((?:\.?[A-Za-z_]\w*|\[\d*\]|\{\})*)/.exec(src.slice(i));
        if (!m[1]) throw new XQLError("Después de '->' falta la ruta del JSON.", 'Ejemplo: root->B.C para un valor, root->B.F[] para una lista, root->B{} para un objeto.');
        toks.push({ t: 'path', v: m[1], pos: i });
        i += m[0].length;
        continue;
      }
      const multi = MULTI_OPS.find(op => src.startsWith(op, i));
      if (multi) {
        toks.push({ t: 'op', v: multi, pos: i });
        i += multi.length;
        continue;
      }
      if (SINGLE_OPS.includes(c)) {
        toks.push({ t: 'op', v: c, pos: i });
        i++;
        continue;
      }
      if (c === '“' || c === '”' || c === '‘' || c === '’') {
        throw new XQLError('Comillas tipográficas detectadas (“ ”).', 'Usa comillas rectas " " — suele pasar al copiar desde Word o PDF.');
      }
      throw new XQLError(`Carácter inesperado '${c}' en la posición ${i + 1}.`);
    }
    return toks;
  }

  function splitStages(toks) {
    const stages = [[]];
    let depth = 0;
    for (const tk of toks) {
      if (tk.t === 'op' && tk.v === '(') depth++;
      if (tk.t === 'op' && tk.v === ')') depth--;
      if (tk.t === 'op' && tk.v === '|' && depth === 0) {
        stages.push([]);
        continue;
      }
      stages[stages.length - 1].push(tk);
    }
    return stages;
  }

  // ------------------------------------------------------------------
  // Token cursor
  // ------------------------------------------------------------------
  class Cursor {
    constructor(toks) { this.toks = toks; this.i = 0; }
    peek(o = 0) { return this.toks[this.i + o]; }
    next() { return this.toks[this.i++]; }
    eof() { return this.i >= this.toks.length; }
    isId(v, o = 0) {
      const t = this.peek(o);
      return t && t.t === 'id' && t.v.toLowerCase() === v;
    }
    isOp(v, o = 0) {
      const t = this.peek(o);
      return t && t.t === 'op' && t.v === v;
    }
    acceptId(v) { if (this.isId(v)) { this.i++; return true; } return false; }
    acceptOp(v) { if (this.isOp(v)) { this.i++; return true; } return false; }
    expectOp(v, ctx) {
      if (!this.acceptOp(v)) {
        const got = this.peek();
        throw new XQLError(`Se esperaba '${v}' ${ctx || ''} pero se encontró ${got ? `'${got.v}'` : 'el final de la etapa'}.`);
      }
    }
    expectIdent(ctx) {
      const t = this.next();
      if (!t || t.t !== 'id') {
        throw new XQLError(`Se esperaba un nombre de campo ${ctx || ''} pero se encontró ${t ? `'${t.v}'` : 'el final de la etapa'}.`);
      }
      return t.v;
    }
  }

  // ------------------------------------------------------------------
  // Expression parser (AST)
  // ------------------------------------------------------------------
  const CMP_OPS = ['=', '!=', '<', '>', '<=', '>=', '~=', '!~='];

  function parseExpr(c) { return parseOr(c); }

  function parseOr(c) {
    let left = parseAnd(c);
    while (c.isId('or')) {
      c.next();
      left = { k: 'or', a: left, b: parseAnd(c) };
    }
    return left;
  }

  function parseAnd(c) {
    let left = parseNot(c);
    while (c.isId('and')) {
      c.next();
      left = { k: 'and', a: left, b: parseNot(c) };
    }
    return left;
  }

  function parseNot(c) {
    // 'not' al inicio de una expresión siempre es prefijo; 'x not contains y' se maneja en parseCmp
    if (c.isId('not')) {
      c.next();
      return { k: 'not', a: parseNot(c) };
    }
    return parseCmp(c);
  }

  function parseList(c) {
    c.expectOp('(', 'para abrir la lista');
    const items = [];
    if (!c.isOp(')')) {
      do { items.push(parseAdd(c)); } while (c.acceptOp(','));
    }
    c.expectOp(')', 'para cerrar la lista');
    return items;
  }

  function parseCmp(c) {
    const left = parseAdd(c);
    const t = c.peek();
    if (!t) return left;
    if (t.t === 'op' && CMP_OPS.includes(t.v)) {
      c.next();
      return { k: 'cmp', op: t.v, a: left, b: parseAdd(c) };
    }
    let negate = false;
    if (c.isId('not') && (c.isId('contains', 1) || c.isId('in', 1) || c.isId('incidr', 1))) {
      c.next();
      negate = true;
    }
    if (c.acceptId('contains')) {
      const node = { k: 'contains', a: left, b: parseAdd(c) };
      return negate ? { k: 'not', a: node } : node;
    }
    if (c.acceptId('in')) {
      const node = { k: 'in', a: left, list: parseList(c) };
      return negate ? { k: 'not', a: node } : node;
    }
    if (c.acceptId('incidr')) {
      const node = { k: 'call', fn: 'incidr', args: [left, parseAdd(c)] };
      return negate ? { k: 'not', a: node } : node;
    }
    if (negate) throw new XQLError("Uso inválido de 'not'.");
    return left;
  }

  function parseAdd(c) {
    let left = parseMul(c);
    while (c.isOp('+') || c.isOp('-')) {
      const op = c.next().v;
      left = { k: 'arith', op, a: left, b: parseMul(c) };
    }
    return left;
  }

  function parseMul(c) {
    let left = parseUnary(c);
    while (c.isOp('*') || c.isOp('/')) {
      const op = c.next().v;
      left = { k: 'arith', op, a: left, b: parseUnary(c) };
    }
    return left;
  }

  function parseUnary(c) {
    if (c.acceptOp('-')) return { k: 'arith', op: '-', a: { k: 'lit', v: 0 }, b: parseUnary(c) };
    return parsePrimary(c);
  }

  // Nombres de evento que se pueden escribir con ENUM. o sin él
  const BARE_ENUM = /^(PROCESS|FILE|NETWORK|REGISTRY|LOAD_IMAGE|INJECTION|EVENT_LOG|STORY|LOGIN_EVENT)$/;

  function parsePrimary(c) {
    const e = parseAtom(c);
    const p = c.peek();
    if (!p || p.t !== 'path') return e;
    c.next();
    const fn = p.v.endsWith('[]') ? 'json_extract_array' : p.v.endsWith('{}') ? 'json_extract' : 'json_extract_scalar';
    return { k: 'call', fn, args: [e, { k: 'lit', v: p.v.replace(/(\[\]|\{\})$/, '') }] };
  }

  function parseAtom(c) {
    const t = c.next();
    if (!t) throw new XQLError('La expresión está incompleta.', 'Revisa que cada operador tenga un valor a ambos lados.');
    if (t.t === 'num' || t.t === 'str') return { k: 'lit', v: t.v };
    if (t.t === 'op' && t.v === '(') {
      const e = parseExpr(c);
      c.expectOp(')', 'para cerrar el paréntesis');
      return e;
    }
    if (t.t === 'id') {
      const low = t.v.toLowerCase();
      if (low === 'true') return { k: 'lit', v: true };
      if (low === 'false') return { k: 'lit', v: false };
      if (low === 'null') return { k: 'lit', v: null };
      if (/^enum\./i.test(t.v)) return { k: 'lit', v: t.v.slice(5).toUpperCase(), isEnum: true };
      if (c.isOp('(')) {
        c.next();
        const args = [];
        if (!c.isOp(')')) {
          do { args.push(parseExpr(c)); } while (c.acceptOp(','));
        }
        c.expectOp(')', `para cerrar la función ${t.v}()`);
        return { k: 'call', fn: low, args };
      }
      if (BARE_ENUM.test(t.v)) return { k: 'lit', v: t.v, isEnum: true };
      return { k: 'field', name: t.v };
    }
    throw new XQLError(`Token inesperado '${t.v}'.`);
  }

  // ------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------
  function isNull(v) { return v === null || v === undefined; }

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    const d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return d[m][n];
  }

  function suggest(name, candidates) {
    let best = null, bestD = Infinity;
    for (const cand of candidates) {
      const dist = levenshtein(name.toLowerCase(), cand.toLowerCase());
      if (dist < bestD) { bestD = dist; best = cand; }
    }
    return bestD <= Math.max(3, Math.floor(name.length / 3)) ? best : null;
  }

  function ipToInt(ip) {
    const p = String(ip).split('.');
    if (p.length !== 4) return null;
    let n = 0;
    for (const x of p) {
      const v = Number(x);
      if (!Number.isInteger(v) || v < 0 || v > 255) return null;
      n = n * 256 + v;
    }
    return n;
  }

  function inCidr(ip, cidr) {
    if (isNull(ip) || isNull(cidr)) return false;
    const [net, bitsStr] = String(cidr).split('/');
    const bits = bitsStr === undefined ? 32 : Number(bitsStr);
    const a = ipToInt(ip), b = ipToInt(net);
    if (a === null || b === null) return false;
    if (bits === 0) return true;
    const mask = Math.pow(2, 32) - Math.pow(2, 32 - bits);
    return Math.floor(a / Math.pow(2, 32 - bits)) === Math.floor(b / Math.pow(2, 32 - bits)) && mask > 0;
  }

  function wildcardToRegex(s, ci) {
    const esc = s.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    return new RegExp(`^${esc}$`, ci ? 'i' : '');
  }

  function toNum(v) {
    if (typeof v === 'number') return v;
    if (typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v))) return Number(v);
    return null;
  }

  function cmpValues(a, b, ci) {
    if (isNull(a) || isNull(b)) return null;
    const na = toNum(a), nb = toNum(b);
    if (na !== null && nb !== null && (typeof a === 'number' || typeof b === 'number')) {
      return na < nb ? -1 : na > nb ? 1 : 0;
    }
    let sa = String(a), sb = String(b);
    if (ci) { sa = sa.toLowerCase(); sb = sb.toLowerCase(); }
    return sa < sb ? -1 : sa > sb ? 1 : 0;
  }

  const UNIT_MS = { s: 1000, m: 60000, h: 3600000, d: 86400000 };

  function fmtTime(ms) {
    const d = new Date(ms);
    const p = n => String(n).padStart(2, '0');
    return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
  }

  // ------------------------------------------------------------------
  // Evaluator
  // ------------------------------------------------------------------
  function makeEvaluator(ctx) {
    const ci = () => !ctx.caseSensitive;

    function resolveField(row, name) {
      if (Object.prototype.hasOwnProperty.call(row, name)) return row[name];
      if (ctx.knownFields.has(name)) return null;
      const cand = suggest(name, Array.from(ctx.knownFields));
      throw new XQLError(
        `Campo desconocido '${name}' en este dataset.`,
        cand ? `¿Quisiste decir '${cand}'? Abre el panel "Esquema" para ver los campos disponibles.` : 'Abre el panel "Esquema" para ver los campos disponibles.'
      );
    }

    // Ruta de JSON con puntos o corchetes: $.B.D[1].E es lo mismo que $['B']['D'][1]['E']
    function jsonAt(json, path) {
      try {
        let obj = typeof json === 'string' ? JSON.parse(json) : json;
        for (const m of String(path).replace(/^\$/, '').matchAll(/\[\s*(\d+)\s*\]|\[\s*['"]([^'"]+)['"]\s*\]|\.?([^.[\]]+)/g)) {
          if (isNull(obj)) return null;
          obj = obj[m[1] ?? m[2] ?? m[3]];
        }
        return obj;
      } catch (e) { return null; }
    }
    function sameType(list, fn) {
      const bad = list.find(v => !isNull(v) && typeof v !== typeof list[0]);
      const es = v => typeof v === 'number' ? 'número' : 'texto';
      if (bad !== undefined) throw new XQLError(`${fn}: todos los valores deben ser del mismo tipo. El primero es ${es(list[0])} y ${JSON.stringify(bad)} es ${es(bad)}.`, 'Las comillas deciden: "10" es texto y 10 es número.');
      return list;
    }

    const FUNCS = {
      lowercase: ([s]) => isNull(s) ? null : String(s).toLowerCase(),
      uppercase: ([s]) => isNull(s) ? null : String(s).toUpperCase(),
      trim: ([s]) => isNull(s) ? null : String(s).trim(),
      concat: (args) => args.map(a => isNull(a) ? '' : String(a)).join(''),
      len: ([s]) => isNull(s) ? null : String(s).length,
      to_string: ([v]) => isNull(v) ? null : String(v),
      to_integer: ([v]) => { const n = toNum(v); return n === null ? null : Math.trunc(n); },
      to_number: ([v]) => toNum(v),
      to_float: ([v]) => toNum(v),
      round: ([v, d]) => { const n = toNum(v); if (n === null) return null; const f = Math.pow(10, d || 0); return Math.round(n * f) / f; },
      floor: ([v]) => { const n = toNum(v); return n === null ? null : Math.floor(n); },
      add: ([a, b]) => (toNum(a) || 0) + (toNum(b) || 0),
      subtract: ([a, b]) => (toNum(a) || 0) - (toNum(b) || 0),
      multiply: ([a, b]) => (toNum(a) || 0) * (toNum(b) || 0),
      divide: ([a, b]) => { const nb = toNum(b); return !nb ? null : (toNum(a) || 0) / nb; },
      coalesce: (args) => { for (const a of args) if (!isNull(a) && a !== '') return a; return null; },
      if: ([cond, a, b]) => cond ? a : (b === undefined ? null : b),
      split: ([s, d]) => isNull(s) ? null : String(s).split(isNull(d) ? ',' : String(d)),
      arrayindex: ([arr, i]) => {
        if (!Array.isArray(arr)) return null;
        const idx = i < 0 ? arr.length + i : i;
        return arr[idx] === undefined ? null : arr[idx];
      },
      array_length: ([arr]) => Array.isArray(arr) ? arr.length : null,
      arraystring: ([arr, d]) => Array.isArray(arr) ? arr.join(isNull(d) ? ',' : d) : null,
      replace: ([s, a, b]) => isNull(s) ? null : String(s).split(String(a)).join(isNull(b) ? '' : String(b)),
      regextract: ([s, re]) => {
        if (isNull(s)) return [];
        const r = new RegExp(re, 'g');
        const out = [];
        let m;
        while ((m = r.exec(String(s))) !== null) {
          out.push(m[1] !== undefined ? m[1] : m[0]);
          if (m[0] === '') r.lastIndex++;
        }
        return out;
      },
      json_extract_scalar: ([json, path]) => { const v = jsonAt(json, path); return isNull(v) || typeof v === 'object' ? null : v; },
      // Devuelve un solo texto, aunque dentro haya una lista: para tomar elementos hay que usar json_extract_array
      json_extract: ([json, path]) => { const v = jsonAt(json, path); return isNull(v) ? null : JSON.stringify(v); },
      json_extract_array: ([json, path]) => { const v = jsonAt(json, path); return Array.isArray(v) ? v.map(x => typeof x === 'object' ? JSON.stringify(x) : String(x)) : null; },
      to_json_string: ([v]) => isNull(v) ? null : typeof v === 'string' ? v : JSON.stringify(v),
      object_create: args => {
        if (!args.length || args.length % 2) throw new XQLError('object_create necesita pares: nombre, valor, nombre, valor...', 'Ejemplo: object_create("user", "SAR", "pass", "MER")');
        return JSON.stringify(Object.fromEntries(Array.from({ length: args.length / 2 }, (_, i) => [args[2 * i], args[2 * i + 1]])));
      },
      arraycreate: args => {
        if (!args.length) throw new XQLError('arraycreate necesita al menos un valor.', 'Ejemplo: arraycreate(10)');
        return sameType(args, 'arraycreate');
      },
      arrayconcat: args => sameType(args.flat(), 'arrayconcat'),
      arraydistinct: ([arr]) => Array.isArray(arr) ? [...new Set(arr)] : null,
      pow: ([a, b]) => Math.pow(toNum(a), toNum(b)),
      incidr: ([ip, cidr]) => String(cidr === null || cidr === undefined ? '' : cidr).split(',').some(r => inCidr(ip, r.trim())),
      timestamp_diff: ([a, b, unit]) => {
        if (isNull(a) || isNull(b)) return null;
        const u = { SECOND: 1000, MINUTE: 60000, HOUR: 3600000, DAY: 86400000 }[String(unit || 'SECOND').toUpperCase()] || 1000;
        return Math.trunc((a - b) / u);
      },
      extract_time: ([t, part]) => {
        if (isNull(t)) return null;
        const d = new Date(t);
        const P = String(part).toUpperCase();
        return { YEAR: d.getUTCFullYear(), MONTH: d.getUTCMonth() + 1, DAY: d.getUTCDate(), HOUR: d.getUTCHours(), MINUTE: d.getUTCMinutes(), SECOND: d.getUTCSeconds(), DAYOFWEEK: d.getUTCDay() + 1 }[P] ?? null;
      },
      format_timestamp: ([fmt, t]) => {
        if (isNull(t)) return null;
        const d = new Date(t);
        const p = n => String(n).padStart(2, '0');
        return String(fmt).replace('%Y', d.getUTCFullYear()).replace('%m', p(d.getUTCMonth() + 1)).replace('%d', p(d.getUTCDate()))
          .replace('%H', p(d.getUTCHours())).replace('%M', p(d.getUTCMinutes())).replace('%S', p(d.getUTCSeconds()));
      },
      current_time: () => ctx.now,
    };

    function ev(node, row) {
      switch (node.k) {
        case 'lit': return node.v;
        case 'field': return resolveField(row, node.name);
        case 'and': return truthy(ev(node.a, row)) && truthy(ev(node.b, row));
        case 'or': return truthy(ev(node.a, row)) || truthy(ev(node.b, row));
        case 'not': return !truthy(ev(node.a, row));
        case 'arith': {
          const x = ev(node.a, row), y = ev(node.b, row), a = toNum(x), b = toNum(y);
          // Con textos, + une (igual que concat)
          if (node.op === '+' && typeof x === 'string' && typeof y === 'string' && (a === null || b === null)) return x + y;
          if (a === null || b === null) return null;
          switch (node.op) {
            case '+': return a + b;
            case '-': return a - b;
            case '*': return a * b;
            case '/': return b === 0 ? null : a / b;
          }
          return null;
        }
        case 'cmp': {
          const a = ev(node.a, row), b = ev(node.b, row);
          if (node.op === '=' && (b === null || a === null)) return isNull(a) && isNull(b);
          if (node.op === '!=' && (b === null || a === null)) return !(isNull(a) && isNull(b));
          if (node.op === '~=' || node.op === '!~=') {
            // Las regex de XQL distinguen mayúsculas aunque case_sensitive sea false
            if (isNull(a)) return node.op === '!~=';
            try { const m = new RegExp(String(b)).test(String(a)); return node.op === '~=' ? m : !m; }
            catch (e) { throw new XQLError(`Expresión regular inválida: ${b}`); }
          }
          const r = cmpValues(a, b, ci());
          if (r === null) return false;
          return { '=': r === 0, '!=': r !== 0, '<': r < 0, '>': r > 0, '<=': r <= 0, '>=': r >= 0 }[node.op];
        }
        case 'contains': {
          const a = ev(node.a, row), b = ev(node.b, row);
          if (isNull(a) || isNull(b)) return false;
          if (Array.isArray(a)) return a.some(x => ci() ? String(x).toLowerCase().includes(String(b).toLowerCase()) : String(x).includes(String(b)));
          return ci() ? String(a).toLowerCase().includes(String(b).toLowerCase()) : String(a).includes(String(b));
        }
        case 'in': {
          const a = ev(node.a, row);
          if (isNull(a)) return false;
          return node.list.some(item => {
            const v = ev(item, row);
            if (typeof v === 'string' && v.includes('*')) return wildcardToRegex(v, ci()).test(String(a));
            return cmpValues(a, v, ci()) === 0;
          });
        }
        case 'call': {
          const fn = FUNCS[node.fn];
          if (!fn) {
            const cand = suggest(node.fn, Object.keys(FUNCS));
            throw new XQLError(`Función no soportada '${node.fn}()'.`, cand ? `¿Quisiste decir '${cand}()'?` : null);
          }
          return fn(node.args.map(a => ev(a, row)));
        }
      }
      throw new XQLError('Expresión no reconocida.');
    }
    return ev;
  }

  function truthy(v) { return !(v === false || v === null || v === undefined || v === 0 || v === ''); }

  // ------------------------------------------------------------------
  // Stage parsers & executors
  // ------------------------------------------------------------------
  const AGGS = ['count', 'count_distinct', 'sum', 'avg', 'min', 'max', 'values', 'list', 'earliest', 'latest', 'first', 'last'];
  const SUPPORTED_STAGES = ['filter', 'fields', 'alter', 'comp', 'sort', 'limit', 'dedup', 'top', 'join', 'union', 'arrayexpand', 'iploc', 'bin', 'config', 'view'];

  function parseFieldList(c, ctxName) {
    const out = [];
    do {
      let exclude = false;
      if (c.acceptOp('-')) exclude = true;
      const name = c.expectIdent(ctxName);
      if (c.acceptOp('*')) { out.push({ name, all: true, exclude }); continue; }
      let alias = null;
      if (c.acceptId('as')) alias = c.expectIdent('después de "as"');
      out.push({ name, alias, exclude });
    } while (c.acceptOp(','));
    return out;
  }

  function aggregate(fn, values, rows) {
    const nn = values.filter(v => !isNull(v));
    switch (fn) {
      case 'count': return rows === null ? nn.length : rows;
      case 'count_distinct': return new Set(nn.map(v => JSON.stringify(v))).size;
      case 'sum': return nn.reduce((s, v) => s + (toNum(v) || 0), 0);
      case 'avg': return nn.length ? Math.round(nn.reduce((s, v) => s + (toNum(v) || 0), 0) / nn.length * 100) / 100 : null;
      case 'min': return nn.length ? nn.reduce((m, v) => (cmpValues(v, m) < 0 ? v : m)) : null;
      case 'max': return nn.length ? nn.reduce((m, v) => (cmpValues(v, m) > 0 ? v : m)) : null;
      case 'values': return Array.from(new Set(nn.map(String))).sort();
      case 'list': return nn.slice(0, 100);
      case 'earliest': case 'first': return nn.length ? nn[0] : null;
      case 'latest': case 'last': return nn.length ? nn[nn.length - 1] : null;
    }
    return null;
  }

  function parseSpan(s) {
    const m = /^(\d+)\s*([smhd])$/i.exec(String(s).trim());
    if (!m) throw new XQLError(`Span inválido '${s}'. Usa por ejemplo span = 1h, 30m, 1d.`);
    return Number(m[1]) * UNIT_MS[m[2].toLowerCase()];
  }

  // ------------------------------------------------------------------
  // Engine
  // ------------------------------------------------------------------
  /**
   * @param {object} catalog  { datasets: {name: {rows, description}}, presets: {name: fn(catalog)->rows},
   *                            datamodels: {datasetName: fn(row)->xdmRow}, iploc: {ip: {country, city, asn}} }
   */
  function createEngine(catalog) {

    function sourceRows(name, kind) {
      if (kind === 'preset') {
        const p = catalog.presets[name];
        if (!p) {
          const cand = suggest(name, Object.keys(catalog.presets));
          throw new XQLError(`Preset desconocido '${name}'.`, cand ? `¿Quisiste decir '${cand}'?` : `Presets disponibles: ${Object.keys(catalog.presets).join(', ')}`);
        }
        return p(catalog);
      }
      if (kind === 'datamodel') {
        const mapper = catalog.datamodels[name];
        if (!mapper) {
          throw new XQLError(`El dataset '${name}' no tiene un modelo XDM mapeado en el laboratorio.`, `Datasets con modelo XDM: ${Object.keys(catalog.datamodels).join(', ')}`);
        }
        return catalog.datasets[name].rows.map(mapper);
      }
      const ds = catalog.datasets[name];
      if (!ds) {
        const cand = suggest(name, Object.keys(catalog.datasets));
        throw new XQLError(`Dataset desconocido '${name}'.`, cand ? `¿Quisiste decir '${cand}'?` : `Datasets disponibles: ${Object.keys(catalog.datasets).join(', ')}`);
      }
      return ds.rows.map(r => Object.assign({}, r));
    }

    function parseSource(c, state) {
      // dataset = x | dataset in (a,b) | preset = x | datamodel [dataset = x | dataset in (a,b)]
      let kind = 'dataset';
      if (c.acceptId('datamodel')) {
        kind = 'datamodel';
        if (c.eof()) return Object.keys(catalog.datamodels).flatMap(n => sourceRows(n, 'datamodel'));
        if (!c.acceptId('dataset')) throw new XQLError("Después de 'datamodel' se espera 'dataset = <nombre>' o nada.");
      } else if (c.acceptId('preset')) {
        kind = 'preset';
      } else if (!c.acceptId('dataset')) {
        const first = c.peek();
        throw new XQLError(
          `La consulta debe comenzar con una fuente de datos, no con '${first ? first.v : ''}'.`,
          'Empieza con: dataset = xdr_data   (o preset = network_story, o datamodel dataset = panw_ngfw_traffic_raw)'
        );
      }
      let names = [];
      if (c.acceptOp('=')) {
        names = [c.expectIdent('(nombre del dataset)')];
      } else if (c.acceptId('in')) {
        c.expectOp('(');
        do { names.push(c.expectIdent('(nombre del dataset)')); } while (c.acceptOp(','));
        c.expectOp(')');
      } else {
        throw new XQLError(`Se esperaba '=' después de '${kind}'.`, `Ejemplo: ${kind === 'datamodel' ? 'datamodel dataset' : kind} = xdr_data`);
      }
      if (!c.eof()) throw new XQLError(`Texto inesperado '${c.peek().v}' después de la fuente de datos. ¿Olvidaste un pipe '|'?`);
      state.sourceKind = kind;
      state.sourceNames = names;
      return names.flatMap(n => sourceRows(n, kind));
    }

    function knownFieldsOf(rows) {
      const s = new Set();
      for (const r of rows) for (const k of Object.keys(r)) s.add(k);
      return s;
    }

    function run(query, opts = {}) {
      const t0 = Date.now();
      if (!query || !query.trim()) throw new XQLError('La consulta está vacía.');
      const toks = tokenize(query);
      const stages = splitStages(toks).filter(s => s.length);
      if (!stages.length) throw new XQLError('La consulta está vacía.');

      // XQL es case-insensitive por defecto (config case_sensitive = false)
      const state = { caseSensitive: false, warnings: [], stagesUsed: [], now: catalog.now || Date.now() };
      let rows = null;
      let columns = null;

      const ctx = {
        get caseSensitive() { return state.caseSensitive; },
        knownFields: new Set(),
        now: state.now,
      };
      const ev = makeEvaluator(ctx);

      for (let si = 0; si < stages.length; si++) {
        const c = new Cursor(stages[si]);
        const head = c.peek();
        const kw = head.t === 'id' ? head.v.toLowerCase() : null;

        if (kw === 'config') {
          c.next();
          if (rows !== null) throw new XQLError("'config' tiene que ir en la primera línea, antes de dataset.");
          if (c.eof()) throw new XQLError("La etapa 'config' necesita un parámetro.", 'Ejemplo: config case_sensitive = true');
          while (!c.eof()) {
            const key = c.expectIdent('después de config').toLowerCase();
            if (key === 'case_sensitive') {
              c.expectOp('=');
              const v = c.next();
              state.caseSensitive = !!v && String(v.v).toLowerCase() === 'true';
            } else if (key === 'timeframe') {
              if (c.acceptId('between')) { c.next(); c.acceptId('and'); c.next(); }
              else { c.expectOp('='); c.next(); if (c.peek() && c.peek().t === 'id' && !['case_sensitive', 'timeframe'].includes(c.peek().v.toLowerCase())) c.next(); }
              state.warnings.push('config timeframe es aceptado pero ignorado: el laboratorio contiene un solo día de telemetría.');
            } else {
              throw new XQLError(`Parámetro de config desconocido '${key}'.`, 'Usa: config case_sensitive = true | false, o config timeframe = 7d');
            }
          }
          state.stagesUsed.push('config');
          continue;
        }

        if (rows === null) {
          rows = parseSource(c, state);
          ctx.knownFields = knownFieldsOf(rows);
          if (state.sourceKind === 'dataset') {
            for (const n of state.sourceNames) {
              const sch = catalog.datasets[n] && catalog.datasets[n].schema;
              if (sch) sch.forEach(f => ctx.knownFields.add(f));
            }
          }
          state.stagesUsed.push(state.sourceKind);
          continue;
        }

        if (!kw) throw new XQLError(`Cada etapa debe empezar con un comando (filter, fields, alter, comp...). Se encontró '${head.v}'.`);
        c.next();
        state.stagesUsed.push(kw);

        switch (kw) {
          case 'filter': {
            if (c.eof()) throw new XQLError("La etapa 'filter' necesita una condición.", 'Ejemplo: | filter event_type = ENUM.PROCESS');
            const expr = parseExpr(c);
            if (!c.eof()) throw new XQLError(`Texto inesperado '${c.peek().v}' en filter. ¿Falta 'and'/'or' entre condiciones?`);
            rows = rows.filter(r => truthy(ev(expr, r)));
            break;
          }
          case 'fields': {
            // Asterisco al final: todos los campos que empiezan así
            const list = parseFieldList(c, 'en fields').flatMap(f => {
              if (!f.all) return f;
              const hit = [...ctx.knownFields].filter(k => k.startsWith(f.name));
              if (!hit.length) throw new XQLError(`Ningún campo empieza por '${f.name}'.`);
              return hit.map(name => ({ name, alias: null, exclude: f.exclude }));
            });
            const excl = list.filter(f => f.exclude);
            const incl = list.filter(f => !f.exclude);
            for (const f of list) {
              if (!ctx.knownFields.has(f.name)) {
                const cand = suggest(f.name, Array.from(ctx.knownFields));
                throw new XQLError(`Campo desconocido '${f.name}' en fields.`, cand ? `¿Quisiste decir '${cand}'?` : null);
              }
            }
            if (incl.length) {
              rows = rows.map(r => {
                const o = {};
                for (const f of incl) o[f.alias || f.name] = isNull(r[f.name]) ? null : r[f.name];
                return o;
              });
              columns = incl.map(f => f.alias || f.name);
            } else {
              rows = rows.map(r => {
                const o = Object.assign({}, r);
                for (const f of excl) delete o[f.name];
                return o;
              });
              if (columns) columns = columns.filter(cn => !excl.some(f => f.name === cn));
            }
            ctx.knownFields = new Set(columns || knownFieldsOf(rows));
            break;
          }
          case 'alter': {
            const assigns = [];
            do {
              const name = c.expectIdent('en alter');
              c.expectOp('=', `después de '${name}' en alter`);
              assigns.push({ name, expr: parseExpr(c) });
            } while (c.acceptOp(','));
            if (!c.eof()) throw new XQLError(`Texto inesperado '${c.peek().v}' en alter.`);
            for (const a of assigns) {
              rows = rows.map(r => Object.assign(r, { [a.name]: ev(a.expr, r) }));
              ctx.knownFields.add(a.name);
              if (columns && !columns.includes(a.name)) columns.push(a.name);
            }
            break;
          }
          case 'comp': {
            const aggs = [];
            do {
              const fnTok = c.next();
              if (!fnTok || fnTok.t !== 'id' || !AGGS.includes(fnTok.v.toLowerCase())) {
                throw new XQLError(`Función de agregación no válida '${fnTok ? fnTok.v : ''}'.`, `Funciones válidas: ${AGGS.join(', ')}`);
              }
              const fn = fnTok.v.toLowerCase();
              c.expectOp('(', `después de ${fn}`);
              let field = null;
              if (!c.isOp(')')) field = c.expectIdent(`dentro de ${fn}()`);
              c.expectOp(')', `para cerrar ${fn}(`);
              if (field && !ctx.knownFields.has(field)) {
                const cand = suggest(field, Array.from(ctx.knownFields));
                throw new XQLError(`Campo desconocido '${field}' en comp.`, cand ? `¿Quisiste decir '${cand}'?` : null);
              }
              if (!field && fn !== 'count') throw new XQLError(`${fn}() necesita un campo, por ejemplo ${fn}(action_remote_ip).`);
              let alias = null;
              if (c.acceptId('as')) alias = c.expectIdent('después de "as"');
              aggs.push({ fn, field, alias: alias || (field ? `${fn}_${field}` : fn) });
            } while (c.acceptOp(','));
            let by = [];
            if (c.acceptId('by')) {
              do { by.push(c.expectIdent('después de "by"')); } while (c.acceptOp(','));
              for (const b of by) {
                if (!ctx.knownFields.has(b)) {
                  const cand = suggest(b, Array.from(ctx.knownFields));
                  throw new XQLError(`Campo desconocido '${b}' en "by".`, cand ? `¿Quisiste decir '${cand}'?` : null);
                }
              }
            }
            let addraw = false;
            if (c.acceptId('addrawdata')) { c.expectOp('='); addraw = String(c.next().v).toLowerCase() === 'true'; }
            if (!c.eof()) throw new XQLError(`Texto inesperado '${c.peek().v}' en comp. ¿Falta una coma o la palabra 'by'?`);
            const groups = new Map();
            for (const r of rows) {
              const key = JSON.stringify(by.map(b => r[b] === undefined ? null : r[b]));
              if (!groups.has(key)) groups.set(key, []);
              groups.get(key).push(r);
            }
            if (!by.length && !groups.size) groups.set('[]', []);
            const out = [];
            for (const [key, grp] of groups) {
              const keys = JSON.parse(key);
              const o = {};
              by.forEach((b, i) => { o[b] = keys[i]; });
              for (const a of aggs) {
                o[a.alias] = a.field ? aggregate(a.fn, grp.map(r => r[a.field]), null) : aggregate(a.fn, [], grp.length);
              }
              if (addraw) o._raw_count = grp.length;
              out.push(o);
            }
            rows = out;
            columns = by.concat(aggs.map(a => a.alias));
            ctx.knownFields = new Set(columns);
            break;
          }
          case 'sort': {
            const keys = [];
            do {
              let dir = 'asc';
              if (c.acceptId('asc')) dir = 'asc';
              else if (c.acceptId('desc')) dir = 'desc';
              const f = c.expectIdent('en sort');
              if (c.acceptId('desc')) dir = 'desc'; else c.acceptId('asc');
              if (!ctx.knownFields.has(f)) {
                const cand = suggest(f, Array.from(ctx.knownFields));
                throw new XQLError(`Campo desconocido '${f}' en sort.`, cand ? `¿Quisiste decir '${cand}'?` : null);
              }
              keys.push({ f, dir });
            } while (c.acceptOp(','));
            rows = rows.slice().sort((a, b) => {
              for (const k of keys) {
                const av = a[k.f], bv = b[k.f];
                if (isNull(av) && isNull(bv)) continue;
                if (isNull(av)) return 1;
                if (isNull(bv)) return -1;
                const r = cmpValues(av, bv, false);
                if (r) return k.dir === 'desc' ? -r : r;
              }
              return 0;
            });
            break;
          }
          case 'limit': {
            const n = c.next();
            if (!n || n.t !== 'num') throw new XQLError("La etapa 'limit' necesita un número, por ejemplo: | limit 10");
            rows = rows.slice(0, n.v);
            break;
          }
          case 'dedup': {
            const fieldsList = [];
            do { fieldsList.push(c.expectIdent('en dedup')); } while (c.acceptOp(','));
            let byDir = null, byField = null;
            if (c.acceptId('by')) {
              byDir = c.acceptId('desc') ? 'desc' : (c.acceptId('asc'), 'asc');
              byField = c.expectIdent('después de by');
            }
            let src = rows;
            if (byField) {
              src = rows.slice().sort((a, b) => {
                const r = cmpValues(a[byField], b[byField], false) || 0;
                return byDir === 'desc' ? -r : r;
              });
            }
            const seen = new Set();
            rows = src.filter(r => {
              const k = JSON.stringify(fieldsList.map(f => r[f]));
              if (seen.has(k)) return false;
              seen.add(k);
              return true;
            });
            break;
          }
          case 'top': {
            let n = 10;
            if (c.peek() && c.peek().t === 'num') n = c.next().v;
            const f = c.expectIdent('en top');
            let by = null;
            if (c.acceptId('by')) by = c.expectIdent('después de by');
            const counts = new Map();
            for (const r of rows) {
              const k = JSON.stringify([by ? r[by] : null, r[f]]);
              counts.set(k, (counts.get(k) || 0) + 1);
            }
            const total = rows.length || 1;
            rows = Array.from(counts.entries()).map(([k, cnt]) => {
              const [bv, fv] = JSON.parse(k);
              const o = {};
              if (by) o[by] = bv;
              o[f] = fv;
              o.TOP_COUNT = cnt;
              o.TOP_PERCENT = Math.round(cnt / total * 10000) / 100;
              return o;
            }).sort((a, b) => b.TOP_COUNT - a.TOP_COUNT).slice(0, n);
            columns = (by ? [by] : []).concat([f, 'TOP_COUNT', 'TOP_PERCENT']);
            ctx.knownFields = new Set(columns);
            break;
          }
          case 'join': {
            // join [type = inner|left] (subquery) as alias alias.f = f
            let type = 'inner', conflict = 'right';
            for (;;) {
              if (c.acceptId('type')) {
                c.expectOp('=');
                type = c.expectIdent('tipo de join').toLowerCase();
                if (!['inner', 'left', 'right'].includes(type)) throw new XQLError(`Tipo de join no soportado en el laboratorio '${type}'. Usa inner, left o right.`);
              } else if (c.acceptId('conflict_strategy')) {
                c.expectOp('=');
                conflict = c.expectIdent('conflict_strategy').toLowerCase();
                if (!['left', 'right', 'both'].includes(conflict)) throw new XQLError('conflict_strategy debe ser left, right o both.');
              } else break;
            }
            const sub = extractSubquery(c, query, stages[si]);
            if (!c.acceptId('as')) throw new XQLError("join requiere un alias: join (subconsulta) as alias alias.campo = campo");
            const alias = c.expectIdent('alias del join');
            if (c.eof()) throw new XQLError('Al join le falta la condición.', `Ejemplo: as ${alias} ${alias}.campo = campo`);
            const condTok = parseExpr(c);
            const sres = run(sub, { nested: true });
            const pairs = [];
            let never = false; // condición fija: true = true une todo con todo; true = false no une nada
            const collect = n => {
              if (n.k === 'cmp' && n.op === '=' && n.a.k === 'lit' && n.b.k === 'lit') { never = never || n.a.v !== n.b.v; return; }
              if (n.k === 'and') { collect(n.a); collect(n.b); return; }
              if (n.k === 'cmp' && n.op === '=' && n.a.k === 'field' && n.b.k === 'field') { pairs.push([n.a.name, n.b.name]); return; }
              throw new XQLError('La condición de join debe ser igualdad entre campos: alias.campo = campo');
            };
            collect(condTok);
            const pref = alias + '.';
            const norm = pairs.map(([a, b]) => a.startsWith(pref) ? [b, a.slice(pref.length)] : [a, b.startsWith(pref) ? b.slice(pref.length) : b]);
            const keyL = r => JSON.stringify(norm.map(([l]) => r[l]));
            const keyR = r => JSON.stringify(norm.map(([, rr]) => r[rr]));
            const index = new Map();
            for (const r of sres.rows) {
              const k = keyR(r);
              if (!index.has(k)) index.set(k, []);
              index.get(k).push(r);
            }
            const out = [];
            const used = new Set();
            const merge = (l, r) => {
              const o = Object.assign({}, l);
              // conflict_strategy = right (por defecto): en columnas repetidas gana la subconsulta
              if (r) for (const [k, v] of Object.entries(r)) { if (!(k in o) || conflict === 'right') o[k] = v; o[pref + k] = v; }
              else for (const k of sres.columns) { if (!(k in o)) o[k] = null; o[pref + k] = null; }
              return o;
            };
            for (const l of rows) {
              const m = never ? null : index.get(keyL(l));
              if (m) m.forEach(r => { used.add(r); out.push(merge(l, r)); });
              else if (type === 'left') out.push(merge(l, null));
            }
            if (type === 'right') {
              const none = Object.fromEntries([...knownFieldsOf(rows)].map(k => [k, null]));
              for (const r of sres.rows) if (!used.has(r)) out.push(Object.assign({ ...none }, r, Object.fromEntries(Object.entries(r).map(([k, v]) => [pref + k, v]))));
            }
            rows = out;
            for (const k of sres.columns) { ctx.knownFields.add(k); ctx.knownFields.add(pref + k); }
            if (columns) columns = columns.concat(sres.columns.filter(k => !columns.includes(k)));
            break;
          }
          case 'union': {
            let sub;
            if (c.isOp('(')) sub = extractSubquery(c, query, stages[si]);
            else sub = `dataset = ${c.expectIdent('dataset para union')}`;
            const sres = run(sub, { nested: true });
            rows = rows.concat(sres.rows);
            sres.columns.forEach(k => ctx.knownFields.add(k));
            columns = null;
            break;
          }
          case 'arrayexpand': {
            const f = c.expectIdent('en arrayexpand');
            const out = [];
            for (const r of rows) {
              const arr = r[f];
              if (Array.isArray(arr) && arr.length) arr.forEach(v => out.push(Object.assign({}, r, { [f]: v })));
              else out.push(r);
            }
            rows = out;
            break;
          }
          case 'iploc': {
            const f = c.expectIdent('en iploc');
            const mapping = [];
            while (!c.eof()) {
              const src = c.expectIdent('atributo de iploc (loc_country, loc_city, loc_asn_org...)');
              let alias = src;
              if (c.acceptId('as')) alias = c.expectIdent('alias');
              mapping.push([src, alias]);
              c.acceptOp(',');
            }
            const attrs = mapping.length ? mapping : [['loc_country', 'loc_country'], ['loc_city', 'loc_city'], ['loc_asn_org', 'loc_asn_org']];
            rows = rows.map(r => {
              const info = (catalog.iploc || {})[r[f]] || null;
              const o = Object.assign({}, r);
              for (const [src, alias] of attrs) o[alias] = info ? (info[src] ?? null) : null;
              return o;
            });
            attrs.forEach(([, alias]) => { ctx.knownFields.add(alias); if (columns) columns.push(alias); });
            break;
          }
          case 'bin': {
            const f = c.expectIdent('en bin');
            if (!c.acceptId('span')) throw new XQLError("bin necesita span: | bin _time span = 1h");
            c.expectOp('=');
            const a = c.next();
            const b = c.peek() && c.peek().t === 'id' ? c.next() : null;
            const spanMs = parseSpan(String(a.v) + (b ? b.v : ''));
            rows = rows.map(r => Object.assign({}, r, { [f]: isNull(r[f]) ? null : Math.floor(r[f] / spanMs) * spanMs }));
            break;
          }
          // view no cambia los datos: solo le dice a la pantalla cómo mostrarlos
          case 'view': {
            const kind = c.eof() ? '' : String(c.next().v).toLowerCase();
            if (kind === 'column') {
              c.acceptId('order'); c.expectOp('=');
              if (!c.acceptId('populated')) throw new XQLError('En view column order solo vale populated.');
              const n = k => rows.filter(r => !isNull(r[k]) && r[k] !== '').length;
              columns = (columns || [...knownFieldsOf(rows)]).slice().sort((a, b) => n(b) - n(a));
            } else if (kind === 'graph' || kind === 'highlight') {
              const o = { kind };
              while (!c.eof()) {
                const key = c.expectIdent('en view').toLowerCase();
                c.expectOp('=');
                o[key] = [];
                do { o[key].push(c.next().v); } while (c.acceptOp(','));
              }
              state.view = o;
            } else throw new XQLError("Después de 'view' va graph, highlight o column order.", 'Ejemplo: | view graph type = pie xaxis = action_remote_ip yaxis = total');
            break;
          }
          default: {
            const cand = suggest(kw, SUPPORTED_STAGES);
            throw new XQLError(
              `Etapa '${kw}' no reconocida o no soportada por el laboratorio.`,
              cand && cand !== kw ? `¿Quisiste decir '${cand}'? Etapas soportadas: ${SUPPORTED_STAGES.join(', ')}` : `Etapas soportadas: ${SUPPORTED_STAGES.join(', ')}`
            );
          }
        }
      }

      if (rows === null) throw new XQLError('Falta la fuente de datos (dataset = ...).');

      if (!columns) {
        const seen = new Set();
        columns = [];
        for (const r of rows.slice(0, 200)) for (const k of Object.keys(r)) if (!seen.has(k)) { seen.add(k); columns.push(k); }
      }
      return { rows, columns, view: state.view || null, warnings: state.warnings, stagesUsed: state.stagesUsed, ms: Date.now() - t0 };
    }

    // Extrae el texto de una subconsulta "( ... )" desde la query original
    function extractSubquery(c, query) {
      const open = c.peek();
      if (!open || !(open.t === 'op' && open.v === '(')) throw new XQLError('Se esperaba una subconsulta entre paréntesis: ( dataset = ... | ... )');
      let depth = 0;
      let start = open.pos, end = null;
      while (!c.eof()) {
        const t = c.next();
        if (t.t === 'op' && t.v === '(') depth++;
        if (t.t === 'op' && t.v === ')') { depth--; if (depth === 0) { end = t.pos; break; } }
      }
      if (end === null) throw new XQLError('Subconsulta sin cerrar: falta ")".');
      return query.slice(start + 1, end);
    }

    return { run };
  }

  // ------------------------------------------------------------------
  // Comparación de resultados para validar desafíos
  // ------------------------------------------------------------------
  function normVal(v) {
    if (v === null || v === undefined) return 'null';
    if (typeof v === 'number') return String(Math.round(v * 100) / 100);
    if (Array.isArray(v)) return JSON.stringify(v.map(String).sort());
    return String(v);
  }

  function compareResults(user, expected, opts = {}) {
    const cols = opts.cols || expected.columns;
    const missing = cols.filter(cn => !user.columns.includes(cn));
    if (missing.length) {
      return { ok: false, reason: `Al resultado le faltan columnas esperadas: ${missing.join(', ')}.` };
    }
    if (opts.exactColumns) {
      const extra = user.columns.filter(cn => !cols.includes(cn));
      if (extra.length) return { ok: false, reason: `El resultado tiene columnas de más: ${extra.join(', ')}. Proyecta solo lo pedido con fields.` };
    }
    if (user.rows.length !== expected.rows.length) {
      return { ok: false, reason: `Tu consulta devolvió ${user.rows.length} fila(s); se esperaban ${expected.rows.length}.` };
    }
    const sig = r => cols.map(cn => normVal(r[cn])).join('␟');
    const a = user.rows.map(sig), b = expected.rows.map(sig);
    if (opts.ordered) {
      for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return { ok: false, reason: `La fila ${i + 1} no coincide con lo esperado (revisa el orden con sort).` };
      }
      return { ok: true };
    }
    const sa = a.slice().sort(), sb = b.slice().sort();
    for (let i = 0; i < sa.length; i++) {
      if (sa[i] !== sb[i]) return { ok: false, reason: 'Mismo número de filas, pero los valores no coinciden con lo esperado.' };
    }
    return { ok: true };
  }

  const api = { createEngine, compareResults, tokenize, XQLError, fmtTime, inCidr };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.XQL = api;
})(typeof window !== 'undefined' ? window : this);
