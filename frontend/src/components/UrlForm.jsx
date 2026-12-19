import { useState } from "react";
import { Link2, Sparkles, Copy, Check, ExternalLink } from "lucide-react";
import api from "../api/axios";

const UrlForm = ({ onSuccess }) => {
  const [originalUrl, setOriginalUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [expiresInDays, setExpiresInDays] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const payload = {
        originalUrl,
        ...(customAlias.trim() && { customAlias: customAlias.trim() }),
        ...(expiresInDays && { expiresInDays: Number(expiresInDays) }),
      };
      const { data } = await api.post("/api/urls/shorten", payload);
      setResult(data.data);
      setOriginalUrl("");
      setCustomAlias("");
      setExpiresInDays("");
      if (onSuccess) onSuccess(data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to shorten URL.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result?.shortUrl) return;
    navigator.clipboard.writeText(result.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#141416] rounded-2xl border border-zinc-800 p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
            Destination URL
          </label>
          <div className="relative">
            <Link2 className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              placeholder="https://example.com/very/long/url..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#09090b] border border-zinc-800 focus:border-[#8B7EFF] outline-none text-sm text-white placeholder:text-zinc-600 transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
              Custom Alias <span className="text-zinc-600">(optional)</span>
            </label>
            <input
              type="text"
              value={customAlias}
              onChange={(e) => setCustomAlias(e.target.value)}
              placeholder="e.g. my-portfolio"
              className="w-full px-4 py-2.5 rounded-xl bg-[#09090b] border border-zinc-800 focus:border-[#8B7EFF] outline-none text-sm text-white placeholder:text-zinc-600 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">
              Expires In Days <span className="text-zinc-600">(optional)</span>
            </label>
            <input
              type="number"
              min="1"
              value={expiresInDays}
              onChange={(e) => setExpiresInDays(e.target.value)}
              placeholder="e.g. 7"
              className="w-full px-4 py-2.5 rounded-xl bg-[#09090b] border border-zinc-800 focus:border-[#8B7EFF] outline-none text-sm text-white placeholder:text-zinc-600 transition"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#8B7EFF] hover:bg-[#7A6BFF] disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Shortening..." : "Shorten URL"}
        </button>
      </form>

      {result && (
        <div className="mt-5 p-4 rounded-xl bg-[#C6F668]/10 border border-[#C6F668]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#C6F668] uppercase tracking-wider">
              Short Link Ready
            </p>
            <a
              href={result.shortUrl}
              target="_blank"
              rel="noreferrer"
              className="text-white font-semibold hover:underline flex items-center gap-1.5 truncate text-sm mt-0.5"
            >
              {result.shortUrl}
              <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#C6F668]" />
            </a>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default UrlForm;
