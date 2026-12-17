import Component from '@glimmer/component';

export class Counter extends Component<{ Args: { start: number } }> {
  get doubled(): number {
    return this.args.start * 2;
  }

  <template>{{this.doubled}}</template>

  load(): Promise<number> {
    return Promise.resolve(this.doubled);
  }

  refresh(): void {
    this.load();
  }
}
