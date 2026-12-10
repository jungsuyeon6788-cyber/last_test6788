# AGENTS.md

## Supabase 테이블 생성 및 접근 규칙

앞으로 Supabase 데이터베이스에 새 테이블을 생성하거나 테이블 접근 마이그레이션/SQL을 작성할 때는 아래 규칙을 항상 적용합니다.

1. **명시적인 Role GRANT 포함**
   - `anon` 및 `authenticated` 역할(Role)이 PostgREST API를 통해 테이블에 접근할 수 있도록 명시적인 `GRANT` SQL 문(`SELECT`, `INSERT`, `UPDATE`, `DELETE` 등 필요한 권한)을 반드시 포함합니다.

2. **RLS 활성화 및 `authenticated` 전용 Policy 작성**
   - 테이블에 대해 `ROW LEVEL SECURITY`(RLS)를 반드시 활성화합니다.
   - 별도의 명시적 요구사항이 없는 한, 인증된 유저(`authenticated`)만 읽고 쓸 수 있도록 RLS Policy를 함께 작성합니다.

### 기본 SQL 템플릿 예시

```sql
-- 1. 테이블 생성
create table if not exists public.example_table (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);

-- 2. PostgREST 접근 권한(GRANT) 부여
grant select, insert, update, delete on table public.example_table to anon, authenticated;

-- 3. RLS 활성화
alter table public.example_table enable row level security;

-- 4. 인증된 유저(authenticated) 전용 읽기/쓰기 Policy
create policy "Authenticated users can select example_table"
  on public.example_table
  for select
  to authenticated
  using (true);

create policy "Authenticated users can insert example_table"
  on public.example_table
  for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update example_table"
  on public.example_table
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete example_table"
  on public.example_table
  for delete
  to authenticated
  using (true);
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
