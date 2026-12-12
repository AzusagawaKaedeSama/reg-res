import { defineComposition } from '@motionharness/sdk';
import { FullFilmV15 } from './FullFilmV15';
import { W, H, FPS } from './lib/tokens_v13';
import { V12_REEL } from './lib/timeline_full_v13';

export default defineComposition({
  id: 'full_film_v12',
  component: FullFilmV15,
  width: W,
  height: H,
  fps: FPS,
  duration: V12_REEL.totalDur,
});
