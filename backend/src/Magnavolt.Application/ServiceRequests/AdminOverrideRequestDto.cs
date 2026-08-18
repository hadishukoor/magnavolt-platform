using System.ComponentModel.DataAnnotations;

namespace Magnavolt.Application.ServiceRequests;

public enum AdminOverrideAction
{
    OverrideCompletion = 1,
    CancelServiceRequest = 2,
    ForceWorkInProgress = 3,
    HoldServiceRequest = 4,
    RevertToAssigned = 5,
    UnassignAndReset = 6,
    RecordDiagnosis = 7
}

public sealed record AdminOverrideRequestDto(
    [Required] AdminOverrideAction Action,
    [Required] string OverrideReason,
    bool Confirmed,
    string? Notes = null,
    string? DiagnosticFindings = null,
    decimal? EstimatedLaborHours = null,
    string? RecommendedScope = null
);
