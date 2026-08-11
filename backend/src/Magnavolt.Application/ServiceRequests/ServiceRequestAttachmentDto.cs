namespace Magnavolt.Application.ServiceRequests;

public record ServiceRequestAttachmentDto(
    long Id,
    string OriginalFileName,
    string ContentType,
    long FileSize,
    DateTime CreatedAt
);
