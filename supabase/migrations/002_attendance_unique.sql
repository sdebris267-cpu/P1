-- Attendance is one row per (child, day). Required for
-- .upsert({ onConflict: 'child_id,date' }) from the teacher app.
alter table public.attendance_logs
  add constraint attendance_logs_child_date_unique unique (child_id, date);
