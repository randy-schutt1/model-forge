import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          base: "#070a14",
          surface: "#0d1224",
          card: "#121831",
          elevated: "#171e3a",
          hover: "#1c2547"
        },
        border: {
          subtle: "#1e2849",
          DEFAULT: "#27315a",
          strong: "#3a4577"
        },
        text: {
          primary: "#e8ecff",
          secondary: "#a6afd6",
          muted: "#6c759f",
          dim: "#4a5278"
        },
        brand: {
          violet: "#7c6cff",
          purple: "#9b6bff",
          indigo: "#6366f1",
          cyan: "#22d3ee",
          teal: "#06b6d4",
          glow: "#a78bfa"
        },
        status: {
          success: "#34d399",
          warning: "#fbbf24",
          danger: "#f87171",
          info: "#60a5fa"
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Inter", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      },
      boxShadow: {
        "glow-violet": "0 0 24px -4px rgba(124, 108, 255, 0.55)",
        "glow-cyan": "0 0 24px -4px rgba(34, 211, 238, 0.45)",
        card: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.6)"
      },
      backgroundImage: {
        "grid-soft":
          "linear-gradient(rgba(124,108,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(124,108,255,0.06) 1px, transparent 1px)",
        "violet-cyan": "linear-gradient(135deg, #7c6cff 0%, #22d3ee 100%)",
        "hero-radial":
          "radial-gradient(1200px 400px at 10% -10%, rgba(124,108,255,0.25), transparent 60%), radial-gradient(800px 300px at 110% 0%, rgba(34,211,238,0.18), transparent 60%)"
      },
      animation: {
        "pulse-glow": "pulseGlow 2.6s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite"
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" }
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        }
      }
    }
  },
  plugins: []
};

export default config;
