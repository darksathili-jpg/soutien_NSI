// Exécuté dans le Worker après chargement de la distribution Matplotlib épinglée.
const matplotlibHarness = `
import io as _mpl_io
import json as _mpl_json
import math as _mpl_math
import time as _mpl_time
from pathlib import Path as _MplPath
import matplotlib as _matplotlib
_matplotlib.use('Agg', force=True)
from matplotlib import pyplot as _plt
from matplotlib.backends.backend_agg import FigureCanvasAgg as _FigureCanvasAgg

_mpl_root = _MplPath('/atelier-figures')
_mpl_root.mkdir(exist_ok=True)
_mpl_frames = []
_mpl_warnings = []
_mpl_budget = 2 * 1024 ** 2
_mpl_show_count = 0
_mpl_render_ms = 0.0
_mpl_renderer = _FigureCanvasAgg.get_renderer

def _mpl_renderer_borne(canvas):
    width, height = canvas.figure.bbox.size
    if not all(_mpl_math.isfinite(value) and 1 <= value <= 2048 for value in (width,height)):
        raise ValueError('Matplotlib : résolution Agg hors limites (2048 px par côté).')
    return _mpl_renderer(canvas)

_FigureCanvasAgg.get_renderer = _mpl_renderer_borne

class _MplBudgetReached(Exception):
    pass

class _MplSink(_mpl_io.BytesIO):
    def write(self, data):
        if self.tell() + len(data) > _mpl_budget:
            raise _MplBudgetReached()
        return super().write(data)

def _mpl_show(*, block=None):
    global _mpl_budget, _mpl_show_count, _mpl_render_ms
    _mpl_show_count += 1
    for number in _plt.get_fignums():
        if len(_mpl_frames) >= 12:
            if 'Galerie : limite de 12 captures atteinte.' not in _mpl_warnings:
                _mpl_warnings.append('Galerie : limite de 12 captures atteinte.')
            return
        figure = _plt.figure(number)
        canvas = figure.canvas
        if not isinstance(canvas,_FigureCanvasAgg):
            raise ValueError('Matplotlib : backend Agg requis pour la galerie statique.')
        started = _mpl_time.perf_counter()
        try:
            with _MplSink() as buffer:
                canvas.print_png(buffer)
                data = buffer.getvalue()
                width,height = canvas.get_width_height()
                name = str(len(_mpl_frames)+1) + '.png'
                (_mpl_root / name).write_bytes(data)
                _mpl_frames.append({'name':name,'show':_mpl_show_count,'figure':number,
                                    'width':width,'height':height,
                                    'threeD':any(axis.name=='3d' for axis in figure.axes)})
                _mpl_budget -= len(data)
        except _MplBudgetReached:
            if 'Galerie : budget PNG de 2 Mio atteint.' not in _mpl_warnings:
                _mpl_warnings.append('Galerie : budget PNG de 2 Mio atteint.')
        finally:
            _mpl_render_ms += (_mpl_time.perf_counter()-started)*1000

def _mpl_result():
    return _mpl_json.dumps({'frames':_mpl_frames,'warnings':_mpl_warnings,'renderMs':_mpl_render_ms})

_plt.show = _mpl_show
`;
