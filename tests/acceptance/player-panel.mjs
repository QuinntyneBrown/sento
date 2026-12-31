// Acceptance Test — PlayerPanel
// Traces to: L2-006.1, L2-006.2
// Description: Observe actual presented frames and the media clock from user activation.
export class PlayerPanel {
  constructor(lesson) {
    this.page = lesson.page;
    this.video = lesson.main.locator('video');
    this.state = lesson.main.getByRole('status');
    this.clock = lesson.main.getByRole('timer');
    this.play = lesson.main.getByRole('button', { name: 'Play', exact: true });
    this.pause = lesson.main.getByRole('button', { name: 'Pause', exact: true });
    this.retry = lesson.main.getByRole('button', { name: 'Retry playback' });
    this.captions = lesson.main.getByRole('button', { name: 'Captions' });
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
}
