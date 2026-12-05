import {createEditor} from './editor.js';

const $ = id => document.getElementById(id);
const labs = {
  references: {
    brief: 'Une tuile figure à la fois dans un registre et dans deux assemblages. Les assemblages verront-ils encore la même instance après une intervention sur le registre ?',
    hint: 'Suivez l’instance au premier emplacement du registre. Où apparaît-elle dans les deux assemblages ?',
    deeper: 'Comparez les identifiants avant et après. Une même coordonnée ne prouve pas une identité commune.',
    transfer: 'Sur ce nouveau trio de tuiles dont deux ont la même coordonnée, modifiez le programme pour remplacer la tuile 0, relier le second assemblage à la nouvelle instance et conserver l’ancienne dans le premier. Adaptez la trace de partage.',
    initial: {operation:'remplacer',positions:[2,7,9]},
    next: {operation:'remplacer',positions:[4,4,0]},
  },
  rle: {
    brief: 'Un capteur produit une bande de pixels. Vous devez vérifier si le stockage sous forme de couples permet de la reconstituer à l’identique avec la capacité choisie.',
    hint: 'Essayez des répétitions de longueurs voisines. Comparez les couples encodés et les couples stockés.',
    deeper: 'Le regroupement de suites et l’écriture dans un compteur borné sont deux opérations distinctes. Étudiez la première différence observable.',
    transfer: 'Une nouvelle bande de balises doit traverser un canal à compteurs bornés sans perte. Modifiez le programme, testez plusieurs suites et justifiez la comparaison exacte. Le décodeur doit reconstruire la bande.',
    initial: {bits:3,recipe:'8:2, 2:5, 1:1'},
    next: {bits:2,recipe:'10:5, 1:3, 5:0, 3:1'},
  },
  sql: {
    brief: 'Le responsable d’un centre de prêt veut connaître les emprunts d’objets scientifiques après le jour 6. Deux emprunts distincts peuvent concerner le même objet le même jour.',
    hint: 'Repérez la clé qui relie les tables. Que devient une ligne dont l’objet est dans une autre section ?',
    deeper: 'Isolez la jointure, les prédicats et les attributs renvoyés. Comparez notamment les lignes au jour frontière et les deux emprunts du même jour.',
    transfer: 'Le centre reçoit une nouvelle série. Écrivez un bilan du nombre d’emprunts par section pour les jours 12 et suivants. Affichez la section et le nombre dans un ordre explicite.',
    initial: {objets:[['A','science'],['B','arts'],['C','science']],emprunts:[['E1','A',6],['E2','A',8],['E3','A',8],['E4','B',9],['E5','C',10]]},
    next: {objets:[['X','histoire'],['Y','musique'],['Z','histoire']],emprunts:[['T1','X',11],['T2','X',12],['T3','Y',12],['T4','Z',14]]},
  },
};

const editor = createEditor($('editor'), () => {
  if (!switching && step >= 3) {
    $('status').textContent = 'Programme modifié localement. Exécutez pour vérifier.';
    $('make').hidden = true;
  }
});
let lab, step = 0, worker, timer, baseline, prediction, switching, revision = 0;
const names = ['Prédire','Exécuter','Examiner','Modifier','Créer'];
const headings = ['Registre des sommets','Assemblage 1','Assemblage 2'];

function element(name, text) {
  const node = document.createElement(name);
  if (text !== undefined) node.textContent = text;
  return node;
}

function table(title, cols, rows) {
  const wrapper = element('div');
  wrapper.className = 'table-wrap';
  const tbl = element('table');
  tbl.append(element('caption', title));
  const head = tbl.createTHead().insertRow();
  for (const col of cols) {
    const th = element('th', col);
    th.scope = 'col';
    head.append(th);
  }
  const body = tbl.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().textContent = value === null ? 'NULL' : String(value);
  }
  wrapper.append(tbl);
  return wrapper;
}

function renderReferences(result) {
  const graph = element('div');
  graph.className = 'trace-grid';
  for (const [label, rows] of [['Avant',result.avant],['Après',result.apres]]) {
    const group = element('section');
    group.className = 'trace-group';
    group.append(element('h3',label));
    rows.forEach((row,index) => {
      const strip = element('div');
      strip.append(element('strong',headings[index]),document.createElement('br'));
      row.forEach(({instance,x}, position) => {
        const token = element('span',`[${position}] → #${instance} · x=${x}`);
        token.className = 'token';
        token.dataset.alias = String(instance === rows[1][0].instance);
        strip.append(token);
      });
      group.append(strip);
    });
    graph.append(group);
  }
  const yes = value => value ? 'oui' : 'non';
  $('visual').append(graph, element('p', `Identité avec le sommet 0 après l’opération — assemblage 1 : ${yes(result.partage[0])}, assemblage 2 : ${yes(result.partage[1])}. Les deux assemblages pointent vers la même instance : ${yes(result.meme_instance_faces)}.`));
}

