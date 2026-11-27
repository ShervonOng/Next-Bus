import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

const SERVER_SNIPPET = `// Express backend proxy (keeps LTA_ACCOUNT_KEY out of the browser)
app.get('/api/lta/bus-arrival', async (req, res) => {
  const busStopCode = String(req.query.BusStopCode ?? '').trim();
  if (!/^\\d{5}$/.test(busStopCode)) {
    return res.status(400).json({ error: 'Valid 5-digit BusStopCode required' });
  }

  const response = await fetch(
    \`https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival?BusStopCode=\${busStopCode}\`,
    {
      headers: {
        AccountKey: process.env.LTA_ACCOUNT_KEY ?? '',
        accept: 'application/json',
      },
    }
  );

  const data = await response.json();
  res.json(data);
});`;

const CLIENT_SNIPPET = `// In src/services/busApi.ts — swap fetchBusArrivals() implementation:
export async function fetchBusArrivals(busStopCode: string): Promise<BusArrivalResponse> {
  const res = await fetch(\`/api/lta/bus-arrival?BusStopCode=\${encodeURIComponent(busStopCode)}\`);
  if (!res.ok) throw new Error('Failed to fetch LTA arrival data');
  return res.json();
}`;

export function ApiSetupView() {
  const [copiedKey, setCopiedKey] = useState<'server' | 'client' | null>(null);

  const copySnippet = async (text: string, key: 'server' | 'client') => {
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
          LTA DataMall API Integration Guide
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
          This frontend is already structured around the LTA DataMall Bus Arrival response schema. When you are ready to connect live Singapore telemetry, proxy requests through a backend route so your AccountKey stays private.
        </p>
      </div>

      {/* Schema Mapping Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-bold text-slate-900">
            Pre-wired Data Contract
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Defined in src/types/bus.ts and consumed by src/services/busApi.ts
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

      {/* Step 1: Server Proxy */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              01. Add Server Proxy Route
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Store your DataMall key in LTA_ACCOUNT_KEY and forward BusStopCode requests from Express.
            </p>
          </div>
          <button
            type="button"
            onClick={() => copySnippet(SERVER_SNIPPET, 'server')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
          >
            {copiedKey === 'server' ? (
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
          <code>{SERVER_SNIPPET}</code>
        </pre>
      </div>

      {/* Step 2: Client Hookup */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              02. Update src/services/busApi.ts
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Replace the local simulation function in fetchBusArrivals with your proxy fetch call.
            </p>
          </div>
          <button
            type="button"
            onClick={() => copySnippet(CLIENT_SNIPPET, 'client')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors shrink-0"
          >
            {copiedKey === 'client' ? (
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
          <code>{CLIENT_SNIPPET}</code>
        </pre>
      </div>
    </section>
  );
}
