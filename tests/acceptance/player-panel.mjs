// Acceptance Test — PlayerPanel
// Traces to: L2-006.1, L2-006.2, L2-006.3, L2-005.3, L2-007.1, L2-007.2, L2-007.3, L2-025
// Description: Observe actual presented frames and the media clock from user activation.
export class PlayerPanel {
  openTranscript() { return this.transcript.click(); }
  constructor(lesson) {
    this.page = lesson.page;
    this.video = lesson.main.locator('video');
    this.stage = lesson.main.locator('.player-stage');
    this.previewCover = lesson.main.locator('.pause-preview-cover');
    this.state = lesson.main.getByRole('status');
    this.transcriptPanel = lesson.main.locator('details');
    this.transcript = this.transcriptPanel.locator('summary');
    this.paragraphs = lesson.main.locator('details p');
    this.clock = lesson.main.getByRole('timer');
    this.play = lesson.main.getByRole('button', { name: 'Play', exact: true });
    this.pause = lesson.main.getByRole('button', { name: 'Pause', exact: true });
    this.replay = lesson.main.getByRole('button', { name: 'Replay', exact: true });
    this.replayStrokes = this.replay.locator('path').filter({ visible: true });
    this.seek = lesson.main.getByRole('slider', { name: 'Seek' });
    this.retry = lesson.main.getByRole('button', { name: 'Retry playback' });
    this.read = lesson.main.getByRole("button", { name: "Read transcript" });
    this.restored = lesson.main.locator("[data-restored]");
    this.captions = lesson.main.getByRole('button', { name: 'Captions on or off', exact: true });
    this.mute = lesson.main.getByRole('button', { name: 'Mute', exact: true });
    this.playIcon = this.play.locator('svg');
    this.captionIndicator = lesson.main.locator('[data-caption-state]');
    this.captionsIcon = this.captions.locator('svg');
    this.muteIcon = this.mute.locator('svg');
    this.caption = lesson.main.locator('.caption');
    this.panel = lesson.main.getByRole('region', { name: 'Video lesson' });
  }

  cover() {
    return this.video.evaluate(async video => {
      const image = new Image();
      image.src = video.poster;
      await image.decode();
      return { url: image.src, width: image.naturalWidth, height: image.naturalHeight };
    });
  }

  // True when the drawn cover hides the whole picture and lets its pointer events through.
  async coverFillsPicture() {
    const [cover, picture] = await Promise.all([this.previewCover.boundingBox(), this.video.boundingBox()]);
    const edges = ['x', 'y', 'width', 'height'].every(edge => Math.abs(cover[edge] - picture[edge]) < 1);
    return edges && await this.previewCover.evaluate(art => getComputedStyle(art).pointerEvents === 'none');
  }

  // Hold the clip so the player stays in its first loading state.
  async holdVideo() {
    const pending = Promise.withResolvers();
    await this.page.route('**/*.mp4', async route => {
      await pending.promise;
      await route.continue();
    });
    return pending.resolve;
  }

  enter() { return this.pause.focus(); }

  leave() { return this.transcript.focus(); }

  // Move the pointer and focus off the player.
  async idle() {
    await this.page.mouse.move(0, 0);
    await this.leave();
  }

  clipped(control) { return control.evaluate(el => getComputedStyle(el).clipPath); }

  async captionPlace() {
    const [video, caption, seek] = await Promise.all(
      [this.video, this.caption, this.seek].map(part => part.boundingBox()));
    return { below: caption.y - video.y - video.height, above: seek.y + seek.height / 2 - caption.y - caption.height };
  }

  // True when the status line has the full width inside the player's padding.
  stateFillsPanel() {
    return this.state.evaluate(state => {
      const panel = state.closest('.player'), style = getComputedStyle(panel);
      const room = panel.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      return Math.abs(state.getBoundingClientRect().width - room) < 1;
    });
  }

  toggleMute() { return this.mute.press('Enter'); }

  async muteInset() {
    const [mute, panel] = await Promise.all([this.mute.boundingBox(), this.panel.boundingBox()]);
    return panel.x + panel.width - mute.x - mute.width;
  }

