-- Mantém os registros históricos e desativa as restrições da escala antiga.
DROP TRIGGER IF EXISTS check_day_off_before_booking ON bookings;
DROP TRIGGER IF EXISTS check_bookings_before_day_off ON days_off;
DROP FUNCTION IF EXISTS check_day_off();
