import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Sparkles, Flame, ChevronRight } from "lucide-react";
import { Logo } from "@/components/Logo";
import heroImage from "@/assets/welcome-hero-violet.jpg";

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ background: "hsl(260 30% 4%)" }}>
      {/* Hero image — fills 70% of screen */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Two people connecting under neon violet lights"
          className="h-full w-full object-cover"
          width={1024}
          height={1536}
        />
        {/* Strong bottom gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, hsla(265, 40%, 4%, 0.35) 35%, hsla(260, 40%, 3%, 0.92) 70%, hsl(260 30% 4%) 100%)",
          }}
        />
      </div>

      {/* Ambient violet aura blobs */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.55 }}
        transition={{ duration: 2 }}
        className="absolute top-[55%] -left-20 w-72 h-72 rounded-full blur-[100px] z-0"
        style={{ background: "hsl(320 85% 55% / 0.55)" }}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.45 }}
        transition={{ duration: 2, delay: 0.3 }}
        className="absolute bottom-0 -right-16 w-80 h-80 rounded-full blur-[120px] z-0"
        style={{ background: "hsl(275 80% 55% / 0.5)" }}
      />

      {/* Foreground */}
      <div className="relative z-10 flex flex-col min-h-screen" style={{ minHeight: "100dvh" }}>
        {/* Top logo */}
        <motion.header
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center"
          style={{ paddingTop: "calc(env(safe-area-inset-top) + 18px)" }}
        >
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-full"
            style={{
              background: "hsla(0, 0%, 100%, 0.06)",
              backdropFilter: "blur(20px) saturate(180%)",
              border: "1px solid hsla(0, 0%, 100%, 0.08)",
            }}
          >
            <Flame className="h-4 w-4 text-primary" strokeWidth={2.4} />
            <Logo size="sm" />
          </div>
        </motion.header>

        {/* Bottom content block */}
        <div className="flex-1 flex flex-col justify-end px-7 pb-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.6 }}
            className="mb-9"
          >
            {/* Eyebrow tag */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-5"
              style={{
                background: "hsla(0, 0%, 100%, 0.07)",
                border: "1px solid hsla(0, 0%, 100%, 0.12)",
                backdropFilter: "blur(16px)",
              }}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-75 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              <span className="text-[11px] font-semibold tracking-wider uppercase text-white/85">
                10M+ Adults Online
              </span>
            </motion.div>

            {/* Big headline */}
            <h1 className="text-[44px] leading-[1.02] font-bold text-white tracking-tight mb-4">
              Find your{" "}
              <span
                className="inline-block"
                style={{
                  background: "var(--gradient-primary)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                spark
              </span>
              <br />
              tonight.
            </h1>

            <p className="text-[15px] text-white/65 leading-relaxed max-w-[320px]">
              Real connections. Bold matches. Earn while you meet — anywhere in the world.
            </p>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="space-y-3"
          >
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/signup")}
              className="w-full h-[58px] rounded-full flex items-center justify-center gap-2 text-[16px] font-bold text-white relative overflow-hidden"
              style={{
                background: "var(--gradient-primary)",
                boxShadow:
                  "0 12px 32px hsl(var(--primary) / 0.45), 0 0 0 1px hsl(var(--primary) / 0.25)",
              }}
            >
              <Sparkles className="h-[18px] w-[18px]" strokeWidth={2.4} />
              Create account
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/login")}
              className="w-full h-[58px] rounded-full flex items-center justify-center gap-2 text-[15px] font-semibold text-white"
              style={{
                background: "hsla(0, 0%, 100%, 0.06)",
                border: "1px solid hsla(0, 0%, 100%, 0.14)",
                backdropFilter: "blur(20px)",
              }}
            >
              I already have an account
              <ChevronRight className="h-4 w-4 text-white/60" strokeWidth={2.2} />
            </motion.button>
          </motion.div>

          {/* Terms */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.85 }}
            className="text-center text-[11px] text-white/40 mt-6 leading-relaxed px-4"
          >
            By continuing you confirm you are 18+ and agree to our{" "}
            <span
              onClick={() => navigate("/terms")}
              className="text-white/60 underline cursor-pointer"
            >
              Terms
            </span>{" "}
            &{" "}
            <span
              onClick={() => navigate("/privacy")}
              className="text-white/60 underline cursor-pointer"
            >
              Privacy
            </span>
          </motion.p>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
