-- Codium School — Parent Survey Responses table (Supabase / PostgreSQL)
create table if not exists public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  grade text not null,
  ai_usage text not null,
  interest_score smallint not null check (interest_score between 1 and 5),
  priorities text[] not null default '{}',
  format_fit text not null,
  tutor_interest text not null,
  budget text not null,
  concerns text,
  contact text
);

-- Enable Row Level Security (RLS)
alter table public.survey_responses enable row level security;

-- Allow anyone visiting the landing page to submit a response (INSERT only)
create policy "Allow public survey inserts"
  on public.survey_responses
  for insert
  to anon, authenticated
  with check (true);

-- Block public reads: only authenticated admins / Supabase dashboard can view responses
-- (No SELECT policy for anon role)
