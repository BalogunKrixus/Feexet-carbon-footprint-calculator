-- The first name someone agreed to share, so Feexet can show who took part. Only admins can list or download it,
-- and never beside that person's answers.
alter table responses add column first_name text check (char_length(first_name) between 1 and 40);
