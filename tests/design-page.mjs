export class DesignPage {
  constructor(page, origin) {
    this.page = page;
    this.origin = origin;
    this.main = page.getByRole('main');
    this.title = this.main.getByRole('heading', {level:1});
    this.theme = page.locator('.ds-theme-toggle');
    this.examples = this.main.locator('#structure');
    this.goal = this.examples.getByLabel('Your goal');
    this.feedback = this.examples.getByRole('status');
    this.dialog = page.getByRole('dialog');
    this.opener = this.examples.getByRole('button', {name:'Review deletion'});
    this.cancel = this.dialog.getByRole('button', {name:'Cancel'});
    this.failures = page.locator('[data-pass=false]');
    this.errors = [];
    page.on('pageerror', error => this.errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) this.errors.push(response.url());
    });
  }
  open(path, theme='light') {
    return this.page.goto(this.origin + '/design-system/' + path + '.html?theme=' + theme);
  }
  follow(name) { return this.main.getByRole('link', {name, exact:true}).first().click(); }
  submit() { return this.examples.getByRole('button', {name:'Save plan'}).press('Enter'); }
  key(key) { return this.page.keyboard.press(key); }
  async inspect(path, width, theme) {
    await this.page.setViewportSize({width,height:width===768?1024:800});
    await this.open(path,theme);
    await this.page.evaluate(() => document.fonts.ready);
    return this.page.evaluate(() => ({
      theme:document.documentElement.dataset.theme,
      overflow:document.documentElement.scrollWidth > innerWidth,
      unset:[...document.querySelectorAll('[data-token]')].filter(el=>!el.textContent || el.textContent==='(unset)').length,
      duplicates:[...document.querySelectorAll('[id]')].length - new Set([...document.querySelectorAll('[id]')].map(el=>el.id)).size
    }));
  }
}

export class PatternPage extends DesignPage {
  constructor(page, origin) {
    super(page, origin);
    this.sort = this.examples.getByRole('button', {name:/Release/});
    this.header = this.examples.getByRole('columnheader',{name:/Release/});
    this.rows = this.examples.getByRole('row');
    this.sample = this.main.locator('#overview');
    this.trigger = this.sample.getByRole('button',{name:/Plan actions/});
    this.pin = this.sample.getByRole('menuitemcheckbox');
    this.tab = this.sample.getByRole('tab',{name:'Read'});
    this.panel = this.sample.getByRole('tabpanel');
  }
  async spacing() {
    return this.sample.locator('input').first().evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el.parentElement.firstChild);
      return el.getBoundingClientRect().top - range.getBoundingClientRect().bottom;
    });
  }
}

export class StatePage extends DesignPage {
  async explore() {
    await this.main.locator('.matrix').evaluateAll(groups => groups.forEach(group => group.open = true));
    return this.main.evaluate(root => ({
      missing: [...root.querySelectorAll('[aria-describedby],[aria-controls],[aria-labelledby]')].filter(el =>
        ['aria-describedby','aria-controls','aria-labelledby'].some(key =>
          el.getAttribute(key)?.split(/\s+/).some(id=>!document.getElementById(id)))).length,
      narrow: [...root.querySelectorAll('button,input,textarea,select,summary')].filter(el=>{
        const {width,height} = el.getBoundingClientRect();
        return width && (width < 24 || height < 24);
      }).map(el=>el.outerHTML.slice(0,100)),
      overflow: document.documentElement.scrollWidth > innerWidth
    }));
  }
  async preferences() {
    await this.page.emulateMedia({forcedColors:'active', reducedMotion:'reduce'});
    return this.main.evaluate(root => ({
      focus:getComputedStyle(root).getPropertyValue('--focus').trim(),
      duration:getComputedStyle(root).getPropertyValue('--duration-base').trim()
    }));
  }
}

export class FeedbackPage extends DesignPage {
  get exercise() { return this.examples.getByRole('checkbox'); }
  get retry() { return this.examples.getByRole('button',{name:'Retry'}); }
  get clear() { return this.examples.getByRole('button',{name:'Clear filters'}); }
  get search() { return this.examples.getByRole('searchbox'); }
  get filter() { return this.examples.getByRole('button',{name:/Empathy/}); }
  get remove() { return this.dialog.getByRole('button',{name:'Delete plan'}); }
  get announcement() { return this.examples.getByRole('status'); }
  get range() { return this.main.locator('#overview').getByRole('slider'); }
  get time() { return this.main.locator('#overview output'); }
}
