ALTER TABLE "games"
ADD COLUMN "weighted_score" DECIMAL GENERATED ALWAYS AS (
  CASE
    WHEN "totalRatingCount" IS NULL OR "totalRating" IS NULL THEN 0
    WHEN "totalRatingCount" = 0 OR "totalRating" = 0 THEN 0
    WHEN "totalRatingCount" < 100 THEN ("totalRating" / 200)
    ELSE ("totalRating" / 100)
  END
) STORED;

CREATE INDEX "idx_game_weighted_score" ON "games" ("weighted_score" DESC);
