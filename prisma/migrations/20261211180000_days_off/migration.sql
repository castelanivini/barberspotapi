CREATE TABLE "days_off" (
  "professionalId" integer NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  date date NOT NULL,
  PRIMARY KEY ("professionalId", date)
);

-- As duas operações disputam a mesma linha do profissional antes de validar a data.
CREATE FUNCTION check_day_off() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  local_day date;
BEGIN
  PERFORM id FROM accounts WHERE id = NEW."professionalId" FOR NO KEY UPDATE;
  IF TG_TABLE_NAME = 'days_off' THEN
    IF EXISTS (SELECT 1 FROM bookings WHERE "professionalId" = NEW."professionalId"
      AND ("startsAt" AT TIME ZONE 'America/Sao_Paulo')::date = NEW.date) THEN
      RAISE EXCEPTION 'DAY_HAS_BOOKINGS' USING ERRCODE = '23514';
    END IF;
  ELSE
    local_day := (NEW."startsAt" AT TIME ZONE 'America/Sao_Paulo')::date;
    IF EXISTS (SELECT 1 FROM days_off WHERE "professionalId" = NEW."professionalId" AND date = local_day) THEN
      RAISE EXCEPTION 'PROFESSIONAL_UNAVAILABLE' USING ERRCODE = '23514';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER check_day_off_before_booking BEFORE INSERT OR UPDATE OF "professionalId", "startsAt" ON bookings
FOR EACH ROW EXECUTE FUNCTION check_day_off();
CREATE TRIGGER check_bookings_before_day_off BEFORE INSERT OR UPDATE ON days_off
FOR EACH ROW EXECUTE FUNCTION check_day_off();
