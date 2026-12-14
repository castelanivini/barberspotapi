ALTER TABLE "accounts"
  ADD COLUMN "opensAt" VARCHAR(5),
  ADD COLUMN "closesAt" VARCHAR(5),
  ADD CONSTRAINT "professional_daily_hours" CHECK (
    ("opensAt" IS NULL AND "closesAt" IS NULL) OR
    (role = 'professional' AND "opensAt" IS NOT NULL AND "closesAt" IS NOT NULL AND
     "opensAt" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' AND
     "closesAt" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' AND "opensAt" < "closesAt")
  );
