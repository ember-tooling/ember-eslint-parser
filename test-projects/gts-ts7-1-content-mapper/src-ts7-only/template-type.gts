const Label = <template><span>{{@text}}</span></template>;

export function describe(): string {
  return `label: ${Label}`;
}

export default <template><Label @text="a" /></template>;
