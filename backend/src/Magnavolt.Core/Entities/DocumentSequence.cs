using System;

namespace Magnavolt.Core.Entities;

public class DocumentSequence
{
    public long Id { get; set; }
    public string SequenceType { get; set; } = string.Empty; // "Quotation", "Invoice", "ServiceRequest", "SparePartsOrder", "QuickFix"
    public int Year { get; set; }
    public long LastNumber { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
