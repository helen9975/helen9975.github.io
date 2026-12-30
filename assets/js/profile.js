// Use silent, inline loops like GIFs, loading only on approach to the viewport.
const motion = document.querySelector('.motion');
if (motion) {
  const prefs = window.preferences;
  const visible = new Set();
  let paused = true;
  let manualPlayback = false;
  function update(video) {
    const details = video.closest('details');
    const duplicate = details?.open && video.closest('summary');
    if (paused || document.hidden || !visible.has(video) || duplicate) {
      video.pause();
      return;
    }
    if (!video.src) video.src = video.dataset.src;
    video.muted = true;
    video.play().catch(error => {
      if (error.name === 'NotAllowedError') video.controls = true;
    });
  }
  function refresh() {
    const mode = document.documentElement.dataset.motion;
    const blocked = prefs.state.focus || mode === 'off';
    if (blocked || mode !== 'reduced') manualPlayback = false;
    paused = blocked || (mode === 'reduced' ? !manualPlayback : prefs.state.previews === 'manual');
    motion.hidden = blocked;
    motion.textContent = paused ? 'Play previews' : 'Pause previews';
    visible.forEach(update);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (entry.isIntersecting && entry.intersectionRatio > 0) visible.add(video);
      else visible.delete(video);
      update(video);
    }
  }, {threshold: .01});
  document.querySelectorAll('.loop').forEach(video => observer.observe(video));
  motion.onclick = () => {
    if (document.documentElement.dataset.motion === 'reduced') {
      manualPlayback = paused;
      refresh();
    } else prefs.set({previews: paused ? 'auto' : 'manual'});
  };
  document.addEventListener('preferenceschange', refresh);
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('toggle', refresh, true);
  refresh();
}

const dialog = document.querySelector('dialog');
const query = dialog.querySelector('input');
const results = [...dialog.querySelectorAll('a')];
query.oninput = () => {
  const term = query.value.toLowerCase().trim();
  results.forEach(link => {
    link.hidden = !(link.textContent + ' ' + (link.dataset.authors || '')).toLowerCase().includes(term);
  });
  dialog.querySelector('p').hidden = results.some(link => !link.hidden);
};
document.querySelector('#search').onclick = () => {
  query.value = '';
  query.oninput();
  dialog.showModal();
};
document.addEventListener('keydown', e => {
  if (document.querySelector('#preferences[open]')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if(dialog.open) dialog.close();
    else document.querySelector('#search').click();
  }
});
query.addEventListener('keydown', e => {
  if(e.key === 'Escape'){e.preventDefault();dialog.close();}
  if(e.key === 'Enter'){
    e.preventDefault();
    results.find(link => !link.hidden)?.click();
  }
});
dialog.onclick = e => {
  if(e.target.closest('a')) dialog.close();
};

// A shared project link opens the same details as a click on its summary.
const projects = document.querySelectorAll('.project');
for (const panel of projects) {
  panel.addEventListener('toggle', () => {
    if (panel.open) {
      history.replaceState(null, '', '#' + panel.id);
    } else {
      if (location.hash === '#' + panel.id) history.replaceState(null, '', '#research');
    }
  });
}
function showLinkedProject() {
  const panel = document.getElementById(location.hash.slice(1));
  if (panel?.matches('.project')) panel.open = true;
}
window.addEventListener('hashchange', showLinkedProject);
showLinkedProject();

const filters = document.querySelector('.filters');
if(filters) {
  const papers = document.querySelectorAll('article');
  filters.onchange = () => {
    const year = filters.querySelector('#year').value;
    const topic = filters.querySelector('#topic').value;
    let count = 0;
    for (const paper of papers){
      const wasHidden = paper.hidden;
      paper.hidden = (year && year !== paper.dataset.year) || !paper.dataset.topics.includes(topic);
      if (wasHidden && !paper.hidden && document.documentElement.dataset.motion === 'full') {
        paper.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}], {duration:220});
      }
      if (!paper.hidden) count++;
      else paper.querySelector('video')?.pause();
    }
    filters.querySelector('output').textContent = count ? count + (count === 1 ? ' paper' : ' papers') : 'No matches. Try another year or topic.';
  };
  filters.onchange();
}

dialog.addEventListener('keydown', event => {
  if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
  event.preventDefault();
  const options = [query, ...results.filter(link => !link.hidden)];
  const step = event.key === 'ArrowDown' ? 1 : -1;
  options[(options.indexOf(document.activeElement) + step + options.length) % options.length].focus();
});
