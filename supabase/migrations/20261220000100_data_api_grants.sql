-- Give Vigos the same access on projects with or without automatic table grants.
-- Row-level policies restrict the rows each role can read or change.
grant select on public.businesses, public.services, public.working_hours, public.appointments
  to anon, authenticated;
grant insert, update, delete on public.businesses, public.services, public.working_hours
  to authenticated;
