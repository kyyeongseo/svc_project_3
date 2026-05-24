-- listings 테이블
create table if not exists listings (
  id          uuid        default gen_random_uuid() primary key,
  title       text        not null,
  price       integer     not null,
  images      jsonb       default '[]',
  year        integer,
  mileage     integer,
  displacement integer,
  color       text,
  location    text,
  category    text,
  manufacturer text,
  model       text,
  inspected   boolean     default false,
  inspection  jsonb,
  accident    boolean     default false,
  maintenance text,
  options     jsonb       default '[]',
  description text,
  seller      jsonb,
  created_at  timestamptz default now(),
  views       integer     default 0,
  likes_count integer     default 0
);

-- likes 테이블
create table if not exists likes (
  id          uuid        default gen_random_uuid() primary key,
  listing_id  text        not null,
  user_key    text        not null,
  created_at  timestamptz default now(),
  unique (listing_id, user_key)
);

-- RLS 비활성화 (MVP — 필요 시 활성화)
alter table listings disable row level security;
alter table likes    disable row level security;
