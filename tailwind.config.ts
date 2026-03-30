import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        skyPop: "#54C6EB",
        mango: "#FFB84D",
        minty: "#63E6BE",
        berry: "#FF7A90",
        navyInk: "#23395B",
        cream: "#FFF8E7"
      },
      boxShadow: {
        bubble: "0 18px 45px rgba(35, 57, 91, 0.16)"
      },
      animation: {
        floaty: "floaty 3s ease-in-out infinite",
        pulseGlow: "pulseGlow 1.2s ease-in-out infinite alternate"
      },
      keyframes: {
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" }
        },
        pulseGlow: {
          from: { boxShadow: "0 0 0 rgba(255, 184, 77, 0.15)" },
          to: { boxShadow: "0 0 30px rgba(255, 184, 77, 0.45)" }
        }
      }
    }
  },
  plugins: []
};

export default config;
