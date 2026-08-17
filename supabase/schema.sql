-- MrRandom: Supabase schema (idempotent - safe to re-run)
-- Run the whole file in the Supabase SQL editor (Dashboard -> SQL -> New query).

-- TOPICS --------------------------------------------------------------------
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  genre text not null,
  title text not null,
  created_at timestamptz not null default now()
);

create index if not exists topics_genre_idx on public.topics (genre);
create unique index if not exists topics_genre_title_idx on public.topics (genre, title);

alter table public.topics enable row level security;

drop policy if exists "Topics readable by everyone" on public.topics;
create policy "Topics readable by everyone"
  on public.topics for select
  using (true);

drop policy if exists "Authenticated users can add topics" on public.topics;
create policy "Authenticated users can add topics"
  on public.topics for insert
  with check (auth.role() = 'authenticated');

-- TOPIC HISTORY (draws + favorites + notes) ----------------------------------
create table if not exists public.topic_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  genre text not null,
  date date not null,
  time text not null,
  is_favorite boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists topic_history_user_idx
  on public.topic_history (user_id, date desc, time desc);
create index if not exists topic_history_fav_idx
  on public.topic_history (user_id) where is_favorite = true;

alter table public.topic_history enable row level security;

drop policy if exists "Users read own topic history" on public.topic_history;
create policy "Users read own topic history"
  on public.topic_history for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own topic history" on public.topic_history;
create policy "Users insert own topic history"
  on public.topic_history for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own topic history" on public.topic_history;
create policy "Users update own topic history"
  on public.topic_history for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own topic history" on public.topic_history;
create policy "Users delete own topic history"
  on public.topic_history for delete
  using (auth.uid() = user_id);

-- COMPLETED DAYS (streak) ----------------------------------------------------
create table if not exists public.completed_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

alter table public.completed_days enable row level security;

drop policy if exists "Users read own completed days" on public.completed_days;
create policy "Users read own completed days"
  on public.completed_days for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own completed days" on public.completed_days;
create policy "Users insert own completed days"
  on public.completed_days for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own completed days" on public.completed_days;
create policy "Users update own completed days"
  on public.completed_days for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own completed days" on public.completed_days;
create policy "Users delete own completed days"
  on public.completed_days for delete
  using (auth.uid() = user_id);

