// Exécuté dans Pyodide avant le code élève, après le chargement de Pillow 10.2.0.
const pillowHarness = `
import os as _image_os
import struct as _image_struct
import warnings as _image_warnings
import zlib as _image_zlib
from PIL import Image as _Image, ImageFile as _ImageFile, PngImagePlugin as _Png, UnidentifiedImageError as _ImageError

_Image.MAX_IMAGE_PIXELS = 4 * 1024 ** 2
_ImageFile.LOAD_TRUNCATED_IMAGES = False
_Png.MAX_TEXT_CHUNK = 256 * 1024
_Png.MAX_TEXT_MEMORY = 1024 * 1024
_image_warnings.simplefilter('error', _Image.DecompressionBombWarning)
_pillow_open = _Image.open
_png_byte_limit = 2 * 1024 ** 2

def _check_png(stream):
    stream.seek(0)
    data = stream.read(_png_byte_limit + 1)
    stream.seek(0)
    if len(data) > _png_byte_limit:
        raise _ImageError('PNG : limite de 2 Mio dépassée.')
    if data[:8] != bytes((137,80,78,71,13,10,26,10)):
        raise _ImageError('Image non prise en charge : signature PNG attendue.')
    if len(data) < 33 or data[8:16] != bytes((0,0,0,13)) + b'IHDR':
        raise _ImageError('PNG tronqué ou en-tête IHDR invalide.')
    width, height = _image_struct.unpack_from('>II',data,16)
    if not width or not height or width > 4096 or height > 4096 or width * height > 4 * 1024 ** 2:
        raise _Image.DecompressionBombError('PNG : dimensions hors limites (4096 px par côté, 4194304 pixels).')
    offset, has_data, chunks = 8, False, 0
    while offset + 12 <= len(data):
        chunks += 1
        if chunks > 4096:
            raise _ImageError('PNG : trop de blocs.')
        size, kind = _image_struct.unpack_from('>I4s',data,offset)
        end = offset + 8 + size
        if end + 4 > len(data):
            raise _ImageError('PNG tronqué.')
        if _image_zlib.crc32(data[offset+4:end]) != _image_struct.unpack_from('>I',data,end)[0]:
            raise _ImageError('PNG : CRC invalide.')
        if kind in (b'acTL',b'fcTL',b'fdAT'):
            raise _ImageError('PNG animé non pris en charge.')
        if kind == b'IDAT':
            has_data = True
        if kind == b'IEND':
            if size or not has_data or end + 4 != len(data):
                raise _ImageError('PNG : structure incomplète ou invalide.')
            return
        offset = end + 4
    raise _ImageError('PNG tronqué : fin IEND manquante.')

def _atelier_png_open(fp, mode='r', formats=None):
    if formats is not None and (not isinstance(formats,(tuple,list)) or not any(
        isinstance(kind,str) and kind.upper() == 'PNG' for kind in formats
    )):
        raise _ImageError('Seul le format PNG statique est qualifié avec Pillow.')
    if isinstance(fp,(str,bytes,_image_os.PathLike)):
        with open(fp,'rb') as raw:
            _check_png(raw)
    else:
        _check_png(fp)
    return _pillow_open(fp,mode=mode,formats=['PNG'])

_Image.open = _atelier_png_open
`;
