// Port d'intégration pour une ressource locale dont l'autorisation aura été établie.
export function configureCompanion(button, approvedAsset) {
  button.replaceChildren(document.createTextNode('Indice suivant · MicroAlbert'));
  if (!approvedAsset) return;
  const url = new URL(approvedAsset, import.meta.url);
  if (url.origin !== location.origin) throw Error('Ressource compagnon hors origine.');
  const graphic = document.createElement('img');
  graphic.src = url.href;
  graphic.alt = '';
  graphic.width = 24;
  graphic.height = 24;
  button.prepend(graphic);
}
