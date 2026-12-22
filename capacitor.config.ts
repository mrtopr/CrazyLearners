import type { CapacitorConfig } from "@capacitor/cli";

// The site is a server-rendered Next.js app (API routes, Supabase auth, DB
// backed pages), so the native shell loads the deployed site instead of a
// static bundle. Override the URL for staging builds with
// CAPACITOR_SERVER_URL=https://staging.example.com npm run cap:sync
const serverUrl = process.env.CAPACITOR_SERVER_URL || "https://crazy-learners.vercel.app";

const config: CapacitorConfig = {
  appId: "in.crazylearners.app",
  appName: "CrazyLearners",
  webDir: "capacitor-www",
  server: {
    url: serverUrl,
    cleartext: false,
    // Shown inside the app when the site cannot be reached.
    errorPath: "offline.html",
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#0B0F14",
  },
};

export default config;
