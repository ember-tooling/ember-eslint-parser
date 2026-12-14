import Component from '@glimmer/component';
import { loadCount } from './loader.gts';

const Label = <template><span class="label">{{@text}}</span></template>;

export class Panel extends Component<{ Args: { count: number; name: string } }> {
  get total(): number {
    return this.args.count as number;
  }

  async refresh(): Promise<void> {
    await this.args.count;
    loadCount();
  }

  <template>
    <Label @text={{@name}} />
    <p>{{this.total}}</p>
  </template>
}

export const Footer = <template><footer>{{@year}}</footer></template>;

export function describeValue(value: unknown): string {
  return `value: ${value}`;
}
