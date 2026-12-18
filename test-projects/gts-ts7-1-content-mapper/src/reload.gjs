import { loadCount } from './loader.gts';

export function reload() {
  loadCount();
}

export const Reload = <template>{{reload}}</template>;
