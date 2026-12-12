import { useState } from 'react';
import { BarChart3, Check, CheckCircle2, Copy, Database, ShieldCheck } from 'lucide-react';
import type { DataQualityReport, PowerBiInfo, SqlQueryResult } from '../types/analytics';

interface MethodologyPageProps {
  dq: DataQualityReport;
  queries: SqlQueryResult[];
  powerBi: PowerBiInfo | null;
}

export function MethodologyPage({ dq, queries, powerBi }: MethodologyPageProps) {
  const [tab, setTab] = useState<'quality' | 'sql' | 'powerbi'>('quality');
  const [activeQueryIdx, setActiveQueryIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeQuery = queries[activeQueryIdx];

  const handleCopy = () => {
    if (!activeQuery) return;
    navigator.clipboard.writeText(activeQuery.oracle_sql);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="page-enter page-shell">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#D6BD91]/20 pb-6">
        <div>
          <p className="editorial-kicker">Chapter 07 · Engineering &amp; Verification</p>
          <h1 className="page-title mt-1.5">
            Data Quality, <span className="italic text-[#D6BD91]">Oracle SQL</span> &amp; Power BI
          </h1>
          <p className="body-copy mt-2 max-w-2xl">
            Inspect audited Pandas cleaning test cases, execute Oracle SQL queries against the cleaned mirror, and review Power BI DAX formulas.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Methodology tabs"
          className="flex items-center gap-1 rounded-xl border border-[#80658E]/40 bg-[#101A30] p-1 text-[13.5px]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'quality'}
            onClick={() => setTab('quality')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition-all ${
              tab === 'quality' ? 'bg-[#672D48] text-[#F0EDF5] ring-1 ring-[#D6BD91]/40' : 'text-[#F0EDF5]/70 hover:text-[#F0EDF5]'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-[#D6BD91]" /> Data Quality
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'sql'}
            onClick={() => setTab('sql')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition-all ${
              tab === 'sql' ? 'bg-[#672D48] text-[#F0EDF5] ring-1 ring-[#D6BD91]/40' : 'text-[#F0EDF5]/70 hover:text-[#F0EDF5]'
            }`}
          >
            <Database className="h-4 w-4 text-[#D6BD91]" /> Oracle SQL
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'powerbi'}
            onClick={() => setTab('powerbi')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition-all ${
              tab === 'powerbi' ? 'bg-[#672D48] text-[#F0EDF5] ring-1 ring-[#D6BD91]/40' : 'text-[#F0EDF5]/70 hover:text-[#F0EDF5]'
            }`}
          >
            <BarChart3 className="h-4 w-4 text-[#D6BD91]" /> Power BI
          </button>
        </div>
      </div>

      {/* TAB 1: Data Quality & Test Cases */}
      {tab === 'quality' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="night-card rounded-2xl p-5">
              <div className="font-metrics text-[13px] font-semibold uppercase tracking-wider text-[#C7B7D4]">Raw Rows</div>
              <div className="stat-value mt-1.5 text-2xl font-bold text-[#F0EDF5]">{dq.raw_rows.toLocaleString()}</div>
              <div className="card-sub mt-1">{dq.raw_columns} columns inspected</div>
            </div>
            <div className="night-panel rounded-2xl p-5">
              <div className="font-metrics text-[13px] font-semibold uppercase tracking-wider text-[#D6BD91]">Clean Unique Tracks</div>
              <div className="stat-value mt-1.5 text-2xl font-bold text-[#F0EDF5]">{dq.clean_unique_tracks.toLocaleString()}</div>
              <div className="card-sub mt-1">Cross-genre overlaps deduplicated</div>
            </div>
            <div className="night-card rounded-2xl p-5">
              <div className="font-metrics text-[13px] font-semibold uppercase tracking-wider text-[#D6BD91]">Clean Genre Rows</div>
              <div className="stat-value mt-1.5 text-2xl font-bold text-[#F0EDF5]">{dq.clean_genre_rows.toLocaleString()}</div>
              <div className="card-sub mt-1">{dq.same_genre_duplicate_rows_removed} same-genre dupes removed</div>
            </div>
            <div className="night-panel rounded-2xl p-5">
              <div className="font-metrics text-[13px] font-semibold uppercase tracking-wider text-[#C7B7D4]">Corrupt Rows Removed</div>
              <div className="stat-value mt-1.5 text-2xl font-bold text-[#D6BD91]">{dq.corrupt_null_duration_rows_removed}</div>
              <div className="card-sub mt-1">Zero-duration / NaN metadata</div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {dq.test_cases.map((tc) => (
              <article key={tc.id} className="night-card rounded-2xl p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[13.5px] font-bold text-[#D6BD91]">{tc.id}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6BD91]/35 bg-[#381C32]/75 px-3 py-0.5 font-metrics text-[12.5px] font-semibold text-[#D6BD91]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {tc.status}
                  </span>
                </div>
                <h2 className="card-heading mt-3">{tc.name}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#E5DFEE]">
                  <strong className="text-[#D6BD91]">Observed:</strong> {tc.finding}
                </p>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#E5DFEE]">
                  <strong className="text-[#C7B7D4]">Action:</strong> {tc.handling}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Oracle SQL Insights */}
      {tab === 'sql' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {queries.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setActiveQueryIdx(idx)}
                className={`rounded-xl border px-4 py-2 text-[13.5px] font-semibold transition-all ${
                  idx === activeQueryIdx
                    ? 'border-[#D6BD91]/55 bg-[#672D48] text-[#F0EDF5]'
                    : 'border-[#80658E]/35 bg-[#101A30] text-[#F0EDF5]/75 hover:border-[#D6BD91]'
                }`}
              >
                {q.id}: {q.title}
              </button>
            ))}
          </div>

          {activeQuery && (
            <div className="grid gap-6 xl:grid-cols-12">
              <div className="night-card flex flex-col rounded-2xl p-6 xl:col-span-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="card-heading">{activeQuery.id} — Oracle SQL</h2>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6BD91]/35 bg-[#080D1B] px-3 py-1.5 font-metrics text-[12px] font-medium text-[#D6BD91] hover:bg-[#672D48] hover:text-[#F0EDF5]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className="mb-3 text-[15px] leading-relaxed text-[#DED8EA]">{activeQuery.purpose}</p>
                <pre className="font-mono flex-1 overflow-x-auto rounded-xl border border-[#80658E]/30 bg-[#080D1B]/90 p-4 text-[13.5px] leading-relaxed text-[#D6BD91]">
                  <code>{activeQuery.oracle_sql}</code>
                </pre>
              </div>

              <div className="night-card overflow-hidden rounded-2xl p-6 xl:col-span-7">
                <h2 className="card-heading mb-3">
                  Verified Query Output ({activeQuery.rows.length} rows)
                </h2>
                <div className="max-h-[380px] overflow-auto rounded-xl border border-[#D6BD91]/20">
                  <table className="w-full border-collapse text-left tabular-nums">
                    <thead className="sticky top-0 bg-[#080D1B] font-metrics text-[13px] uppercase tracking-wider text-[#D6BD91]">
                      <tr className="border-b border-[#D6BD91]/20">
                        {activeQuery.columns.map((col) => (
                          <th key={col} className="px-3.5 py-3 font-semibold whitespace-nowrap">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D6BD91]/12 text-[14.5px]">
                      {activeQuery.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#381C32]/45">
                          {activeQuery.columns.map((col) => (
                            <td key={col} className="px-3.5 py-2.5 whitespace-nowrap font-medium text-[#F0EDF5]/90">
                              {String(row[col])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Power BI Insights */}
      {tab === 'powerbi' && (
        <div className="night-card rounded-2xl p-6 sm:p-8">
          <div className="mb-6 rounded-xl border border-[#D6BD91]/35 bg-[#381C32]/65 px-4 py-3.5 text-[15px] leading-relaxed text-[#F0EDF5]">
            {powerBi?.notice}
          </div>
          <div className="grid gap-6 xl:grid-cols-12">
            <div className="space-y-3 xl:col-span-5">
              <h2 className="card-heading">Power BI Desktop Setup</h2>
              <ol className="list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-[#E5DFEE]">
                <li>Open <strong className="text-[#D6BD91]">Power BI Desktop</strong> → <strong className="text-[#D6BD91]">Get data → Text/CSV</strong>.</li>
                <li>Load <code className="rounded bg-[#080D1B] px-1.5 py-0.5 font-mono text-[13.5px] text-[#D6BD91]">data/clean/clean_tracks.csv</code> and <code className="rounded bg-[#080D1B] px-1.5 py-0.5 font-mono text-[13.5px] text-[#D6BD91]">clean_track_genres.csv</code>.</li>
                <li>Link <code className="rounded bg-[#080D1B] px-1.5 py-0.5 font-mono text-[13.5px] text-[#D6BD91]">clean_tracks[track_id] (1) → (*) clean_track_genres[track_id]</code>.</li>
                <li>Add the DAX measures and build Overview, Artist/Genre, and Audio Feature pages.</li>
              </ol>
            </div>
            <div className="space-y-3 xl:col-span-7">
              <h2 className="card-heading">Verified DAX Measures</h2>
              {(powerBi?.dax_measures ?? []).map((m) => (
                <div key={m.name} className="rounded-xl border border-[#80658E]/30 bg-[#080D1B]/80 p-4 text-[#F0EDF5]">
                  <div className="font-metrics text-[14.5px] font-semibold text-[#D6BD91]">{m.name}</div>
                  <code className="font-mono mt-1.5 block overflow-x-auto text-[13.5px] text-[#F0EDF5]/90">
                    {m.formula}
                  </code>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
