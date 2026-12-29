/** Next.js calls this once when the server starts. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startSimulator } = await import("@/server/simulator");
    const { registerLiveSocket } = await import("@/server/live-socket");
    startSimulator();
    registerLiveSocket();
  }
}
