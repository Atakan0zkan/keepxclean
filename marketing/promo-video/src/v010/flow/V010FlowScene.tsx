import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, Logo } from '../../brand';
import { CLAMP, easeInOutCubic, pop, ramp } from '../../timing';
import { FlowXFeed } from './FlowXFeed';
import type { FlowCopy } from './i18n';

export const V010_FLOW_DURATION = 450; // 15.0s @ 30fps (120 BPM = exact 15 frames/beat!)

// Full-bleed Chrome window inside 1920x1080 Screen Studio canvas
const BX = 40;
const BY = 28;
const BW = 1840;
const BH = 984;
const CHROME_H = 44;

const STAGE_TOP = CHROME_H + 22; // 66
const STAGE_H = 890;

const CircleAvatar: React.FC<{ bg: string; label: string; size?: number }> = ({ bg, label, size = 38 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 999,
      background: bg,
      color: '#ffffff',
      fontSize: Math.round(size * 0.42),
      fontWeight: 800,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    {label}
  </div>
);

const FlowCursor: React.FC<{
  x: number;
  y: number;
  opacity: number;
  rightClickAt: number[];
  label?: string;
}> = ({ x, y, opacity, rightClickAt, label }) => {
  const frame = useCurrentFrame();
  if (opacity <= 0.01) return null;

  let press = 0;
  let rippleAge = -1;
  for (const t of rightClickAt) {
    const a = frame - t;
    if (a >= 0 && a < 22) {
      rippleAge = a;
      press = Math.max(press, interpolate(a, [0, 3, 9], [1, 1, 0], CLAMP));
    }
  }

  return (
    <div style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none', opacity, zIndex: 120 }}>
      {rippleAge >= 0 ? (
        <div
          style={{
            position: 'absolute',
            left: -26,
            top: -26,
            width: 52,
            height: 52,
            borderRadius: 99,
            border: '3px solid #13865f',
            background: 'rgba(19, 134, 95, 0.2)',
            transform: `scale(${0.28 + (rippleAge / 20) * 1.18})`,
            opacity: interpolate(rippleAge, [0, 20], [0.95, 0], CLAMP),
          }}
        />
      ) : null}

      <svg
        width="30"
        height="34"
        viewBox="0 0 28 32"
        style={{
          transform: `translate(-3px, -2px) scale(${1 - 0.14 * press})`,
          filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.36))',
        }}
      >
        <path
          d="M3 2 L3 25 L9.5 19.2 L14.2 28.8 L18.2 26.8 L13.5 17.5 L22 17.5 Z"
          fill="#111916"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>

      {label ? (
        <div
          style={{
            position: 'absolute',
            left: 24,
            top: -4,
            background: 'rgba(17, 25, 22, 0.92)',
            border: '1px solid rgba(255,255,255,0.2)',
            color: '#ffffff',
            fontSize: 13.5,
            fontWeight: 700,
            padding: '5px 11px',
            borderRadius: 999,
            whiteSpace: 'nowrap',
            boxShadow: '0 8px 20px rgba(0,0,0,0.28)',
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

const SubtleKeycap: React.FC<{ keyText: string; desc: string; age: number }> = ({ keyText, desc, age }) => {
  if (age < 0 || age > 26) return null;
  const p = pop(age, 0, { damping: 14, stiffness: 420 });
  const op = interpolate(age, [0, 2, 18, 26], [0, 1, 1, 0], CLAMP);
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 84,
        transform: `translate(-50%, ${(1 - p) * -8}px) scale(${0.92 + 0.08 * p})`,
        opacity: op,
        background: 'rgba(15, 23, 19, 0.92)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        backdropFilter: 'blur(10px)',
        borderRadius: 12,
        padding: '7px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        boxShadow: '0 14px 32px rgba(0,0,0,0.34)',
        zIndex: 95,
      }}
    >
      <span
        style={{
          minWidth: 30,
          height: 28,
          padding: '0 8px',
          borderRadius: 7,
          background: '#ffffff',
          color: '#111916',
          fontSize: 15,
          fontWeight: 900,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 0 #cbd5e1',
        }}
      >
        {keyText}
      </span>
      <span style={{ color: '#f1f5f9', fontSize: 15, fontWeight: 650, whiteSpace: 'nowrap' }}>{desc}</span>
    </div>
  );
};

/**
 * Crystal-clear "Peek & Switch" Quick Peek demo (25.0s / 750 frames @ 30fps):
 *   1. On x.com/home (3 tweets visible at once): Right-click Video #1 -> Peek -> Right-click Snap Back
 *   2. Glide mouse down to Photo #2 -> Right-click -> Peek (1/2 -> 2/2) -> Right-click Snap Back
 *   3. Glide mouse down to Collapsed Long Post #3 ("Show more") -> Right-click -> Full text expands!
 *   4. Inside Quick Peek: Press J -> Unmistakable vertical card-slide straight to GIF #4 -> Right-click Snap Back!
 */
export const V010FlowScene: React.FC<{ copy: FlowCopy }> = ({ copy }) => {
  const frame = useCurrentFrame();
  const base = copy.base;

  // Exact 120 BPM beat-locked milestones (15 frames = 0.50s per beat, locked 1:1 to make-flow-audio-v010.mjs!)
  const PEEK1_OPEN = 15; // Beat 1  (0.5s): Right-click Tweet #1 (Video) POP!
  const PEEK1_CLOSE = 75; // Beat 5  (2.5s): Right-click SNAP CLOSE!

  const PEEK2_OPEN = 90; // Beat 6  (3.0s): Zip down -> Right-click Tweet #2 (Photos) POP!
  const SLIDE2_AT = 120; // Beat 8  (4.0s): -> Flip to Photo 2/2!
  const PEEK2_CLOSE = 165; // Beat 11 (5.5s): Right-click SNAP CLOSE!

  const PEEK3_OPEN = 180; // Beat 12 (6.0s): Zip down -> Right-click Tweet #3 (Collapsed Long Post) POP!
  const STEP_J_AT = 255; // Beat 17 (8.5s): Press J -> Vertical card slide straight into GIF #4!
  const PEEK4_CLOSE = 330; // Beat 22 (11.0s): Right-click SNAP CLOSE back to x.com/home!

  const CONTINUE_SCROLL_START = 344;
  const CONTINUE_SCROLL_END = 368;
  const END_CARD_AT = 375; // Beat 25 (12.5s): Crisp 2.5s frosted closing card -> ends cleanly on Beat 30 (15.0s)!

  // 1. Snappy spring pop-open & snap-close (~5 frames = 160ms, ultra-crisp!)
  const p1 =
    frame >= PEEK1_OPEN && frame < PEEK2_OPEN - 4
      ? pop(frame, PEEK1_OPEN, { damping: 15, stiffness: 420 }) *
        (1 - (frame >= PEEK1_CLOSE ? pop(frame, PEEK1_CLOSE, { damping: 16, stiffness: 460 }) : 0))
      : 0;
  const p2 =
    frame >= PEEK2_OPEN && frame < PEEK3_OPEN - 4
      ? pop(frame, PEEK2_OPEN, { damping: 15, stiffness: 420 }) *
        (1 - (frame >= PEEK2_CLOSE ? pop(frame, PEEK2_CLOSE, { damping: 16, stiffness: 460 }) : 0))
      : 0;
  const p34 =
    frame >= PEEK3_OPEN
      ? pop(frame, PEEK3_OPEN, { damping: 15, stiffness: 420 }) *
        (1 - (frame >= PEEK4_CLOSE ? pop(frame, PEEK4_CLOSE, { damping: 16, stiffness: 460 }) : 0))
      : 0;

  const modalVisible = Math.max(p1, p2, p34);

  const mode: 'video' | 'photo' | 'long' | 'gif' =
    frame < PEEK2_OPEN - 4
      ? 'video'
      : frame < PEEK3_OPEN - 4
        ? 'photo'
        : frame < STEP_J_AT
          ? 'long'
          : 'gif';

  // Transform origin anchored vertically to whichever tweet was right-clicked on x.com/home!
  const popOriginY = mode === 'video' ? '28%' : mode === 'photo' ? '60%' : '82%';

  // Split-theatre state (active for Video #1, Photo #2, and auto-resumes on J -> GIF #4!)
  const jSlideP = frame >= STEP_J_AT ? pop(frame, STEP_J_AT, { damping: 15, stiffness: 380 }) : 0;
  const splitActiveP = mode === 'video' || mode === 'photo' ? modalVisible : mode === 'gif' ? jSlideP * modalVisible : 0;

  // Unmistakable upward card-slide animation when pressing J (Long Post #3 -> GIF #4)
  const jTransitionAge = frame - STEP_J_AT;
  const oldLongExitP = frame >= STEP_J_AT && frame < STEP_J_AT + 12 ? easeInOutCubic(interpolate(jTransitionAge, [0, 10], [0, 1], CLAMP)) : 0;
  const newGifSlideY = frame >= STEP_J_AT ? (1 - jSlideP) * 64 : 0;
  const jKeyHighlight = frame >= STEP_J_AT && frame < STEP_J_AT + 14;

  // Layout geometry
  const leftW = 1044;
  const rightSplitLeft = 26 + leftW + 18; // 1088
  const rightSplitW = BW - 26 - rightSplitLeft; // 726

  const panelLeft = interpolate(splitActiveP, [0, 1], [520, rightSplitLeft], CLAMP);
  const panelWidth = interpolate(splitActiveP, [0, 1], [800, rightSplitW], CLAMP);

  // Active highlighted tweet on background x.com/home
  const activeFeedTweet: 0 | 1 | 2 | 3 =
    frame >= 8 && frame < PEEK1_CLOSE + 4
      ? 1
      : frame >= PEEK1_CLOSE + 6 && frame < PEEK2_CLOSE + 4
        ? 2
        : frame >= PEEK2_CLOSE + 6 && frame < PEEK4_CLOSE + 6
          ? 3
          : 0;

  // Background feed stays completely stationary at scrollY = 0 until final post-close natural scroll!
  const feedScrollY =
    frame < CONTINUE_SCROLL_START
      ? 0
      : 68 * easeInOutCubic(interpolate(frame, [CONTINUE_SCROLL_START, CONTINUE_SCROLL_END], [0, 1], CLAMP));

  // Media clocks & motion
  const videoClockSec = 6 + frame / 30;
  const vMm = Math.floor(videoClockSec / 60);
  const vSs = String(Math.floor(videoClockSec) % 60).padStart(2, '0');
  const videoClockStr = `${vMm}:${vSs}`;
  const videoProgressPct = Math.min(96, (videoClockSec / 145) * 100);
  const unmuteToastOp =
    frame >= PEEK1_OPEN + 2 && frame < PEEK1_OPEN + 44
      ? interpolate(frame, [PEEK1_OPEN + 2, PEEK1_OPEN + 7, PEEK1_OPEN + 34, PEEK1_OPEN + 44], [0, 1, 1, 0], CLAMP)
      : 0;

  const photoSlideIdx = frame >= SLIDE2_AT ? 1 : 0;
  const photoSlideFlipP = frame >= SLIDE2_AT ? pop(frame, SLIDE2_AT, { damping: 15, stiffness: 420 }) : 1;

  const videoMotionScale = 1.025 + 0.02 * Math.sin(frame * 0.026);
  const videoMotionX = Math.sin(frame * 0.018) * 7;
  const gifShimmer = 0.5 + 0.5 * Math.sin(frame * 0.14);

  // Exact browser-local coordinates of the 3 stacked tweets on x.com/home
  const t1X = 918;
  const t1Y = 278; // Center of Tweet #1 Video
  const t2X = 918;
  const t2Y = 588; // Center of Tweet #2 2-Photo Grid
  const t3X = 890;
  const t3Y = 764; // Dead-center on Tweet #3 Truncated Long Post text ("显示更多")

  // Crisp, fast, rhythmic mouse cursor zips locked to every 15-frame beat!
  let curX = 1090;
  let curY = 360;
  let curOpacity = ramp(frame, 1, 4) * (1 - ramp(frame, END_CARD_AT - 6, 6));
  let curLabel: string | undefined;

  if (frame < PEEK1_CLOSE - 10) {
    const t = easeInOutCubic(interpolate(frame, [2, PEEK1_OPEN - 2], [0, 1], CLAMP));
    curX = 1090 + (t1X - 1090) * t;
    curY = 360 + (t1Y - 360) * t;
    if (frame >= PEEK1_OPEN - 6 && frame < PEEK1_OPEN + 14) curLabel = copy.rightClickOpen;
  } else if (frame < PEEK1_CLOSE + 4) {
    const t = easeInOutCubic(interpolate(frame, [PEEK1_CLOSE - 10, PEEK1_CLOSE - 2], [0, 1], CLAMP));
    curX = t1X + (870 - t1X) * t;
    curY = t1Y + (315 - t1Y) * t;
    if (frame >= PEEK1_CLOSE - 6 && frame < PEEK1_CLOSE + 5) curLabel = copy.rightClickClose;
  } else if (frame < PEEK2_CLOSE - 10) {
    // Fast 0.35s zip straight down from Tweet #1 to Tweet #2!
    const t = easeInOutCubic(interpolate(frame, [PEEK1_CLOSE + 4, PEEK2_OPEN - 2], [0, 1], CLAMP));
    curX = 870 + (t2X - 870) * t;
    curY = 315 + (t2Y - 315) * t;
    if (frame >= PEEK2_OPEN - 5 && frame < PEEK2_OPEN + 14) curLabel = copy.rightClickOpen;
  } else if (frame < PEEK2_CLOSE + 4) {
    const t = easeInOutCubic(interpolate(frame, [PEEK2_CLOSE - 10, PEEK2_CLOSE - 2], [0, 1], CLAMP));
    curX = t2X + (870 - t2X) * t;
    curY = t2Y + (570 - t2Y) * t;
    if (frame >= PEEK2_CLOSE - 6 && frame < PEEK2_CLOSE + 5) curLabel = copy.rightClickClose;
  } else if (frame < STEP_J_AT - 8) {
    // Fast 0.35s zip straight down from Tweet #2 to Tweet #3 ("Show more")!
    const t = easeInOutCubic(interpolate(frame, [PEEK2_CLOSE + 4, PEEK3_OPEN - 2], [0, 1], CLAMP));
    curX = 870 + (t3X - 870) * t;
    curY = 570 + (t3Y - 570) * t;
    if (frame >= PEEK3_OPEN - 5 && frame < PEEK3_OPEN + 14) curLabel = copy.rightClickOpen;
  } else if (frame < PEEK4_CLOSE - 14) {
    curX = t3X;
    curY = t3Y;
    curOpacity *= 1 - ramp(frame, STEP_J_AT - 8, 6);
  } else {
    const t = easeInOutCubic(interpolate(frame, [PEEK4_CLOSE - 14, PEEK4_CLOSE - 2], [0, 1], CLAMP));
    curX = 830 + (770 - 830) * t;
    curY = 340 + (370 - 340) * t;
    curOpacity *= ramp(frame, PEEK4_CLOSE - 14, 5);
    if (frame >= PEEK4_CLOSE - 6 && frame < PEEK4_CLOSE + 12) curLabel = copy.rightClickClose;
  }

  // Minimal 1-line bottom caption index (0..4) synced tightly to beat switches
  const stepIdx =
    frame < PEEK1_CLOSE + 4
      ? 0
      : frame < PEEK2_CLOSE + 4
        ? 1
        : frame < STEP_J_AT - 4
          ? 2
          : frame < PEEK4_CLOSE - 4
            ? 3
            : 4;
  const stepStarts = [0, PEEK1_CLOSE + 4, PEEK2_CLOSE + 4, STEP_J_AT - 4, PEEK4_CLOSE - 4];
  const subP = pop(frame, stepStarts[stepIdx]!, { damping: 15, stiffness: 380 });
  const endCardP = frame >= END_CARD_AT ? pop(frame, END_CARD_AT, { damping: 16, stiffness: 280 }) : 0;
  const subFadeOut = 1 - ramp(frame, END_CARD_AT - 5, 5);

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(155deg, #edf2ef 0%, #dde6e1 100%)',
        overflow: 'hidden',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif',
      }}
    >
      {/* Full-bleed Chrome Window (zero clipping, rock-solid x.com/home continuity!) */}
      <div
        style={{
          position: 'absolute',
          left: BX,
          top: BY,
          width: BW,
          height: BH,
          borderRadius: 16,
          background: '#ffffff',
          border: '1px solid rgba(15, 23, 20, 0.14)',
          boxShadow: '0 28px 70px -18px rgba(15, 28, 22, 0.28), 0 4px 16px rgba(15, 28, 22, 0.08)',
          overflow: 'hidden',
          filter: endCardP > 0.01 ? `blur(${endCardP * 5}px)` : undefined,
        }}
      >
        {/* Chrome Toolbar — URL NEVER leaves x.com/home! */}
        <div
          style={{
            height: CHROME_H,
            background: '#f1f3f4',
            borderBottom: '1px solid #dadce0',
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', gap: 7 }}>
            {['#ff5f57', '#febc2e', '#28c840'].map((col) => (
              <div key={col} style={{ width: 12, height: 12, borderRadius: 12, background: col }} />
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, color: '#5f6368', fontSize: 15, fontWeight: 700, marginLeft: 4 }}>
            <span>←</span>
            <span style={{ opacity: 0.4 }}>→</span>
            <span>↻</span>
          </div>
          <div
            style={{
              flex: 1,
              maxWidth: 680,
              height: 29,
              borderRadius: 999,
              background: '#ffffff',
              border: '1px solid #dfe3e7',
              padding: '0 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13.5,
              color: '#5f6368',
            }}
          >
            <span style={{ fontSize: 11.5, opacity: 0.7 }}>🔒</span>
            <span>
              <strong style={{ color: '#202124', fontWeight: 600 }}>x.com</strong>/home
            </span>
            {frame >= PEEK1_OPEN ? (
              <span
                style={{
                  marginLeft: 'auto',
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: '#116b4b',
                  background: '#eaf6ef',
                  padding: '1px 8px',
                  borderRadius: 999,
                }}
              >
                {copy.noJumpPill}
              </span>
            ) : null}
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '3px 9px 3px 5px',
                borderRadius: 999,
                background: modalVisible > 0.1 ? '#eaf6ef' : '#ffffff',
                border: `1px solid ${modalVisible > 0.1 ? '#13865f' : '#dadce0'}`,
              }}
            >
              <Logo size={20} />
              <span style={{ fontSize: 12, fontWeight: 700, color: '#116b4b' }}>KeepXClean</span>
            </div>
          </div>
        </div>

        {/* Authentic 3-Tweet Visible x.com/home Timeline */}
        <div style={{ position: 'absolute', top: CHROME_H, left: 0, right: 0, bottom: 0 }}>
          <FlowXFeed
            copy={copy}
            scrollY={feedScrollY}
            activeTweet={activeFeedTweet}
            videoClockStr={`${videoClockStr} / 2:25`}
            frame={frame}
          />
        </div>

        {/* Lighter Translucent Backdrop so x.com/home stays subtly recognizable behind the peek! */}
        {modalVisible > 0.01 ? (
          <div
            style={{
              position: 'absolute',
              top: CHROME_H,
              left: 0,
              right: 0,
              bottom: 0,
              background: `rgba(10, 18, 14, ${0.36 * modalVisible})`,
              backdropFilter: modalVisible > 0.25 ? 'blur(2.5px)' : undefined,
              zIndex: 20,
            }}
          />
        ) : null}

        {/* LEFT SPLIT-THEATRE STAGE (Video #1, Photos #2, Auto-Resume GIF #4) */}
        {modalVisible > 0.01 && splitActiveP > 0.02 ? (
          <div
            style={{
              position: 'absolute',
              left: 26,
              top: STAGE_TOP,
              width: leftW,
              height: STAGE_H,
              borderRadius: 16,
              background: '#070b09',
              border: '1.5px solid rgba(19, 134, 95, 0.58)',
              boxShadow: '0 24px 56px rgba(10, 20, 15, 0.42), 0 6px 18px rgba(10, 20, 15, 0.22)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              opacity: Math.min(1, modalVisible * splitActiveP * 1.6),
              transformOrigin: `75% ${popOriginY}`,
              transform: `translateY(${mode === 'gif' ? newGifSlideY : 0}px) scale(${0.88 + 0.12 * Math.min(1, modalVisible * splitActiveP)})`,
              zIndex: 30,
            }}
          >
            <div
              style={{
                flex: 1,
                minHeight: 0,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#070b09',
              }}
            >
              {mode === 'photo' ? (
                <>
                  <Img
                    src={staticFile(photoSlideIdx === 0 ? 'demo-media/photo-1.jpg' : 'demo-media/photo-2.jpg')}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      transform: `scale(${0.985 + 0.015 * photoSlideFlipP})`,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: 14,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 36,
                      height: 36,
                      borderRadius: 99,
                      border: '1px solid rgba(255,255,255,0.22)',
                      background: 'rgba(15, 24, 19, 0.72)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                    }}
                  >
                    ‹
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      right: 14,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 36,
                      height: 36,
                      borderRadius: 99,
                      border: '1px solid rgba(255,255,255,0.22)',
                      background: frame >= SLIDE2_AT && frame < SLIDE2_AT + 12 ? 'rgba(19, 134, 95, 0.92)' : 'rgba(15, 24, 19, 0.72)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                    }}
                  >
                    ›
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 12,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: 'rgba(10, 16, 13, 0.65)',
                    }}
                  >
                    {[0, 1].map((d) => (
                      <div
                        key={d}
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: 99,
                          background: d === photoSlideIdx ? '#2ecc8f' : 'rgba(255,255,255,0.4)',
                          transform: d === photoSlideIdx ? 'scale(1.22)' : 'scale(1)',
                        }}
                      />
                    ))}
                  </div>
                </>
              ) : mode === 'gif' ? (
                <>
                  <Img
                    src={staticFile('demo-media/gif-rain.jpg')}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: `scale(${1.03 + 0.015 * gifShimmer}) translateY(${Math.sin(frame * 0.08) * 3}px)`,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: `radial-gradient(circle at ${48 + Math.sin(frame * 0.07) * 6}% ${46 + Math.cos(frame * 0.06) * 5}%, rgba(46, 204, 143, ${0.08 + 0.06 * gifShimmer}), transparent 62%)`,
                      pointerEvents: 'none',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: 16,
                      top: 16,
                      background: 'rgba(10, 16, 13, 0.76)',
                      border: '1px solid rgba(255,255,255,0.18)',
                      color: '#ffffff',
                      fontSize: 12.5,
                      fontWeight: 800,
                      padding: '4px 10px',
                      borderRadius: 7,
                    }}
                  >
                    GIF
                  </div>
                </>
              ) : (
                <>
                  <Img
                    src={staticFile('demo-media/video-intro.jpg')}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: `translateX(${videoMotionX}px) scale(${videoMotionScale})`,
                    }}
                  />
                  {unmuteToastOp > 0.02 ? (
                    <div
                      style={{
                        position: 'absolute',
                        left: 16,
                        top: 16,
                        opacity: unmuteToastOp,
                        background: 'rgba(12, 20, 16, 0.82)',
                        border: '1px solid rgba(126, 226, 184, 0.36)',
                        color: '#ecfdf5',
                        fontSize: 13,
                        fontWeight: 700,
                        padding: '5px 12px',
                        borderRadius: 999,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <span>🔊</span>
                      <span>{base.autoUnmuteToast}</span>
                    </div>
                  ) : null}
                </>
              )}
            </div>

            {/* Clean Minimal Dark Bottom Dock */}
            <div
              style={{
                flexShrink: 0,
                background: '#121a16',
                borderTop: '1px solid rgba(255, 255, 255, 0.12)',
                padding: mode === 'photo' ? '10px 14px' : '8px 14px 10px',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                color: '#ffffff',
              }}
            >
              {mode !== 'photo' ? (
                <div style={{ width: '100%', height: 5, borderRadius: 99, background: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${mode === 'gif' ? ((frame % 150) / 150) * 100 : videoProgressPct}%`,
                      height: '100%',
                      background: '#2ecc8f',
                      borderRadius: 99,
                    }}
                  />
                </div>
              ) : null}

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                {mode === 'photo' ? (
                  <>
                    <span
                      style={{
                        height: 28,
                        padding: '0 10px',
                        borderRadius: 7,
                        background: 'rgba(46, 204, 143, 0.16)',
                        border: '1px solid rgba(126, 226, 184, 0.36)',
                        color: '#7ee2b8',
                        fontSize: 13,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                      }}
                    >
                      {photoSlideIdx + 1} / 2
                    </span>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      {[base.dockCopyOrig, base.dockFullscreen, base.dockShrink].map((txt) => (
                        <span
                          key={txt}
                          style={{
                            height: 28,
                            padding: '0 10px',
                            borderRadius: 7,
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.12)',
                            fontSize: 12.5,
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          {txt}
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 7,
                          background: 'rgba(255,255,255,0.08)',
                          border: '1px solid rgba(255,255,255,0.12)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 11,
                        }}
                      >
                        ❚❚
                      </span>
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 7,
                          background: 'rgba(255,255,255,0.08)',
                          border: '1px solid rgba(255,255,255,0.12)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 13,
                        }}
                      >
                        🔊
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.86)', fontVariantNumeric: 'tabular-nums', marginLeft: 4 }}>
                        {mode === 'gif' ? 'GIF' : `${videoClockStr} / 2:25`}
                      </span>
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      {[base.dockFullscreen, base.dockShrink].map((txt) => (
                        <span
                          key={txt}
                          style={{
                            height: 28,
                            padding: '0 10px',
                            borderRadius: 7,
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.12)',
                            fontSize: 12.5,
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          {txt}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : null}

        {/* Subtle Divider */}
        {modalVisible > 0.01 && splitActiveP > 0.5 ? (
          <div
            style={{
              position: 'absolute',
              left: 26 + leftW,
              top: STAGE_TOP,
              width: 18,
              height: STAGE_H,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 35,
              opacity: Math.min(1, modalVisible * splitActiveP),
            }}
          >
            <div style={{ width: 4, height: 46, borderRadius: 999, background: 'rgba(226, 232, 240, 0.6)', boxShadow: '0 2px 8px rgba(0,0,0,0.25)' }} />
          </div>
        ) : null}

        {/* Exiting Long Post Ghost Card sliding UP & out on J press (makes vertical card-flip unmistakable!) */}
        {oldLongExitP > 0.01 && oldLongExitP < 0.99 ? (
          <div
            style={{
              position: 'absolute',
              left: 520,
              top: STAGE_TOP,
              width: 800,
              height: STAGE_H,
              borderRadius: 16,
              background: '#ffffff',
              border: '1px solid #d7e3dc',
              boxShadow: '0 24px 60px rgba(10, 22, 16, 0.28)',
              opacity: 1 - oldLongExitP,
              transform: `translateY(${-72 * oldLongExitP}px) scale(${1 - 0.05 * oldLongExitP})`,
              zIndex: 25,
              pointerEvents: 'none',
            }}
          />
        ) : null}

        {/* RIGHT / CENTERED QUICK PEEK READING WINDOW */}
        {modalVisible > 0.01 ? (
          <div
            style={{
              position: 'absolute',
              left: panelLeft,
              top: STAGE_TOP,
              width: panelWidth,
              height: STAGE_H,
              borderRadius: 16,
              background: '#ffffff',
              border: '1px solid #d7e3dc',
              boxShadow: '0 24px 60px rgba(10, 22, 16, 0.34), 0 4px 16px rgba(10, 22, 16, 0.14)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              opacity: Math.min(1, modalVisible * 1.8),
              transformOrigin: `50% ${popOriginY}`,
              transform: `translateY(${mode === 'gif' ? newGifSlideY : 0}px) scale(${0.86 + 0.14 * modalVisible})`,
              zIndex: 28,
            }}
          >
            {/* Header */}
            <div
              style={{
                height: 48,
                padding: '0 16px',
                borderBottom: '1px solid #e9efec',
                background: '#fafcfb',
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                flexShrink: 0,
              }}
            >
              <Logo size={20} />
              <span style={{ fontSize: 15.5, fontWeight: 800, color: C.text }}>{base.qpTitle}</span>
              <div style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: jKeyHighlight ? '#ffffff' : C.muted,
                    background: jKeyHighlight ? '#13865f' : '#ffffff',
                    border: `1px solid ${jKeyHighlight ? '#13865f' : '#dde6e1'}`,
                    padding: '2px 9px',
                    borderRadius: 6,
                  }}
                >
                  {base.qpStepHint}
                </span>
                <span style={{ width: 26, height: 26, borderRadius: 7, background: '#f2f6f4', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: C.muted }}>
                  ×
                </span>
              </div>
            </div>

            {/* Body */}
            <div
              style={{
                flex: 1,
                padding: mode === 'long' ? '26px 34px 16px' : '18px 22px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: 13,
                overflow: 'hidden',
              }}
            >
              {mode === 'long' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <CircleAvatar bg={copy.longPost.avatarBg} label={copy.longPost.initials} size={46} />
                    <div>
                      <div style={{ fontSize: 17.5, fontWeight: 800, color: C.text }}>{copy.longPost.name}</div>
                      <div style={{ fontSize: 13.5, color: C.muted }}>
                        {copy.longPost.handle} · {copy.longPost.time}
                      </div>
                    </div>
                    <span
                      style={{
                        marginLeft: 'auto',
                        fontSize: 12.5,
                        fontWeight: 750,
                        color: '#116b4b',
                        background: '#eaf6ef',
                        border: '1px solid #c5e3d3',
                        padding: '4px 11px',
                        borderRadius: 999,
                      }}
                    >
                      {copy.longPost.badge}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 18.5, lineHeight: 1.68, color: '#17231e' }}>
                    {copy.longPost.paragraphs.map((p, idx) => (
                      <p key={idx} style={{ margin: 0 }}>
                        {p}
                      </p>
                    ))}
                  </div>

                  <div
                    style={{
                      marginTop: 4,
                      padding: '15px 18px',
                      borderRadius: 14,
                      background: '#f7faf8',
                      border: '1px solid #dde9e2',
                      borderLeft: '3.5px solid #13865f',
                      fontSize: 16.5,
                      lineHeight: 1.58,
                      color: '#25352e',
                    }}
                  >
                    {copy.longPost.threadFollowup}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 28, fontSize: 14, color: C.muted, paddingTop: 2 }}>
                    <span>💬 {copy.longPost.stats[0]}</span>
                    <span>🔁 {copy.longPost.stats[1]}</span>
                    <span>♡ {copy.longPost.stats[2]}</span>
                    <span>📊 {copy.longPost.stats[3]}</span>
                  </div>

                  {/* Purified Replies right below the unfolded Long Post! */}
                  <div style={{ borderTop: '1px solid #e9efec', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 15, fontWeight: 800, color: C.text }}>{base.repliesTitle}</span>
                      <span style={{ fontSize: 12, fontWeight: 650, color: '#116b4b', background: '#eaf6ef', padding: '2px 9px', borderRadius: 999 }}>
                        {copy.longHiddenPill}
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                      {copy.longReplies.map((rep) => (
                        <div
                          key={rep.id}
                          style={{
                            padding: '11px 14px',
                            borderRadius: 12,
                            background: '#fafcfb',
                            border: '1px solid #e7eeea',
                            display: 'flex',
                            gap: 10,
                          }}
                        >
                          <CircleAvatar bg={rep.avatarBg} label={rep.initials} size={34} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{ fontSize: 14.5, fontWeight: 750, color: C.text }}>{rep.name}</span>
                              <span style={{ fontSize: 12, color: C.muted }}>{rep.time}</span>
                              <span style={{ marginLeft: 'auto', fontSize: 12, color: C.muted, fontVariantNumeric: 'tabular-nums' }}>♡ {rep.likes}</span>
                            </div>
                            <div style={{ fontSize: 14.5, lineHeight: 1.46, color: C.text, marginTop: 3 }}>{rep.text}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {(() => {
                    const post = mode === 'video' ? base.videoTweet : mode === 'photo' ? base.photoTweet : base.gifTweet;
                    return (
                      <>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 11, flexShrink: 0 }}>
                          <CircleAvatar bg={post.avatarBg} label={post.initials} size={42} />
                          <div>
                            <div style={{ fontSize: 16.5, fontWeight: 800, color: C.text }}>{post.name}</div>
                            <div style={{ fontSize: 13.5, color: C.muted }}>
                              {post.handle} · {post.time}
                            </div>
                          </div>
                        </div>
                        <div style={{ fontSize: 16, lineHeight: 1.54, color: C.text, flexShrink: 0 }}>{post.text}</div>
                        <div
                          style={{
                            height: 38,
                            borderRadius: 10,
                            border: '1px dashed #b7d9c7',
                            background: '#f2f9f5',
                            padding: '0 12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexShrink: 0,
                          }}
                        >
                          <span style={{ fontSize: 13.5, fontWeight: 700, color: '#116b4b' }}>
                            {mode === 'photo' ? `🖼️ ${base.placeholderPhoto}` : `🎬 ${base.placeholderVideo}`}
                          </span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: '#13865f', background: '#ffffff', border: '1px solid #c5e3d3', padding: '2px 9px', borderRadius: 999 }}>
                            {base.dockBackBtn}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 13.5, color: C.muted, flexShrink: 0 }}>
                          <span>💬 {post.stats[0]}</span>
                          <span>🔁 {post.stats[1]}</span>
                          <span>♡ {post.stats[2]}</span>
                          <span>📊 {post.stats[3]}</span>
                        </div>
                      </>
                    );
                  })()}

                  {/* Purified Replies for ALL media posts (Video #1, Photos #2, GIF #4 — zero empty panes!) */}
                  {(() => {
                    const hiddenLabel =
                      mode === 'video' ? base.hiddenSpamPill : mode === 'photo' ? copy.photoHiddenPill : copy.gifHiddenPill;
                    const items =
                      mode === 'video'
                        ? base.replies
                            .filter((r) => !r.isSpam)
                            .map((r) => ({
                              id: r.id,
                              name: r.name,
                              avatarBg: r.avatarBg,
                              initials: r.initials,
                              time: r.time,
                              text: r.text,
                              isOp: r.isOp,
                              likes: String(r.likes),
                            }))
                        : mode === 'photo'
                          ? copy.photoReplies
                          : copy.gifReplies;
                    return (
                      <div style={{ flex: 1, minHeight: 0, borderTop: '1px solid #e9efec', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                          <span style={{ fontSize: 15, fontWeight: 800, color: C.text }}>{base.repliesTitle}</span>
                          <span style={{ fontSize: 12, fontWeight: 650, color: '#116b4b', background: '#eaf6ef', padding: '2px 9px', borderRadius: 999 }}>
                            {hiddenLabel}
                          </span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                          {items.map((rep) => (
                            <div
                              key={rep.id}
                              style={{
                                padding: '12px 14px',
                                borderRadius: 12,
                                background: '#fafcfb',
                                border: '1px solid #e7eeea',
                                display: 'flex',
                                gap: 10,
                              }}
                            >
                              <CircleAvatar bg={rep.avatarBg} label={rep.initials} size={34} />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <span style={{ fontSize: 14.5, fontWeight: 750, color: C.text }}>{rep.name}</span>
                                  {rep.isOp ? (
                                    <span style={{ fontSize: 11, fontWeight: 800, color: '#116b4b', background: '#eaf6ef', padding: '1px 6px', borderRadius: 99 }}>
                                      OP
                                    </span>
                                  ) : null}
                                  <span style={{ fontSize: 12, color: C.muted }}>{rep.time}</span>
                                  <span style={{ marginLeft: 'auto', fontSize: 12, color: C.muted, fontVariantNumeric: 'tabular-nums' }}>♡ {rep.likes}</span>
                                </div>
                                <div style={{ fontSize: 14.5, lineHeight: 1.48, color: C.text, marginTop: 4 }}>{rep.text}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </>
              )}
            </div>

            {/* Footer */}
            <div
              style={{
                height: 34,
                padding: '0 16px',
                borderTop: '1px solid #eef3f0',
                background: '#fafcfb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 12,
                color: '#6b7c74',
                flexShrink: 0,
              }}
            >
              <span>{base.footerHint}</span>
              <span style={{ color: '#13865f', fontWeight: 700 }}>KeepXClean</span>
            </div>
          </div>
        ) : null}

        {/* Clean Keycaps */}
        <SubtleKeycap keyText="→" desc={copy.keyRightPhoto} age={frame - SLIDE2_AT} />
        <SubtleKeycap keyText="J" desc={copy.keyJNext} age={frame - STEP_J_AT} />

        {/* Cursor */}
        <FlowCursor
          x={curX}
          y={curY}
          opacity={curOpacity}
          rightClickAt={[PEEK1_OPEN, PEEK1_CLOSE, PEEK2_OPEN, PEEK2_CLOSE, PEEK3_OPEN, PEEK4_CLOSE]}
          label={curLabel}
        />
      </div>

      {/* Minimal Single-Line Action Subtitle Pill */}
      {subFadeOut > 0.01 ? (
        <div
          key={stepIdx}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 14,
            transform: `translate(-50%, ${(1 - subP) * 8}px)`,
            opacity: Math.min(1, subP * 2) * subFadeOut,
            background: 'rgba(15, 23, 19, 0.88)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            backdropFilter: 'blur(12px)',
            borderRadius: 999,
            padding: '8px 20px 8px 10px',
            display: 'flex',
            alignItems: 'center',
            gap: 11,
            boxShadow: '0 12px 32px rgba(0,0,0,0.24)',
            zIndex: 130,
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ background: '#13865f', color: '#ffffff', fontSize: 13.5, fontWeight: 800, padding: '3px 11px', borderRadius: 999 }}>
            {copy.steps[stepIdx]!.tag}
          </span>
          <span style={{ color: '#f8fafc', fontSize: 17.5, fontWeight: 600, letterSpacing: '-0.01em' }}>
            {copy.steps[stepIdx]!.text}
          </span>
        </div>
      ) : null}

      {/* Quiet Frosted Closing Card */}
      {endCardP > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: `rgba(244, 248, 246, ${0.5 * endCardP})`,
            zIndex: 140,
          }}
        >
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.94)',
              border: '1.5px solid #cde4d7',
              borderRadius: 24,
              padding: '44px 64px',
              boxShadow: '0 32px 80px -20px rgba(15, 35, 26, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 18,
              opacity: endCardP,
              transform: `scale(${0.94 + 0.06 * endCardP})`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <Logo size={68} />
              <div style={{ fontSize: 54, fontWeight: 900, letterSpacing: '-0.035em', color: C.text, lineHeight: 1 }}>
                Keep<span style={{ color: C.green }}>X</span>Clean
              </div>
              <span
                style={{
                  background: '#eaf6ef',
                  color: '#116b4b',
                  border: '1.5px solid #c0e2d0',
                  fontSize: 20,
                  fontWeight: 800,
                  padding: '5px 14px',
                  borderRadius: 999,
                }}
              >
                v0.10
              </span>
            </div>

            <div style={{ fontSize: 24, fontWeight: 700, color: '#33463d' }}>{copy.endSubtitle}</div>

            <div
              style={{
                marginTop: 4,
                background: C.green,
                color: '#ffffff',
                fontSize: 21,
                fontWeight: 800,
                padding: '13px 34px',
                borderRadius: 999,
                boxShadow: '0 14px 32px -12px rgba(19, 134, 95, 0.7)',
              }}
            >
              {copy.endCta}
            </div>

            <div style={{ fontSize: 16, fontWeight: 600, color: '#5c7066', marginTop: 2 }}>{copy.endMeta}</div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