-- SEED TOPICS (generated from src/topics.js, skips existing rows)
insert into public.topics (genre, title) values
  ('psychology', 'Why we remember embarrassing moments more than happy ones'),
  ('psychology', 'The bystander effect and why crowds don''t help'),
  ('psychology', 'Why habits are so hard to break'),
  ('psychology', 'The psychology of procrastination'),
  ('psychology', 'How childhood attachment styles shape adult relationships'),
  ('psychology', 'Why we fall for optical illusions'),
  ('psychology', 'The Dunning-Kruger effect'),
  ('psychology', 'Why groupthink leads smart people to bad decisions'),
  ('psychology', 'The psychology behind why we lie to ourselves'),
  ('psychology', 'Why nostalgia feels so powerful'),
  ('psychology', 'The placebo effect and belief'),
  ('psychology', 'Why first impressions are so hard to change'),
  ('psychology', 'The science of motivation and willpower'),
  ('psychology', 'Why we''re drawn to conspiracy theories'),
  ('psychology', 'The psychology of color and mood'),
  ('psychology', 'Why multitasking doesn''t actually work'),
  ('psychology', 'The bystander effect in the digital age'),
  ('psychology', 'Why we fear public speaking more than death'),
  ('philosophy', 'The Ship of Theseus and what makes you ''you'''),
  ('philosophy', 'Is morality discovered or invented?'),
  ('philosophy', 'The Trolley Problem and why it still matters'),
  ('philosophy', 'Nietzsche''s idea of eternal recurrence'),
  ('philosophy', 'Descartes'' ''I think therefore I am'' and its limits'),
  ('philosophy', 'Camus and the absurd: why keep going if nothing matters'),
  ('philosophy', 'Is free will an illusion?'),
  ('philosophy', 'The Experience Machine: would you plug in?'),
  ('philosophy', 'Plato''s Allegory of the Cave in the age of algorithms'),
  ('philosophy', 'Is it ever right to lie?'),
  ('philosophy', 'Utilitarianism vs. deontology in a real dilemma'),
  ('philosophy', 'The Stoic idea of controlling only what you can control'),
  ('philosophy', 'Simulation theory as modern metaphysics'),
  ('philosophy', 'Existentialism: we are ''condemned to be free'''),
  ('philosophy', 'The problem of evil'),
  ('philosophy', 'Personal identity over time'),
  ('philosophy', 'The Sorites Paradox: when does a heap stop being a heap'),
  ('philosophy', 'Kant''s Categorical Imperative, explained through a lie'),
  ('mathematics', 'Why 0.999... actually equals 1'),
  ('mathematics', 'The Monty Hall problem'),
  ('mathematics', 'Gödel''s incompleteness theorems'),
  ('mathematics', 'The Fibonacci sequence in nature'),
  ('mathematics', 'Why prime numbers never stop'),
  ('mathematics', 'The Banach-Tarski paradox'),
  ('mathematics', 'Are all infinities equal?'),
  ('mathematics', 'The birthday paradox'),
  ('mathematics', 'Fractals and self-similarity'),
  ('mathematics', 'The story of Fermat''s Last Theorem'),
  ('mathematics', 'Why pi is irrational'),
  ('mathematics', 'Game theory and the prisoner''s dilemma'),
  ('mathematics', 'The Collatz conjecture'),
  ('mathematics', 'The mathematics of fair division'),
  ('mathematics', 'Chaos theory and the butterfly effect'),
  ('mathematics', 'The four color theorem'),
  ('mathematics', 'Why zero was a revolutionary invention'),
  ('physics', 'What actually happens inside a black hole'),
  ('physics', 'Quantum entanglement, explained'),
  ('physics', 'Why time slows down near light speed'),
  ('physics', 'The double-slit experiment'),
  ('physics', 'Why the universe is expanding faster than expected'),
  ('physics', 'Schrödinger''s cat and quantum superposition'),
  ('physics', 'The physics of why the sky is blue'),
  ('physics', 'Entropy and the arrow of time'),
  ('physics', 'String theory, explained simply'),
  ('physics', 'Why nothing can go faster than light'),
  ('physics', 'The Higgs boson and why it matters'),
  ('physics', 'Dark matter: what we don''t know'),
  ('physics', 'The black hole information paradox'),
  ('physics', 'Why gravity bends light'),
  ('physics', 'Superconductivity and zero resistance'),
  ('physics', 'The physics behind nuclear fusion'),
  ('physics', 'Why quantum computers are different from normal computers'),
  ('people', 'Marie Curie''s refusal to patent radium'),
  ('people', 'Alan Turing and the machine that helped end a war'),
  ('people', 'Ada Lovelace, writing the first algorithm'),
  ('people', 'Nikola Tesla''s rivalry with Edison'),
  ('people', 'Katherine Johnson''s calculations that got astronauts home'),
  ('people', 'Viktor Frankl finding meaning inside a concentration camp'),
  ('people', 'Feynman''s rule: if you can''t explain it simply, you don''t understand it'),
  ('people', 'Rosalind Franklin and the photograph that revealed DNA''s structure'),
  ('people', 'Charles Darwin''s 20-year delay in publishing his biggest idea'),
  ('people', 'Srinivasa Ramanujan, the self-taught mathematical genius'),
  ('people', 'Jane Goodall redefining what makes us human'),
  ('people', 'Stephen Hawking''s race against his own diagnosis'),
  ('people', 'Grace Hopper and the invention of the compiler'),
  ('people', 'Leonardo da Vinci as both artist and anatomist'),
  ('people', 'Malala Yousafzai and the price of insisting on education'),
  ('people', 'Carl Sagan and the Pale Blue Dot'),
  ('people', 'Oppenheimer''s regret after Trinity'),
  ('biology', 'Why some animals feel no pain the way we do'),
  ('biology', 'CRISPR and the ethics of gene editing'),
  ('biology', 'How axolotls regenerate entire limbs'),
  ('biology', 'Species that are still rapidly evolving'),
  ('biology', 'The gut microbiome and its effect on mood'),
  ('biology', 'How octopuses camouflage instantly'),
  ('biology', 'Why bees are dying and why it matters'),
  ('biology', 'The biology of hibernation'),
  ('biology', 'How cancer cells evade the immune system'),
  ('biology', 'Why some trees live for thousands of years'),
  ('biology', 'The science of venom and antivenom'),
  ('biology', 'How bioluminescence works'),
  ('biology', 'Why humans are the only species with chins')
  on conflict (genre, title) do nothing;
