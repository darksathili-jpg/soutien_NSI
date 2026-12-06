export const limits = Object.freeze({archive:16 * 1024 ** 2, total:32 * 1024 ** 2, python:2 * 1024 ** 2, entries:200});
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', {fatal:true});
const reserved = /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(?:\.|$)/i;
const unsafe = /[\\:<>"|?*\p{Cc}\p{Cf}\uFFFD]/u;
export const isPython = path => path.toLowerCase().endsWith('.py');

export function validatePath(path) {
  if (typeof path !== 'string' || path.length > 240 || unsafe.test(path) ||
      path.split('/').some(part => !part || /[ .]$/.test(part) || reserved.test(part) ||
        part.normalize('NFC').toLowerCase() === 'annulés')) {
    throw new Error(`Chemin non autorisé : ${path}`);
  }
}

export function decodeText(bytes) {
  const text = decoder.decode(bytes);
  if (text.includes('\0')) throw new Error('Données binaires');
  return text;
}

export function validateTree(files, directories = []) {
  const paths = new Map();
  const explicit = new Set();
  for (const [path, directory] of [...files.map(path => [path,false]), ...directories.map(path => [path,true])]) {
    validatePath(path);
    if (explicit.has(path)) throw new Error(`Collision de chemins : ${path}`);
    explicit.add(path);
    const parts = path.split('/');
    for (let depth = 1; depth <= parts.length; depth++) {
      const prefix = parts.slice(0,depth).join('/');
      const key = prefix.normalize('NFC').toLowerCase();
      const folder = directory || depth < parts.length;
      const existing = paths.get(key);
      if (existing && (existing.path !== prefix || existing.folder !== folder)) {
        throw new Error(`Collision de chemins : ${path}`);
      }
      paths.set(key, {path:prefix,folder});
    }
  }
}

export function makeProject(id, title, files, directories = []) {
  validateTree(files.map(file => file.path), directories);
  const python = files.filter(file => isPython(file.path));
  if (!python.length) throw new Error('Le ZIP doit contenir au moins un fichier Python.');
  for (const file of python) {
    if (file.bytes.length > limits.python) throw new Error(`Fichier Python trop volumineux : ${file.path}`);
    try { decodeText(file.bytes); }
    catch { throw new Error(`Le fichier Python doit être du texte UTF-8 : ${file.path}`); }
  }
  const entryPoint = python.find(file => file.path === 'main.py')?.path ?? python[0].path;
  return {id,title,entryPoint,defaultEntry:entryPoint,directories,files};
}

export function createSnapshot(project, edits = new Map()) {
  const paths = new Set(project.files.filter(file => isPython(file.path)).map(file => file.path));
  if (!paths.has(project.entryPoint)) throw new Error('Point d’entrée absent du projet.');
  for (const path of edits.keys()) {
    if (!paths.has(path)) throw new Error(`Fichier Python absent du projet : ${path}`);
  }
  return {
    version:1,
    entryPoint:project.entryPoint,
    directories:[...project.directories],
    files:project.files.map(file => {
      const content = edits.get(file.path);
      if (content?.includes('\0')) throw new Error(`Caractère nul dans le fichier Python : ${file.path}`);
      const data = content === undefined ? file.bytes.slice() : encoder.encode(content);
      if (isPython(file.path) && data.length > limits.python) {
        throw new Error(`Fichier Python trop volumineux : ${file.path}`);
      }
      return {path:file.path,bytes:data};
    })
  };
}

export function workingProject(project) {
  const files = new Map(project.files.map(file => [file.path,file]));
  for (const file of project.resources ?? []) files.set(file.path,file);
  return {...project,files:[...files.values()]};
}

export function integrateResource(project,file) {
  const {path,bytes,format} = file;
  const effective = workingProject(project);
  if (!['csv','json','sqlite','png','binary','ics'].includes(format) || isPython(path)) {
    throw new Error('Ce résultat ne peut pas être intégré comme ressource.');
  }
  if (format === 'sqlite' && effective.files.some(source =>
      ['-wal','-journal','-shm'].some(suffix => source.path === path + suffix))) {
    throw new Error('Intégration refusée : le projet contient un journal SQLite pour ce chemin.');
  }
  const resources = (project.resources ?? []).filter(source => source.path !== path);
  resources.push({path,bytes:bytes.slice()});
  const updated = {...project,resources};
  const {files,directories} = workingProject(updated);
  validateTree(files.map(source => source.path),directories);
  if (files.length + directories.length > limits.entries ||
      files.reduce((total,source) => total + source.bytes.length,0) > limits.total) {
    throw new Error('L’intégration dépasse les limites de taille du projet.');
  }
  return updated;
}
