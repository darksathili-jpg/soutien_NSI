import { binaryPageSize, hexPage, pngInfo } from './images.mjs';
import { formatOf, readCsv, readJson, readCalendarText, JsonNumber, sqliteViewLimit } from './formats.mjs';
import { createEngine } from './moteur.mjs';

const pageSize = 25;
function element(name,text) {
  const item = document.createElement(name);
  if (text !== undefined) item.textContent = text;
  return item;
}

function controls(label,choices) {
  const wrapper = element('label',label + ' ');
  const select = element('select');
  for (const [value,name] of choices) select.add(new Option(name,value));
  wrapper.append(select);
  return [wrapper,select];
}

function table(title,headings,rows) {
  const wrap = element('div');
  wrap.className = 'table-scroll';
  wrap.tabIndex = 0;
  wrap.setAttribute('role','region');
  wrap.setAttribute('aria-label',title);
  const grid = element('table');
  grid.append(element('caption',title));
  const head = element('thead');
  const row = element('tr');
  for (const label of headings) {
    const cell = element('th',label);
    cell.scope = 'col';
    row.append(cell);
  }
  head.append(row);
  grid.append(head);
  const body = element('tbody');
  for (const values of rows) {
    const entry = element('tr');
    for (let i=0; i<headings.length; i++) entry.append(element('td',values[i] ?? ''));
    body.append(entry);
  }
  grid.append(body);
  wrap.append(grid);
  return wrap;
}

function pager(change) {
  const bar = element('div');
  bar.className = 'actions';
  const previous = element('button','Précédent');
  const next = element('button','Suivant');
  for (const button of [previous,next]) {
    button.type = 'button';
    button.className = 'button';
  }
  const position = element('span','Page 1');
  position.setAttribute('aria-live','polite');
  previous.addEventListener('click',() => change(-1));
  next.addEventListener('click',() => change(1));
  bar.append(previous,position,next);
  return {
    bar,
    update(offset,more,total) {
      previous.disabled = offset === 0;
      next.disabled = !more;
      position.textContent = `Page ${offset / pageSize + 1}${total === undefined ? '' : ' / ' + Math.max(1,Math.ceil(total/pageSize))}`;
    },
    lock() { previous.disabled = next.disabled = true; }
  };
}

function csvView(container,file) {
  const [encodingLabel,encoding] = controls('Encodage',[
    ['utf-8','UTF-8'],['windows-1252','Windows-1252'],['iso-8859-1','ISO-8859-1']
  ]);
  const [separatorLabel,separator] = controls('Séparateur',[
    ['auto','Détection automatique'],[',','Virgule'],[';','Point-virgule'],['\t','Tabulation']
  ]);
  const message = element('p');
  message.setAttribute('role','status');
  const content = element('div');
  let offset = 0;
  let rows = [];
  let headings = [];
  const pages = pager(direction => { offset += direction * pageSize; paint(); });
  function paint() {
    content.replaceChildren(table('Enregistrements CSV',headings,rows.slice(offset,offset+pageSize)));
    pages.update(offset,offset + pageSize < rows.length,rows.length);
  }
  function parse() {
    offset = 0;
    content.replaceChildren();
    pages.bar.hidden = true;
    try {
      const result = readCsv(file.bytes,{encoding:encoding.value,separator:separator.value});
      if (!result.rows.length) { message.textContent = 'CSV vide.'; return; }
      const [header,...body] = result.rows;
      rows = body;
      const width = rows.reduce((max,row) => Math.max(max,row.length),header.length);
      headings = Array.from({length:width},(_,i) => header[i] || `Colonne ${i+1}`);
      if (!headings.length) { message.textContent = 'CSV vide.'; return; }
      const names = {',':'virgule',';':'point-virgule','\t':'tabulation'};
      message.textContent = `${rows.length.toLocaleString('fr-FR')} enregistrements · ${names[result.separator]}`;
      pages.bar.hidden = rows.length <= pageSize;
      paint();
    } catch (error) { message.textContent = error.message; }
  }
  encoding.addEventListener('change',parse);
  separator.addEventListener('change',parse);
  container.append(encodingLabel,separatorLabel,message,content,pages.bar);
  parse();
}

