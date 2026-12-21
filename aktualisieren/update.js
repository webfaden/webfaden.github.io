// This entry point stays outside the offline bundle so an old app cannot mask it.
const button = document.querySelector('button');
const status = document.querySelector('[role=status]');
const link = document.querySelector('main a');
const root = new URL('../',location.href);
const workerURL = new URL('sw.js',root);

function waitFor(worker, states) {
  return new Promise((resolve,reject) => {
    const timeout = setTimeout(() => finish(false),45000);
    function finish(ok) {
      worker.removeEventListener('statechange',check);
      clearTimeout(timeout);
      if (ok) resolve(); else reject(Error('Update fehlgeschlagen'));
    }
    function check() {
      if (states.includes(worker.state)) finish(true);
      else if (worker.state === 'redundant') finish(false);
    }
    worker.addEventListener('statechange',check);
    check();
  });
}

button.addEventListener('click',async () => {
  button.disabled = true;
  status.textContent = 'Die Übersicht wird aktualisiert …';
  try {
    const registration = await navigator.serviceWorker.register(workerURL,{updateViaCache:'none'});
    if (!registration.installing) await registration.update();
    const worker = registration.installing || registration.waiting || registration.active;
    await waitFor(worker,['installed','activating','activated']);
    if (worker.state === 'installed') worker.postMessage('activate-directory');
    await waitFor(worker,['activated']);
    const result = await fetch(root,{cache:'no-store'});
    const html = new DOMParser().parseFromString(await result.text(),'text/html');
    if (!result.ok || !html.querySelector('.brand .version')) throw Error('Startseite fehlt');
    status.textContent = 'Die Übersicht ist bereit. ' + html.querySelectorAll('article .version').length +
      ' Projekte mit Versionsangaben sind verfügbar.';
    link.hidden = false;
    button.hidden = true;
  } catch {
    status.textContent = 'Das Update ist noch nicht verfügbar. Prüfe die Verbindung und schließe andere Fenster der Übersicht.';
    button.textContent = 'Erneut versuchen';
    button.disabled = false;
  }
});
