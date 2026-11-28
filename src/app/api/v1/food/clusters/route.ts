import { z } from "zod";
import { withApi, parseQuery } from "@/server/http";
import { listFoodClusters } from "@/server/services/foodMapService";

const q = z.object({ locale: z.enum(["vi", "en"]).default("vi") });

export const GET = withApi({ auth: "optional", rateLimit: "read" }, async (ctx) => {
  const locale = parseQuery(ctx, q).locale ?? "vi";
  return { data: await listFoodClusters(locale) };
});
