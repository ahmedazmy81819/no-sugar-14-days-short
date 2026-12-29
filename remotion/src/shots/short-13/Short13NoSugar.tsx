import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  AbsoluteFill,
  Sequence,
} from 'remotion';

// =============================================================================
// COMPOSITION CONFIG
// =============================================================================
export const compositionConfig = {
  id: 'Short13NoSugar',
  durationInSeconds: 38,
  fps: 30,
  width: 1080,
  height: 1920,
};

// =============================================================================
// STYLE CONSTANTS — MINIMALIST PRESET
// =============================================================================
const COLORS = {
  primary: '#18181B',
  secondary: '#71717A',
  accent: '#3B82F6',
  background: '#FAFAFA',
  text: '#18181B',
  border: '#E4E4E7',
  surface: '#FFFFFF',
} as const;

const TYPOGRAPHY = {
  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
} as const;

const EASINGS = {
  easeOut: Easing.bezier(0.33, 1, 0.68, 1),
  easeIn: Easing.bezier(0.32, 0, 0.67, 0),
  easeInOut: Easing.bezier(0.37, 0, 0.63, 1),
  overshoot: Easing.bezier(0.34, 1.56, 0.64, 1),
} as const;

// =============================================================================
// PRE-GENERATED TIMELINE DATA
// =============================================================================
const DAYS = [
  { id: 'd1', label: 'D1', from: 102, to: 306 },
  { id: 'd3', label: 'D3', from: 306, to: 510 },
  { id: 'd7', label: 'D7', from: 510, to: 714 },
  { id: 'd10', label: 'D10', from: 714, to: 918 },
  { id: 'd14', label: 'D14', from: 918, to: 1050 },
] as const;

interface VoLine {
  start: number;
  end: number;
  text: string;
}

const VO_LINES: VoLine[] = [
  {
    start: 0.0,
    end: 3.4,
    text: 'What happens to your body if you quit sugar for fourteen days?',
  },
  {
    start: 3.4,
    end: 10.2,
    text: 'Day one, your blood sugar stops spiking. Cravings hit as your brain asks for quick dopamine.',
  },
  {
    start: 10.2,
    end: 17.0,
    text: 'By day three, withdrawal peaks. Your liver switches fuel from glucose to stored fat.',
  },
  {
    start: 17.0,
    end: 23.8,
    text: 'Day seven, taste buds reset. Berries taste twice as sweet, and brain fog clears.',
  },
  {
    start: 23.8,
    end: 30.6,
    text: 'By day ten, inflammation drops. Less puffiness, calmer skin, steady afternoon energy.',
  },
  {
    start: 30.6,
    end: 35.0,
    text: 'Day fourteen, deep sleep improves and cravings go quiet. Fourteen days to rewire how you feel.',
  },
];

// =============================================================================
// HELPERS
// =============================================================================
const clamp = (v: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, v));

const HeaderKicker: React.FC<{ label: string; right?: string }> = ({
  label,
  right,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
      paddingBottom: 24,
      borderBottom: `1px solid ${COLORS.border}`,
    }}
  >
    <span
      style={{
        fontFamily: TYPOGRAPHY.fontFamily,
        fontSize: 28,
        fontWeight: 600,
        letterSpacing: '0.16em',
        color: COLORS.accent,
        textTransform: 'uppercase',
        margin: 0,
      }}
    >
      {label}
    </span>
    {right ? (
      <span
        style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 26,
          fontWeight: 500,
          color: COLORS.secondary,
          letterSpacing: '0.06em',
          margin: 0,
        }}
      >
        {right}
      </span>
    ) : null}
  </div>
);

