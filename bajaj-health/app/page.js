'use client';

import { useState, useRef, useEffect } from 'react';

// ── constants ──────────────────────────────────────────────────────────────

const DEFAULT_JSON = `{
  "data": ["M","1","334","4","B","Z","a","7"]
}`;

const FILTER_OPTIONS = [
  { value: 'alphabets',                 label: 'Alphabets' },
  { value: 'numbers',                   label: 'Numbers' },
  { value: 'highest_lowercase_alphabet', label: 'Highest Lowercase Alphabet' },
];

// ── sub-components ─────────────────────────────────────────────────────────

function StatusBadge({ success }) {
  return (
    <span
      className={`tag-pill ${
        success
          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
          : 'bg-red-500/15 text-red-400 border border-red-500/30'
      }`}
    >
      <span
        className={`inline-block w-1.5 h-1.5 rounded-full ${
          success ? 'bg-emerald-400' : 'bg-red-400'
        }`}
      />
      {success ? 'SUCCESS' : 'FAILED'}
    </span>
  );
}

function DataPill({ value, color = 'rose' }) {
  const colorMap = {
    rose:    'bg-rose-500/15   text-rose-300   border-rose-500/25',
    sky:     'bg-sky-500/15    text-sky-300    border-sky-500/25',
    violet:  'bg-violet-500/15 text-violet-300 border-violet-500/25',
    amber:   'bg-amber-500/15  text-amber-300  border-amber-500/25',
  };
  return (
    <span className={`tag-pill border ${colorMap[color]}`}>{value}</span>
  );
}

function ResultSection({ label, values, color, icon }) {
  if (!values || values.length === 0) return null;
  return (
    <div className="animate-slide-in">
      <div className="flex items-center gap-2 mb-2.5">
        <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest">{icon} {label}</span>
        <span className="tag-pill bg-zinc-800 text-zinc-400 border border-zinc-700 text-xs">
          {values.length}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {values.map((v, i) => (
          <DataPill key={i} value={v} color={color} />
        ))}
      </div>
    </div>
  );
}