function jsonView(container,file) {
  try {
    const {value,text,deep} = readJson(file.bytes);
    const raw = element('details');
    raw.append(element('summary','Document JSON brut'),element('pre',text));
    raw.firstElementChild.nextElementSibling.tabIndex = 0;
    if (deep) {
      raw.open = true;
      container.append(element('p','Document valide. La profondeur dépasse la limite de l’arbre. Le document brut est disponible.'),raw);
      return;
    }
    let remaining = 400;
    function tree(key,node,depth) {
      remaining--;
      if (node instanceof JsonNumber) return element('div',`${key} : ${node.text}`);
      if (node === null || typeof node !== 'object') return element('div',`${key} : ${JSON.stringify(node)}`);
      const children = Object.entries(node);
      const group = element('details');
      group.open = depth < 3;
      group.append(element('summary',`${key} · ${Array.isArray(node) ? 'tableau' : 'objet'} (${children.length})`));
      for (const [name,value] of children) {
        if (remaining <= 0) break;
        group.append(tree(name,value,depth+1));
      }
      return group;
    }
    const root = tree('Document',value,0);
    root.classList.add('json-tree');
    container.append(root);
    if (remaining <= 0) container.append(element('p','Arbre limité à 400 nœuds. Le document brut reste complet.'));
    container.append(raw);
  } catch (error) {
    container.append(element('p',error.message));
  }
}

function binaryView(container,file) {
  const size = file.bytes.length;
  if (!size) {
    container.append(element('p','Fichier binaire vide · 0 octet.'));
    return;
  }
  container.append(element('p',`Fichier binaire · ${size.toLocaleString('fr-FR')} octets`));
  let page = 0;
  const content = element('div');
  const pages = pager(direction => { page += direction; paint(); });
  function paint() {
    const rows = hexPage(file.bytes,page).map(row => [row.address,row.hex,row.ascii]);
    content.replaceChildren(table('Octets en hexadécimal',['Offset','Hexadécimal','ASCII'],rows));
    pages.update(page*pageSize,(page+1)*binaryPageSize < size,Math.ceil(size/binaryPageSize)*pageSize);
  }
  pages.bar.hidden = size <= binaryPageSize;
  container.append(content,pages.bar);
  paint();
}

function imageView(container,file,{image,images,policy,objectUrl,release}) {
  const info = pngInfo(file.bytes);
  const primary = image ?? element('img');
  const [zoomLabel,zoom] = controls('Zoom',[[1,'100 %'],[2,'200 %'],[4,'400 %'],[8,'800 %'],[16,'1 600 %']]);
  const candidates = images().filter(candidate =>
    candidate !== file && formatOf(candidate.path,candidate.bytes) === 'png');
  const [compareLabel,compare] = controls('Comparer avec',[['','Aucune image'],
    ...candidates.map((candidate,index) => [String(index),candidate.path])]);
  const pictures = element('div');
  pictures.className = 'pixel-pictures';
  const notice = element('p');
  notice.setAttribute('role','status');

  function createPicture(candidate,metadata,picture) {
    const frame = element('figure');
    const scroll = element('div');
    scroll.className = 'pixel-reader';
    scroll.tabIndex = 0;
    scroll.setAttribute('role','region');
    scroll.setAttribute('aria-label',`Pixels de ${candidate.path}`);
    const url = objectUrl(candidate.bytes);
    picture.src = url;
    picture.alt = candidate.path;
    picture.hidden = false;
    picture.classList.add('pixel-image');
    scroll.append(picture);
    frame.append(element('figcaption',`${candidate.path} · ${metadata.width} × ${metadata.height} · ${metadata.mode}`),scroll);
    pictures.append(frame);
    return {frame,picture,metadata,url};
  }

  const main = createPicture(file,info,primary);
  let second;
  const description = `${info.width} × ${info.height} · ${info.mode} · ${info.channels} canal${info.channels > 1 ? 'aux' : ''}${
    info.transparent ? ' · canal alpha ou transparence' : ''}`;
  function scale() {
    for (const {picture,metadata} of [main,second].filter(Boolean)) {
      picture.width = metadata.width*Number(zoom.value);
      picture.height = metadata.height*Number(zoom.value);
    }
  }
  function updateComparison() {
    if (second) {
      second.picture.onerror = null;
      second.frame.remove();
      release(second.url);
      second = undefined;
    }
    const hidden = policy?.checked || candidates.length === 0;
    compareLabel.hidden = hidden;
    notice.textContent = '';
    if (hidden) compare.value = '';
    if (!hidden && compare.value !== '') {
      try {
        const candidate = candidates[Number(compare.value)];
        second = createPicture(candidate,pngInfo(candidate.bytes),element('img'));
        second.picture.onerror = () => {
          notice.textContent = 'Le navigateur n’a pas pu décoder l’image de comparaison.';
        };
      } catch (error) { notice.textContent = error.message; }
    }
    scale();
  }
  zoom.addEventListener('change',scale);
  compare.addEventListener('change',updateComparison);
  const showError = () => { notice.textContent = 'Le navigateur n’a pas pu décoder ce PNG.'; };
  primary.addEventListener('error',showError);
  container.append(element('p',description),zoomLabel,compareLabel,notice,pictures);
  updateComparison();
  return {
    updateComparison,
    dispose() {
      primary.removeEventListener('error',showError);
      if (second) second.picture.onerror = null;
    }
  };
}

