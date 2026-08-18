using System.ComponentModel.DataAnnotations;

namespace Magnavolt.Application.ServiceRequests;

public record RecordDiagnosisDto(
    [Required(ErrorMessage = "Diagnostic findings are required.")]
    string DiagnosticFindings,

    [Required(ErrorMessage = "Recommended scope of work is required.")]
    string RecommendedScope,

    [Range(0.1, 1000.0, ErrorMessage = "Estimated labor hours must be between 0.1 and 1000 hours.")]
    decimal EstimatedLaborHours,

    string? OverrideReason = null
);
