(() => {
  const install = document.querySelector('#install');
  const help = document.querySelector('#install-help');
  const now = document.querySelector('#install-now');
  const hint = document.querySelector('#install-hint');
  const state = document.querySelector('#offline-state');
  const offline = document.querySelector('#offline');
  const standalone = matchMedia('(display-mode: standalone)');
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installed = Boolean(navigator.standalone);
  let promptEvent = null;

  function updateConnection() {
    offline.hidden = navigator.onLine;
  }
  updateConnection();
  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);

  if (!isSecureContext || !location.protocol.startsWith('http')) return;
  if ('serviceWorker' in navigator) {
    const previous = navigator.serviceWorker.controller;
    const update = document.querySelector('#update-ready');
    let switched = false;
    update.querySelector('button').addEventListener('click', () => location.reload());
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!previous || switched || !navigator.serviceWorker.controller) return;
      switched = true;
      if (document.querySelector('dialog[open], input[type=search]:focus') ||
          document.querySelector('input[type=search]').value || scrollY > 0 ||
          document.activeElement !== document.body) {
        update.hidden = false;
      } else {
        location.reload();
      }
    });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then(() => navigator.serviceWorker.ready)
      .then(registration => {
        let lastCheck = Date.now();
        function checkUpdate() {
          if (!navigator.onLine || document.hidden || Date.now() - lastCheck < 60000) return;
          lastCheck = Date.now();
          registration.update().catch(() => { lastCheck = 0; });
        }
        document.addEventListener('visibilitychange', checkUpdate);
        window.addEventListener('online', () => { lastCheck = 0; checkUpdate(); });
        window.addEventListener('pageshow', event => { if (event.persisted) checkUpdate(); });
        state.textContent = 'Die Projektübersicht ist offline verfügbar. Die verlinkten Apps funktionieren unabhängig davon.';
      })
      .catch(() => {
        state.textContent = 'Die Übersicht konnte nicht für die Offline-Nutzung gespeichert werden.';
      });
  }

  function updateControls() {
    install.hidden = installed || standalone.matches;
    if (install.hidden && help.open) help.close();
    now.hidden = !promptEvent;
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    updateControls();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    promptEvent = null;
    updateControls();
  });
  standalone.addEventListener('change', updateControls);
  updateControls();

  function showInstructions() {
    if (ios) {
      hint.textContent = 'Öffne diese Seite in Safari. Wähle im Teilen-Menü „Zum Home-Bildschirm“ und bestätige mit „Hinzufügen“.';
    } else if (/Android/.test(navigator.userAgent)) {
      hint.textContent = 'Öffne die Seite in Chrome und wähle im Dreipunkt-Menü „Installieren und Verknüpfung erstellen“ oder „Zum Startbildschirm hinzufügen“. Wähle anschließend „Installieren“.';
    } else {
      hint.textContent = 'Wähle das Installationssymbol in der Adressleiste oder die Option zum Installieren im Browsermenü. In Safari auf dem Mac findest du „Zum Dock hinzufügen“ im Menü „Ablage“.';
    }
    if (!help.open) help.showModal();
  }

  async function requestInstallation() {
    if (!promptEvent) return showInstructions();
    const event = promptEvent;
    promptEvent = null;
    if (help.open) help.close();
    updateControls();
    try {
      await event.prompt();
      if ((await event.userChoice).outcome === 'accepted') {
        installed = true;
        updateControls();
      }
    } catch {
      showInstructions();
    }
  }

  install.addEventListener('click', requestInstallation);
  now.addEventListener('click', requestInstallation);
})();
