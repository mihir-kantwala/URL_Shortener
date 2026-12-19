import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BarChart3,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import api from "../api/axios";
import UrlForm from "../components/UrlForm";

const FILTERS = ["All", "Active", "Custom", "Expiring"];

const Dashboard = () => {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");

  const fetchUrls = async () => {
    try {
      const { data } = await api.get("/api/urls/my-urls?limit=50");
      setUrls(data.data);
    } catch (err) {
      console.error("Failed to fetch URLs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  const handleCopy = (id, shortUrl) => {
    navigator.clipboard.writeText(shortUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/urls/${id}`);
      setUrls((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const stats = useMemo(() => {
    const totalClicks = urls.reduce((acc, u) => acc + (u.clicks || 0), 0);
    const totalLinks = urls.length;
    const activeLinks = urls.filter(
      (u) => u.isActive && (!u.expiresAt || new Date(u.expiresAt) > new Date())
    ).length;
    const customLinks = urls.filter((u) => u.customAlias).length;
    const customPct =
      totalLinks > 0 ? Math.round((customLinks / totalLinks) * 100) : 0;

    return { totalClicks, totalLinks, activeLinks, customLinks, customPct };
  }, [urls]);

  const filteredUrls = useMemo(() => {
    if (activeFilter === "Active") {
      return urls.filter(
        (u) => u.isActive && (!u.expiresAt || new Date(u.expiresAt) > new Date())
      );
    }
    if (activeFilter === "Custom") {
      return urls.filter((u) => u.customAlias);
    }
    if (activeFilter === "Expiring") {
      return urls.filter((u) => u.expiresAt);
    }
    return urls;
  }, [urls, activeFilter]);

  const todayLabel = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  // Donut ring math
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (stats.customPct / 100) * circumference;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Link Overview
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Let&apos;s see your current link performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141416] border border-zinc-800 text-xs text-zinc-300">
            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
            {todayLabel}
          </span>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeFilter === filter
                ? "bg-white text-black"
                : "bg-[#141416] text-zinc-400 border border-zinc-800 hover:text-white"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Top Bento Grid: 3 KPI Cards + 1 Donut Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Clicks */}
        <div className="bg-[#141416] border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-300">
              Total Clicks
            </span>
            <span className="w-8 h-8 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-300">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-6">
            <p className="text-3xl font-bold text-white tracking-tight">
              {stats.totalClicks.toLocaleString()}
            </p>
            <p className="text-xs text-zinc-400 mt-1.5">
              <span className="text-[#C6F668] font-medium">+Live</span>{" "}
              real-time tracking
            </p>
          </div>
        </div>

        {/* Card 2: Total Links */}
        <div className="bg-[#141416] border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-300">
              Total Links
            </span>
            <span className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-6">
            <p className="text-3xl font-bold text-white tracking-tight">
              {stats.totalLinks}
            </p>
            <p className="text-xs text-zinc-400 mt-1.5">
              <span className="text-[#C6F668] font-medium">
                {stats.customLinks} custom
              </span>{" "}
              aliases created
            </p>
          </div>
        </div>

        {/* Card 3: Active Links + Segmented Bar */}
        <div className="bg-[#141416] border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-300">
              Active Links
            </span>
            <span className="w-8 h-8 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-300">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 space-y-3">
            <p className="text-3xl font-bold text-white tracking-tight">
              {stats.activeLinks}
            </p>
            <div className="grid grid-cols-6 gap-1.5">
              {Array.from({ length: 6 }).map((_, idx) => {
                const filled =
                  stats.totalLinks > 0 &&
                  idx < Math.ceil((stats.activeLinks / stats.totalLinks) * 6);
                return (
                  <div
                    key={idx}
                    className={`h-5 rounded-md ${
                      filled ? "bg-[#8B7EFF]" : "bg-zinc-800"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Card 4: Custom Alias Donut */}
        <div className="bg-[#141416] border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-300">
              Custom Alias Rate
            </span>
            <MoreHorizontal className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="flex items-center justify-center my-2">
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96">
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  stroke="#27272a"
                  strokeWidth="10"
                  fill="none"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  stroke="#8B7EFF"
                  strokeWidth="10"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <div className="absolute text-center">
                <p className="text-lg font-bold text-white">{stats.customPct}%</p>
                <p className="text-[10px] text-zinc-400">Custom</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Quick Shorten + Top Performing Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <UrlForm onSuccess={() => fetchUrls()} />
        </div>

        <div className="lg:col-span-5 bg-[#141416] border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Top Performing Links
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Click intensity across your recent links
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-zinc-400">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C6F668]" />
              High
            </div>
          </div>

          {urls.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-zinc-500 py-8">
              Create links to see activity blocks
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {urls.slice(0, 12).map((u) => {
                const isHot = u.clicks >= 5;
                const isWarm = u.clicks > 0 && u.clicks < 5;
                return (
                  <Link
                    key={u.id}
                    to={`/analytics/${u.shortCode}`}
                    title={`/${u.shortCode} — ${u.clicks} clicks`}
                    className={`h-11 rounded-lg p-2 flex flex-col justify-between transition hover:scale-[1.02] ${
                      isHot
                        ? "bg-[#C6F668] text-black"
                        : isWarm
                        ? "bg-[#8B7EFF]/30 border border-[#8B7EFF]/50 text-white"
                        : "bg-zinc-900 bg-hatched border border-zinc-800 text-zinc-400"
                    }`}
                  >
                    <span className="text-[10px] font-semibold truncate">
                      /{u.shortCode}
                    </span>
                    <span className="text-[10px] font-bold">{u.clicks}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Links List */}
      <div className="bg-[#141416] border border-zinc-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            Your Shortened Links
          </h2>
          <span className="text-xs text-zinc-400">
            {filteredUrls.length} {filteredUrls.length === 1 ? "link" : "links"}
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-zinc-500 text-sm">
            Loading your links...
          </div>
        ) : filteredUrls.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-sm">
            No links match this filter.
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/80">
            {filteredUrls.map((url) => (
              <div
                key={url.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-900/50 transition"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <a
                      href={url.shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-[#8B7EFF] hover:underline flex items-center gap-1"
                    >
                      {url.shortUrl}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    {url.customAlias && (
                      <span className="px-2 py-0.5 text-[10px] rounded-full bg-[#C6F668]/15 text-[#C6F668] font-semibold">
                        Custom
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 truncate max-w-xl">
                    {url.originalUrl}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    {url.clicks} {url.clicks === 1 ? "click" : "clicks"} •{" "}
                    {new Date(url.createdAt).toLocaleDateString()}
                    {url.expiresAt &&
                      ` • Expires ${new Date(url.expiresAt).toLocaleDateString()}`}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleCopy(url.id, url.shortUrl)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#09090b] border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-white transition cursor-pointer"
                  >
                    {copiedId === url.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#C6F668]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>

                  <Link
                    to={`/analytics/${url.shortCode}`}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#8B7EFF]/15 text-[#8B7EFF] hover:bg-[#8B7EFF]/25 text-xs font-medium transition"
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    Analytics
                  </Link>

                  <button
                    onClick={() => handleDelete(url.id)}
                    className="p-2 rounded-full text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                    title="Delete URL"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
