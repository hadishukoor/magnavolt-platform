using System.ComponentModel.DataAnnotations;

namespace Magnavolt.Application.ServiceRequests;

public record CompleteServiceRequestDto(
    [Required(ErrorMessage = "Completion work notes are required.")]
    string CompletionNotes,

    string? OverrideReason = null
);
