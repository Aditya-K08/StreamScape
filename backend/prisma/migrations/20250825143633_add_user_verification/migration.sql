-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "is_verified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "token_expiry" TIMESTAMP(3),
ADD COLUMN     "verification_token" TEXT;
