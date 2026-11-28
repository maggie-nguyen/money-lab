-- Certificates were left in the database when courses were retired (20260825121732_pillars_only_cleanup).
DROP TABLE "certificate";

-- DropForeignKey
ALTER TABLE "email_token" DROP CONSTRAINT "email_token_userId_fkey";

-- DropForeignKey
ALTER TABLE "daily_quest" DROP CONSTRAINT "daily_quest_userId_fkey";

-- DropTable
DROP TABLE "email_token";

-- DropTable
DROP TABLE "daily_quest";

-- DropEnum
DROP TYPE "CertStatus";

-- DropEnum
DROP TYPE "EmailTokenPurpose";

