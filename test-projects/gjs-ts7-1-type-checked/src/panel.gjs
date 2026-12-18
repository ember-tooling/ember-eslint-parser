import Component from '@glimmer/component';
import { loadCount } from './loader.gjs';

const Label = <template><span class="label">{{@text}}</span></template>;

export class Panel extends Component {
  get total() {
    return this.args.count;
  }

  async refresh() {
    await 1;
    loadCount();
  }

  <template>
    <Label @text={{@name}} />
    <p>{{this.total}}</p>
  </template>
}

/**
 * @param {unknown} value
 * @returns {string}
 */
export function describeValue(value) {
  return `value: ${value}`;
}
