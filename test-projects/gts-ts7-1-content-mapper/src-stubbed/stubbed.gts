import { refresh } from '../src/component.gts';
import { loadCount } from '../src/loader.gts';

export function reload(): void {
  refresh();
  void loadCount();
}

export const Reload = <template>reload</template>;
