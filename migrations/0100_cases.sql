-- One family's case. `doc` holds the people, assets, gifts, costs and choices as JSON.
create table client_case (
  id text primary key,
  workspace_id text not null references organization(id) on delete cascade,
  name text not null,
  closed integer not null default 0,
  version integer not null default 1,
  doc text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
create index client_case_workspace on client_case (workspace_id, closed, created_at);

-- How a case looked before each change, so that any change can be undone.
create table case_before (
  id text primary key,
  workspace_id text not null references organization(id) on delete cascade,
  case_id text not null references client_case(id) on delete cascade,
  number integer not null,
  doc text not null,
  what text not null,
  user_name text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
create index case_before_case on case_before (case_id, number);

-- A state figure the firm typed in itself, with where it read it.
create table own_figure (
  id text primary key,
  workspace_id text not null references organization(id) on delete cascade,
  state text not null,
  kind text not null,
  value real not null,
  from_day text not null,
  to_day text not null,
  source text not null,
  user_name text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
create index own_figure_workspace on own_figure (workspace_id, created_at);
