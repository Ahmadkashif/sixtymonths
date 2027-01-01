-- When a case was first finished: an attorney checked it, or somebody closed it.
-- The mark stays when the check is taken away or the case is opened again. Only an owner can delete a case that has it.
alter table client_case add column finished_at text;
create trigger client_case_added after insert on client_case when new.closed = 1 or json_extract(new.doc, '$.review') is not null begin
  update client_case set finished_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') where id = new.id and finished_at is null;
end;
create trigger client_case_finished after update of doc, closed on client_case when new.finished_at is null and (new.closed = 1 or json_extract(new.doc, '$.review') is not null) begin
  update client_case set finished_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') where id = new.id;
end;

-- A version that stays for the record: Undo does not go back to it, and it is never cleared away.
alter table case_before add column kept integer not null default 0;

-- cases from before this change, also when the check was taken away since
update client_case set finished_at = updated_at where closed = 1 or json_extract(doc, '$.review') is not null
  or id in (select case_id from case_before where json_extract(doc, '$.review') is not null);
