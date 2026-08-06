namespace Magnavolt.Core.Entities;

public class Company
{
    public long Id { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string? TradeLicenseNumber { get; set; }
    public string? TrnNumber { get; set; }
    public string? Address { get; set; }
    public string City { get; set; } = "Dubai";
    public bool IsArchived { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public ICollection<Customer> Customers { get; set; } = new List<Customer>();
    public ICollection<Equipment> Equipment { get; set; } = new List<Equipment>();
}
