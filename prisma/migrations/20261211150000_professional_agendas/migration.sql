ALTER TYPE "Role" ADD VALUE 'professional';
CREATE TABLE "bookings" (
  "id" SERIAL PRIMARY KEY,
  "startsAt" TIMESTAMPTZ(3) NOT NULL,
  "professionalId" INTEGER NOT NULL REFERENCES "accounts"("id") ON DELETE CASCADE,
  "clientId" INTEGER NOT NULL REFERENCES "accounts"("id") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "bookings_professionalId_startsAt_key" ON "bookings"("professionalId", "startsAt");
