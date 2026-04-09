import io
import tempfile

import boto3
from botocore.config import Config

from app.core.config import settings

MIME_TYPES = {
    "pdf": "application/pdf",
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "png": "image/png",
    "heic": "image/heic",
    "heif": "image/heif",
}


def get_s3_client():
    return boto3.client(
        "s3",
        endpoint_url=f"{'https' if settings.MINIO_USE_SSL else 'http'}://{settings.MINIO_ENDPOINT}",
        aws_access_key_id=settings.MINIO_ACCESS_KEY,
        aws_secret_access_key=settings.MINIO_SECRET_KEY,
        config=Config(signature_version="s3v4"),
        region_name="us-east-1",  # MinIO ignores this but boto3 requires a value
    )


def ensure_bucket_exists():
    s3 = get_s3_client()
    existing = [b["Name"] for b in s3.list_buckets().get("Buckets", [])]
    if settings.MINIO_BUCKET_NAME not in existing:
        s3.create_bucket(Bucket=settings.MINIO_BUCKET_NAME)


def upload_bytes(data: bytes, object_name: str) -> str:
    """Upload raw bytes to MinIO/S3. Returns the object key."""
    ext = object_name.rsplit(".", 1)[-1].lower()
    content_type = MIME_TYPES.get(ext, "application/octet-stream")
    s3 = get_s3_client()
    ensure_bucket_exists()
    s3.put_object(
        Bucket=settings.MINIO_BUCKET_NAME,
        Key=object_name,
        Body=io.BytesIO(data),
        ContentType=content_type,
    )
    return object_name


def download_to_temp(object_name: str) -> str:
    """Download an object to a temp file. Caller is responsible for deleting it."""
    ext = object_name.rsplit(".", 1)[-1].lower()
    s3 = get_s3_client()
    with tempfile.NamedTemporaryFile(suffix=f".{ext}", delete=False) as tmp:
        tmp_path = tmp.name
    s3.download_file(settings.MINIO_BUCKET_NAME, object_name, tmp_path)
    return tmp_path

def delete_object(object_name: str):
    """Remove an object from MinIO/S3."""
    s3 = get_s3_client()
    s3.delete_object(Bucket=settings.MINIO_BUCKET_NAME, Key=object_name)


def get_presigned_url(object_name: str, expires_seconds: int = 3600) -> str:
    """Return a presigned GET URL valid for `expires_seconds`.
    Signs with the internal endpoint, then replaces the host with the public one.
    """
    protocol = "https" if settings.MINIO_USE_SSL else "http"
    internal_endpoint = f"{protocol}://{settings.MINIO_ENDPOINT}"

    # Sign with internal endpoint so MinIO can validate the signature
    url = get_s3_client().generate_presigned_url(
        "get_object",
        Params={"Bucket": settings.MINIO_BUCKET_NAME, "Key": object_name},
        ExpiresIn=expires_seconds,
    )

    # Replace internal host with public endpoint for the browser
    if settings.MINIO_PUBLIC_ENDPOINT:
        url = url.replace(internal_endpoint, settings.MINIO_PUBLIC_ENDPOINT)

    return url
