import { loadCount } from './loader.gjs';

export function refresh() {
  loadCount();
}

export const Refresh = <template>refresh</template>;
