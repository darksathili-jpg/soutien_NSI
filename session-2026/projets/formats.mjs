import { isPng } from './images.mjs';

export const textLimit = 2 * 1024 ** 2;
export const sqliteViewLimit = 8 * 1024 ** 2;

export function hasSqliteHeader(bytes) {
  return bytes.length >= 16 && new TextDecoder().decode(bytes.subarray(0,16)) === 'SQLite format 3\0';
}

export function formatOf(path,bytes) {
  if (/(?:\.sqlite3?|\.db)$/i.test(path) || hasSqliteHeader(bytes)) return 'sqlite';
  if (/\.png$/i.test(path) || isPng(bytes)) return 'png';
  if (/\.(?:bin|rle)$/i.test(path)) return 'binary';
  if (/\.csv$/i.test(path)) return 'csv';
  if (/\.json$/i.test(path)) return 'json';
  if (/\.ics$/i.test(path)) return 'ics';
  return undefined;
}

export function isSidecar(path) {
  return /-(?:journal|wal|shm)$/.test(path);
}

function decode(bytes,encoding) {
  if (bytes.length > textLimit) throw new Error('Aperçu limité à 2 Mio. Le téléchargement conserve tous les octets.');
  if (encoding === 'iso-8859-1') {
    const parts = [];
    for (let offset = 0; offset < bytes.length; offset += 16384) {
      parts.push(String.fromCharCode(...bytes.subarray(offset,offset+16384)));
    }
    return parts.join('');
  }
  try {
    return new TextDecoder(encoding,{fatal:true}).decode(bytes);
  } catch {
    throw new Error(`Encodage ${encoding.toUpperCase()} invalide. Vérifiez le fichier ou choisissez son encodage.`);
  }
}

export function readCalendarText(bytes) {
  return decode(bytes,'utf-8');
}

// Les CR et LF inclus dans un champ cité sont conservés à l’identique.
function csvRows(text,sep,maxRows = 50000) {
  const rows = [];
  let row = [], value = '', state = 'start';
  const pushField = () => {
    row.push(value);
    if (row.length > 256) throw new Error('CSV : aperçu limité à 256 colonnes.');
    value = '';
    state = 'start';
  };
  function pushRow() {
    pushField();
    rows.push(row);
    row = [];
  }
  for (let i=0; i<text.length; i++) {
    const character = text[i];
    if (state === 'quoted') {
      if (character !== '"') value += character;
      else if (text[i+1] === '"') { value += '"'; i++; }
      else state = 'closed';
      continue;
    }
    if (character === sep) pushField();
    else if (character === '\n' || character === '\r') {
      if (character === '\r' && text[i+1] === '\n') i++;
      const empty = state === 'start' && !row.length;
      if (empty) rows.push([]);
      else pushRow();
      if (rows.length >= maxRows && maxRows < 50000) return rows;
      if (rows.length > maxRows) throw new Error('CSV : aperçu limité à 50 000 lignes.');
    } else if (character === '"') {
      if (state !== 'start') throw new Error('CSV : guillemet inattendu.');
      state = 'quoted';
    } else {
      if (state === 'closed') throw new Error('CSV : caractère inattendu après un guillemet.');
      value += character;
      state = 'plain';
    }
  }
  if (state === 'quoted') throw new Error('CSV : guillemet fermant manquant.');
  if (state !== 'start' || row.length) pushRow();
  if (rows.length > maxRows) throw new Error('CSV : aperçu limité à 50 000 lignes.');
  return rows;
}

export function readCsv(bytes,{encoding = 'utf-8',separator = 'auto'} = {}) {
  const text = decode(bytes,encoding);
  if (text.includes('\0')) throw new Error('CSV : fichier binaire ou encodage incompatible.');
  if (separator === 'auto') {
    let best = 0;
    separator = ',';
    for (const candidate of [',',';','\t']) {
      try {
        const sample = csvRows(text,candidate,12).filter(row => row.length);
        const width = sample[0]?.length ?? 0;
        const matching = sample.filter(row => row.length === width).length;
        const score = width > 1 ? matching / sample.length * 1000 + width : 0;
        if (score > best) { best = score; separator = candidate; }
      } catch {
        // Un séparateur incorrect peut placer un guillemet en milieu de champ.
      }
    }
  }
  return {separator,rows:csvRows(text,separator)};
}

export class JsonNumber {
  constructor(text) { this.text = text; }
}

export function readJson(bytes) {
  const text = decode(bytes,'utf-8');
  let quoted = false, escaped = false, depth = 0, deep = false;
  for (const char of text) {
    if (quoted) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === '[' || char === '{') {
      depth++;
      if (depth > 48) { deep = true; break; }
    } else if (char === ']' || char === '}') depth--;
  }
  try {
    if (deep) {
      JSON.parse(text);
      return {text,deep};
    }
    const value = JSON.parse(text,(_key,val,source) =>
      typeof val === 'number' ? new JsonNumber(source?.source ?? String(val)) : val);
    return {text,value};
  } catch (error) {
    throw new Error(`JSON invalide : ${error.message}`);
  }
}
