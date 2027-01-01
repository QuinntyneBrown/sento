// Acceptance Test — release preview objects
// Traces to: L2-004.2, L2-004.3, L2-016.2
// Description: Navigate between the article, its exercise, its notice and a corrected preview.
import { ExercisePage } from './exercise-page.mjs';
import { AppShell } from './app-shell.mjs';

export class LessonPage extends AppShell {
  kicker = this.main.locator('.tag').first();
  loading = this.main.getByRole('status');
  loadingShapes = this.loading.locator('[aria-hidden=true]');
  recoveryActions = this.main.locator('.row').getByText(/./);
  leaveMissingPage() { return this.main.getByRole('link', { name: 'Explore lessons' }).click(); }
  browseTopics() { return this.explore.click(); }
  discoverLessons() { return this.discover.click(); }
  readBodyCues() { return this.bodyCues.click(); }
  beginActivity() { return this.activity.click(); }
  candidateLabel = this.page.getByText('Local example data · Not approved for release', { exact: true });
  bodyCues = this.main.getByRole('link', { name: 'Name a feeling' });
  discover = this.main.getByRole("link", { name: "Explore", exact: true });
  explore = this.page.getByRole('banner').getByRole('link', { name: /explore/i });
  example = this.main.locator('section p');
  reading = this.main.locator('h1, h2, p, a.primary');
  constructor(page, origin, exerciseTitle = 'Body scan', retryLabel) {
    super(page, origin, retryLabel);
    this.activity = this.main.getByRole('link', { name: 'Try ' + exerciseTitle, exact: true });
    this.anyActivity = this.main.getByRole('link', { name: /^Try / });
    this.outline = this.main.getByRole('link', { name: 'Back to outline' });
    this.topic = this.main.locator('.lesson-meta .tag');
    this.format = page.locator('main > .tag');
  }
  openArticle(id) {
    return this.page.goto(this.origin + '/lesson/' + id);
  }

  async follow(touch) {
    if (touch) await this.activity.tap();
    else await this.activity.press('Enter');
    return new ExercisePage(this.page, this.origin);
  }
  image = this.page.getByRole('img', { name: 'Landscape' });
  caption = this.page.locator('figure:has(img[alt="Landscape"]) > figcaption');
  drawing = this.page.locator('figure:has(img[alt="Landscape"]) > svg');
  // True when the drawn copy covers the credited file exactly.
  async drawnInPlace() {
    const [file, copy] = await Promise.all([this.image.boundingBox(), this.drawing.boundingBox()]);
    return ['x', 'y', 'width', 'height'].every(side => Math.abs(file[side] - copy[side]) < 0.1);
  }
  credits = this.caption.getByRole('link', { name: 'Media credits' });
  readCredits() { return this.credits.click(); }
  videoCredits = this.main.getByRole('link', { name: 'Media credits', exact: true });
  readVideoCredits() { return this.videoCredits.press('Enter'); }

  async videoCreditsGap() {
    const [transcript, credits] = await Promise.all([
      this.main.locator('details').boundingBox(), this.videoCredits.boundingBox(),
    ]);
    return credits.y - transcript.y - transcript.height;
  }
  tabFromEntry() { return this.page.keyboard.press('Tab'); }

  async previewVideoInset() {
    const [header, metadata] = await Promise.all([
      this.page.getByRole('banner').boundingBox(),
      this.main.locator('.lesson-meta').boundingBox(),
    ]);
    return metadata.y - header.y - header.height;
  }

  async videoMetadataAligned() {
    const back = this.main.getByRole('link', { name: 'Back to explore', exact: true });
    const [tag, link] = await Promise.all([this.topic.boundingBox(), back.boundingBox()]);
    return Math.abs(tag.y + tag.height / 2 - link.y - link.height / 2) < 1;
  }
}

export class CreditsPage extends AppShell {
  lessonDetails = this.main.getByText('Lesson details', { exact: true });
  details = this.page.getByRole('definition');
  notice = this.page.getByRole('article');
  panels = this.main.locator('.panel').getByRole('heading', { level: 2 });
  license = this.main.getByText('MIT license', { exact: true });
  licenseTerms = this.main.getByText(/Permission is hereby granted/);
  openLicense() { return this.license.press('Enter'); }
  videoDisclosure = this.main.getByText('Local example data · Not approved for release', { exact: true });
  returnToLesson() { return this.page.getByRole('link', { name: 'Back to article' }).click(); }
  returnToVideo() { return this.main.getByRole('link', { name: 'Back to lesson', exact: true }).click(); }
}
