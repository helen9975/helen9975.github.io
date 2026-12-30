(() => {
  const root = document.documentElement;
  const prefs = window.preferences;
  const settings = document.querySelector('#preferences');
  const fields = document.querySelectorAll('[data-pref]');
  const theme = document.querySelector('#theme');
  const robot = document.querySelector('#guide');
  const card = document.querySelector('#suggestion');
  const feedback = document.querySelector('#feedback');
  const fullMotion = () => root.dataset.motion === 'full';
  let feedbackTimer;

  function notify(text) {
    clearTimeout(feedbackTimer);
    feedback.textContent = text;
    feedbackTimer = setTimeout(() => feedback.textContent = '', 2200);
  }
  function sync() {
    for (const field of fields) {
      const value = prefs.state[field.dataset.pref];
      if (field.type === 'checkbox') field.checked = value;
      else field.value = value;
      if (field.dataset.pref === 'previews') field.disabled = !fullMotion() || prefs.state.focus;
    }
    const label = root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    theme.title = label;
    theme.setAttribute('aria-label', label);
    card.querySelector('.guide-theme').textContent = label;
  }
  fields.forEach(field => field.onchange = () => {
    prefs.set({[field.dataset.pref]:field.type === 'checkbox' ? field.checked : field.value});
  });
  document.addEventListener('preferenceschange', sync);
  sync();
  document.querySelector('#settings').onclick = () => settings.showModal();
  settings.querySelector('[data-close]').onclick = () => settings.close();
  document.querySelector('#reset-prefs').onclick = () => prefs.reset();

  function react(name, duration) {
    if (robot.hidden || !fullMotion()) return;
    robot.classList.remove(name);
    requestAnimationFrame(() => robot.classList.add(name));
    setTimeout(() => robot.classList.remove(name), duration);
  }
  function switchLights() {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    const source = card.matches(':popover-open') ? robot : theme;
    const box = source.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const change = () => prefs.set({theme:next});
    if (document.startViewTransition && fullMotion() && y >= 0 && y < innerHeight) {
      root.style.setProperty('--origin', x + 'px ' + y + 'px');
      document.startViewTransition(change);
    } else change();
    react('switching', 680);
  }
  theme.onclick = switchLights;
  card.querySelector('.guide-theme').onclick = switchLights;

  for (const button of document.querySelectorAll('[data-copy]')) {
    button.onclick = async () => {
      const value = button.dataset.copy || button.parentElement.querySelector('pre').textContent;
      try {
        await navigator.clipboard.writeText(value);
        notify(button.dataset.copy ? 'Email address copied' : 'BibTeX copied');
        react('nod', 480);
      } catch {
        // Text is still available when the browser blocks clipboard access.
        window.prompt('Select and copy this text', value);
      }
    };
  }

  for (const group of document.querySelectorAll('.level')) {
    const panel = group.closest('.description');
    const buttons = group.querySelectorAll('button');
    buttons.forEach((button, index) => button.onclick = () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', item === button));
      panel.querySelector('.simple').hidden = index === 1;
      panel.querySelector('.technical').hidden = index === 0;
    });
  }

  const clock = document.querySelector('.seattle time');
  const formatter = new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit'});
  function updateClock() {
    const date = new Date();
    clock.textContent = formatter.format(date);
    const hour = Number(date.toLocaleString('en-GB',{timeZone:'America/Los_Angeles',hour:'2-digit',hourCycle:'h23'}));
    clock.parentElement.classList.toggle('evening', hour < 7 || hour >= 19);
  }
  updateClock();
  setInterval(updateClock, 30000);

  // A single idle expression, with no looping animation or activity logging.
  let sleepTimer;
  function wake() {
    robot.removeAttribute('data-asleep');
    clearTimeout(sleepTimer);
    if (!robot.hidden && fullMotion() && !document.hidden) {
      sleepTimer = setTimeout(() => {
        if (!card.matches(':popover-open')) robot.setAttribute('data-asleep', '');
      }, 60000);
    }
  }
  for (const event of ['pointermove','pointerdown','keydown','visibilitychange','preferenceschange']) {
    document.addEventListener(event, wake, {passive:true});
  }
  wake();

  const shortcuts = {
    '?': () => settings.showModal(),
    '/': () => document.querySelector('#search').click(),
    d: switchLights,
    m: () => {
      prefs.set({motion:prefs.state.motion === 'off' ? 'system' : 'off'});
      notify(prefs.state.motion === 'off' ? 'Motion off' : 'System motion preferences restored');
    },
    f: () => {
      prefs.set({focus:!prefs.state.focus});
      notify(prefs.state.focus ? 'Focus reading on' : 'Focus reading off');
    },
    r: () => document.querySelector('nav a[href$="#research"]').click(),
    p: () => document.querySelector('nav a[href$="/publications/"]').click(),
    c: () => document.querySelector('.cv').click()
  };
  let typed = '';
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing ||
        e.target.isContentEditable || e.target.matches('input,select,textarea') ||
        document.querySelector('dialog[open]')) return;
    const key = e.key.toLowerCase();
    if (prefs.state.shortcuts && Object.hasOwn(shortcuts,key)) {
      e.preventDefault();
      shortcuts[key]();
    }
    if (key.length === 1) typed = (typed + key).slice(-5);
    if (typed === 'robot' && !robot.hidden && fullMotion()) {
      react('dance', 1600);
      notify('Hello from Seattle!');
    }
  });
})();
