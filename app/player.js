import { icon, landscape, node } from './view.js';

const buffering = 'Buffering… Your place is saved.';

function time(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function player(title, { id, release, seconds }, activity, session) {
  const panel = document.querySelector('#video').content.cloneNode(true);
  const video = panel.querySelector('video');
  const seek = panel.querySelector('input');
  seek.max = seconds;
  // A plan step leads with its own completion action.
  activity.hidden = !!session;
  const state = panel.querySelector('[role=status]');
  const clock = panel.querySelector('[role=timer]');
  const error = panel.querySelector('[data-video-error]');
  const frame = panel.querySelector('.player');
  const caption = panel.querySelector('.caption');
  const stage = [panel.querySelector('.player-stage'), seek.parentElement, panel.querySelector('.player-controls')];
  const ended = panel.querySelector('[data-ended]');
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
  // Only the example-data preview marks its videos for the approved cover.
  let cover, exact, small;
  if (video.dataset.pauseCover) {
    cover = landscape(id === 'pause' ? 'regulate' : 'emotions');
    cover.classList.add('pause-preview-cover');
    video.after(cover);
    const credits = document.createElement('a');
    credits.className = 'lesson-credits';
    credits.href = '/credits?lesson=' + id;
    credits.textContent = 'Media credits';
    panel.append(credits);
  }
  // A browser draws the cover from a whole screen pixel but widens a video's picture to cover part
  // pixels, which moves it. Give the picture the cover's place, rounded to whole pixels, so it
  // doesn't jump sideways when playback begins.
  function align() {
    if (!video.videoWidth) return;
    const { left, top, width, height } = video.parentElement.getBoundingClientRect();
    const whole = length => Math.round(length * devicePixelRatio) / devicePixelRatio;
    const scale = Math.min(width / video.videoWidth, height / video.videoHeight);
    const x = left + scrollX, y = top + scrollY;
    const wide = video.videoWidth * scale, tall = video.videoHeight * scale;
    // The phone-size clip was drawn on a 390 px page, which leaves its art 0.445 px right of centre.
    const across = whole(x) + (width - wide) / 2 - (small ? wide * 0.445 / 236 : 0), down = (height - tall) / 2;
    Object.assign(video.style, {
      position: 'relative', top: whole(y) - y + 'px', objectFit: 'fill',
      paddingInline: [whole(across) - x, x + width - whole(across + wide)].map(gap => Math.max(0, gap) + 'px').join(' '),
      paddingBlock: down + 'px'
    });
  }
  if (cover) new ResizeObserver(align).observe(video.parentElement);
  video.poster = (id === 'pause' && video.dataset.pauseCover) || source + '.png';
  let started = false;
  video.addEventListener('loadeddata', () => {
    started = true;
    if (cover) align();
    cover?.remove();
  }, { once: true });
  const notice = panel.querySelector('[data-restored]');
  function restored(label) {
    notice.replaceChildren();
    notice.className = label ? 'notice row' : '';
    if (label) notice.append(icon('check'), node('strong', label + ' restored. Your progress is unchanged.'));
  }
  const showLine = captions(panel, video, source, restored, activity);
  const details = panel.querySelector('details');
  error.querySelector('[data-read]').onclick = () => {
    details.open = true;
    details.querySelector('summary').focus();
  };
  function updateActivity() {
    if (!session) return;
    const reading = details.open && details.querySelector('[data-text] p');
    activity.hidden = !video.ended && !reading;
  }
  transcript(panel, details, source, id, release, updateActivity, restored, activity);
  // The preview also has RGB clips, which keep the drawing's colours at any size. Pages up to 500 px
  // wide, and from 1020 px, show the picture at one size, so a clip of that height matches it exactly.
  // Dense screens and the widths between take the clip with the most detail.
  exact = cover && video.canPlayType('video/mp4; codecs="vp09.01.30.08.03.01.13.00.01"') !== '';
  const fits = query => matchMedia('(resolution < 1.5dppx) and ' + query).matches;
  small = exact && fits('(width <= 500px)');
  video.src = source + (exact ? small ? '-130' : fits('(width >= 1020px)') ? '-265' : '-530' : '') + '.mp4';

  // The live status announces every change. Loading also shows over the stage.
  function report(label) {
    state.textContent = label;
    state.classList.toggle('visually-hidden', label !== buffering);
    // Before the first frame the art and its message can stand alone.
    frame.toggleAttribute('data-buffering', label === buffering && !started);
    ended.hidden = !video.ended || label === buffering;
    // The approved cover returns at the end. Replay or a seek uncovers the video.
    if (video.ended && cover) video.after(cover);
    else if (started) cover?.remove();
  }

  function update() {
    clock.textContent = time(video.currentTime) + ' / ' + time(seconds);
    seek.value = video.currentTime;
    seek.setAttribute('aria-valuetext', clock.textContent);
    showLine();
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
    report('Playing');
    transport('Pause');
  };
  video.onpause = video.onended = video.onseeked = () => {
    update();
    updateActivity();
    if (!error.hidden || !video.paused) return;
    report(video.ended ? 'End of lesson. Replay or try the exercise.' : 'Paused');
    transport(video.ended ? 'Replay' : 'Play');
  };
  function failed() {
    // Safari says it can play an RGB clip, then fails to decode it. Carry on with the ordinary clip.
    if (exact) {
      const place = video.currentTime;
      exact = small = false;
      video.src = source + '.mp4';
      video.currentTime = place;
      return start();
    }
    restored();
    retrying = false;
    seek.disabled = true;
    updateActivity();
    report('Stopped');
    for (const part of [...stage, caption]) part.hidden = true;
    error.hidden = false;
    retry.focus();
  }
  video.onerror = () => { if (video.error) failed(); };
  function start() {
    if (video.ended) video.currentTime = 0;
    updateActivity();
    report(buffering);
    transport('Pause');
    const clip = video.src;
    video.play().catch(reason => {
      if (reason.name !== 'AbortError' && video.src === clip) failed();
    });
  }
  play.onclick = () => video.paused ? start() : video.pause();
  retry.onclick = () => {
    error.hidden = true;
    for (const part of stage) part.hidden = false;
    caption.hidden = caption.dataset.on === undefined;
    play.focus();
    retrying = true;
    video.load();
    start();
  };
  return panel;
}

// A visible retry leads, so practice steps back to the outline style.
function emphasize(activity) {
  const retrying = document.querySelector('main :is([data-caption-retry], [data-transcript-retry]):not([hidden])');
  activity.className = retrying ? 'outline' : 'primary';
}

function captions(panel, video, source, restored, activity) {
  const toggle = panel.querySelector('.caption-control');
  const indicator = panel.querySelector('[data-caption-state]');
  const error = panel.querySelector('[data-caption-error]');
  const retry = panel.querySelector('[data-caption-retry]');
  const caption = panel.querySelector('.caption');
  let track = video.querySelector('track');

  // Set the current line below the picture, where it covers no part of the lesson.
  function line() {
    const { activeCues, cues } = track.track;
    const now = !video.paused ? activeCues
      : Array.from(cues ?? []).filter(cue => cue.startTime <= video.currentTime && video.currentTime < cue.endTime);
    caption.textContent = Array.from(now ?? [], cue => video.paused ? held(cue, cues) : cue.text).join('\n') || '\u00a0';
  }

  // A paused line names its speaker only when the speaker has changed.
  function held(cue, cues) {
    const speaker = ({ text }) => /^(?:Guide|Coach): /.exec(text)?.[0];
    const name = speaker(cue);
    const last = Array.from(cues).filter(({ startTime }) => startTime < cue.startTime).findLast(speaker);
    return name && last && speaker(last) === name ? cue.text.slice(name.length) : cue.text;
  }

  function reflect() {
    const on = track.track.mode === 'showing';
    caption.toggleAttribute('data-on', on);
    caption.hidden = !on || video.closest('[hidden]') !== null;
    line();
    toggle.setAttribute('aria-pressed', String(on));
    indicator.textContent = on ? 'On' : 'Off';
  }

  function failed() {
    restored();
    track.track.mode = 'disabled';
    error.hidden = retry.hidden = false;
    emphasize(activity);
    reflect();
  }

  function watch(retrying = false) {
    track.onerror = failed;
    track.track.oncuechange = line;
    track.onload = () => {
      line();
      if (!track.track.cues?.length) return failed();
      if (retrying) restored('Captions');
    };
  }

  function restore() {
    error.hidden = retry.hidden = true;
    emphasize(activity);
    const previous = track;
    track = previous.cloneNode();
    previous.onload = previous.onerror = previous.track.oncuechange = null;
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
  return line;
}

function transcript(panel, details, source, id, release, updateActivity, restored, activity) {
  const text = details.querySelector('[data-text]');
  const status = details.querySelector('[aria-live]');
  const error = panel.querySelector('[data-transcript-error]');
  const retry = panel.querySelector('[data-transcript-retry]');

  async function load() {
    if (retry.disabled || text.childElementCount) return;
    retry.disabled = true;
    status.textContent = 'Loading transcript…';
    details.toggleAttribute('data-loading', true);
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
        details.hidden = false;
        if (details.open) details.querySelector('summary').focus();
      }
      error.hidden = retry.hidden = true;
      emphasize(activity);
    } catch {
      restored();
      details.hidden = true;
      error.hidden = retry.hidden = false;
      emphasize(activity);
    } finally {
      retry.disabled = false;
      details.removeAttribute('data-loading');
      status.textContent = '';
    }
  }

  details.ontoggle = () => {
    updateActivity();
    if (details.open) load();
  };
  retry.onclick = load;
}
