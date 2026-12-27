import type { CapacitorConfig } from "@capacitor/cli";

/** Die App-ID darf nie mehr geändert werden, sonst ist es für Android eine andere App. */
const config: CapacitorConfig = {
  appId: "io.github.mollv1.metamap",
  appName: "MetaMap",
  webDir: "dist",
  backgroundColor: "#0a4fa3",
  plugins: { SystemBars: { insetsHandling: "css" } },
};
export default config;
