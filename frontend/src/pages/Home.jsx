import { Link } from "react-router-dom";
import { BarChart3, ShieldCheck, Zap } from "lucide-react";
import UrlForm from "../components/UrlForm";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="text-center mb-10">
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#141416] border border-zinc-800 text-[#C6F668] text-xs font-semibold tracking-wide uppercase mb-4">
          Fast • Secure • Analytics-Ready
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
          Shorten Links.{" "}
          <span className="text-[#8B7EFF]">Track Every Click.</span>
        </h1>
        <p className="text-base text-zinc-400 max-w-2xl mx-auto">
          Create clean, shareable short URLs with custom aliases, expiration
          dates, and real-time click analytics.
        </p>
      </div>

      <UrlForm />

      {!user && (
        <p className="text-center text-xs text-zinc-500 mt-5">
          Want to manage your links and view analytics?{" "}
          <Link to="/register" className="text-[#8B7EFF] font-medium hover:underline">
            Create a free account
          </Link>
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-14">
        <div className="p-5 rounded-2xl bg-[#141416] border border-zinc-800">
          <Zap className="w-5 h-5 text-[#C6F668] mb-3" />
          <h3 className="text-sm font-semibold text-white mb-1">
            Instant Redirects
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Indexed Base62 short codes ensure millisecond lookups and 302
            redirection.
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-[#141416] border border-zinc-800">
          <BarChart3 className="w-5 h-5 text-[#8B7EFF] mb-3" />
          <h3 className="text-sm font-semibold text-white mb-1">
            Deep Analytics
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Powered by MongoDB Aggregation to track daily clicks, devices, and
            referrers.
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-[#141416] border border-zinc-800">
          <ShieldCheck className="w-5 h-5 text-[#C6F668] mb-3" />
          <h3 className="text-sm font-semibold text-white mb-1">
            Secure by Design
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            HttpOnly JWT cookies, URL safety validation, and IP rate limiting.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
