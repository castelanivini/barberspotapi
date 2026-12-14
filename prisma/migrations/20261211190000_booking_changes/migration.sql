CREATE TABLE booking_changes (
  id SERIAL PRIMARY KEY,
  "bookingId" INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  "previousStart" TIMESTAMPTZ(3) NOT NULL,
  "newStart" TIMESTAMPTZ(3) NOT NULL,
  "previousProfessional" TEXT NOT NULL,
  "newProfessional" TEXT NOT NULL,
  "read" BOOLEAN NOT NULL DEFAULT false
);
CREATE INDEX "booking_changes_bookingId_read_idx" ON booking_changes ("bookingId", "read");