const TimelineBar: React.FC<{ activeIndex: number }> = ({ activeIndex }) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        position: 'relative',
        marginTop: 56,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 36,
          right: 36,
          top: '50%',
          height: 2,
          backgroundColor: COLORS.border,
          transform: 'translateY(-50%)',
          zIndex: 0,
        }}
      />
      {DAYS.map((day, idx) => {
        const isActive = idx === activeIndex;
        const isDone = activeIndex >= 0 && idx < activeIndex;
        return (
          <div
            key={day.id}
            style={{
              zIndex: 1,
              width: 92,
              height: 92,
              borderRadius: 999,
              backgroundColor: isActive
                ? COLORS.accent
                : isDone
                  ? COLORS.primary
                  : COLORS.surface,
              border: `2px solid ${
                isActive ? COLORS.accent : isDone ? COLORS.primary : COLORS.border
              }`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 28,
                fontWeight: 700,
                color: isActive || isDone ? COLORS.surface : COLORS.secondary,
                margin: 0,
              }}
            >
              {day.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// =============================================================================
// SCENES
// =============================================================================
const HeroFrame: React.FC<{ scale: number; opacity?: number }> = ({
  scale,
  opacity = 1,
}) => (
  <AbsoluteFill
    style={{
      backgroundColor: COLORS.background,
      padding: '150px 84px 360px 84px',
      opacity,
      transform: `scale(${scale})`,
      justifyContent: 'space-between',
    }}
  >
    <HeaderKicker label="14-DAY RESET" right="SCIENCE TIMELINE" />

    <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
      <h1
        style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 112,
          fontWeight: 800,
          lineHeight: 0.98,
          letterSpacing: '-0.04em',
          color: COLORS.primary,
          margin: 0,
        }}
      >
        QUIT
        <br />
        SUGAR.
      </h1>

      <div
        style={{
          display: 'inline-flex',
          alignSelf: 'flex-start',
          padding: '18px 34px',
          borderRadius: 999,
          backgroundColor: COLORS.accent,
        }}
      >
        <span
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 40,
            fontWeight: 700,
            letterSpacing: '-0.01em',
            color: COLORS.surface,
            margin: 0,
          }}
        >
          14-Day Body Timeline
        </span>
      </div>

      <p
        style={{
          fontFamily: TYPOGRAPHY.fontFamily,
          fontSize: 38,
          fontWeight: 400,
          lineHeight: 1.4,
          color: COLORS.secondary,
          maxWidth: 820,
          margin: 0,
        }}
      >
        From dopamine cravings on Day 1 to deep sleep and steady energy by Day 14.
      </p>
    </div>

    <TimelineBar activeIndex={4} />
  </AbsoluteFill>
);

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 102], [1.0, 1.035], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <HeroFrame scale={scale} />;
};

const Day1Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 18], [0, 1], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const translateY = interpolate(frame, [0, 18], [32, 0], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lineProgress = interpolate(frame, [10, 75], [0, 1], {
    easing: EASINGS.easeInOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const flatWidth = 820 * lineProgress;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.background,
        padding: '150px 84px 360px 84px',
        justifyContent: 'space-between',
        opacity: enter,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <HeaderKicker label="DAY 01" right="BLOOD GLUCOSE" />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <h2
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 88,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
            color: COLORS.primary,
            margin: 0,
          }}
        >
          No Glucose Spike.
        </h2>
        <p
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 36,
            fontWeight: 400,
            lineHeight: 1.4,
            color: COLORS.secondary,
            margin: 0,
          }}
        >
          Blood sugar flattens out. Cravings spike as your brain looks for quick dopamine.
        </p>

        <div
          style={{
            marginTop: 24,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 28,
            padding: 40,
          }}
        >
          <svg width="832" height="280" viewBox="0 0 832 280">
            <path
              d="M 10 210 Q 120 40 230 210 T 450 210 T 670 210 T 820 210"
              fill="none"
              stroke={COLORS.border}
              strokeWidth="6"
              strokeDasharray="14 10"
            />
            <line
              x1="10"
              y1="150"
              x2={10 + flatWidth}
              y2="150"
              stroke={COLORS.accent}
              strokeWidth="10"
              strokeLinecap="round"
            />
          </svg>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 12,
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 24,
              fontWeight: 600,
              color: COLORS.secondary,
            }}
          >
            <span>TYPICAL SPIKE & CRASH</span>
            <span style={{ color: COLORS.accent }}>FLATLINE</span>
          </div>
        </div>
      </div>

      <TimelineBar activeIndex={0} />
    </AbsoluteFill>
  );
};

