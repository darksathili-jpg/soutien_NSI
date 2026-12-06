import { createSnapshot, isPython, limits, makeProject, validatePath, validateTree } from './modele.mjs';

const options = {useWebWorkers:false};
const archiveError = message => Object.assign(new Error(message), {archiveError:true});

export async function readProject(file) {
  if (!file.size || file.size > limits.archive) throw new Error('Le ZIP doit peser entre 1 octet et 16 Mio.');
  if (!globalThis.crypto?.subtle) throw new Error('Ouvrez le gestionnaire en HTTPS ou sur localhost pour importer un ZIP.');
  const {ZipReader, BlobReader} = globalThis.zip;
  const reader = new ZipReader(new BlobReader(file), {...options, strictness:'strict', filenameValidation:'tolerant'});
  try {
    const entries = [];
    const directories = [];
    let total = 0;
    for await (const entry of reader.getEntriesGenerator()) {
      if (entries.length + directories.length >= limits.entries) throw archiveError('Le ZIP dépasse 200 entrées.');
      const path = entry.directory ? entry.filename.replace(/\/$/, '') : entry.filename;
      validatePath(path);
      const type = (entry.unixMode ?? 0) & 0o170000;
      if (entry.symlink || (type && type !== (entry.directory ? 0o040000 : 0o100000))) {
        throw archiveError(`Type de fichier non pris en charge : ${path}`);
      }
      if (entry.encrypted) throw archiveError('Les ZIP chiffrés ne sont pas pris en charge.');
      if (entry.directory && entry.uncompressedSize !== 0) throw archiveError(`Dossier ZIP invalide : ${path}`);
      total += entry.uncompressedSize;
      if (total > limits.total || (isPython(path) && entry.uncompressedSize > limits.python)) {
        throw archiveError('Le ZIP dépasse les limites de taille des fichiers extraits.');
      }
      if (entry.directory) directories.push(path);
      else entries.push({path, entry});
    }
    validateTree(entries.map(item => item.path), directories);
    if (!entries.some(item => isPython(item.path))) throw archiveError('Le ZIP doit contenir au moins un fichier Python.');
    const files = [];
    for (const {path,entry} of entries) {
      const bytes = new Uint8Array(entry.uncompressedSize);
      let offset = 0;
      const stream = new WritableStream({
        write(chunk) {
          if (offset + chunk.length > bytes.length) throw archiveError(`Taille ZIP incohérente : ${path}`);
          bytes.set(chunk,offset);
          offset += chunk.length;
        }
      });
      await entry.getData(stream, {...options, checkSignature:true});
      if (offset !== bytes.length) throw archiveError(`Taille ZIP incohérente : ${path}`);
      files.push({path,bytes});
    }
    const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
    const id = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('');
    return makeProject(id,file.name.replace(/\.zip$/i,''),files,directories);
  } catch (error) {
    if (error.archiveError || /^(Le fichier Python|Chemin|Collision)/.test(error.message)) throw error;
    if (error.code === 'ERR_AMBIGUOUS_ARCHIVE') throw new Error('Collision ou structure ambiguë dans le ZIP.');
    throw new Error('ZIP illisible, incomplet ou corrompu.', {cause:error});
  } finally { await reader.close(); }
}

export async function exportProject(project, edits) {
  const {ZipWriter, BlobWriter, Uint8ArrayReader} = globalThis.zip;
  const {files,directories} = createSnapshot(project,edits);
  const writer = new ZipWriter(new BlobWriter('application/zip'), options);
  try {
    for (const path of directories) await writer.add(path, undefined, {directory:true});
    for (const {path,bytes} of files) {
      await writer.add(path, new Uint8ArrayReader(bytes), {level:4});
    }
  } catch (error) {
    await writer.close().catch(() => {});
    throw error;
  }
  return writer.close();
}