function strip(title, values) {
  const group = element('section');
  group.className = 'trace-group';
  group.append(element('strong',`${title} · ${values.length} pixels`));
  const line = element('div');
  line.className = 'strip';
  line.setAttribute('aria-hidden','true');
  for (const value of values.slice(0,128)) {
    const pixel = element('span');
    pixel.className = 'pixel';
    pixel.style.backgroundColor = ['#e2e8ef','#68ad9e','#d08350','#758bd3','#a294cb','#f2ca65'][value] || '#545d66';
    line.append(pixel);
  }
  group.append(line,element('p', values.slice(0,32).join(' · ') + (values.length > 32 ? ' …' : '')));
  return group;
}

function renderRle(result) {
  const strips = element('div');
  strips.className = 'trace-grid';
  strips.append(strip('Entrée',result.original),strip('Restitution',result.sortie));
  const firstDifference = result.original.findIndex((value, i) => value !== result.sortie[i]);
  $('visual').append(strips,table('Couples produits — compteur, valeur', ['Compteur','Valeur'],result.couples.slice(0,24)),
    table('Couples stockés — compteur, valeur', ['Compteur','Valeur'],result.stockes.slice(0,24)),
    element('p',result.identique ? 'La suite est reconstruite exactement.' :
      firstDifference < 0 ? 'Les longueurs diffèrent.' : `Première divergence à l’indice ${firstDifference} (origine 0).`));
}

function renderSql(result) {
  $('engine').textContent += ' · SQLite ' + result.sqlite;
  const inspect=element('details');
  inspect.append(element('summary','Requête et plan SQLite'),element('pre',result.requete));
  const plan=element('ul');
  for(const line of result.plan) plan.append(element('li',line));
  inspect.append(plan,element('p','Reliez les clauses SELECT, JOIN et WHERE aux colonnes, liaisons et filtres du résultat.'));
  $('visual').append(table('Projection produite par la requête',result.colonnes,result.lignes),inspect,
    element('p', result.tronque ? 'Aperçu limité aux 100 premières lignes.' : `${result.lignes.length} ligne(s). L’ordre est spécifié par ORDER BY lorsqu’il est présent.`));
}

function setStep(value) {
  step = value;
  document.querySelectorAll('.steps li').forEach((item,i) => {
    if (i === step) item.setAttribute('aria-current','step');
    else item.removeAttribute('aria-current');
  });
  $('phase').textContent = `${names[step]} · étape ${step + 1} sur 5`;
  $('aid').hidden = step < 2;
  $('deeper').hidden = step < 3;
  $('modify').hidden = step !== 2;
  $('make').hidden = true;
  $('transfer').hidden = step !== 4;
  $('transfer-task').textContent = labs[lab].transfer;
  $('hypothesis-label').hidden = step !== 0;
  $('editor-shell').hidden = step === 0;
  $('intro-code').hidden = step > 0;
  $('run').textContent = step === 0 ? 'Enregistrer et exécuter' : 'Exécuter le programme';
  editor.writable(step >= 3);
}

function labelled(name, control) {
  const label = element('label',name);
  label.append(control);
  return label;
}

function setupInputs(input) {
  $('inputs').replaceChildren();
  if (lab === 'references') {
    const select = element('select');
    select.id = 'operation';
    for (const [value,name] of [['remplacer','Remplacer l’élément 0'],['modifier','Modifier l’attribut x']]) {
      select.append(new Option(name,value));
    }
    $('inputs').append(labelled('Opération',select),element('p','Coordonnées initiales · ' + input.positions.join(' / ')));
  } else if (lab === 'rle') {
    const bits = element('input');
    bits.id = 'bits'; bits.type = 'number'; bits.min = '1'; bits.max = '8'; bits.value = input.bits;
    const recipe = element('input');
    recipe.id = 'recipe'; recipe.value = input.recipe;
    $('inputs').append(labelled('Bits par compteur',bits),labelled('Suites, longueur:pixel',recipe),element('p','La valeur du pixel va de 0 à 5. Séparez les suites par des virgules.'));
  } else {
    $('inputs').append(table('Objets', ['code · PK','section'], input.objets),
      table('Emprunts', ['code · PK','objet · FK','jour'], input.emprunts),
      element('p','Relation · emprunts.objet → objets.code. Le programme contient la requête à éditer.'));
  }
}

function currentInput() {
  const input = step === 4 ? labs[lab].next : labs[lab].initial;
  if (lab === 'references') return {...input,operation:$('operation').value};
  if (lab !== 'rle') return input;
  const bits = Number($('bits').value);
  if (!Number.isInteger(bits) || bits < 1 || bits > 8) throw Error('Choisissez de 1 à 8 bits.');
  const entries = $('recipe').value.trim().split(',');
  const pixels = [];
  for (const entry of entries) {
    const pair = /^\s*([1-9]\d{0,2}):([0-5])\s*$/.exec(entry);
    if (!pair || pixels.length + Number(pair[1]) > 300) throw Error('Utilisez longueur:pixel, pour un total de 300 pixels au plus.');
    pixels.push(...Array(Number(pair[1])).fill(Number(pair[2])));
  }
  return {bits,pixels};
}

