-- The day a firm added its own figure, where that person was. Older ones keep the day that was shown until now.
alter table own_figure add column added_on text;
update own_figure set added_on = substr(created_at, 1, 10);
