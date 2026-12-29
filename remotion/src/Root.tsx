import React from 'react';
import { Composition } from 'remotion';
import Short13NoSugar, {
  compositionConfig as short13Config,
} from './shots/short-13/Short13NoSugar';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={short13Config.id}
        component={Short13NoSugar}
        durationInFrames={Math.round(
          short13Config.durationInSeconds * short13Config.fps,
        )}
        fps={short13Config.fps}
        width={short13Config.width}
        height={short13Config.height}
      />
    </>
  );
};
