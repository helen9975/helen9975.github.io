// Apply the saved palette before first paint. Storage is optional.
window.preferences = (() => {
  const key = 'helen-site-v1';
  const root = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const defaults = {
    theme:'light', size:'100', spacious:false, contrast:false, motion:'system',
    previews:'auto', robot:'follow', interest:'any', shortcuts:false, focus:false
  };
  let state = {...defaults};
  try {
    if (localStorage.getItem('helen-guide-follow') === 'off') state.robot = 'stay';
    Object.assign(state, JSON.parse(localStorage.getItem(key)));
  } catch {}
  function apply() {
    root.dataset.theme = state.theme === 'system' ? (dark.matches ? 'dark' : 'light') : state.theme;
    root.dataset.motion = state.motion === 'system' ? (reduced.matches ? 'reduced' : 'full') : state.motion;
    root.style.fontSize = state.size + '%';
    for (const name of ['contrast','spacious','focus']) root.toggleAttribute('data-' + name, state[name]);
    document.dispatchEvent(new Event('preferenceschange'));
  }
  function set(changes) {
    Object.assign(state, changes);
    try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
    apply();
  }
  dark.onchange = reduced.onchange = apply;
  apply();
  return {state, set, reset: () => set(defaults)};
})();