const Day3Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 18], [0, 1], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const translateY = interpolate(frame, [0, 18], [32, 0], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fuelShift = interpolate(frame, [30, 120], [0, 1], {
    easing: EASINGS.easeInOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const glucosePct = Math.round(interpolate(fuelShift, [0, 1], [85, 20]));
  const fatPct = Math.round(interpolate(fuelShift, [0, 1], [15, 80]));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.background,
        padding: '150px 84px 360px 84px',
        justifyContent: 'space-between',
        opacity: enter,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <HeaderKicker label="DAY 03" right="WITHDRAWAL PEAK" />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <h2
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 88,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
            color: COLORS.primary,
            margin: 0,
          }}
        >
          The Fuel Switch.
        </h2>
        <p
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 36,
            fontWeight: 400,
            lineHeight: 1.4,
            color: COLORS.secondary,
            margin: 0,
          }}
        >
          Headaches and fatigue hit while your liver shifts from glucose to stored fat.
        </p>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 28,
            padding: 44,
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 14,
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 28,
                fontWeight: 600,
                color: COLORS.primary,
              }}
            >
              <span>GLUCOSE</span>
              <span style={{ color: COLORS.secondary }}>{glucosePct}%</span>
            </div>
            <div
              style={{
                height: 28,
                borderRadius: 999,
                backgroundColor: COLORS.border,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${glucosePct}%`,
                  height: '100%',
                  backgroundColor: COLORS.secondary,
                  borderRadius: 999,
                }}
              />
            </div>
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 14,
                fontFamily: TYPOGRAPHY.fontFamily,
                fontSize: 28,
                fontWeight: 600,
                color: COLORS.primary,
              }}
            >
              <span>STORED FAT</span>
              <span style={{ color: COLORS.accent }}>{fatPct}%</span>
            </div>
            <div
              style={{
                height: 28,
                borderRadius: 999,
                backgroundColor: COLORS.border,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${fatPct}%`,
                  height: '100%',
                  backgroundColor: COLORS.accent,
                  borderRadius: 999,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <TimelineBar activeIndex={1} />
    </AbsoluteFill>
  );
};

const Day7Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 18], [0, 1], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const translateY = interpolate(frame, [0, 18], [32, 0], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mult = interpolate(frame, [20, 75], [1, 2], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.background,
        padding: '150px 84px 360px 84px',
        justifyContent: 'space-between',
        opacity: enter,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <HeaderKicker label="DAY 07" right="TASTE RESET" />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <h2
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 88,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
            color: COLORS.primary,
            margin: 0,
          }}
        >
          Taste Buds Reset.
        </h2>
        <p
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 36,
            fontWeight: 400,
            lineHeight: 1.4,
            color: COLORS.secondary,
            margin: 0,
          }}
        >
          Naturally sweet foods taste stronger again, and afternoon brain fog starts clearing.
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 24,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 28,
            padding: '56px 48px',
          }}
        >
          <span
            style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 164,
              fontWeight: 800,
              letterSpacing: '-0.05em',
              color: COLORS.accent,
              lineHeight: 1,
              margin: 0,
            }}
          >
            {mult.toFixed(1)}×
          </span>
          <span
            style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 34,
              fontWeight: 600,
              color: COLORS.primary,
              margin: 0,
            }}
          >
            Sweetness
            <br />
            Sensitivity
          </span>
        </div>
      </div>

      <TimelineBar activeIndex={2} />
    </AbsoluteFill>
  );
};

