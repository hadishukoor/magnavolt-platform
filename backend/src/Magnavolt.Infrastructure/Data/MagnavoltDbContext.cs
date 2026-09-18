using Microsoft.EntityFrameworkCore;
using Magnavolt.Core.Entities;

namespace Magnavolt.Infrastructure.Data;

public class MagnavoltDbContext : DbContext
{
    public MagnavoltDbContext(DbContextOptions<MagnavoltDbContext> options)
        : base(options)
    {
    }

    public DbSet<Company> Companies => Set<Company>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<CustomerLocation> CustomerLocations => Set<CustomerLocation>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Equipment> Equipment => Set<Equipment>();
    public DbSet<ServiceRequest> ServiceRequests => Set<ServiceRequest>();
    public DbSet<Quotation> Quotations => Set<Quotation>();
    public DbSet<QuotationItem> QuotationItems => Set<QuotationItem>();
    public DbSet<Invoice> Invoices => Set<Invoice>();
    public DbSet<InvoiceItem> InvoiceItems => Set<InvoiceItem>();
    public DbSet<EquipmentServiceHistory> EquipmentServiceHistories => Set<EquipmentServiceHistory>();
    public DbSet<Part> Parts => Set<Part>();
    public DbSet<StaffMember> StaffMembers => Set<StaffMember>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<SparePartsOrder> SparePartsOrders => Set<SparePartsOrder>();
    public DbSet<SparePartsOrderItem> SparePartsOrderItems => Set<SparePartsOrderItem>();
    public DbSet<SparePartsOrderPayment> SparePartsOrderPayments => Set<SparePartsOrderPayment>();
    public DbSet<ServiceRequestAttachment> ServiceRequestAttachments => Set<ServiceRequestAttachment>();
    public DbSet<InvoicePayment> InvoicePayments => Set<InvoicePayment>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<PushSubscriptionEntity> PushSubscriptions => Set<PushSubscriptionEntity>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<ServiceRequestPart> ServiceRequestParts => Set<ServiceRequestPart>();
    public DbSet<StockMovement> StockMovements => Set<StockMovement>();
    public DbSet<FinancialOpeningBalance> FinancialOpeningBalances => Set<FinancialOpeningBalance>();
    public DbSet<CreditNote> CreditNotes => Set<CreditNote>();
    public DbSet<CreditNoteItem> CreditNoteItems => Set<CreditNoteItem>();
    public DbSet<DebitNote> DebitNotes => Set<DebitNote>();
    public DbSet<DebitNoteItem> DebitNoteItems => Set<DebitNoteItem>();
    public DbSet<FinancialWriteOff> FinancialWriteOffs => Set<FinancialWriteOff>();
    public DbSet<CustomerAdvancePayment> CustomerAdvancePayments => Set<CustomerAdvancePayment>();
    public DbSet<PaymentAllocation> PaymentAllocations => Set<PaymentAllocation>();
    public DbSet<FinancialAdjustment> FinancialAdjustments => Set<FinancialAdjustment>();
    public DbSet<DocumentSequence> DocumentSequences => Set<DocumentSequence>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(MagnavoltDbContext).Assembly);

        // Seed Deterministic Baseline Initial Data
        modelBuilder.SeedInitialData();
    }
}
