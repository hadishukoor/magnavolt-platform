namespace Magnavolt.Core.Enums;

public enum FinancialTransactionType
{
    OpeningBalance = 1,
    Invoice = 2,
    Payment = 3,
    CreditNote = 4,
    DebitNote = 5,
    AdvancePayment = 6,
    PaymentAllocation = 7,
    WriteOff = 8,
    Adjustment = 9
}

public enum CreditNoteStatus
{
    Draft = 1,
    Approved = 2,
    Applied = 3,
    Void = 4
}

public enum DebitNoteStatus
{
    Draft = 1,
    Issued = 2,
    Paid = 3,
    Void = 4
}

public enum FinancialAdjustmentType
{
    Debit = 1,
    Credit = 2
}
