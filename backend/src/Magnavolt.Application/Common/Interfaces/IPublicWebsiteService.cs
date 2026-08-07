using Magnavolt.Application.Common.Models;
using Magnavolt.Application.Public;

namespace Magnavolt.Application.Common.Interfaces;

public interface IPublicWebsiteService
{
    Task<Result<IReadOnlyList<PartPublicDto>>> GetPublicPartsCatalogAsync(string? category, string? searchTerm, CancellationToken cancellationToken = default);
    Task<Result<PartPublicDto>> GetPublicPartByIdAsync(long id, CancellationToken cancellationToken = default);
    Task<Result<ServiceRequestStatusPublicDto>> TrackServiceRequestAsync(string referenceCode, CancellationToken cancellationToken = default);
    Task<Result<PublicInquiryResultDto>> SubmitPublicInquiryAsync(CreatePublicInquiryDto request, CancellationToken cancellationToken = default);
    Task<Result<CompanyPublicDto>> GetPublicCompanyInfoAsync(CancellationToken cancellationToken = default);
}