  async readyGeometry() {
    const [video, seek, play, captions, mute] = await Promise.all(
      [this.video, this.seek, this.play, this.captions, this.mute].map(control => control.boundingBox())
    );
    return {
      videoHeight: video.height,
      seekHeight: seek.height,
      controlsAligned: play.y === captions.y && play.y === mute.y,
    };
  }

  // The slider's hit area against the slot it is centred on.
  seekTrack() {
    return this.seek.evaluate(input => {
      const at = input.getBoundingClientRect();
      return { height: at.height, offset: at.top - input.parentElement.getBoundingClientRect().top };
    });
  }

  async transcriptGap() {
    const [player, transcript] = await Promise.all([this.panel.boundingBox(), this.transcriptPanel.boundingBox()]);
    return transcript.y - player.y - player.height;
  }

  block(extension) {
    return this.page.route('**/*.' + extension, route => route.abort());
  }

  restore(extension) { return this.page.unroute('**/*.' + extension); }

  select() {
    return this.paragraphs.evaluateAll(nodes => nodes.map(node => {
      const selection = getSelection();
      selection.selectAllChildren(node);
      return selection.toString();
    }));
  }

  cues() {
    return this.video.evaluate(video =>
      Array.from(video.textTracks[0].cues ?? [], c => [c.startTime, c.text]));
  }

  active() {
    return this.video.evaluate(video => {
      const track = video.textTracks[0];
      const cue = track.activeCues?.[0];
      if (!video.paused && track.mode === 'showing' && cue) {
        return { text: cue.text, time: video.currentTime };
      }
    });
  }

  listen() {
    return this.video.evaluate(async video => {
      const bytes = await (await fetch(video.src)).arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const audio = await new OfflineAudioContext(1, 1, 24000).decodeAudioData(bytes);
      const samples = audio.getChannelData(0);
      const levels = [0, 1, 4, 90, 165].map(start => {
        const segment = samples.slice(start * audio.sampleRate, (start + 0.6) * audio.sampleRate);
        return Math.sqrt(segment.reduce((sum, x) => sum + x * x, 0) / segment.length);
      });
      return { levels, hash: new Uint8Array(digest).toHex() };
    });
  }

  async shape() {
    const session = await this.page.context().newCDPSession(this.page);
    await session.send('Network.enable');
    await session.send('Network.emulateNetworkConditions', {
      offline: false, latency: 100, downloadThroughput: 10e6 / 8, uploadThroughput: 2e6 / 8,
    });
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }

  corruptOnce() {
    return this.page.route('**/*.mp4', route => route.fulfill({
      contentType: 'video/mp4', body: 'invalid video',
    }), { times: 1 });
  }

  // Spoil only the RGB clips, whose names end with a height.
  corruptExact() {
    return this.page.route(/-\d+\.mp4$/, route => route.fulfill({ contentType: 'video/mp4', body: 'invalid video' }));
  }

  activate(button) {
    return this.page.viewportSize().width === 390 ? button.tap() : button.click();
  }

  async measure(button) {
    await button.evaluate(control => {
      control.addEventListener('click', () => {
        const video = document.querySelector('video');
        const start = performance.now();
        const position = video.currentTime;
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 36;
        const context = canvas.getContext('2d');
        let first;
        window.sample = null;
        function frame(now, metadata) {
          context.drawImage(video, 0, 0, 64, 36);
          const picture = canvas.toDataURL();
          first ??= picture;
          const delta = video.currentTime - position;
          if (delta >= 2 && first !== picture && metadata.mediaTime > position) {
            window.sample = { delta, elapsed: performance.now() - start, frames: metadata.presentedFrames };
          } else if (now - start < 5000) video.requestVideoFrameCallback(frame);
        }
        video.requestVideoFrameCallback(frame);
      }, { once: true, capture: true });
    });
    this.page.on('response', response => {
      if (response.url().endsWith('.mp4') && response.status() === 206) this.response ??= response;
    });
    await this.activate(button);
  }

  captionState() {
    return this.video.evaluate(video => {
      const track = video.textTracks[0];
      return [track.mode, track.activeCues?.length ?? 0];
    });
  }

  sample() { return this.page.evaluate(() => window.sample); }

