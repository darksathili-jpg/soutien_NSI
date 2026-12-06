export const pngByteLimit = 2 * 1024 ** 2;
const edgeLimit = 4096;
const pixelLimit = 4 * 1024 ** 2;
const signature = [137,80,78,71,13,10,26,10];
const types = Object.freeze({
  0:{mode:'L',channels:1,depths:[1,2,4,8,16]},
  2:{mode:'RGB',channels:3,depths:[8,16]},
  3:{mode:'P (indexé)',channels:1,depths:[1,2,4,8]},
  4:{mode:'LA',channels:2,depths:[8,16]},
  6:{mode:'RGBA',channels:4,depths:[8,16]}
});
const crcTable = Uint32Array.from({length:256},(_,value) => {
  for (let bit=0; bit<8; bit++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
  return value;
});
export const isPng = bytes => signature.every((value,index) => bytes[index] === value);

function crc32(bytes,start,end) {
  let crc = 0xffffffff;
  for (let i=start; i<end; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 255];
  return (crc ^ 0xffffffff) >>> 0;
}

export function pngInfo(bytes) {
  if (bytes.length > pngByteLimit) throw new Error('PNG : aperçu limité à 2 Mio.');
  if (!isPng(bytes)) throw new Error('PNG : signature incompatible avec le contenu.');
  if (bytes.length < 33) throw new Error('PNG tronqué.');
  const view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if (view.getUint32(8) !== 13 || view.getUint32(12) !== 0x49484452) throw new Error('PNG : en-tête IHDR absent.');
  if (crc32(bytes,12,29) !== view.getUint32(29)) throw new Error('PNG : CRC de l’en-tête invalide.');
  const width = view.getUint32(16), height = view.getUint32(20);
  if (!width || !height || width > edgeLimit || height > edgeLimit || width * height > pixelLimit) {
    throw new Error('PNG : dimensions hors limites (4 096 px par côté, 4 194 304 pixels).');
  }
  const depth = bytes[24], color = bytes[25];
  const type = types[color];
  if (!type?.depths.includes(depth) || bytes[26] || bytes[27] || bytes[28] > 1) {
    throw new Error('PNG : mode image invalide ou non pris en charge.');
  }
  let transparent = color === 4 || color === 6;
  let hasPalette = false, hasData = false, chunks = 0;
  for (let offset=33; offset+12<=bytes.length;) {
    if (++chunks > 4096) throw new Error('PNG : trop de blocs.');
    const length = view.getUint32(offset);
    const start = offset+8;
    const end = start+length;
    if (end+4 > bytes.length) throw new Error('PNG tronqué.');
    const chunk = String.fromCharCode(...bytes.subarray(offset+4,start));
    if (crc32(bytes,offset+4,end) !== view.getUint32(end)) throw new Error('PNG : CRC invalide.');
    if (['acTL','fcTL','fdAT'].includes(chunk)) throw new Error('PNG animé non pris en charge.');
    if (chunk === 'PLTE') hasPalette = Boolean(length);
    if (chunk === 'tRNS') transparent = true;
    if (chunk === 'IDAT') hasData = true;
    if (chunk === 'IEND') {
      if (length || !hasData || end+4 !== bytes.length || (color === 3 && !hasPalette)) {
        throw new Error('PNG : structure incomplète ou invalide.');
      }
      const mode = color === 0 && depth === 1 ? '1' : color === 0 && depth === 16 ? 'I;16' : type.mode;
      return {width,height,mode,channels:type.channels,transparent};
    }
    offset = end+4;
  }
  throw new Error('PNG tronqué : fin IEND manquante.');
}

export const binaryPageSize = 256;
export function hexPage(bytes,page) {
  const offset = page * binaryPageSize;
  const data = bytes.subarray(offset,offset+binaryPageSize);
  const rows = [];
  for (let i=0; i<data.length; i+=16) {
    const row = [...data.subarray(i,i+16)];
    rows.push({
      address:(offset+i).toString(16).padStart(8,'0'),
      hex:row.map(value => value.toString(16).padStart(2,'0')).join(' '),
      ascii:row.map(value => value >= 32 && value <= 126 ? String.fromCharCode(value) : '.').join('')
    });
  }
  return rows;
}
