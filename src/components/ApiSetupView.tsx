import { Activity, Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchApiHealth } from '../services/busApi';
import { ApiHealthResponse } from '../types/bus';

const ENV_SNIPPET = `# Add to your server environment variables (e.g. .env or hosting Secrets):
LTA_ACCOUNT_KEY=your_lta_datamall_account_key`;

const ENDPOINTS_SNIPPET = `# Health check (verifies server + whether LTA_ACCOUNT_KEY is set)
GET /api/health

# All services at bus stop 04121 (LTA DataMall v3, 20s refresh)
GET /api/busarrival?BusStopCode=04121

# Single bus service at stop 04121
GET /api/busarrival?BusStopCode=04121&ServiceNo=7`;

export function ApiSetupView() {
  const [health, setHealth] = useState<ApiHealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'env' | 'endpoints' | null>(null);

  const runHealthCheck = async () => {
    setCheckingHealth(true);
    setHealthError(null);
    try {
      const result = await fetchApiHealth();
      setHealth(result);
    } catch (err) {
      setHealthError(
        err instanceof Error ? err.message : 'Could not reach /api/health'
      );
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    runHealthCheck();
  }, []);

  const copySnippet = async (text: string, key: 'env' | 'endpoints') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <section aria-label="LTA DataMall API integration guide" className="max-w-4xl space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          LTA DataMall v3 Connection
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
          Serverless endpoints are mounted under <span className="font-mono text-slate-800">/api/health.ts</span> and <span className="font-mono text-slate-800">/api/busarrival.ts</span>. Provide your <span className="font-mono text-slate-800">LTA_ACCOUNT_KEY</span> in the server environment to pull live Singapore bus arrival times.
        </p>
      </div>

      {/* Live /api/health Status Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-700" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-slate-900">
              Server Health & Key Status
            </h2>
          </div>

          {healthError ? (
            <p className="text-sm text-red-700">{healthError}</p>
          ) : health ? (
            <div className="text-sm text-slate-600 space-y-0.5">
              <p>
                Endpoint <span className="font-mono text-slate-900">/api/health</span> responded{' '}
                <span className="font-semibold text-emerald-700">OK</span>
                <span aria-hidden="true"> · </span>
                <span>
                  LTA_ACCOUNT_KEY:{' '}
                  <strong
                    className={
                      health.ltaKeyConfigured ? 'text-emerald-700' : 'text-amber-700'
                    }
                  >
                    {health.ltaKeyConfigured ? 'Configured' : 'Not set yet'}
                  </strong>
                </span>
              </p>
              <p className="text-xs font-mono text-slate-500">
                Upstream: {health.upstream}
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Checking /api/health...</p>
          )}
        </div>

        <button
          type="button"
          onClick={runHealthCheck}
          disabled={checkingHealth}
          className="px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          {checkingHealth ? 'Checking...' : 'Check /api/health'}
        </button>
      </div>

      {/* Environment Key Configuration */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              01. Set LTA_ACCOUNT_KEY in Environment Variables
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              The key is read strictly on the server via process.env.LTA_ACCOUNT_KEY and sent in the AccountKey header.
            </p>
          </div>
          <button
            type="button"
            onClick={() => copySnippet(ENV_SNIPPET, 'env')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
          >
            {copiedKey === 'env' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
        <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
          <code>{ENV_SNIPPET}</code>
        </pre>
      </div>

      {/* Endpoint Usage */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              02. Serverless Endpoints
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Supports optional ServiceNo query filtering and 20-second LTA DataMall v3 refresh cadence.
            </p>
          </div>
          <button
            type="button"
            onClick={() => copySnippet(ENDPOINTS_SNIPPET, 'endpoints')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
          >
            {copiedKey === 'endpoints' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
        <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
          <code>{ENDPOINTS_SNIPPET}</code>
        </pre>
      </div>

      {/* Schema Mapping Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-bold text-slate-900">
            LTA DataMall v3 Field Mapping
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Defined in src/types/bus.ts and mapped cleanly in /api/busarrival.ts
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3">LTA Field</th>
                <th className="px-5 py-3">Values</th>
                <th className="px-5 py-3">UI Rendering</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              <tr>
                <td className="px-5 py-3 font-mono font-semibold text-slate-900">EstimatedArrival</td>
                <td className="px-5 py-3 font-mono text-slate-600">ISO 8601 timestamp</td>
                <td className="px-5 py-3 text-slate-700">Live countdown (Arr / min) + 24h clock ETA</td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-mono font-semibold text-slate-900">Load</td>
                <td className="px-5 py-3 font-mono text-slate-600">SEA · SDA · LSD</td>
                <td className="px-5 py-3 text-slate-700">Seats (Green) · Standing (Amber) · Limited (Red)</td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-mono font-semibold text-slate-900">Type</td>
                <td className="px-5 py-3 font-mono text-slate-600">SD · DD · BD</td>
                <td className="px-5 py-3 text-slate-700">Single-Deck · Double-Decker · Articulated Bendy</td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-mono font-semibold text-slate-900">Feature</td>
                <td className="px-5 py-3 font-mono text-slate-600">WAB</td>
                <td className="px-5 py-3 text-slate-700">Wheelchair accessible boarding badge & filter</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
