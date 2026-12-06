import { integrateResource } from './modele.mjs';

const databaseName = 'atelier-nsi:2026:projets';

function requestValue(request) {
  return new Promise((resolve,reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    if('onblocked' in request)request.onblocked=()=>reject(new Error('Stockage bloqué par un autre onglet. Fermez les anciens onglets puis rechargez.'));
  });
}

export async function openStorage() {
  const request = indexedDB.open(databaseName,1);
  request.onupgradeneeded = () => {
    request.result.createObjectStore('projects', {keyPath:'id'}).createIndex('title','title');
    request.result.createObjectStore('drafts', {keyPath:['id','path']}).createIndex('project','id');
    request.result.createObjectStore('preferences');
  };
  const db = await requestValue(request);
  db.onversionchange = () => db.close();

  function write(stores, action) {
    const tx = db.transaction(stores,'readwrite');
    return new Promise((resolve,reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error('Transaction annulée'));
      const fail = error => { tx.abort(); reject(error); };
      try { action(tx,fail); }
      catch (error) { fail(error); }
    });
  }

  const missionKey = profile => 'missions-p3g:' + profile;
  function compareMission(profile, expected, value) {
    return write('preferences', (tx, fail) => {
      const store = tx.objectStore('preferences');
      const key = missionKey(profile);
      const lookup = store.get(key);
      lookup.onsuccess = () => {
        if ((lookup.result?.revision ?? 0) !== expected) {
          fail(new Error('Ce profil a changé dans un autre onglet. Exportez votre travail avant de rouvrir le profil.'));
          return;
        }
        try {
          // Un tombstone évite la réutilisation d'une ancienne révision après effacement.
          store.put({revision: expected + 1, value}, key);
        } catch (error) {
          fail(error);
        }
      };
    });
  }

  return {
    mission(profile) {
      return requestValue(db.transaction('preferences').objectStore('preferences').get(missionKey(profile)));
    },
    saveMission(profile, expected, value) { return compareMission(profile, expected, value); },
    deleteMission(profile, expected) { return compareMission(profile, expected, null); },
    close() { db.close(); },
    async list() {
      const index = db.transaction('projects').objectStore('projects').index('title');
      const request = index.openKeyCursor();
      const projects = [];
      return new Promise((resolve,reject) => {
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) { resolve(projects); return; }
          projects.push({id:cursor.primaryKey,title:cursor.key});
          cursor.continue();
        };
      });
    },
    selected() { return requestValue(db.transaction('preferences').objectStore('preferences').get('selected')); },
    async load(id) {
      const tx = db.transaction(['projects','drafts']);
      const [project,drafts] = await Promise.all([
        requestValue(tx.objectStore('projects').get(id)),
        requestValue(tx.objectStore('drafts').index('project').getAll(id))
      ]);
      if (!project) throw new Error('Projet absent du stockage local.');
      return {project,drafts:new Map(drafts.map(({path,text}) => [path,text]))};
    },
    register(project) {
      return write(['projects','preferences'], tx => {
        const projects = tx.objectStore('projects');
        const lookup = projects.get(project.id);
        lookup.onsuccess = () => { if (!lookup.result) projects.add(project); };
        tx.objectStore('preferences').put(project.id,'selected');
      });
    },
    select(id) {
      return write('preferences', tx => tx.objectStore('preferences').put(id,'selected'));
    },
    save(id,path,text) {
      return write('drafts', tx => {
        const drafts = tx.objectStore('drafts');
        if (text === undefined) drafts.delete([id,path]);
        else drafts.put({id,path,text});
      });
    },
    setEntry(id,entryPoint) {
      return write('projects', tx => {
        const projects = tx.objectStore('projects');
        const lookup = projects.get(id);
        lookup.onsuccess = () => {
          if (!lookup.result) { tx.abort(); return; }
          projects.put({...lookup.result,entryPoint});
        };
      });
    },
    integrate(id,file) {
      return write('projects',(tx,fail) => {
        const projects = tx.objectStore('projects');
        const lookup = projects.get(id);
        lookup.onsuccess = () => {
          try {
            if (!lookup.result) throw new Error('Projet absent du stockage local.');
            projects.put(integrateResource(lookup.result,file));
          } catch (error) { fail(error); }
        };
      });
    },
    restore(id) {
      return write(['projects','drafts'], tx => {
        const projects = tx.objectStore('projects');
        const lookup = projects.get(id);
        lookup.onsuccess = () => {
          if (!lookup.result) { tx.abort(); return; }
          projects.put({...lookup.result,entryPoint:lookup.result.defaultEntry,resources:[]});
        };
        const cursor = tx.objectStore('drafts').index('project').openCursor(id);
        cursor.onsuccess = () => {
          const item = cursor.result;
          if (!item) return;
          item.delete();
          item.continue();
        };
      });
    }
  };
}
