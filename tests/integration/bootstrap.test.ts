import { describe, expect, it } from "vitest";
import { getBootstrap } from "@/server/services/meService";
import { makeLearner } from "../factories";

const NOW = new Date("2026-08-14T10:00:00.000Z");
const clock = () => NOW;

describe("getBootstrap", () => {
  it("returns the learner, their stats and unseen badges", async () => {
    const learner = await makeLearner(clock);
    const boot = await getBootstrap(learner.user.id, clock);

    expect(boot.user.id).toBe(learner.user.id);
    expect(boot.stats.level).toBeGreaterThanOrEqual(1);
    expect(boot.unreadBadges).toEqual([]);
    expect(boot).not.toHaveProperty("dailyQuests");
  });
});
