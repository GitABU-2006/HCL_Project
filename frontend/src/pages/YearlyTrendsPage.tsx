import { useMemo, useState } from 'react';
import { EChartBox } from '../charts/EChartBox';
import {
  NIGHT_AXIS_LABEL,
  NIGHT_AXIS_NAME,
  NIGHT_LEGEND_TEXT,
  NIGHT_SPLIT_LINE,
  NIGHT_TOOLTIP,
} from '../charts/nightTheme';
import type { TierEvolution } from '../types/analytics';

const FEATURE_META = [
  { key: 'danceability', label: 'Danceability', color: '#D6BD91' },
  { key: 'energy', label: 'Energy', color: '#80658E' },
  { key: 'valence', label: 'Valence', color: '#5A7BA6' },
  { key: 'acousticness', label: 'Acousticness', color: '#B67B94' },
  { key: 'instrumentalness', label: 'Instrumentalness', color: '#F0EDF5' },
] as const;

export function YearlyTrendsPage({ tiers }: { tiers: TierEvolution[] }) {
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    'danceability',
    'energy',
    'acousticness',
    'valence',
  ]);
  const [minTier, setMinTier] = useState(0);
  const [maxTier, setMaxTier] = useState(90);

  const filteredTiers = useMemo(
    () => tiers.filter((t) => t.pop_decile >= minTier && t.pop_decile <= maxTier),
    [tiers, minTier, maxTier]
  );

  const toggleFeature = (key: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(key) ? (prev.length > 1 ? prev.filter((k) => k !== key) : prev) : [...prev, key]
    );
  };

  const multiLineOption = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: { ...NIGHT_TOOLTIP, trigger: 'axis' },
    legend: { bottom: 0, textStyle: NIGHT_LEGEND_TEXT },
    grid: { left: 48, right: 20, top: 18, bottom: 52 },
    xAxis: {
      type: 'category',
      data: filteredTiers.map((t) => t.tier_label),
      axisLabel: NIGHT_AXIS_LABEL,
      axisLine: { lineStyle: { color: 'rgba(214, 189, 145, 0.35)' } },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 1,
      axisLabel: NIGHT_AXIS_LABEL,
      splitLine: NIGHT_SPLIT_LINE,
    },
    series: FEATURE_META.filter((f) => selectedFeatures.includes(f.key)).map((f) => ({
      name: f.label,
      type: 'line',
      smooth: true,
      symbolSize: 6.5,
      lineStyle: { width: 2.5, color: f.color },
      itemStyle: { color: f.color },
      data: filteredTiers.map((t) => t[f.key]),
    })),
  }), [filteredTiers, selectedFeatures]);

  const areaOption = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: { ...NIGHT_TOOLTIP, trigger: 'axis' },
    legend: { bottom: 0, textStyle: NIGHT_LEGEND_TEXT },
    grid: { left: 58, right: 58, top: 24, bottom: 52 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: filteredTiers.map((t) => t.tier_label),
      axisLabel: NIGHT_AXIS_LABEL,
      axisLine: { lineStyle: { color: 'rgba(214, 189, 145, 0.35)' } },
    },
    yAxis: [
      {
        type: 'value',
        name: 'Tracks',
        nameTextStyle: NIGHT_AXIS_NAME,
        axisLabel: NIGHT_AXIS_LABEL,
        splitLine: NIGHT_SPLIT_LINE,
      },
      {
        type: 'value',
        name: 'Tempo (BPM)',
        nameTextStyle: NIGHT_AXIS_NAME,
        axisLabel: NIGHT_AXIS_LABEL,
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: 'Unique Tracks',
        type: 'line',
        smooth: true,
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(103, 45, 72, 0.45)' },
              { offset: 1, color: 'rgba(103, 45, 72, 0.03)' },
            ],
          },
        },
        lineStyle: { width: 2.6, color: '#D6BD91' },
        itemStyle: { color: '#D6BD91' },
        data: filteredTiers.map((t) => t.track_count),
      },
      {
        name: 'Avg Tempo (BPM)',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        lineStyle: { width: 2.2, type: 'dashed', color: '#80658E' },
        itemStyle: { color: '#80658E' },
        data: filteredTiers.map((t) => t.avg_tempo),
      },
    ],
  }), [filteredTiers]);

  return (
    <div className="page-enter page-shell space-y-8">
      <div className="border-b border-[#D6BD91]/20 pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="editorial-kicker">Chapter 04 · Yearly &amp; Tier Trends</p>
            <h1 className="page-title mt-1.5">
              Audio <span className="italic text-[#D6BD91]">Trends</span> Across Popularity Tiers
            </h1>
            <p className="body-copy mt-2 max-w-2xl">
              Data transparency notice: <code className="rounded bg-[#101A30] px-1.5 py-0.5 font-mono text-[13px] text-[#D6BD91]">release_date</code> / <code className="rounded bg-[#101A30] px-1.5 py-0.5 font-mono text-[13px] text-[#D6BD91]">release_year</code> is not present in <code className="rounded bg-[#101A30] px-1.5 py-0.5 font-mono text-[13px] text-[#D6BD91]">dataset.csv</code>. Instead of fabricating synthetic release years, track evolution is modeled across verified popularity deciles (<span className="font-metrics font-semibold text-[#F0EDF5]">0–9</span> through <span className="font-metrics font-semibold text-[#F0EDF5]">90–100</span>).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
            <select
              value={minTier}
              onChange={(e) => setMinTier(Math.min(Number(e.target.value), maxTier))}
              aria-label="Minimum popularity tier"
              className="night-input h-9.5 rounded-xl px-3.5 font-medium"
            >
              {tiers.map((t) => (
                <option key={t.pop_decile} value={t.pop_decile}>
                  From {t.tier_label}
                </option>
              ))}
            </select>
            <select
              value={maxTier}
              onChange={(e) => setMaxTier(Math.max(Number(e.target.value), minTier))}
              aria-label="Maximum popularity tier"
              className="night-input h-9.5 rounded-xl px-3.5 font-medium"
            >
              {tiers.map((t) => (
                <option key={t.pop_decile} value={t.pop_decile}>
                  To {t.tier_label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {FEATURE_META.map((f) => {
            const active = selectedFeatures.includes(f.key);
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => toggleFeature(f.key)}
                aria-pressed={active}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[13.5px] font-semibold transition-all ${
                  active
                    ? 'border-[#D6BD91]/45 bg-[#101A30] text-[#F0EDF5]'
                    : 'border-[#80658E]/25 bg-[#080D1B]/60 text-[#F0EDF5]/45'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: f.color }} />
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="night-card rounded-2xl p-6 xl:col-span-6">
          <h2 className="card-heading">Multi-Line Feature Progression</h2>
          <p className="card-sub mb-3 mt-1">
            Mean danceability, energy, acousticness, valence, and instrumentalness by decile.
          </p>
          <EChartBox option={multiLineOption} height={360} ariaLabel="Multi-line chart of audio features by popularity tier" />
        </div>

        <div className="night-card rounded-2xl p-6 xl:col-span-6">
          <h2 className="card-heading">Catalog Volume &amp; Tempo Area Profile</h2>
          <p className="card-sub mb-3 mt-1">
            Track count concentration paired with mean BPM trajectory.
          </p>
          <EChartBox option={areaOption} height={360} ariaLabel="Area chart of track count and tempo across tiers" />
        </div>
      </div>
    </div>
  );
}