  async finishPlayback() {
    await this.video.evaluate(async video => {
      // Skip to the closing seconds and accelerate them. The browser still delivers the end event.
      if (!video.readyState) await new Promise(resolve => video.addEventListener('loadedmetadata', resolve, { once: true }));
      const rate = video.playbackRate;
      video.currentTime = Math.max(video.currentTime, video.duration - 8);
      video.playbackRate = 4;
      if (!video.ended) await new Promise(resolve => video.addEventListener('ended', resolve, { once: true }));
      video.playbackRate = rate;
    });
  }

  time() { return this.video.evaluate(v => v.currentTime); }
  duration() { return this.video.evaluate(v => v.duration); }
  nextFrame() {
    return this.video.evaluate(v => new Promise(resolve => {
      v.requestVideoFrameCallback((_, frame) => resolve(frame.mediaTime));
    }));
  }
  // Play, stop part way through and show the words.
  async pauseWithCaptions(seconds) {
    await this.play.click();
    await this.pause.click();
    await this.restAt(seconds);
    await this.captions.click();
  }
  restAt(seconds) {
    return this.video.evaluate((video, seconds) => new Promise(resolve => {
      video.requestVideoFrameCallback(resolve);
      video.currentTime = seconds;
    }), seconds).then(() => undefined);
  }
  // Count the pixels more than some colour levels apart in two screenshots of the picture.
  async pictureDifference(first, second, levels = 0) {
    // The lesson's content policy blocks inline images, so compare them in an empty tab.
    const blank = await this.page.context().newPage();
    const count = await blank.evaluate(async ({ images, levels }) => {
      const [a, b] = await Promise.all(images.map(async image => {
        const picture = new Image();
        picture.src = image;
        await picture.decode();
        const context = new OffscreenCanvas(picture.width, picture.height).getContext('2d');
        context.drawImage(picture, 0, 0);
        return context.getImageData(0, 0, picture.width, picture.height).data;
      }));
      if (a.length !== b.length) return Infinity;
      let count = 0;
      for (let i = 0; i < a.length; i += 4) if ([0, 1, 2].some(part => Math.abs(a[i + part] - b[i + part]) > levels)) count++;
      return count;
    }, { levels, images: [first, second].map(image => 'data:image/png;base64,' + image.toString('base64')) });
    await blank.close();
    return count;
  }
  // The share of decoded pixels that differ from the poster by more than one colour level.
  async pictureError() {
    return this.video.evaluate(async video => {
      const poster = new Image();
      poster.src = video.src.replace('.mp4', '.png');
      await poster.decode();
      const [drawn, decoded] = [poster, video].map(source => {
        const context = new OffscreenCanvas(video.videoWidth, video.videoHeight).getContext('2d');
        context.drawImage(source, 0, 0);
        return context.getImageData(0, 0, video.videoWidth, video.videoHeight).data;
      });
      let wrong = 0;
      for (let i = 0; i < drawn.length; i += 4) {
        if ([0, 1, 2].some(part => Math.abs(drawn[i + part] - decoded[i + part]) > 1)) wrong++;
      }
      return wrong / (drawn.length / 4);
    });
  }
  async chooseStartingPosition() {
    if (this.page.viewportSize().width === 390) {
      await this.seek.tap();
    } else {
      for (let step = 0; step < 5; step++) await this.seek.press('PageUp');
    }
  }

  async moveForward(touch) {
    if (touch) await this.seek.tap();
    else await this.seek.press('ArrowRight');
  }
  pausedTimes() {
    return this.video.evaluate(async v => {
      const before = v.currentTime;
      for (let frame = 0; frame < 5; frame++) await new Promise(requestAnimationFrame);
      return [before, v.currentTime];
    });
  }
  interruptSeek() {
    return this.seek.evaluate(input => {
      const video = document.querySelector('video');
      const move = fraction => {
        input.value = Number(input.max) * fraction;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      };
      move(0.8);
      const interrupted = video.seeking;
      move(0.5);
      return new Promise(resolve => video.addEventListener('seeked', () => resolve({
        interrupted, time: video.currentTime, paused: video.paused
      }), { once: true }));
    });
  }
}