function MultiSelectDropdown({ options, selected, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function toggle(value) {
    if (selected.includes(value)) onChange(selected.filter(v => v !== value));
    else onChange([...selected, value]);
  }

  const label =
    selected.length === 0
      ? 'Select filters…'
      : selected
          .map(v => FILTER_OPTIONS.find(o => o.value === v)?.label)
          .join(', ');

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-zinc-800/70 border border-zinc-700 text-sm text-zinc-200 hover:border-zinc-500 transition-colors focus:outline-none focus:border-rose-500"
      >
        <span className="truncate text-left">{label}</span>
        <svg
          className={`ml-2 w-4 h-4 text-zinc-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl z-50 overflow-hidden">
          {FILTER_OPTIONS.map(opt => {
            const isSelected = selected.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggle(opt.value)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors hover:bg-zinc-800 ${
                  isSelected ? 'text-rose-400' : 'text-zinc-300'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-rose-600 border-rose-600'
                      : 'border-zinc-600 bg-transparent'
                  }`}
                >
                  {isSelected && (
                    <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </span>
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── main page ──────────────────────────────────────────────────────────────

export default function Home() {
  const [input, setInput]           = useState(DEFAULT_JSON);
  const [jsonError, setJsonError]   = useState('');
  const [loading, setLoading]       = useState(false);
  const [apiResponse, setApiResponse] = useState(null);
  const [apiError, setApiError]     = useState('');
  const [selectedFilters, setSelectedFilters] = useState([]);

  function validateAndSubmit() {
    setJsonError('');
    setApiError('');
    setApiResponse(null);
    setSelectedFilters([]);

    let parsed;
    try {
      parsed = JSON.parse(input);
    } catch (e) {
      setJsonError('Invalid JSON — ' + e.message);
      return;
    }

    if (!Array.isArray(parsed?.data)) {
      setJsonError('JSON must contain a "data" array');
      return;
    }

    setLoading(true);
    fetch('/api/bfhl', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed),
    })
      .then(r => r.json())
      .then(data => {
        if (data.is_success) {
          setApiResponse(data);
        } else {
          setApiError(data.error || 'API returned an error.');
        }
      })
      .catch(err => setApiError('Network error: ' + err.message))
      .finally(() => setLoading(false));
  }

  // Build filtered output
  const filteredData = [];
  if (apiResponse) {
    if (selectedFilters.includes('alphabets')) {
      filteredData.push({ key: 'alphabets', label: 'Alphabets', values: apiResponse.alphabets, color: 'rose', icon: '🔤' });
    }
    if (selectedFilters.includes('numbers')) {
      filteredData.push({ key: 'numbers', label: 'Numbers', values: apiResponse.numbers, color: 'sky', icon: '🔢' });
    }
    if (selectedFilters.includes('highest_lowercase_alphabet')) {
      filteredData.push({ key: 'hla', label: 'Highest Lowercase', values: apiResponse.highest_lowercase_alphabet, color: 'violet', icon: '⬆' });
    }
  }

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-start px-4 py-12 sm:py-20 z-10">

      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-rose-600/8 blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 rounded-full bg-violet-600/6 blur-3xl" />
        <div className="absolute bottom-0 right-1/3 w-72 h-72 rounded-full bg-sky-600/5 blur-3xl" />
      </div>

      {/* Header */}
      <header className="w-full max-w-xl mb-10 animate-fade-up">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center flex-shrink-0" style={{ animation: 'pulse-ring 2.5s ease-in-out infinite' }}>
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span className="font-mono text-xs text-zinc-500 tracking-widest uppercase">Bajaj Finserv Health</span>
        </div>
        <h1
          className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          BFHL Dev Challenge
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Submit a JSON payload to classify and analyse its contents.
        </p>
      </header>

      {/* Card */}
      <div className="glow-card w-full max-w-xl bg-zinc-900/80 backdrop-blur border border-zinc-800 rounded-2xl p-6 sm:p-8 animate-fade-up delay-100">

        {/* User meta strip */}
        <div className="flex flex-wrap gap-2 mb-6 pb-5 border-b border-zinc-800">
          {[
            { label: 'ID',    value: 'piyush_mishra_02032004' },
            { label: 'ROLL',  value: '0827RL243D05' },
          ].map(({ label, value }) => (
            <span key={label} className="tag-pill bg-zinc-800/80 text-zinc-400 border border-zinc-700">
              <span className="text-zinc-600">{label}/</span>{value}
            </span>
          ))}
        </div>

        {/* JSON input */}
        <div className="mb-5">
          <label className="block text-xs font-mono text-zinc-500 uppercase tracking-widest mb-2">
            Input Payload
          </label>
          <textarea
            value={input}
            onChange={e => { setInput(e.target.value); setJsonError(''); }}
            rows={6}
            spellCheck={false}
            className={`json-textarea w-full bg-zinc-950 text-zinc-200 rounded-xl px-4 py-3 border outline-none transition-colors focus:ring-1 ${
              jsonError
                ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                : 'border-zinc-700 focus:border-rose-500 focus:ring-rose-500/40'
            }`}
            placeholder={DEFAULT_JSON}
          />
          {jsonError && (
            <p className="mt-2 text-xs text-red-400 flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {jsonError}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          onClick={validateAndSubmit}
          disabled={loading}
          className="shimmer-btn w-full py-3 px-6 rounded-xl text-white text-sm font-semibold tracking-wide transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-rose-500/20 active:scale-[0.98]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Processing…
            </span>
          ) : (
            'Submit'
          )}
        </button>

        {/* API error */}
        {apiError && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-sm text-red-400">
            {apiError}
          </div>
        )}
      </div>

      {/* Results card */}
      {apiResponse && (
        <div className="glow-card w-full max-w-xl mt-6 bg-zinc-900/80 backdrop-blur border border-zinc-800 rounded-2xl p-6 sm:p-8 animate-fade-up">

          {/* Status row */}
          <div className="flex items-center justify-between mb-5 pb-5 border-b border-zinc-800">
            <span className="text-sm font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
              API Response
            </span>
            <StatusBadge success={apiResponse.is_success} />
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { label: 'Numbers',    value: apiResponse.numbers?.length ?? 0,    color: 'sky' },
              { label: 'Alphabets',  value: apiResponse.alphabets?.length ?? 0,  color: 'rose' },
              { label: 'Prime?',     value: apiResponse.is_prime_found ? 'Yes' : 'No', color: apiResponse.is_prime_found ? 'amber' : 'zinc' },
            ].map(({ label, value, color }) => {
              const colorMap = {
                sky:   'text-sky-400',
                rose:  'text-rose-400',
                amber: 'text-amber-400',
                zinc:  'text-zinc-400',
              };
              return (
                <div key={label} className="bg-zinc-800/60 border border-zinc-700 rounded-xl p-3 text-center">
                  <div className={`text-xl font-bold ${colorMap[color]}`} style={{ fontFamily: 'var(--font-display)' }}>
                    {value}
                  </div>
                  <div className="text-xs text-zinc-500 mt-0.5">{label}</div>
                </div>
              );
            })}
          </div>

          {/* Filter dropdown */}
          <div className="mb-5">
            <label className="block text-xs font-mono text-zinc-500 uppercase tracking-widest mb-2">
              Filter Output
            </label>
            <MultiSelectDropdown
              options={FILTER_OPTIONS}
              selected={selectedFilters}
              onChange={setSelectedFilters}
            />
          </div>

          {/* Filtered results */}
          {selectedFilters.length > 0 && (
            <div className="space-y-5 pt-2 border-t border-zinc-800">
              {filteredData.length === 0 ? (
                <p className="text-sm text-zinc-500 text-center py-4">No data for selected filters.</p>
              ) : (
                filteredData.map(sec => (
                  <ResultSection
                    key={sec.key}
                    label={sec.label}
                    values={sec.values}
                    color={sec.color}
                    icon={sec.icon}
                  />
                ))
              )}
            </div>
          )}

          {/* File info if present */}
          {apiResponse.file_valid && (
            <div className="mt-5 pt-4 border-t border-zinc-800">
              <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-2">File Info</p>
              <div className="flex flex-wrap gap-2">
                <DataPill value={`MIME: ${apiResponse.file_mime_type}`} color="amber" />
                <DataPill value={`Size: ${apiResponse.file_size_kb} KB`} color="amber" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="mt-12 text-center text-xs text-zinc-700 animate-fade-up delay-500">
        <p>
          Piyush Mishra &nbsp;·&nbsp; 0827RL243D05 &nbsp;·&nbsp; Acropolis Institute of Technology
        </p>
        <p className="mt-1">piyushmishra240613@acropolis.in</p>
      </footer>
    </main>
  );
}
