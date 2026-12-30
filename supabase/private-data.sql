-- Ứng dụng dùng auth riêng, KHÔNG dùng Supabase Auth. Chạy sau mọi migration Alembic với quyền
-- chủ DB.
-- Role DB của ứng dụng phải là owner/BYPASSRLS; KHÔNG BAO GIỜ để lộ. Tắt Supabase Data API nếu
-- không dùng.
-- Phòng thủ nhiều lớp: cấm role anon và authenticated của Data API truy cập trực tiếp mọi bảng
-- ứng dụng.
do $$
declare t record; role_name text;
begin
  for t in select tablename from pg_tables where schemaname='public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
    execute format('revoke all on table public.%I from public', t.tablename);
    foreach role_name in array array['anon','authenticated'] loop
      if exists(select 1 from pg_roles where rolname=role_name) then
        execute format('revoke all on table public.%I from %I', t.tablename, role_name);
      end if;
    end loop;
  end loop;
end $$;

-- Tạo bucket trong Dashboard Storage với Public OFF; adapter kiểm tra cờ private trước khi dùng.
-- Không cần policy storage cho anon/authenticated: chỉ backend truy cập bằng service-role.
-- Không bao giờ chuyển bucket sang public để sửa lỗi 403. Phải tự sao chép object từ MinIO trước
-- khi đổi provider.
