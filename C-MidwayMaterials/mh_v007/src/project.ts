import { defineComposition } from '@motionharness/sdk';
import { FullFilmV12 } from './FullFilmV12';
import { W, H, FPS } from './lib/tokens_v12';
import { V12_REEL } from './lib/timeline_full_v12';

export default defineComposition({
  id: 'full_film_v12',
  component: FullFilmV12,
  width: W,
  height: H,
  fps: FPS,
  duration: V12_REEL.totalDur,
});
