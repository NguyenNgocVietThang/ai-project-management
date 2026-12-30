-- Chạy một lần trong Supabase SQL editor SAU KHI API đã deploy và migrate.
-- Bật pg_cron / pg_net / Vault trong Dashboard Integrations trước.
-- Thêm secret vào Vault qua giao diện Dashboard (không bao giờ commit giá trị):
--     demo_backend_origin = https://YOUR-BACKEND.onrender.com
--     demo_cron_secret = trùng CRON_SECRET của backend
-- Lịch cron theo UTC: 08:00 Việt Nam = 01:00 UTC; 08:30 = 01:30 UTC.

create schema if not exists demo_ops;
revoke all on schema demo_ops from public;
create table if not exists demo_ops.cron_http_requests (
  requested_at timestamptz not null default now(),
  request_id bigint primary key
);
revoke all on demo_ops.cron_http_requests from public;

create or replace function demo_ops.enqueue_schedules_http()
returns void language plpgsql security definer
set search_path = pg_catalog
as $$
declare api_origin text; api_secret text; request bigint;
begin
  select decrypted_secret into api_origin from vault.decrypted_secrets where name='demo_backend_origin';
  select decrypted_secret into api_secret from vault.decrypted_secrets where name='demo_cron_secret';
  if api_origin is null or api_secret is null or length(api_secret)<32
     or api_origin !~ '^https://[a-zA-Z0-9-]+[.]onrender[.]com/?$' then
    raise exception 'Cron Vault configuration is missing or invalid';
  end if;
  request := net.http_post(
    url := rtrim(api_origin, '/') || '/api/v1/internal/jobs/schedules',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||api_secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 90000
  );
  insert into demo_ops.cron_http_requests(request_id) values(request);
  delete from demo_ops.cron_http_requests where requested_at < now()-interval '7 days';
end $$;
revoke all on function demo_ops.enqueue_schedules_http() from public;

-- Lần gọi đầu và hai lần retry cho cold start, không keepalive mỗi phút. Gọi HTTP trùng vẫn an
-- toàn: backend đặt khóa job theo ngày Việt Nam.
select cron.schedule('demo-reminders-0800', '0,2,5 1 * * *', 'select demo_ops.enqueue_schedules_http()');
select cron.schedule('demo-risk-0830', '30,32,35 1 * * *', 'select demo_ops.enqueue_schedules_http()');

-- pg_cron báo thành công nghĩa là đã xếp hàng HTTP, KHÔNG phải đã gửi thành công.
-- Kiểm tra status_code/timed_out/error_msg; không select nội dung phản hồi hay secret.
-- select r.requested_at, h.status_code, h.timed_out, h.error_msg
-- from demo_ops.cron_http_requests r left join net._http_response h on h.id=r.request_id
-- order by r.requested_at desc limit 20;
-- select jobid,status,start_time,end_time from cron.job_run_details order by start_time desc
-- limit 20;
-- Tắt: select cron.unschedule('demo-reminders-0800'); select cron.unschedule('demo-risk-0830');
