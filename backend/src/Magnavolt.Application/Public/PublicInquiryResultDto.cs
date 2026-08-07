namespace Magnavolt.Application.Public;

public class PublicInquiryResultDto
{
    public string ReferenceCode { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
