from fastapi import HTTPException, status

class AppException(HTTPException):
    """Base exception class for application-specific exceptions."""
    def __init__(self, status_code: int, detail: str):
        super().__init__(status_code=status_code, detail=detail)
        self.status_code = status_code
        self.detail = detail

class CredentialsException(AppException):
    """Exception for authentication failures."""
    def __init__(self, detail: str = "Could not validate credentials"):
        super().__init__(status_code=status.HTTP_401_UNAUTHORIZED, detail=detail)

class PermissionDeniedException(AppException):
    """Exception for authorization failures."""
    def __init__(self, detail: str = "Not enough permissions"):
        super().__init__(status_code=status.HTTP_403_FORBIDDEN, detail=detail)

class NotFoundException(AppException):
    """Exception for resource not found."""
    def __init__(self, detail: str = "Resource not found"):
        super().__init__(status_code=status.HTTP_404_NOT_FOUND, detail=detail)

class ValidationException(AppException):
    """Exception for validation errors."""
    def __init__(self, detail: str = "Validation error"):
        super().__init__(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=detail)

class RUCValidationException(ValidationException):
    """Exception for RUC validation errors."""
    def __init__(self, detail: str = "RUC validation failed"):
        super().__init__(detail=detail)
