import type { TOC } from '@ember/component/template-only';

interface GreetingSignature {
  Args: { name: string };
}

export const Greeting: TOC<GreetingSignature> = <template>
  <span>Hello, {{@name}}</span>
</template>;

export function render(component: TOC<object>): TOC<object> {
  return component;
}

export const Rendered = render(<template>
  <Greeting @name="world" />
</template>);
