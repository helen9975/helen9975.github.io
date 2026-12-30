// Keep this enhancement optional on browsers without native popovers.
if ('showPopover' in HTMLElement.prototype) {
  const guide = document.querySelector('#guide');
  const gaze = guide.querySelector('.gaze');
  const card = document.querySelector('#suggestion');
  const follow = document.querySelector('#follow');
  const picks = [...card.querySelectorAll('.pick')];
  const wide = matchMedia('(min-width:1060px) and (pointer:fine)');
  const prefs = window.preferences;
  let moving = false;
  let frame = 0;
  let x = 0, y = 13, targetX = 0, targetY = 13;
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function paint() {
    guide.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }
  function glide() {
    x += (targetX - x) * .14;
    y += (targetY - y) * .14;
    paint();
    frame = Math.abs(targetY - y) + Math.abs(targetX - x) > .25
      ? requestAnimationFrame(glide) : 0;
  }
  function sync() {
    stop();
    guide.hidden = prefs.state.robot === 'hide' || prefs.state.focus;
    follow.checked = prefs.state.robot === 'follow';
    const motionAllowed = document.documentElement.dataset.motion === 'full';
    moving = !guide.hidden && wide.matches && motionAllowed && follow.checked;
    guide.toggleAttribute('data-moving', moving);
    follow.parentElement.hidden = !wide.matches || !motionAllowed;
    gaze.removeAttribute('transform');
    if (moving) {
      y = Math.min(y, Math.max(0, innerHeight - 60));
      paint();
    } else {
      guide.style.removeProperty('transform');
      x = 0;
      y = 13;
    }
    if (card.matches(':popover-open')) placeCard();
  }
  function track(event) {
    if (event.pointerType !== 'mouse' || card.matches(':popover-open') ||
        guide.matches(':focus-visible') || document.querySelector('dialog[open]')) return;
    const rect = guide.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const distance = Math.max(55, Math.hypot(dx, dy));
    gaze.setAttribute('transform', 'translate(' + 4*dx/distance + ' ' + 2*dy/distance + ')');
    // Stop moving when the pointer approaches, so the button is easy to reach.
    if (distance < 85) return stop();
    targetY = Math.max(8, Math.min(innerHeight - 60, event.clientY - 26));
    targetX = (event.clientX / innerWidth - .5) * 20;
    if (!frame) frame = requestAnimationFrame(glide);
  }
  function configure() {
    sync();
    if (moving) window.addEventListener('pointermove', track);
    else window.removeEventListener('pointermove', track);
  }
  follow.onchange = () => {
    prefs.set({robot: follow.checked ? 'follow' : 'stay'});
  };
  guide.onfocus = stop;
  guide.onpointerenter = stop;
  window.addEventListener('resize', sync);
  wide.onchange = configure;
  document.addEventListener('preferenceschange', configure);
  configure();

  function placeCard() {
    const rect = guide.getBoundingClientRect();
    const top = moving ? rect.top : rect.bottom + 6;
    const left = moving ? rect.right + 10 : rect.left;
    card.style.top = Math.max(12, Math.min(top, innerHeight - card.offsetHeight - 12)) + 'px';
    card.style.left = Math.max(12, Math.min(left, innerWidth - card.offsetWidth - 12)) + 'px';
  }
  let remaining = [];
  function suggest() {
    if (!remaining.length) {
      const topic = prefs.state.interest;
      const choices = picks.filter(link => topic === 'any' || link.dataset.topic === topic);
      remaining = choices.filter(link => link.hidden && link.hash !== location.hash);
      if (!remaining.length) remaining = choices.filter(link => link.hidden);
      if (!remaining.length) remaining = choices.length ? choices : picks.slice();
    }
    const next = remaining.splice(Math.floor(Math.random() * remaining.length), 1)[0];
    for (const pick of picks) pick.hidden = pick !== next;
    placeCard();
  }
  card.addEventListener('toggle', () => {
    const open = card.matches(':popover-open');
    guide.toggleAttribute('data-open', open);
    if (open) {
      stop();
      suggest();
    }
  });
  document.querySelector('#another').onclick = suggest;
  let lastInterest = prefs.state.interest;
  document.addEventListener('preferenceschange', () => {
    if (prefs.state.interest === lastInterest) return;
    lastInterest = prefs.state.interest;
    remaining = [];
    if (card.matches(':popover-open')) suggest();
  });
  for (const target of document.querySelectorAll('a[href^="mailto:"], .bib, article, .project')) {
    const react = () => guide.dataset.reaction = target.matches('a') ? 'mail' : 'read';
    const clear = () => delete guide.dataset.reaction;
    target.addEventListener('pointerenter', react);
    target.addEventListener('pointerleave', clear);
    target.addEventListener('focusin', react);
    target.addEventListener('focusout', clear);
  }
  for (const pick of picks) {
    pick.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      card.hidePopover();
      const project = document.getElementById(pick.hash.slice(1));
      if (project) {
        event.preventDefault();
        project.open = true;
        project.querySelector('summary').focus({preventScroll:true});
        project.scrollIntoView({block:'start'});
      }
    };
  }
}