export function createViewer(container,{image,images = () => [],policy} = {}) {
  let source, offset, selector, message, content, pages;
  let comparison, imageMarker;
  const urls = new Set();
  if (image) {
    imageMarker = document.createComment('Emplacement de l’aperçu historique');
    image.before(imageMarker);
  }
  policy?.addEventListener('change',() => comparison?.updateComparison());
  function objectUrl(bytes) {
    const url = URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
    urls.add(url);
    return url;
  }
  function release(url) {
    URL.revokeObjectURL(url);
    urls.delete(url);
  }
  const engine = createEngine(event => {
    if (!source || event.type !== 'complete') return;
    message.textContent = '';
    if (!event.inspection) {
      const detail = event.message ?? 'la consultation a échoué.';
      message.textContent = detail.startsWith('SQLite :') ? detail : `SQLite : ${detail}`;
      selector.disabled = !selector.options.length;
      return;
    }
    const {tables,table:selected,columns,keys,rows,more} = event.inspection;
    if (!tables.length) { message.textContent = 'SQLite : aucune table ordinaire.'; return; }
    selector.replaceChildren(...tables.map(name => new Option(name,name)));
    selector.value = selected;
    selector.disabled = false;
    const structure = columns.map(([name,type,required,primary]) =>
      [name,type || 'Non déclaré',required ? 'Non' : 'Oui',primary ? `Oui (${primary})` : '']);
    const children = [table('Structure de la table',['Colonne','Type','Sans NOT NULL déclaré','Clé primaire'],structure)];
    if (keys.length) children.push(table('Clés étrangères',['Colonne','Table cible','Colonne cible'],keys));
    children.push(table('Enregistrements SQLite',columns.map(column => column[0]),rows));
    content.replaceChildren(...children);
    pages.bar.hidden = !more && offset === 0;
    pages.update(offset,more);
  });

  function clear() {
    source = undefined;
    selector = message = content = pages = undefined;
    comparison?.dispose();
    comparison = undefined;
    if (image?.classList.contains('pixel-image')) {
      image.removeAttribute('src');
      image.removeAttribute('width');
      image.removeAttribute('height');
      image.classList.remove('pixel-image');
      image.hidden = true;
      imageMarker.after(image);
    }
    for (const url of urls) release(url);
    engine.reset();
    container.hidden = true;
    container.replaceChildren();
  }

  function query(name) {
    if (engine.active) return;
    selector.disabled = true;
    pages.lock();
    message.textContent = 'Consultation de la copie SQLite…';
    engine.inspect(source,name,offset);
  }

  return {
    clear,
    show(file,{companions = false,binary = false} = {}) {
      clear();
      const format = formatOf(file.path,file.bytes) ?? (binary ? 'binary' : undefined);
      if (!format) return false;
      container.hidden = false;
      if (format === 'png') {
        try {
          comparison = imageView(container,file,{image,images,policy,objectUrl,release});
        } catch (error) {
          if (image) image.hidden = true;
          container.append(element('p',error.message));
        }
      } else if (format === 'binary') binaryView(container,file);
      else if (format === 'csv') csvView(container,file);
      else if (format === 'json') jsonView(container,file);
      else if (format === 'ics') {
        try {
          const text = element('pre',readCalendarText(file.bytes));
          text.className = 'ics-preview';
          text.tabIndex = 0;
          text.setAttribute('role','region');
          text.setAttribute('aria-label','Texte iCalendar');
          container.append(element('p','Contenu iCalendar en lecture seule.'),text);
        } catch (error) {
          container.append(element('p',error.message));
        }
      }
      else if (companions) container.append(element('p','SQLite : journaux présents. Consultez une sauvegarde autonome de la base.'));
      else if (file.bytes.length > sqliteViewLimit) container.append(element('p','SQLite : aperçu limité à 8 Mio.'));
      else {
        source = file;
        offset = 0;
        const [label,select] = controls('Table SQLite',[]);
        selector = select;
        message = element('p');
        message.setAttribute('role','status');
        content = element('div');
        pages = pager(direction => { offset += direction * pageSize; query(select.value); });
        pages.bar.hidden = true;
        select.addEventListener('change',() => { offset = 0; query(select.value); });
        container.append(label,message,content,pages.bar);
        query('');
      }
      return true;
    }
  };
}