const Day10Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 18], [0, 1], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const translateY = interpolate(frame, [0, 18], [32, 0], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const drop = interpolate(frame, [16, 85], [0, 1], {
    easing: EASINGS.easeInOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const bars = [
    { label: 'Puffiness', start: 82, end: 32 },
    { label: 'Skin Stress', start: 76, end: 28 },
    { label: 'Energy Dips', start: 88, end: 24 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.background,
        padding: '150px 84px 360px 84px',
        justifyContent: 'space-between',
        opacity: enter,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <HeaderKicker label="DAY 10" right="INFLAMMATION" />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <h2
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 88,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
            color: COLORS.primary,
            margin: 0,
          }}
        >
          Inflammation Drops.
        </h2>
        <p
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 36,
            fontWeight: 400,
            lineHeight: 1.4,
            color: COLORS.secondary,
            margin: 0,
          }}
        >
          Less puffiness, calmer skin, and steady afternoon focus without the crash.
        </p>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            height: 360,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 28,
            padding: '44px 48px',
          }}
        >
          {bars.map((bar) => {
            const pct = interpolate(drop, [0, 1], [bar.start, bar.end]);
            return (
              <div
                key={bar.label}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 18,
                  width: 210,
                }}
              >
                <span
                  style={{
                    fontFamily: TYPOGRAPHY.fontFamily,
                    fontSize: 28,
                    fontWeight: 700,
                    color: COLORS.accent,
                    margin: 0,
                  }}
                >
                  {Math.round(pct)}%
                </span>
                <div
                  style={{
                    width: 88,
                    height: 200,
                    backgroundColor: COLORS.border,
                    borderRadius: 18,
                    display: 'flex',
                    alignItems: 'flex-end',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: `${pct}%`,
                      backgroundColor: COLORS.primary,
                      borderRadius: 18,
                    }}
                  />
                </div>
                <span
                  style={{
                    fontFamily: TYPOGRAPHY.fontFamily,
                    fontSize: 24,
                    fontWeight: 600,
                    color: COLORS.secondary,
                    margin: 0,
                  }}
                >
                  {bar.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <TimelineBar activeIndex={3} />
    </AbsoluteFill>
  );
};

const Day14Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 18], [0, 1], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const checkScale = interpolate(frame, [12, 34], [0.6, 1], {
    easing: EASINGS.overshoot,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.background,
        padding: '150px 84px 360px 84px',
        justifyContent: 'space-between',
        opacity: enter,
      }}
    >
      <HeaderKicker label="DAY 14" right="COMPLETE" />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 40, alignItems: 'flex-start' }}>
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: 999,
            backgroundColor: COLORS.accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${checkScale})`,
          }}
        >
          <svg width="72" height="72" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 13l4 4L19 7"
              stroke={COLORS.surface}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h2
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 96,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1.02,
            color: COLORS.primary,
            margin: 0,
          }}
        >
          Deep Sleep.
          <br />
          Quiet Cravings.
        </h2>

        <p
          style={{
            fontFamily: TYPOGRAPHY.fontFamily,
            fontSize: 38,
            fontWeight: 400,
            lineHeight: 1.4,
            color: COLORS.secondary,
            margin: 0,
          }}
        >
          Fourteen days to rewire how your body feels.
        </p>
      </div>

      <TimelineBar activeIndex={4} />
    </AbsoluteFill>
  );
};

const LoopScene: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 32], [0, 1], {
    easing: EASINGS.easeInOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(frame, [0, 90], [1.04, 1.0], {
    easing: EASINGS.easeOut,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <HeroFrame scale={scale} opacity={opacity} />;
};

// =============================================================================
// GLOBAL OVERLAYS (PROGRESS BAR + CAPTIONS)
// =============================================================================
const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const pct = clamp((frame / (durationInFrames - 1)) * 100, 0, 100);
  return (
    <div
      style={{
        position: 'absolute',
        top: 64,
        left: 84,
        right: 84,
        height: 6,
        borderRadius: 999,
        backgroundColor: COLORS.border,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: '100%',
          backgroundColor: COLORS.accent,
          borderRadius: 999,
        }}
      />
    </div>
  );
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const active = VO_LINES.find((l) => t >= l.start && t < l.end);
  if (!active) return null;

  const words = active.text.split(' ');
  const lineDur = Math.max(0.1, active.end - active.start);
  const progress = clamp((t - active.start) / lineDur, 0, 0.9999);
  const activeWordIdx = Math.floor(progress * words.length);

  return (
    <div
      style={{
        position: 'absolute',
        left: 84,
        right: 160,
        top: 1460,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '10px 14px',
        padding: '24px 32px',
        borderRadius: 24,
        backgroundColor: 'rgba(255, 255, 255, 0.92)',
        border: `1px solid ${COLORS.border}`,
      }}
    >
      {words.map((word, idx) => {
        const isCurrent = idx === activeWordIdx;
        return (
          <span
            key={`${idx}-${word}`}
            style={{
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 40,
              fontWeight: isCurrent ? 800 : 600,
              color: isCurrent ? COLORS.accent : COLORS.primary,
              margin: 0,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================
const Short13NoSugar: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
      <Sequence from={0} durationInFrames={102}>
        <HookScene />
      </Sequence>
      <Sequence from={102} durationInFrames={204}>
        <Day1Scene />
      </Sequence>
      <Sequence from={306} durationInFrames={204}>
        <Day3Scene />
      </Sequence>
      <Sequence from={510} durationInFrames={204}>
        <Day7Scene />
      </Sequence>
      <Sequence from={714} durationInFrames={204}>
        <Day10Scene />
      </Sequence>
      <Sequence from={918} durationInFrames={132}>
        <Day14Scene />
      </Sequence>
      <Sequence from={1050} durationInFrames={90}>
        <LoopScene />
      </Sequence>

      <ProgressBar />
      <Captions />
    </AbsoluteFill>
  );
};

export default Short13NoSugar;
