import React from 'react';
import { Img, staticFile } from 'remotion';
import type { FlowCopy } from './i18n';

const ActionRow: React.FC<{ stats: [string, string, string, string] }> = ({ stats }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 8,
      maxWidth: 460,
      color: '#536471',
      fontSize: 13,
      fontWeight: 500,
      fontVariantNumeric: 'tabular-nums',
    }}
  >
    <span>💬 {stats[0]}</span>
    <span>🔁 {stats[1]}</span>
    <span>♡ {stats[2]}</span>
    <span>📊 {stats[3]}</span>
    <span style={{ display: 'inline-flex', gap: 12 }}>
      <span>🔖</span>
      <span>↗</span>
    </span>
  </div>
);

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

/**
 * Compact 3-tweet visible x.com/home desktop viewport so the viewer clearly sees:
 *   Tweet #1 (Video), Tweet #2 (2-Photo Kyoto grid), and Tweet #3 (Truncated Long Post with blue "Show more")
 * all stacked cleanly on the feed, making mouse hover -> right-click peek -> close -> move to next tweet 100% obvious!
 */
export const FlowXFeed: React.FC<{
  copy: FlowCopy;
  scrollY: number;
  activeTweet: 0 | 1 | 2 | 3; // 0 = none, 1 = video, 2 = photos, 3 = long post
  videoClockStr: string;
  frame: number;
}> = ({ copy, scrollY, activeTweet, videoClockStr, frame }) => {
  const base = copy.base;
  const navIcons = ['⌂', '⌕', '🔔', '✉', '🔖', '○'];
  const kbScale = 1.02 + 0.018 * Math.sin(frame * 0.02);

  const cardHighlightStyle = (idx: 1 | 2 | 3): React.CSSProperties =>
    activeTweet === idx
      ? {
          background: '#f2faf5',
          boxShadow: 'inset 3.5px 0 0 #13865f',
        }
      : { background: '#ffffff' };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#ffffff',
        display: 'flex',
        justifyContent: 'center',
        overflow: 'hidden',
        color: '#0f1419',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif',
      }}
    >
      {/* Left Navigation Rail */}
      <div style={{ width: 264, padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 21,
            fontWeight: 900,
            color: '#0f1419',
            marginBottom: 8,
          }}
        >
          ✕
        </div>
        {base.xNav.map((label, idx) => (
          <div
            key={label}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '10px 14px',
              borderRadius: 999,
              fontSize: 18.5,
              fontWeight: idx === 0 ? 800 : 500,
              color: '#0f1419',
              background: idx === 0 ? '#f7f9f9' : 'transparent',
            }}
          >
            <span style={{ width: 24, textAlign: 'center', fontSize: 18 }}>{navIcons[idx]}</span>
            <span>{label}</span>
          </div>
        ))}
        <div
          style={{
            marginTop: 14,
            height: 46,
            borderRadius: 999,
            background: '#0f1419',
            color: '#ffffff',
            fontSize: 16.5,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {base.xPostBtn}
        </div>
      </div>

      {/* Center Timeline Column (652px) — All 3 peek targets visible simultaneously! */}
      <div
        style={{
          width: 652,
          borderLeft: '1px solid #eff3f4',
          borderRight: '1px solid #eff3f4',
          position: 'relative',
          overflow: 'hidden',
          background: '#ffffff',
          flexShrink: 0,
        }}
      >
        {/* Sticky For You / Following Header (height: 48px) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 48,
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(8px)',
            borderBottom: '1px solid #eff3f4',
            display: 'flex',
            zIndex: 4,
          }}
        >
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15.5, fontWeight: 800, position: 'relative' }}>
            {base.xTabForYou}
            <div style={{ position: 'absolute', bottom: 0, width: 60, height: 3.5, borderRadius: 99, background: '#1d9bf0' }} />
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15.5, fontWeight: 600, color: '#536471' }}>
            {base.xTabFollowing}
          </div>
        </div>

        {/* Feed Stack (starts at web y = 48 => browser y = 92) */}
        <div style={{ paddingTop: 48, transform: `translateY(${-scrollY}px)` }}>
          {/* TWEET #1: VIDEO POST (browser y = 92 .. 426) */}
          <div
            style={{
              padding: '13px 18px 11px',
              borderBottom: '1px solid #eff3f4',
              display: 'flex',
              gap: 11,
              ...cardHighlightStyle(1),
            }}
          >
            <CircleAvatar bg={base.videoTweet.avatarBg} label={base.videoTweet.initials} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14.5 }}>
                <span style={{ fontWeight: 800 }}>{base.videoTweet.name}</span>
                <span style={{ color: '#536471' }}>
                  {base.videoTweet.handle} · {base.videoTweet.time}
                </span>
              </div>
              <div style={{ fontSize: 15, lineHeight: 1.42, marginTop: 3, marginBottom: 9 }}>{base.videoTweet.text}</div>
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: 222,
                  borderRadius: 14,
                  overflow: 'hidden',
                  border: activeTweet === 1 ? '2px solid #13865f' : '1px solid #cfd9de',
                  background: '#0b1210',
                }}
              >
                <Img src={staticFile('demo-media/video-intro.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kbScale})` }} />
                <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 54, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.55))' }} />
                <div
                  style={{
                    position: 'absolute',
                    left: 10,
                    bottom: 10,
                    background: 'rgba(15, 20, 25, 0.78)',
                    color: '#ffffff',
                    fontSize: 12,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 6,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {videoClockStr}
                </div>
                <div
                  style={{
                    position: 'absolute',
                    right: 10,
                    bottom: 10,
                    width: 26,
                    height: 26,
                    borderRadius: 99,
                    background: 'rgba(15, 20, 25, 0.78)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                  }}
                >
                  🔇
                </div>
              </div>
              <ActionRow stats={base.videoTweet.stats} />
            </div>
          </div>

          {/* TWEET #2: 2-PHOTO KYOTO POST (browser y = 426 .. 714) */}
          <div
            style={{
              padding: '13px 18px 11px',
              borderBottom: '1px solid #eff3f4',
              display: 'flex',
              gap: 11,
              ...cardHighlightStyle(2),
            }}
          >
            <CircleAvatar bg={base.photoTweet.avatarBg} label={base.photoTweet.initials} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14.5 }}>
                <span style={{ fontWeight: 800 }}>{base.photoTweet.name}</span>
                <span style={{ color: '#536471' }}>
                  {base.photoTweet.handle} · {base.photoTweet.time}
                </span>
              </div>
              <div style={{ fontSize: 15, lineHeight: 1.42, marginTop: 3, marginBottom: 9 }}>{base.photoTweet.text}</div>
              <div
                style={{
                  display: 'flex',
                  gap: 3,
                  height: 174,
                  borderRadius: 14,
                  overflow: 'hidden',
                  border: activeTweet === 2 ? '2px solid #13865f' : '1px solid #cfd9de',
                }}
              >
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <Img src={staticFile('demo-media/photo-1.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  <Img src={staticFile('demo-media/photo-2.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </div>
              <ActionRow stats={base.photoTweet.stats} />
            </div>
          </div>

          {/* TWEET #3: COLLAPSED LONG POST with authentic blue "显示更多 / Show more" (browser y = 714 .. 884) */}
          <div
            style={{
              padding: '13px 18px 11px',
              borderBottom: '1px solid #eff3f4',
              display: 'flex',
              gap: 11,
              ...cardHighlightStyle(3),
            }}
          >
            <CircleAvatar bg={copy.longPost.avatarBg} label={copy.longPost.initials} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14.5 }}>
                <span style={{ fontWeight: 800 }}>{copy.longPost.name}</span>
                <span style={{ color: '#536471' }}>
                  {copy.longPost.handle} · {copy.longPost.time}
                </span>
              </div>
              <div style={{ fontSize: 15, lineHeight: 1.46, marginTop: 4, color: '#0f1419' }}>
                {copy.longPost.truncatedPreview}
                <span style={{ color: '#1d9bf0', fontWeight: 600, marginLeft: 6 }}>{copy.longPost.showMoreText}</span>
              </div>
              <ActionRow stats={copy.longPost.stats} />
            </div>
          </div>

          {/* TWEET #4: RAINY TOKYO GIF POST (just below fold, reached when scrolling or pressing J!) */}
          <div style={{ padding: '13px 18px 11px', borderBottom: '1px solid #eff3f4', display: 'flex', gap: 11, background: '#ffffff' }}>
            <CircleAvatar bg={base.gifTweet.avatarBg} label={base.gifTweet.initials} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14.5 }}>
                <span style={{ fontWeight: 800 }}>{base.gifTweet.name}</span>
                <span style={{ color: '#536471' }}>
                  {base.gifTweet.handle} · {base.gifTweet.time}
                </span>
              </div>
              <div style={{ fontSize: 15, lineHeight: 1.42, marginTop: 3, marginBottom: 8 }}>{base.gifTweet.text}</div>
              <div style={{ position: 'relative', height: 180, borderRadius: 14, overflow: 'hidden', border: '1px solid #cfd9de' }}>
                <Img src={staticFile('demo-media/gif-rain.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <span
                  style={{
                    position: 'absolute',
                    left: 10,
                    bottom: 10,
                    background: 'rgba(15,20,25,0.78)',
                    color: '#fff',
                    fontSize: 11.5,
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 6,
                  }}
                >
                  GIF
                </span>
              </div>
              <ActionRow stats={base.gifTweet.stats} />
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar */}
      <div style={{ width: 332, padding: '12px 22px', display: 'flex', flexDirection: 'column', gap: 15, flexShrink: 0 }}>
        <div
          style={{
            height: 40,
            borderRadius: 999,
            background: '#eff3f4',
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            color: '#536471',
            fontSize: 14.5,
          }}
        >
          <span>⌕</span>
          <span>{base.xSearchPlaceholder}</span>
        </div>

        <div style={{ borderRadius: 16, border: '1px solid #eff3f4', padding: '13px 15px', display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div style={{ fontSize: 18, fontWeight: 850 }}>{base.xTrendsTitle}</div>
          {base.xTrends.map((tr) => (
            <div key={tr.title} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 12, color: '#536471' }}>{tr.cat}</span>
              <span style={{ fontSize: 14.5, fontWeight: 800, color: '#0f1419' }}>{tr.title}</span>
              <span style={{ fontSize: 12, color: '#536471' }}>{tr.count}</span>
            </div>
          ))}
        </div>

        <div style={{ borderRadius: 16, border: '1px solid #eff3f4', padding: '13px 15px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 18, fontWeight: 850 }}>{base.xWhoTitle}</div>
          {[
            { name: base.photoTweet.name, handle: base.photoTweet.handle, bg: base.photoTweet.avatarBg, i: base.photoTweet.initials },
            { name: copy.longPost.name, handle: copy.longPost.handle, bg: copy.longPost.avatarBg, i: copy.longPost.initials },
          ].map((u) => (
            <div key={u.handle} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CircleAvatar bg={u.bg} label={u.i} size={36} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</div>
                <div style={{ fontSize: 12.5, color: '#536471' }}>{u.handle}</div>
              </div>
              <span style={{ background: '#0f1419', color: '#ffffff', fontSize: 12.5, fontWeight: 700, padding: '5px 13px', borderRadius: 999 }}>
                {base.xFollowBtn}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
