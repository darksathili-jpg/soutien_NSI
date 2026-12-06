import { figureGallery } from './figures.mjs';
import { isPython } from './modele.mjs';
import { createViewer } from './visualiseur.mjs';
import { manifest } from './dependances.mjs';

const stateLabels = {
  NON_INITIALISE:'Moteur non initialisé.',
  INITIALISATION:'Chargement du moteur Python…',
  DEPENDANCES:'Chargement local des bibliothèques…',
  PRET:'Moteur Python prêt.',
  EXECUTION:'Exécution en cours…',
  ARRET:'Arrêt en cours…',
  REINITIALISATION:'Libération du moteur…',
  ERREUR:'La dernière exécution a échoué.'
};
const pending = new Set(['micropip']);
const messages = {
  success:'Exécution terminée.',
  stopped:'Exécution arrêtée.',
  timeout:'Délai dépassé.',
  'python-error':'Le programme a levé une exception.',
  'engine-error':'Erreur du moteur Python.'
};

export function renderEngine(ui,download,integrate,imageOptions) {
  const viewer = createViewer(ui['vue-resultat'],imageOptions);
  const gallery = figureGallery(ui,download);
  const panel = ui['python-console'];
  const status = ui['python-status'];
  const message = ui['python-notice'];
  const keys = ['id','version','initMs','dependencyMs','sqliteMs','pillowMs','matplotlibMs','externalMs','externalPackages','renderMs','figureBytes','transferMs','transferBytes','runMs','programMs','artifactsMs','stopMs','totalMs','outcome','transitions'];
  const set = (id,text) => { ui[id].textContent = text; };

  function clear() {
    viewer.clear();
    gallery.clear();
    for (const key of keys) delete panel.dataset[key];
    for (const stream of ['stdout','stderr','error','diagnostic','notice']) set('python-' + stream,'');
    for (const block of ['notice','exception','artifacts','results']) ui['python-' + block].hidden = true;
    ui['python-files'].replaceChildren();
  }

  return event => {
    panel.dataset.state = event.state;
    if (event.type === 'state') {
      status.textContent = stateLabels[event.state];
    } else if (event.type === 'clear' || event.type === 'begin') {
      clear();
      if (event.type === 'begin') {
        panel.dataset.id = event.id;
        ui['python-results'].hidden = false;
      }
    } else if (event.type === 'output') {
      ui[`python-${event.stream}`]?.append(event.text);
    } else if (event.type === 'complete') {
      for (const key of keys) if (event[key] !== undefined) panel.dataset[key] = event[key];
      status.textContent = event.message || messages[event.outcome];
      if (event.externalPackages) panel.dataset.externalPackages = JSON.stringify(event.externalPackages);
      const notices = [];
      if (event.truncated) notices.push('Sorties tronquées à 12 000 octets.');
      if (event.omitted) notices.push('Certains fichiers produits dépassent les limites d’export ou ont un format non pris en charge.');
      notices.push(...(event.warnings ?? []));
      message.textContent = notices.join(' ');
      message.hidden = !notices.length;
      if (event.error) {
        set('python-error',event.error);
        ui['python-exception'].hidden = false;
        const name = event.module;
        let diagnostic = '';
        if (name) diagnostic = pending.has(name.split('.')[0])
          ? `${name} : bibliothèque non qualifiée pour cette étape. Elle n’est pas installée automatiquement.`
          : `Module indisponible : ${name}. Vérifiez les fichiers importés, les noms et la casse.`;
        const profile = name && Object.values(manifest.profiles).find(entry=>entry.imports.includes(name.split('.')[0]));
        if (profile) diagnostic = `${name} indisponible : activez le profil ${profile.label} pour cette exécution.`;
        if (['tkinter','_tkinter'].includes(name?.split('.')[0])) diagnostic = 'Tkinter nécessite Python local avec Tcl/Tk. Utilisez le guide Python local et Thonny pour ouvrir la fenêtre.';
        if (name === 'sqlite3' || name === '_sqlite3') diagnostic = 'SQLite indisponible : activez le chargement SQLite pour cette exécution.';
        if (name?.split('.')[0] === 'PIL') diagnostic = 'PIL (Pillow) non qualifiée sans chargement : activez Pillow pour cette exécution.';
        if (['matplotlib','mpl_toolkits'].includes(name?.split('.')[0])) diagnostic = 'Matplotlib indisponible : activez Matplotlib pour cette exécution.';
        if (event.kind === 'EOFError') diagnostic = 'Ajoutez une ligne par appel à input() puis relancez.';
        set('python-diagnostic',diagnostic);
        ui['python-diagnostic'].hidden = !diagnostic;
      }
      gallery.show(event.id,event.figures);
      ui['python-artifacts'].hidden = !event.files.length;
      for (const file of event.files) {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'button';
        button.textContent = `Télécharger ${file.path}`;
        button.addEventListener('click',() => download(new Blob([file.bytes],{type:'application/octet-stream'}),file.path.split('/').at(-1)));
        const description = document.createElement('span');
        description.textContent = `${file.kind} · ${file.bytes.length.toLocaleString('fr-FR')} octets`;
        item.append(button,description);
        if (file.format) {
          const consult = document.createElement('button');
          consult.type = 'button';
          consult.className = 'button';
          consult.textContent = `Consulter ${file.path}`;
          consult.addEventListener('click',() => viewer.show(file,{binary:true}));
          const use = document.createElement('button');
          use.type = 'button';
          use.className = 'button';
          use.textContent = `Intégrer ${file.path}`;
          use.addEventListener('click',() => integrate(file));
          item.append(consult);
          if (!isPython(file.path)) item.append(use);
        }
        ui['python-files'].append(item);
      }
    }
  };
}
