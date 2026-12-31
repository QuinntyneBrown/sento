function time(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function player(title, { id, release, seconds }, activity) {
  const panel = document.querySelector('#video').content.cloneNode(true);
  const video = panel.querySelector('video');
  const seek = panel.querySelector('input');
  seek.max = seconds;
  activity.hidden = true;
  panel.append(activity);
  const state = panel.querySelector('[role=status]');
  const clock = panel.querySelector('[role=timer]');
  const error = panel.querySelector('[role=alert]');
  const play = panel.querySelector('.transport');
  const retry = error.querySelector('button');
  const icons = play.querySelectorAll('[data-transport]');
  function transport(label) {
    play.setAttribute('aria-label', label);
    for (const icon of icons) icon.toggleAttribute('hidden', icon.dataset.transport !== label);
  }
  const mute = panel.querySelector('[aria-label="Mute"]');
  const audible = mute.querySelector('[data-audible]');
  const muted = mute.querySelector('[data-muted]');
  video.onvolumechange = () => {
    mute.setAttribute('aria-pressed', String(video.muted));
    audible.toggleAttribute('hidden', video.muted);
    muted.toggleAttribute('hidden', !video.muted);
  };
  mute.onclick = () => { video.muted = !video.muted; };
  const source = '/content/' + release + '/' + id;
  video.setAttribute('aria-label', title);
  const cover = panel.querySelector('.pause-preview-cover');
  video.poster = (id === 'pause' && video.dataset.pauseCover) || source + '.png';
  if (cover) video.addEventListener('loadeddata', () => cover.remove(), { once: true });
  const notice = panel.querySelector('[data-restored]');
  function restored(label) {
    notice.className = label ? 'notice' : '';
    notice.textContent = label ? label + ' restored. Your progress is unchanged.' : '';
  }
  captions(panel, video, source, restored);
  const details = panel.querySelector('details');
  error.querySelector('[data-read]').onclick = () => {
    details.open = true;
    details.querySelector('summary').focus();
  };
  function updateActivity() {
    const reading = details.open && details.querySelector('[data-text] p');
    activity.hidden = !video.ended && !reading;
  }
  transcript(details, source, id, release, updateActivity, restored);
  video.src = source + '.mp4';

  function update() {
    clock.textContent = time(video.currentTime) + ' / ' + time(seconds);
    seek.value = video.currentTime;
    seek.setAttribute('aria-valuetext', clock.textContent);
  }
  update();
  video.onloadedmetadata = () => { seek.disabled = false; };
  seek.oninput = () => {
    video.currentTime = seek.valueAsNumber;
    update();
  };
  video.ontimeupdate = update;
  let retrying = false;
  video.onplaying = () => {
    if (retrying) {
      restored('Video');
      retrying = false;
    }
    state.textContent = 'Playing';
    transport('Pause');
  };
  video.onpause = video.onended = video.onseeked = () => {
    update();
    updateActivity();
    if (!error.hidden || !video.paused) return;
    state.textContent = video.ended ? 'End of lesson. Replay or try the exercise.' : 'Paused';
    transport(video.ended ? 'Replay' : 'Play');
  };
  function failed() {
    restored();
    retrying = false;
    seek.disabled = true;
    updateActivity();
    state.textContent = 'Stopped';
    play.hidden = true;
    error.hidden = false;
    retry.focus();
  }
  video.onerror = failed;
  function start() {
    if (video.ended) video.currentTime = 0;
    updateActivity();
    state.textContent = 'Loading…';
    transport('Pause');
    video.play().catch(reason => {
      if (reason.name !== 'AbortError') failed();
    });
  }
  play.onclick = () => video.paused ? start() : video.pause();
  retry.onclick = () => {
    error.hidden = true;
    play.hidden = false;
    play.focus();
    retrying = true;
    video.load();
    start();
  };
  return panel;
}

function captions(panel, video, source, restored) {
  const toggle = panel.querySelector('.caption-control');
  const indicator = panel.querySelector('[data-caption-state]');
  const error = panel.querySelector('[data-caption-error]');
  const retry = error.querySelector('button');
  let track = video.querySelector('track');

  function reflect() {
    const on = track.track.mode === 'showing';
    toggle.setAttribute('aria-pressed', String(on));
    indicator.textContent = on ? 'On' : 'Off';
  }

  function failed() {
    restored();
    track.track.mode = 'disabled';
    error.hidden = false;
    reflect();
  }

  function watch(retrying = false) {
    track.onerror = failed;
    track.onload = () => {
      if (!track.track.cues?.length) return failed();
      if (retrying) restored('Captions');
    };
  }

  function restore() {
    error.hidden = true;
    const previous = track;
    track = previous.cloneNode();
    previous.onload = previous.onerror = null;
    watch(true);
    previous.replaceWith(track);
    track.track.mode = 'showing';
    reflect();
    toggle.focus();
  }

  watch();
  track.src = source + '.vtt';
  video.textTracks.addEventListener('change', reflect);
  toggle.onclick = () => {
    if (!error.hidden) return restore();
    track.track.mode = track.track.mode === 'showing' ? 'disabled' : 'showing';
    reflect();
  };
  retry.onclick = restore;
  reflect();
}

function transcript(details, source, id, release, updateActivity, restored) {
  const text = details.querySelector('[data-text]');
  const status = details.querySelector('[aria-live]');
  const error = details.querySelector('[role=alert]');
  const retry = error.querySelector('button');

  async function load() {
    if (retry.disabled || text.childElementCount) return;
    retry.disabled = true;
    status.textContent = 'Loading transcript…';
    try {
      const response = await fetch(source + '.transcript.json', {
        mode: 'same-origin', redirect: 'error', signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (data.id !== id || data.release !== release || !Array.isArray(data.paragraphs) || !data.paragraphs.length ||
          !data.paragraphs.every(line => typeof line === 'string' && line.trim())) throw new Error();
      for (const line of data.paragraphs) {
        const p = document.createElement('p');
        p.textContent = line;
        text.append(p);
      }
      updateActivity();
      if (!error.hidden) {
        restored('Transcript');
        if (details.open) details.querySelector('summary').focus();
      }
      error.hidden = true;
    } catch {
      restored();
      error.hidden = false;
    } finally {
      retry.disabled = false;
      status.textContent = '';
    }
  }

  details.ontoggle = () => {
    updateActivity();
    if (details.open) load();
  };
  retry.onclick = load;
}
