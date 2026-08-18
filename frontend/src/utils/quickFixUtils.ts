export function isQuickFixJob(item: {
  serviceType?: string | number;
  serviceRequestType?: string | number;
  invoiceType?: string | number;
  problemDescription?: string;
  scopeSummary?: string;
}): boolean {
  if (!item) return false;
  if (
    item.serviceType === 2 ||
    item.serviceType === 'QuickFix' ||
    String(item.serviceType).toLowerCase() === 'quickfix'
  ) {
    return true;
  }
  if (
    item.serviceRequestType === 2 ||
    item.serviceRequestType === 'QuickFix' ||
    String(item.serviceRequestType).toLowerCase() === 'quickfix'
  ) {
    return true;
  }
  if (
    item.invoiceType === 2 ||
    item.invoiceType === 'QuickFix' ||
    String(item.invoiceType).toLowerCase() === 'quickfix'
  ) {
    return true;
  }
  if (item.problemDescription && item.problemDescription.includes('[QUICK FIX]')) {
    return true;
  }
  if (item.scopeSummary && item.scopeSummary.includes('[QUICK FIX]')) {
    return true;
  }
  return false;
}
