import { useMemo, useState } from 'react';
import { EChartBox } from '../charts/EChartBox';
import {
  NIGHT_AXIS_LABEL,
  NIGHT_AXIS_NAME,
  NIGHT_LEGEND_TEXT,
  NIGHT_SPLIT_LINE,
  NIGHT_TOOLTIP,
} from '../charts/nightTheme';
import type { GenreMetric, ScatterPoint } from '../types/analytics';

interface AudioFeaturesPageProps {
  correlation: { columns: string[]; values: number[][] };
  scatterSample: ScatterPoint[];
  radarGenres: GenreMetric[];
  allGenres: GenreMetric[];
  histogram: { bin: string; count: number }[];
}

type ScatterAxis = 'danceability' | 'energy' | 'valence' | 'acousticness' | 'tempo' | 'loudness';

export function AudioFeaturesPage({
  correlation,
  scatterSample,
  radarGenres,
  allGenres,
  histogram,
}: AudioFeaturesPageProps) {
  const [scatterFeature, setScatterFeature] = useState<ScatterAxis>('danceability');
  const [selectedRadarGenres, setSelectedRadarGenres] = useState<string[]>(
    radarGenres.slice(0, 3).map((g) => g.track_genre)
  );

  const toggleRadarGenre = (genre: string) => {
    setSelectedRadarGenres((prev) =>
      prev.includes(genre) ? (prev.length > 1 ? prev.filter((g) => g !== genre) : prev) : prev.length >= 4 ? [...prev.slice(1), genre] : [...prev, genre]
    );
  };

  const heatmapOption = useMemo(() => {
    const labels = correlation.columns.map((c) => c.replace('_sec', ' (s)'));
    const data: [number, number, number][] = [];
    for (let i = 0; i < correlation.columns.length; i += 1) {
      for (let j = 0; j < correlation.columns.length; j += 1) {
        data.push([j, i, Number(correlation.values[i][j].toFixed(2))]);
      }
    }
    return {
      backgroundColor: 'transparent',
      tooltip: {
        ...NIGHT_TOOLTIP,
        position: 'top',
        formatter: (p: { value: [number, number, number] }) =>
          `${labels[p.value[1]]} vs ${labels[p.value[0]]}: <b>r = ${p.value[2]}</b>`,
      },
      grid: { left: 108, right: 16, top: 12, bottom: 76 },
      xAxis: { type: 'category', data: labels, axisLabel: { ...NIGHT_AXIS_LABEL, rotate: 38, fontSize: 12 }, axisLine: { lineStyle: { color: 'rgba(214, 189, 145, 0.35)' } } },
      yAxis: { type: 'category', data: labels, axisLabel: { ...NIGHT_AXIS_LABEL, fontSize: 12 }, axisLine: { lineStyle: { color: 'rgba(214, 189, 145, 0.35)' } } },
      visualMap: {
        min: -1, max: 1, calculable: true, orient: 'horizontal', left: 'center', bottom: 0, itemHeight: 85,
        textStyle: NIGHT_AXIS_LABEL,
        inRange: { color: ['#2A4570', '#121C34', '#672D48', '#A6637A'] },
      },
      series: [{ type: 'heatmap', data, label: { show: true, fontSize: 11, color: '#F0EDF5', fontWeight: 600 } }],
    };
  }, [correlation]);

  const scatterOption = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      ...NIGHT_TOOLTIP,
      trigger: 'item',
      formatter: (p: { data: { point: ScatterPoint } }) => {
        const pt = p.data.point;
        return `<b style="font-family:'Cormorant Garamond',serif;font-size:17px;color:#D6BD91">${pt.track_name}</b><br/>${pt.primary_artist} (${pt.track_genre})<br/>Popularity: <b>${pt.popularity}</b> · ${scatterFeature}: <b>${pt[scatterFeature]}</b>`;
      },
    },
    grid: { left: 54, right: 20, top: 22, bottom: 48 },
    xAxis: {
      type: 'value',
      name: scatterFeature.charAt(0).toUpperCase() + scatterFeature.slice(1),
      nameLocation: 'middle',
      nameGap: 28,
      nameTextStyle: NIGHT_AXIS_NAME,
      axisLabel: NIGHT_AXIS_LABEL,
      splitLine: NIGHT_SPLIT_LINE,
    },
    yAxis: {
      type: 'value', min: 0, max: 100, name: 'Popularity', nameTextStyle: NIGHT_AXIS_NAME, axisLabel: NIGHT_AXIS_LABEL, splitLine: NIGHT_SPLIT_LINE,
    },
    series: [
      {
        type: 'scatter',
        symbolSize: 7,
        itemStyle: { color: 'rgba(214, 189, 145, 0.55)', borderColor: '#672D48', borderWidth: 0.7 },
        data: scatterSample.map((pt) => ({ value: [pt[scatterFeature], pt.popularity], point: pt })),
      },
    ],
  }), [scatterSample, scatterFeature]);

  const radarOption = useMemo(() => {
    const activeGenres = allGenres.filter((g) => selectedRadarGenres.includes(g.track_genre));
    const colors = ['#D6BD91', '#80658E', '#B67B94', '#5A7BA6'];
    return {
      backgroundColor: 'transparent',
      tooltip: { ...NIGHT_TOOLTIP },
      legend: { bottom: 0, textStyle: NIGHT_LEGEND_TEXT },
      radar: {
        radius: '62%',
        center: ['50%', '46%'],
        indicator: [
          { name: 'Danceability', max: 1 },
          { name: 'Energy', max: 1 },
          { name: 'Valence', max: 1 },
          { name: 'Acousticness', max: 1 },
          { name: 'Speechiness', max: 0.35 },
          { name: 'Instrumentalness', max: 0.6 },
        ],
        axisName: { color: '#F0EDF5', fontSize: 12, fontWeight: 500 },
        splitArea: { areaStyle: { color: ['rgba(16, 26, 48, 0.6)', 'rgba(56, 28, 50, 0.35)'] } },
        splitLine: { lineStyle: { color: 'rgba(214, 189, 145, 0.22)' } },
        axisLine: { lineStyle: { color: 'rgba(214, 189, 145, 0.28)' } },
      },
      series: [
        {
          type: 'radar',
          data: activeGenres.map((g, i) => ({
            name: g.track_genre,
            value: [g.avg_danceability, g.avg_energy, g.avg_valence, g.avg_acousticness, g.avg_speechiness, g.avg_instrumentalness],
            lineStyle: { color: colors[i % colors.length], width: 2.3 },
            itemStyle: { color: colors[i % colors.length] },
            areaStyle: { color: colors[i % colors.length], opacity: 0.18 },
          })),
        },
      ],
    };
  }, [allGenres, selectedRadarGenres]);

  const histogramOption = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: { ...NIGHT_TOOLTIP, trigger: 'axis' },
    grid: { left: 58, right: 18, top: 18, bottom: 48 },
    xAxis: {
      type: 'category',
      data: histogram.map((b) => b.bin),
      name: 'Popularity Bucket',
      nameLocation: 'middle',
      nameGap: 28,
      nameTextStyle: NIGHT_AXIS_NAME,
      axisLabel: { ...NIGHT_AXIS_LABEL, fontSize: 11 },
      axisLine: { lineStyle: { color: 'rgba(214, 189, 145, 0.35)' } },
    },
    yAxis: { type: 'value', axisLabel: NIGHT_AXIS_LABEL, splitLine: NIGHT_SPLIT_LINE },
    series: [
      {
        name: 'Unique Tracks',
        type: 'bar',
        barWidth: '68%',
        data: histogram.map((b, i) => ({
          value: b.count,
          itemStyle: { color: i === 0 ? '#672D48' : i >= 6 ? '#D6BD91' : '#80658E', borderRadius: [5, 5, 0, 0] },
        })),
      },
    ],
  }), [histogram]);

  const cols = correlation.columns;
  const energyLoudness = correlation.values[cols.indexOf('energy')][cols.indexOf('loudness')];
  const energyAcoustic = correlation.values[cols.indexOf('energy')][cols.indexOf('acousticness')];
  const popDance = correlation.values[cols.indexOf('popularity')][cols.indexOf('danceability')];

  return (
    <div className="page-enter page-shell space-y-8">
      <div className="border-b border-[#D6BD91]/20 pb-6">
        <p className="editorial-kicker">Chapter 05 · Python Audio Science</p>
        <h1 className="page-title mt-1.5">
          Audio <span className="italic text-[#D6BD91]">Features</span>, Correlations &amp; Distributions
        </h1>
        <p className="body-copy mt-2 max-w-2xl">
          Statistical inspection of danceability, energy, loudness, valence, acousticness, and popularity across 89,740 unique cleaned songs. Correlation does not prove causation.
        </p>
      </div>

      {/* Insight Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="night-card rounded-2xl p-5">
          <div className="font-metrics text-[13px] uppercase tracking-[0.14em] text-[#D6BD91]">Strong Positive Pair</div>
          <div className="stat-value mt-1.5 text-2xl font-bold text-[#F0EDF5]">r = {energyLoudness}</div>
          <p className="card-sub mt-1.5">Energy &amp; Loudness move closely together across tracks (non-causal).</p>
        </div>
        <div className="night-panel rounded-2xl p-5">
          <div className="font-metrics text-[13px] uppercase tracking-[0.14em] text-[#D6BD91]">Strong Inverse Pair</div>
          <div className="stat-value mt-1.5 text-2xl font-bold text-[#F0EDF5]">r = {energyAcoustic}</div>
          <p className="card-sub mt-1.5">Higher energy tracks inversely correlate with acoustic instrumentation.</p>
        </div>
        <div className="night-card rounded-2xl p-5">
          <div className="font-metrics text-[13px] uppercase tracking-[0.14em] text-[#C7B7D4]">Popularity Signal</div>
          <div className="stat-value mt-1.5 text-2xl font-bold text-[#F0EDF5]">r = {popDance}</div>
          <p className="card-sub mt-1.5">Popularity vs. Danceability Pearson correlation across the catalog.</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="night-card rounded-2xl p-6 xl:col-span-6">
          <h2 className="card-heading">Audio Feature Correlation Heatmap</h2>
          <p className="card-sub mb-2 mt-1">Pearson r across all cleaned tracks.</p>
          <EChartBox option={heatmapOption} height={360} ariaLabel="Pearson correlation heatmap" />
        </div>

        <div className="night-card rounded-2xl p-6 xl:col-span-6">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="card-heading capitalize">Popularity vs. {scatterFeature}</h2>
              <p className="card-sub mt-1">1,500 stratified tracks (seed=42).</p>
            </div>
            <select
              value={scatterFeature}
              onChange={(e) => setScatterFeature(e.target.value as ScatterAxis)}
              aria-label="Select scatter plot feature"
              className="night-input h-9.5 rounded-xl px-3.5 text-[13.5px] font-semibold"
            >
              <option value="danceability">Danceability</option>
              <option value="energy">Energy</option>
              <option value="valence">Valence</option>
              <option value="acousticness">Acousticness</option>
              <option value="tempo">Tempo (BPM)</option>
              <option value="loudness">Loudness (dB)</option>
            </select>
          </div>
          <EChartBox option={scatterOption} height={348} ariaLabel="Scatter plot of popularity vs audio feature" />
        </div>

        <div className="night-card rounded-2xl p-6 xl:col-span-6">
          <h2 className="card-heading">Genre Audio DNA Radar</h2>
          <div className="my-2.5 flex flex-wrap gap-1.5">
            {allGenres.slice(0, 7).map((g) => {
              const active = selectedRadarGenres.includes(g.track_genre);
              return (
                <button
                  key={g.track_genre}
                  type="button"
                  onClick={() => toggleRadarGenre(g.track_genre)}
                  className={`rounded-full border px-3 py-1 text-[12.5px] font-semibold transition-colors ${
                    active
                      ? 'border-[#D6BD91] bg-[#672D48] text-[#F0EDF5]'
                      : 'border-[#80658E]/35 bg-[#080D1B]/60 text-[#F0EDF5]/70 hover:border-[#D6BD91]'
                  }`}
                >
                  {g.track_genre}
                </button>
              );
            })}
          </div>
          <EChartBox option={radarOption} height={320} ariaLabel="Radar chart of genre audio profiles" />
        </div>

        <div className="night-card rounded-2xl p-6 xl:col-span-6">
          <h2 className="card-heading">Popularity Distribution Histogram</h2>
          <p className="card-sub mb-3 mt-1">Long-tail zero-popularity tracks vs hit tiers (60+).</p>
          <EChartBox option={histogramOption} height={330} ariaLabel="Histogram of popularity scores" />
        </div>
      </div>
    </div>
  );
}
