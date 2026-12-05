const theme = document.querySelector('#theme');
theme.addEventListener('change', () => {
  document.documentElement.dataset.theme = theme.value;
});

const cats = new Set(['C1', 'C2']);
const visits = [
  ['C1', 6, 'Vaccination'], ['C1', 8, 'Vaccination'],
  ['C2', 9, 'Contrôle'], ['D1', 10, 'Vaccination'],
];
const table = document.querySelector('#consultations');
for (const visit of visits) {
  const row = table.insertRow();
  for (const field of visit) row.insertCell().textContent = field;
}

const experiments = {
  rle(data) {
    const length = Number(data.get('longueur'));
    const count = Math.min(255, length);
    return [count, `Le compteur conserve ${count} pour une suite de ${length} valeurs.`];
  },
  references(data) {
    let point = {x: 3};
    const face = [point];
    if (data.get('operation') === 'remplacer') point = {x: 6};
    else point.x = 6;
    return [face[0].x, `Sommet dans la liste : ${point.x}. Sommet lu par la face : ${face[0].x}.`];
  },
  relations(data) {
    const boundary = Number(data.get('jour'));
    const selected = visits.filter(([id, day, reason]) =>
      cats.has(id) && day > boundary && reason === 'Vaccination');
    const names = selected.map(([id, day]) => `${id} au jour ${day}`).join(', ');
    return [selected.length, `Lignes retenues : ${names || 'aucune'}.`];
  },
};

for (const form of document.querySelectorAll('form[data-lab]')) {
  const output = form.querySelector('output');
  form.addEventListener('input', () => { output.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const [value, observation] = experiments[form.dataset.lab](data);
    output.textContent = `Prédiction : ${data.get('prediction')}. Observation : ${value}. ${observation}`;
  });
}
