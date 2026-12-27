# Design system (web)

Nguồn chuẩn: **CSS token** ([globals.css](../frontend/src/app/globals.css), `:root` và `:root.dark`) -> [tailwind.config.ts](../frontend/tailwind.config.ts) -> component ([common](../frontend/src/components/common), [ui](../frontend/src/components/ui)) -> màn hình. Phong cách Dusk. Tái sử dụng token và component trước khi thêm biến thể.

## Nguyên tắc

- Mỗi khu vực một hành động chính; hành động phụ dùng outline hoặc ghost.
- Trạng thái luôn có nhãn chữ, không chỉ dùng màu.
- Trang phẳng, phân cấp bằng chữ, khoảng cách, viền; không lồng card.
- Không thêm thư viện animation chỉ để trang trí.

## Token

- Màu ngữ nghĩa (bộ ba HSL, dùng `hsl(var(--primary))` hoặc `bg-primary/10`): `background`, `foreground`, `card`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `success`, `warning`, `info`, `border`, `input`, `ring` cùng các cặp `-foreground`, `-soft`. Không dùng màu Tailwind cố định trong component chung.
- Chữ: Be Vietnam Pro (`--font-sans`), JetBrains Mono (`--font-mono`). Thang: `text-display`, `h1`–`h4`, `lead`, `body`, `body-sm`, `caption`, `overline`. Nội dung dài `max-w-prose-ui`; không dùng overline cho đoạn quan trọng.
- Khoảng cách lưới 4px. Card `rounded-xl p-4 sm:p-6`; input và nút `rounded-lg`; bóng `shadow-xs|soft|soft-md|soft-lg`.
- Ảnh nền `--app-bg-image`: `frontend/public/backgrounds/dusk-dawn.webp` / `dusk-night.webp`; form và bảng đặt trên nền card. `prefers-reduced-transparency` dùng nền đặc.

## Component

| Component | Lưu ý |
|---|---|
| `Button` | variant `default, secondary, outline, ghost, destructive, link`; size `sm, md, lg, icon`; `fullWidth` mặc định **true** (đặt false trong toolbar); `isLoading` khóa nút và đặt `aria-busy`; nút chính trên điện thoại dùng md trở lên (44px) |
| `ButtonLink` | điều hướng; `fullWidth` mặc định false |
| `Card` | `interactive` chỉ thêm hover, không tạo semantics bàn phím |
| `Badge` | tone `neutral, primary, success, warning, danger, info` (là `danger`, không phải `destructive`) |
| `Select` | native, cao 44px; caller cung cấp label và thông báo lỗi |
| `Modal` | focus trap, trả focus, Escape, khóa cuộn |
| `TabNav` | điều hướng trang (`aria-current`), không phải tabpanel |
| `PageHeader`, `SectionHeader` | PageHeader mặc định `animate=false`, `compact=true` |
| `SegmentedControl` | nhóm nút `aria-pressed` |
| `LoadingState`, `Skeleton*`, `EmptyState`, `ErrorState` | dùng cho tải, rỗng, lỗi (`onRetry`) |
| `Reveal`, `RevealText`, `CountUp` | hiệu ứng CSS, tôn trọng reduced motion |
| `useBreadcrumbLabel` | đăng ký tên thực thể thay cho ID |

## Bố cục và responsive

- Trang: PageHeader -> bộ lọc -> tải/lỗi/rỗng hoặc nội dung. `space-y-8` giữa khu vực, `gap-4/6` giữa card.
- Bảng: Card `flush`, wrapper `overflow-x-auto`, `thead` nền `bg-muted/50`, ô `px-4 py-3`. Panel phụ: `lg:grid-cols-[minmax(0,1fr)_320px]`.
- Breakpoint mặc định Tailwind. Màn hẹp xếp một cột; bảng/Gantt cuộn trong khung riêng, trang không tràn ngang.
- Giữ nhập liệu khi lỗi, giải thích cách sửa. Chống ghi lặp do API đảm nhiệm, không dựa vào nút loading.
- CSS toàn cục đã giảm animation khi `prefers-reduced-motion`; chuyển động gọi từ JavaScript (`scrollIntoView` mượt) phải tự kiểm tra.

## Kiểm tra khi đổi giao diện

Sáng/tối/system; 320, 390, 768, 1440px; trạng thái focus, disabled, loading, empty, error; bàn phím (Tab, Escape, phục hồi focus); tương phản 4,5:1 (chữ lớn 3:1); zoom 200%; tiếng Việt và Anh. Chạy `npm run lint`, `type-check`, `test`, `build` trong `frontend/`.
