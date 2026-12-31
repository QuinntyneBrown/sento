import { AppShell } from './app-shell.mjs';

export class ExercisePage extends AppShell {
  browseTopics() { return this.explore.click(); }
  constructor(page, origin) {
    super(page, origin);
    this.add = this.main.getByRole('link', { name: 'Add to plan' })
      .or(this.main.getByRole('button', { name: 'Add to plan', exact: true }));
    this.explore = this.main.getByRole('link', { name: 'Explore more' });
    this.backToExplore = this.main.getByRole('link', { name: 'Back to explore' });
    this.skill = this.main.locator('#skill');
    this.icons = this.main.locator('button svg');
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
  open(id = 'body-scan') { return this.page.goto(this.origin + '/exercise/' + id + '/'); }
  returnToDiscovery() { return this.backToExplore.click(); }
  async returnToPractice() {
    await this.page.goBack();
    await this.add.waitFor();
  }
  addToPlan() { return this.add.click(); }
  async followVideo() {
    await this.page.goto(this.origin + '/video/ended');
    await this.page.getByRole('link', { name: 'Try Body scan' }).click();
  }
  interruptOnce(id = 'body-scan') {
    return this.page.route('**/content/v1/' + id + '.json', async route => {
      const response = await route.fetch();
      const resource = await response.json();
      delete resource.actions;
      await route.fulfill({ response, json: resource });
    }, { times: 1 });
  }
  complete() { return this.finish.click(); }
}
