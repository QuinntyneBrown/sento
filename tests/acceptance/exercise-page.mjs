class AppShell {
  constructor(page, origin) {
    this.page = page;
    this.origin = origin;
    this.main = page.getByRole('main');
    this.title = this.main.getByRole('heading', { level: 1 });
    this.recovery = new RecoveryPanel(this.main);
  }
}

class RecoveryPanel {
  constructor(main) {
    this.message = main.getByRole('alert');
    this.retry = main.getByRole('button', { name: 'Try again' });
  }
  restore() { return this.retry.click(); }
}

export class ExercisePage extends AppShell {
  constructor(page, origin) {
    super(page, origin);
    this.steps = this.main.locator('ol > li');
    this.finish = this.main.getByRole('button', { name: 'Finish without writing' });
    this.status = this.main.getByRole('status');
    this.controls = page.locator('input, textarea, select, [contenteditable], [capture], [role=textbox], iframe');
    const captureName = /record|upload|capture|attach|microphone|camera|dictate|voice/i;
    this.capture = page.getByRole('button', { name: captureName, includeHidden: true })
      .or(page.getByRole('link', { name: captureName, includeHidden: true }));
    this.buttons = this.main.getByRole('button');
  }
  text(value) { return this.main.getByText(value, { exact: true }); }
  open() { return this.page.goto(this.origin + '/exercise/body-scan/'); }
  async followVideo() {
    await this.page.goto(this.origin + '/video/ended');
    await this.page.getByRole('link', { name: 'Try Body scan' }).click();
  }
  interruptOnce() {
    return this.page.route('**/content/v1/body-scan.json', async route => {
      const response = await route.fetch();
      const resource = await response.json();
      delete resource.actions;
      await route.fulfill({ response, json: resource });
    }, { times: 1 });
  }
  complete() { return this.finish.click(); }
}
