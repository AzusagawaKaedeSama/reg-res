import React from 'react';
import { useTime } from '@motionharness/sdk';
import { FontPack, MediaPackV11 } from '../lib/tokens_v11';
import { V11_REEL } from '../lib/timeline_full_v11';
import { CleanRealStage, FULL, ProfHeSummaryV11, SmartPowerLogoOutroV11 } from '../components/V11Kit';
import { Act01SceneV11 } from './Act01SceneV11';
import { Act02SceneV11 } from './Act02SceneV11';
import { Act03SceneV11 } from './Act03SceneV11';
import { Act04SceneV11 } from './Act04SceneV11';
import { Act05SceneV11 } from './Act05SceneV11';
import { Act06SceneV11 } from './Act06SceneV11';
import { Act07SceneV11 } from './Act07SceneV11';

export const FullFilmV11: React.FC<{
  fonts: FontPack;
  media: MediaPackV11;
}> = ({ fonts, media }) => {
  const t = useTime();
  const R = V11_REEL;

  let node: React.ReactNode;
  if (t < R.act1Start + R.act1Dur) {
    node = <Act01SceneV11 localT={t - R.act1Start} fonts={fonts} media={media} />;
  } else if (t < R.act2Start) {
    node = <CleanRealStage />;
  } else if (t < R.act2Start + R.act2Dur) {
    node = <Act02SceneV11 localT={t - R.act2Start} fonts={fonts} media={media} />;
  } else if (t < R.act3Start) {
    node = <CleanRealStage />;
  } else if (t < R.act3Start + R.act3Dur) {
    node = <Act03SceneV11 localT={t - R.act3Start} fonts={fonts} media={media} />;
  } else if (t < R.act4Start) {
    node = <CleanRealStage />;
  } else if (t < R.act4Start + R.act4Dur) {
    node = <Act04SceneV11 localT={t - R.act4Start} fonts={fonts} media={media} />;
  } else if (t < R.act5Start) {
    node = <CleanRealStage />;
  } else if (t < R.act5Start + R.act5Dur) {
    node = <Act05SceneV11 localT={t - R.act5Start} fonts={fonts} media={media} />;
  } else if (t < R.act6Start) {
    node = <CleanRealStage />;
  } else if (t < R.act6Start + R.act6Dur) {
    node = <Act06SceneV11 localT={t - R.act6Start} fonts={fonts} media={media} />;
  } else if (t < R.act7Start) {
    node = <CleanRealStage />;
  } else if (t < R.act7Start + R.act7Dur) {
    node = <Act07SceneV11 localT={t - R.act7Start} fonts={fonts} media={media} />;
  } else if (t < R.profStart) {
    node = <CleanRealStage />;
  } else if (t < R.profStart + R.profDur) {
    node = <ProfHeSummaryV11 localT={t - R.profStart} dur={R.profDur} fonts={fonts} />;
  } else if (t < R.outroStart) {
    node = <CleanRealStage />;
  } else {
    node = <SmartPowerLogoOutroV11 localT={t - R.outroStart} dur={R.outroDur} fonts={fonts} />;
  }

  return <div style={FULL}>{node}</div>;
};
