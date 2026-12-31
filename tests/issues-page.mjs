export class IssuesPage {
  constructor(page) {
    this.page = page;
    this.list = page.locator('#issue-list');
    this.detail = page.locator('#viewer');
    this.stats = page.locator('#stats');
    this.brand = page.getByRole('heading', { name: 'Sento Issues' });
  }

  row(title) {
    return this.list.getByRole('button').filter({ hasText: title });
  }

  async select(title) {
    await this.row(title).click();
  }

  async filter(name) {
    await this.page.getByRole('button', { name, exact: true }).click();
  }

  async follow(name) {
    await this.detail.getByRole('link', { name }).click();
  }

  async back() {
    await this.page.getByRole('button', { name: /Back to issue/ }).click();
  }
}
