import { runDueSchedule } from "./routes/orchestrator";
import { logger } from "./lib/logger";

const CHECK_INTERVAL_MS = 15 * 60 * 1000;

export function startScheduler() {
  const tick = async () => {
    try {
      const ran = await runDueSchedule();
      if (ran) logger.info("Scheduled agent pipeline completed");
    } catch (err) {
      logger.error({ err }, "Scheduler tick failed");
    }
  };

  setInterval(tick, CHECK_INTERVAL_MS);
  setTimeout(tick, 10_000);
  logger.info({ intervalMinutes: CHECK_INTERVAL_MS / 60000 }, "Agent automation scheduler started");
}
