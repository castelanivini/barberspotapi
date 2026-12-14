-- Numeração ISO: segunda-feira = 1, domingo = 7.
ALTER TABLE "accounts" ADD COLUMN "weekdays" INTEGER[] NOT NULL
  DEFAULT ARRAY[1, 2, 3, 4, 5, 6, 7],
  ADD CONSTRAINT "valid_weekdays" CHECK (
    cardinality("weekdays") BETWEEN 1 AND 7
    AND "weekdays" <@ ARRAY[1, 2, 3, 4, 5, 6, 7]
  );