insert into public.topics (genre, title) values
  ('biology', 'The frontier of aging-reversal research'),
  ('biology', 'How photosynthesis powers almost all life on Earth'),
  ('biology', 'Animals that can regrow entire limbs'),
  ('history', 'The single naval decision that changed WWII''s Pacific theater'),
  ('history', 'The fall of the Roman Empire'),
  ('history', 'How the printing press changed the world'),
  ('history', 'The Silk Road and the origins of global trade'),
  ('history', 'The Cuban Missile Crisis, minute by minute'),
  ('history', 'How the Black Death reshaped Europe'),
  ('history', 'The Partition of India'),
  ('history', 'The Space Race and Cold War rivalry'),
  ('history', 'The rise and fall of the Ottoman Empire'),
  ('history', 'The French Revolution''s turning points'),
  ('history', 'How the internet was originally built'),
  ('history', 'The Berlin Wall''s rise and fall'),
  ('history', 'Ancient Rome''s engineering secrets'),
  ('history', 'The history of the number zero across civilizations'),
  ('history', 'How the Industrial Revolution changed daily life'),
  ('history', 'The Mongol Empire''s unlikely rise'),
  ('technology', 'How large language models actually work'),
  ('technology', 'The history of the internet'),
  ('technology', 'Why encryption keeps your data safe'),
  ('technology', 'How self-driving cars ''see'' the road'),
  ('technology', 'The ethics of facial recognition'),
  ('technology', 'How your phone camera ''fixes'' photos before you see them'),
  ('technology', 'What quantum computing actually changes'),
  ('technology', 'The story of the first computer virus'),
  ('technology', 'How GPS actually works'),
  ('technology', 'Why AI models sometimes ''hallucinate'''),
  ('technology', 'The story of the first personal computer'),
  ('technology', 'How blockchain actually works'),
  ('technology', 'The ethics of deepfakes'),
  ('technology', 'Why Moore''s Law is slowing down'),
  ('technology', 'How neural networks are inspired by the brain'),
  ('technology', 'The history of video game consoles'),
  ('economics', 'Why raising prices sometimes increases demand'),
  ('economics', 'Behavioral economics and irrational choices'),
  ('economics', 'What actually causes inflation'),
  ('economics', 'Why the stock market isn''t the economy'),
  ('economics', 'The economics of scarcity'),
  ('economics', 'Game theory in everyday negotiations'),
  ('economics', 'Why minimum wage debates are so complicated'),
  ('economics', 'How cryptocurrencies challenge traditional money'),
  ('economics', 'The economics of ''free'' apps'),
  ('economics', 'Why recessions happen'),
  ('economics', 'The tragedy of the commons'),
  ('economics', 'How global supply chains actually work'),
  ('economics', 'Why some countries stay poor'),
  ('economics', 'The psychology of spending vs. saving'),
  ('economics', 'What GDP doesn''t tell you'),
  ('economics', 'The economics of black markets'),
  ('astronomy', 'Why we''ve never actually seen a black hole directly'),
  ('astronomy', 'The search for exoplanets'),
  ('astronomy', 'What would happen if the sun disappeared'),
  ('astronomy', 'The Fermi Paradox: where is everybody?'),
  ('astronomy', 'How rockets actually escape gravity'),
  ('astronomy', 'What the James Webb telescope has discovered'),
  ('astronomy', 'Why Mars is the next frontier'),
  ('astronomy', 'The life cycle of a star'),
  ('astronomy', 'What''s inside Jupiter''s Great Red Spot'),
  ('astronomy', 'The mystery of dark matter and dark energy'),
  ('astronomy', 'How astronauts survive in space'),
  ('astronomy', 'The history of the Space Race'),
  ('astronomy', 'Could we actually terraform Mars'),
  ('astronomy', 'What a day on Venus is actually like'),
  ('astronomy', 'The search for alien life (SETI)'),
  ('astronomy', 'How galaxies collide'),
  ('neuroscience', 'What''s happening in your brain during a dream'),
  ('neuroscience', 'Why we forget most of our dreams'),
  ('neuroscience', 'How memories are formed and stored'),
  ('neuroscience', 'The neuroscience of addiction'),
  ('neuroscience', 'Why the brain rewires itself after injury'),
  ('neuroscience', 'What consciousness actually is, as far as we know'),
  ('neuroscience', 'The neuroscience of déjà vu'),
  ('neuroscience', 'Why you can''t tickle yourself'),
  ('neuroscience', 'How anesthesia actually turns off consciousness'),
  ('neuroscience', 'The split-brain experiments'),
  ('neuroscience', 'How the brain interprets pain'),
  ('neuroscience', 'How language is processed in the brain'),
  ('neuroscience', 'Fear and the amygdala'),
  ('neuroscience', 'Why some people never forget a face'),
  ('neuroscience', 'What happens in the brain during meditation'),
  ('neuroscience', 'The mystery of phantom limb sensations')
  on conflict (genre, title) do nothing;
