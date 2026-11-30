"""Phiên bản dự án (V1): danh sách, chi tiết và tạo baseline thủ công."""
from datetime import datetime
from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.core.dependencies import CurrentUser, CurrentVerifiedUser
from app.core.exceptions import UnprocessableException
from app.services.versioning_service import VersioningServiceDep

router = APIRouter()


class BaselineCreate(BaseModel):
    label: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=5000)


class ProjectVersionResponse(BaseModel):
    id: int
    project_id: int
    version_number: int
    label: str
    description: str | None
    is_baseline: bool
    kind: str | None
    change_request_id: int | None
    created_by_id: int
    created_at: datetime
    schema_version: int | None
    counts: dict[str, int]
    # Chỉ có khi gọi chi tiết với include_snapshot=true.
    snapshot: dict | None = None


@router.get("/projects/{project_id}/versions", response_model=list[ProjectVersionResponse])
async def list_versions(project_id: int, service: VersioningServiceDep, current_user: CurrentUser):
    return await service.list_versions(project_id, current_user)


@router.get("/projects/{project_id}/versions/{version_id}", response_model=ProjectVersionResponse)
async def get_version(
    project_id: int,
    version_id: int,
    service: VersioningServiceDep,
    current_user: CurrentUser,
    include_snapshot: bool = False,
):
    return await service.get_version(
        project_id, version_id, current_user, include_snapshot=include_snapshot
    )


@router.post(
    "/projects/{project_id}/versions/baseline", response_model=ProjectVersionResponse, status_code=201
)
async def create_baseline(
    project_id: int, body: BaselineCreate, service: VersioningServiceDep, current_user: CurrentVerifiedUser
):
    return await service.create_baseline(
        project_id, current_user, label=body.label, description=body.description
    )


class FieldChange(BaseModel):
    field: str
    old: Any = None
    new: Any = None


class EntityDiff(BaseModel):
    # Mục added/removed: bản tóm tắt gọn (id, name; dependency kèm predecessor/successor);
    # mục changed thêm danh sách `changes`.
    added: list[dict[str, Any]]
    removed: list[dict[str, Any]]
    changed: list[dict[str, Any]]
    truncated: bool


class VersionDiffResponse(BaseModel):
    project_id: int
    base: ProjectVersionResponse
    target: ProjectVersionResponse | None
    target_is_current: bool
    entities: dict[str, EntityDiff]
    summary: dict[str, Any]
    truncated: bool


@router.get(
    "/projects/{project_id}/versions/{base_id}/diff/{target}", response_model=VersionDiffResponse
)
async def diff_versions(
    project_id: int, base_id: int, target: str, service: VersioningServiceDep, current_user: CurrentUser
):
    """So sánh phiên bản `base_id` với phiên bản `target` (số id) hoặc `current` (hiện trạng).

    Chỉ trả diff đã cắt gọn, không trả snapshot đầy đủ.
    """
    if target == "current":
        target_id = None
    elif target.isdigit():
        target_id = int(target)
    else:
        raise UnprocessableException("target must be a version id or 'current'")
    return await service.diff_versions(project_id, base_id, target_id, current_user)


class RestoreChange(BaseModel):
    entity: str
    id: int | tuple[int, int]
    field: str
    current: Any
    restored: Any


class RestoreSkip(BaseModel):
    entity: str
    id: int | tuple[int, int]
    reason: str


class RestorePreview(BaseModel):
    changes: list[RestoreChange]
    skipped: list[RestoreSkip]
    preview_token: str


class RestoreRequest(BaseModel):
    preview_token: str = Field(min_length=1, max_length=128)


class RestoreResponse(BaseModel):
    changes: list[RestoreChange]
    skipped: list[RestoreSkip]
    pre_restore_version_id: int


@router.post("/projects/{project_id}/versions/{version_id}/restore-preview", response_model=RestorePreview)
async def preview_restore(
    project_id: int, version_id: int, service: VersioningServiceDep, current_user: CurrentVerifiedUser
):
    """Xem trước các thay đổi khi khôi phục về `version_id` (chỉ PM), kèm `preview_token`."""
    return await service.controlled_restore(project_id, version_id, current_user)


@router.post("/projects/{project_id}/versions/{version_id}/restore", response_model=RestoreResponse)
async def restore(
    project_id: int, version_id: int, body: RestoreRequest,
    service: VersioningServiceDep, current_user: CurrentVerifiedUser
):
    """Áp dụng đúng bản xem trước; trả 409 `preview_outdated` nếu dữ liệu đã đổi hoặc token hết hạn."""
    return await service.controlled_restore(project_id, version_id, current_user, token=body.preview_token)
