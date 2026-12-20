-- Apply the IST default to databases that already ran the initial migration.
-- Existing businesses keep their configured time zone and appointment instants.
alter table public.businesses
  alter column timezone set default 'Asia/Kolkata';
