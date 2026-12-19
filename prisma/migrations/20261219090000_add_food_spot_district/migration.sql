-- AlterTable
ALTER TABLE "food_spot" ADD COLUMN     "district" TEXT NOT NULL DEFAULT '';

-- CreateIndex
CREATE INDEX "food_spot_clusterId_district_idx" ON "food_spot"("clusterId", "district");