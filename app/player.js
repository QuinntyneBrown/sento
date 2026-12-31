function time(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function player(title, { id, release, seconds }) {
  const panel = document.querySelector('#video').content.cloneNode(true);
  const video = panel.querySelector('video');
  const state = panel.querySelector('[role=status]');
  const clock = panel.querySelector('[role=timer]');
  const error = panel.querySelector('[role=alert]');
  const play = panel.querySelector('.transport');
  const captions = panel.querySelector('[aria-pressed]');
  const retry = error.querySelector('button');
  const source = '/content/' + release + '/' + id;
  video.setAttribute('aria-label', title);
  video.poster = source + '.png';
  video.querySelector('track').src = source + '.vtt';
  video.src = source + '.mp4';

  function update() {
    clock.textContent = time(video.currentTime) + ' / ' + time(seconds);
  }
  update();
  video.ontimeupdate = update;
  video.onplaying = () => {
    state.textContent = 'Playing';
    play.textContent = 'Pause';
  };
  video.onpause = () => {
    if (!error.hidden) return;
    state.textContent = video.ended ? 'Ended' : 'Paused';
    play.textContent = video.ended ? 'Replay' : 'Play';
  };
  function failed() {
    state.textContent = 'Stopped';
    play.hidden = true;
    error.hidden = false;
    retry.focus();
  }
  video.onerror = failed;
  function start() {
    state.textContent = 'Loading…';
    play.textContent = 'Pause';
    video.play().catch(reason => {
      if (reason.name !== 'AbortError') failed();
    });
  }
  play.onclick = () => video.paused ? start() : video.pause();
  retry.onclick = () => {
    error.hidden = true;
    play.hidden = false;
    play.focus();
    video.load();
    start();
  };
  captions.onclick = () => {
    const show = captions.getAttribute('aria-pressed') !== 'true';
    video.textTracks[0].mode = show ? 'showing' : 'disabled';
    captions.setAttribute('aria-pressed', String(show));
  };
  return panel;
}
