import { useState, useEffect, useMemo } from 'react';
import { api } from '../../utils/api';

const RANGE_OPTIONS = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '60D', days: 60 },
];

// Monotone-safe Catmull-Rom to cubic Bezier path (clamped to baseline so zero days stay flat)
function buildSmoothPath(points, baselineY) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = Math.min(baselineY, p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = Math.min(baselineY, p2.y - (p3.y - p1.y) / 6);

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export default function TrafficChart() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hoverIdx, setHoverIdx] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.getAnalytics(days).then((res) => {
      if (!active) return;
      setData(res);
      setHoverIdx(null);
      setLoading(false);
    });
    return () => { active = false; };
  }, [days]);

  const width = 1120;
  const height = 460;
  const pad = { top: 24, right: 24, bottom: 38, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const baselineY = pad.top + plotH;

  const { points, yTicks, xLabelIndices, peakIdx, pathD } = useMemo(() => {
    const series = data?.series || [];
    const maxVal = Math.max(4, ...series.map((s) => s.visitors));
    const step = Math.ceil(maxVal / 4);
    const niceMax = step * 4;
    const ticks = [0, step, step * 2, step * 3, niceMax];

    const pts = series.map((item, i) => {
      const x = series.length > 1 ? pad.left + (i / (series.length - 1)) * plotW : pad.left + plotW / 2;
      const y = baselineY - (item.visitors / niceMax) * plotH;
      return { ...item, x, y, index: i };
    });

    let maxI = 0;
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].visitors > pts[maxI].visitors) maxI = i;
    }

    const labelCount = Math.min(series.length, 10);
    const indices = new Set();
    if (series.length > 0) {
      for (let k = 0; k < labelCount; k++) {
        indices.add(Math.round((k * (series.length - 1)) / Math.max(labelCount - 1, 1)));
      }
    }

    return {
      points: pts,
      yTicks: ticks,
      xLabelIndices: indices,
      peakIdx: pts.length && pts[maxI].visitors > 0 ? maxI : -1,
      pathD: buildSmoothPath(pts, baselineY),
    };
  }, [data, plotW, plotH, baselineY]);

  const activePoint = hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : null;
  const changePct = data?.todayChangePct ?? 0;
  const isUp = changePct >= 0;

  return (
    <div className="bg-[#121316] border border-white/10 rounded-2xl p-6 sm:p-8 text-white shadow-xl min-h-[calc(100vh-190px)] flex flex-col">
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-zinc-400">Website Visitors ({days}d)</p>
          <div className="flex items-baseline gap-3 mt-1.5">
            <span className="text-3xl sm:text-4xl font-bold tracking-tight">
              {loading ? '—' : (data?.totalVisitors ?? 0).toLocaleString()}
            </span>
            {!loading && data && (
              <span className={`inline-flex items-center gap-1 text-sm font-medium ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                <span>{isUp ? '↗' : '↘'} {isUp ? '+' : ''}{changePct}%</span>
                <span className="text-zinc-500 font-normal">Last 24 hours</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 bg-white/[0.04] border border-white/10 rounded-lg p-1">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.days}
              onClick={() => setDays(opt.days)}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                days === opt.days ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-metrics row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pb-6 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="text-zinc-400">Today&apos;s Visitors:</span>
          <span className="font-semibold text-white">
            {loading ? '—' : (data?.todayVisitors ?? 0).toLocaleString()}
          </span>
          {!loading && data && (
            <span className={isUp ? 'text-emerald-400' : 'text-rose-400'}>
              {isUp ? '↗' : '↘'} ({isUp ? '+' : ''}{changePct}%)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-zinc-400">
          <span>
            High: <strong className="text-sky-400 font-semibold">{loading ? '—' : (data?.high ?? 0).toLocaleString()}</strong>
          </span>
          <span>
            Low: <strong className="text-amber-400 font-semibold">{loading ? '—' : (data?.low ?? 0).toLocaleString()}</strong>
          </span>
          <span>
            Page Views: <strong className="text-purple-400 font-semibold">{loading ? '—' : (data?.totalViews ?? 0).toLocaleString()}</strong>
          </span>
        </div>
      </div>

      {/* Chart area */}
      {loading ? (
        <div className="flex-1 min-h-[400px] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-white/15 border-t-purple-500 rounded-full animate-spin" />
        </div>
      ) : !data ? (
        <div className="flex-1 min-h-[400px] flex flex-col items-center justify-center text-zinc-400 text-sm text-center gap-2">
          <span className="material-symbols-outlined text-3xl text-zinc-500">query_stats</span>
          <p>Could not load traffic data. Make sure the backend is running and you are logged in.</p>
        </div>
      ) : (
        <div className="relative flex-1 flex items-center">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto max-h-[58vh] overflow-visible select-none"
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              <filter id="purpleGlow" x="-10%" y="-20%" width="120%" height="140%">
                <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#A855F7" floodOpacity="0.45" />
              </filter>
            </defs>

            {/* Horizontal dotted grid lines & Y labels */}
            {yTicks.map((tick) => {
              const niceMax = yTicks[yTicks.length - 1] || 1;
              const y = baselineY - (tick / niceMax) * plotH;
              return (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={width - pad.right}
                    y2={y}
                    stroke="rgba(255,255,255,0.08)"
                    strokeDasharray="2 5"
                  />
                  <text
                    x={pad.left - 12}
                    y={y + 4}
                    textAnchor="end"
                    fill="#71717A"
                    fontSize="11"
                  >
                    {tick.toLocaleString()}
                  </text>
                </g>
              );
            })}

            {/* X-axis date labels */}
            {points.map((pt) =>
              xLabelIndices.has(pt.index) ? (
                <text
                  key={pt.date}
                  x={pt.x}
                  y={height - 8}
                  textAnchor="middle"
                  fill="#71717A"
                  fontSize="11"
                >
                  {pt.label}
                </text>
              ) : null
            )}

            {/* Vertical dashed cursor on hover */}
            {activePoint && (
              <line
                x1={activePoint.x}
                y1={pad.top}
                x2={activePoint.x}
                y2={baselineY}
                stroke="#9333EA"
                strokeOpacity="0.6"
                strokeWidth="1.25"
                strokeDasharray="4 4"
              />
            )}

            {/* Smooth purple spline */}
            {pathD && (
              <path
                d={pathD}
                fill="none"
                stroke="#A855F7"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#purpleGlow)"
              />
            )}

            {/* Key markers (first point, peak point, hovered point) */}
            {points.length > 0 && (
              <circle
                cx={points[0].x}
                cy={points[0].y}
                r="5"
                fill="#A855F7"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            )}
            {peakIdx > 0 && (
              <circle
                cx={points[peakIdx].x}
                cy={points[peakIdx].y}
                r="5.5"
                fill="#A855F7"
                stroke="#FFFFFF"
                strokeWidth="2.2"
              />
            )}
            {activePoint && (
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="6"
                fill="#A855F7"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
            )}

            {/* Invisible hover columns for smooth pointer tracking */}
            {points.map((pt, i) => {
              const colW = points.length > 1 ? plotW / (points.length - 1) : plotW;
              return (
                <rect
                  key={pt.date}
                  x={pt.x - colW / 2}
                  y={pad.top}
                  width={colW}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              );
            })}
          </svg>

          {/* Hover tooltip */}
          {activePoint && (
            <div
              className="pointer-events-none absolute top-2 z-10 rounded-lg bg-[#1D1F24] border border-white/15 px-3 py-2 text-xs shadow-xl"
              style={{
                left: `clamp(8px, ${(activePoint.x / width) * 100}%, calc(100% - 140px))`,
                transform: 'translateX(-50%)',
              }}
            >
              <p className="font-semibold text-white">{activePoint.label}</p>
              <p className="text-purple-300 mt-0.5">{activePoint.visitors.toLocaleString()} visitors</p>
              <p className="text-zinc-400">{activePoint.views.toLocaleString()} page views</p>
            </div>
          )}
        </div>
      )}

      <p className="mt-4 text-[11px] text-zinc-500">
        Traffic logs auto-delete after 60 days via MongoDB TTL to keep database usage minimal.
      </p>
    </div>
  );
}
