// Acceptance Test — publisher controls
// Traces to: L2-016.3
// Description: Preview corrections and approve the reviewed candidate.
import { AppShell } from './app-shell.mjs';

export class PublisherPage extends AppShell {
  constructor(page) {
    super(page, undefined, 'Preview corrected record');
    this.credit = page.locator('footer');
    this.status = this.main.getByRole('status');
    this.loading = this.status.filter({ hasText: 'Loading publisher review' });
    this.reviewAgain = this.main.getByRole('button', { name: 'Review again' });
    this.empty = this.main.getByText('No releases are awaiting review.');
    this.interruption = this.main.getByRole('alert').filter({ hasText: 'The connection was interrupted.' });
    this.approve = this.main.getByRole('button', { name: 'Approve release' });
  }
  authenticate(url, authorization) {
    return this.page.route(url + '**', route => route.continue({
      headers: { ...route.request().headers(), authorization }
    }));
  }
  record(id) { return this.main.getByRole('region', { name: id }); }
  refresh() { return this.main.getByRole('button', { name: 'Refresh' }).click(); }
  retry() { return this.main.getByRole('button', { name: 'Retry' }).click(); }
  publish() { return this.approve.click(); }
}
