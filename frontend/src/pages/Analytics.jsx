import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MousePointerClick, Monitor, Globe } from "lucide-react";
import api from "../api/axios";

const Analytics = () => {
  const { shortCode } = useParams();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get(`/api/analytics/${shortCode}`);
        setStats(data.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load analytics.");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [shortCode]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-zinc-400 text-sm">
        Loading analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <p className="text-red-400 mb-4 text-sm">{error}</p>
        <Link to="/dashboard" className="text-[#8B7EFF] hover:underline text-sm">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  const maxDailyClicks = Math.max(
    1,
    ...(stats.clicksByDate?.map((d) => d.count) || [1])
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Overview
        </Link>
        <h1 className="text-2xl font-bold text-white">
          Analytics for <span className="text-[#8B7EFF]">/{stats.shortCode}</span>
        </h1>
        <p className="text-xs text-zinc-400 truncate mt-1">
          Destination: {stats.originalUrl}
        </p>
      </div>

      {/* Summary Card */}
      <div className="bg-[#141416] rounded-2xl border border-zinc-800 p-6 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-[#8B7EFF]/15 text-[#8B7EFF]">
          <MousePointerClick className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs text-zinc-400 uppercase tracking-wider">
            Total Clicks
          </p>
          <p className="text-3xl font-bold text-white">{stats.totalClicks}</p>
        </div>
      </div>

      {/* Clicks Over Time (Hatched + Purple Bar Chart) */}
      <div className="bg-[#141416] rounded-2xl border border-zinc-800 p-6">
        <h2 className="text-sm font-semibold text-white mb-6">
          Click Growth Over Time
        </h2>
        {stats.clicksByDate.length === 0 ? (
          <p className="text-xs text-zinc-500">No clicks recorded yet.</p>
        ) : (
          <div className="flex items-end gap-3 h-44 pt-4">
            {stats.clicksByDate.map((item, idx) => {
              const isLatest = idx === stats.clicksByDate.length - 1;
              const heightPct = Math.max(
                14,
                Math.round((item.count / maxDailyClicks) * 100)
              );
              return (
                <div
                  key={item.date}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="text-[11px] font-semibold text-zinc-300">
                    {item.count}
                  </span>
                  <div
                    className={`w-full max-w-[48px] rounded-t-xl transition-all ${
                      isLatest
                        ? "bg-[#8B7EFF]"
                        : "bg-zinc-800/80 bg-hatched border border-zinc-700"
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[10px] text-zinc-500 truncate max-w-full">
                    {item.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Devices, Browsers & Referrers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#141416] rounded-2xl border border-zinc-800 p-6">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Monitor className="w-4 h-4 text-[#8B7EFF]" />
            Devices
          </h3>
          {stats.devices.length === 0 ? (
            <p className="text-xs text-zinc-500">No data</p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {stats.devices.map((d) => (
                <li key={d.device} className="flex justify-between">
                  <span className="capitalize text-zinc-400">{d.device}</span>
                  <span className="font-semibold text-white">{d.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-[#141416] rounded-2xl border border-zinc-800 p-6">
          <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#C6F668]" />
            Browsers
          </h3>
          {stats.browsers.length === 0 ? (
            <p className="text-xs text-zinc-500">No data</p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {stats.browsers.map((b) => (
                <li key={b.browser} className="flex justify-between">
                  <span className="text-zinc-400">{b.browser}</span>
                  <span className="font-semibold text-white">{b.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-[#141416] rounded-2xl border border-zinc-800 p-6">
          <h3 className="text-sm font-semibold text-white mb-4">
            Top Referrers
          </h3>
          {stats.referrers.length === 0 ? (
            <p className="text-xs text-zinc-500">No data</p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {stats.referrers.map((r) => (
                <li key={r.referrer} className="flex justify-between gap-2">
                  <span className="text-zinc-400 truncate">{r.referrer}</span>
                  <span className="font-semibold text-white shrink-0">
                    {r.count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
