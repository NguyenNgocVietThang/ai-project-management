"""Làm sạch nội dung do người dùng nhập trước khi lưu."""
import re

# Scheme trông như link nhưng thực chất là thực thi mã khi được đặt vào href.
DANGEROUS_SCHEME = re.compile(r"(?i)\b(javascript|vbscript|data)\s*:")
# Ký tự điều khiển C0/C1 trừ tab và xuống dòng: chúng không hiển thị được, và
# được dùng để che giấu nội dung hoặc phá vỡ log.
CONTROL_CHARACTERS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]")


def sanitize_message(content: str) -> str:
    """Chuẩn hoá tin nhắn chat. Cố tình KHÔNG escape HTML: việc đó thuộc về nơi render."""
    cleaned = CONTROL_CHARACTERS.sub("", content or "")
    cleaned = DANGEROUS_SCHEME.sub("", cleaned)
    return cleaned.strip()
