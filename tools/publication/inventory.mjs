import { relative } from 'node:path';
import { devices } from './evidence.mjs';

export function describeTest(test) {
  const device = test.titlePath().map(part => part.replace(/ × \d+/, '')).find(part => devices.includes(part));
  return { id: test.id, file: relative(process.cwd(), test.location.file), title: test.title, device };
}

// Used with Playwright --list. Discovery never counts as a passing run.
export default class Inventory {
  onBegin(config, suite) {
    console.log(JSON.stringify(suite.allTests().map(describeTest)));
  }
}
