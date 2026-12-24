-- A phone number or email, only when someone chose to leave one so we can confirm they took part.
-- Admins only, in its own download. Deleted with the rest when they delete what they shared.
alter table responses add column contact text check (char_length(contact) between 5 and 120);
