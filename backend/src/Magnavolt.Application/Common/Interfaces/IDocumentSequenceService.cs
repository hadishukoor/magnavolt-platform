using System.Threading;
using System.Threading.Tasks;

namespace Magnavolt.Application.Common.Interfaces;

public interface IDocumentSequenceService
{
    Task<string> GetNextQuotationNumberAsync(int? year = null, CancellationToken cancellationToken = default);
    Task<string> GetNextCommercialQuotationNumberAsync(int? year = null, CancellationToken cancellationToken = default);
    Task<string> GetNextInvoiceNumberAsync(int? year = null, CancellationToken cancellationToken = default);
    Task<string> GetNextServiceRequestNumberAsync(int? year = null, CancellationToken cancellationToken = default);
    Task<string> GetNextSparePartsOrderNumberAsync(int? year = null, CancellationToken cancellationToken = default);
    Task<string> GetNextQuickFixNumberAsync(int? year = null, CancellationToken cancellationToken = default);
    Task<long> GetNextSequenceNumberAsync(string sequenceType, int year, CancellationToken cancellationToken = default);
}