function stop() {
  clearTimeout(timer);
  worker?.terminate();
  worker = undefined;
  $('run').disabled = false;
  $('stop').hidden = true;
}

function showError(message) {
  $('error').textContent = message;
  $('error').hidden = false;
}

function run() {
  if (worker || loading) return;
  $('error').hidden = true;
  try {
    let hypothesis;
    if (step === 0) {
      hypothesis = $('hypothesis').value.trim();
      if (!hypothesis) {
        $('hypothesis').focus();
        throw Error('Écrivez votre hypothèse avant d’exécuter.');
      }
    }
    const input = currentInput();
    if (step >= 3 && editor.value() === baseline) throw Error('Modifiez le programme Python avant cet essai.');
    if (step === 0) {
      prediction = hypothesis;
      $('original-hypothesis').textContent = 'Votre hypothèse · ' + prediction;
      $('original-hypothesis').hidden = false;
      setStep(1);
    }
    $('engine').textContent = '';
    $('visual').replaceChildren(element('p','Exécution en cours…'));
    $('console').hidden = true;
    $('status').textContent = 'Démarrage du moteur Python…';
    $('run').disabled = true;
    $('stop').hidden = false;
    const job = worker = new Worker(new URL('./worker.js',import.meta.url));
    const interrupted = message => {
      stop();
      $('visual').replaceChildren(element('p','Aucun résultat pour cet essai.'));
      $('status').textContent = 'Vous pouvez corriger le programme puis réessayer.';
      showError(message);
    };
    timer = setTimeout(() => interrupted('Délai de démarrage dépassé.'),35000);
    job.onerror = () => interrupted('Le moteur Python a rencontré une erreur de chargement.');
    job.onmessage = ({data}) => {
      if (worker !== job) return;
      if (data.started) {
        clearTimeout(timer);
        timer = setTimeout(() => interrupted('Délai d’exécution dépassé.'),6000);
        $('status').textContent = 'Programme en cours…';
        return;
      }
      stop();
      if (data.error) {
        if (step === 1) setStep(3);
        interrupted(data.phase + ' · ' + data.error);
        return;
      }
      try {
        $('engine').textContent = 'Python ' + data.python;
        $('visual').replaceChildren();
        ({references:renderReferences,rle:renderRle,sql:renderSql})[lab](data.result);
        if (data.consoleLines.length) {
          $('console').textContent = data.consoleLines.join('\n');
          $('console').hidden = false;
        }
        if (step === 1) setStep(2);
        if (step === 3) $('make').hidden = false;
        $('status').textContent = step === 4 ? 'Nouvel essai exécuté. Justifiez le résultat sur ce jeu de données.' : 'Essai exécuté. Comparez le résultat à votre hypothèse.';
      } catch {
        if (step === 1) setStep(3);
        interrupted('Format de résultat inattendu. Vérifiez le contenu de resultat.');
      }
    };
    job.postMessage({code:editor.value(),input,sql:lab==='sql',support});
  } catch (error) {
    stop();
    showError(error.message);
  }
}

async function source(file) {
  const response = await fetch(new URL(file,import.meta.url));
  if (!response.ok) throw Error('Source du laboratoire indisponible.');
  return response.text();
}

let support = '', loading = false;
async function select() {
  stop();
  const ticket = ++revision;
  lab = $('lab').value;
  loading = true;
  $('run').disabled = true;
  $('hint').textContent = labs[lab].hint;
  $('hint-more').textContent = labs[lab].deeper;
  $('aid').open = $('deeper').open = false;
  $('brief').textContent = labs[lab].brief;
  setStep(0);
  setupInputs(labs[lab].initial);
  $('hypothesis').value = '';
  $('error').hidden = $('console').hidden = $('original-hypothesis').hidden = true;
  $('engine').textContent = $('status').textContent = '';
  $('visual').replaceChildren(element('p','Les résultats de l’exécution apparaîtront ici.'));
  try {
    const [code, helper] = await Promise.all([source(lab+'.py'),lab==='sql' ? source('sql-support.py') : '']);
    if (ticket !== revision) return;
    support = helper;
    baseline = code;
    switching = true;
    editor.set(code);
    switching = false;
    loading = false;
    $('run').disabled = false;
  } catch (error) {
    if (ticket === revision) showError(error.message);
  }
}

$('run').addEventListener('click',run);
$('stop').addEventListener('click', () => {
  stop();
  $('visual').replaceChildren(element('p','Essai interrompu.'));
  $('status').textContent = 'Vous pouvez reprendre.';
});
$('modify').addEventListener('click', () => {setStep(3); editor.focus();});
$('make').addEventListener('click', () => {
  baseline = editor.value();
  setStep(4);
  setupInputs(labs[lab].next);
  $('engine').textContent = '';
  $('visual').replaceChildren(element('p','Le prochain essai utilisera les nouvelles données.'));
  $('status').textContent = 'Adaptez votre programme à la nouvelle situation.';
  editor.focus();
});
$('lab').addEventListener('change',select);
$('theme').addEventListener('change', () => {document.documentElement.dataset.theme = $('theme').value;});
window.addEventListener('pagehide',stop);
select();
