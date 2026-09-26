import { DashboardActivityDto } from '../types/dashboard.types';
import { parseUtcDate, UAE_TIMEZONE } from './dateUtils';

export interface FormattedDashboardActivity {
  id: number;
  title: string;
  reference?: string;
  actor: string;
  role?: string;
  timestamp: string;
  category: 'Service Ticket' | 'Quotation' | 'Invoice' | 'Customer' | 'User' | 'Part Catalog' | 'Staff Roster' | 'System';
}

/**
 * Formats an ISO UTC timestamp into standard concise UAE display (e.g. "24 Sep · 08:46 PM")
 */
export function formatAuditTimestamp(dateStr?: string | null): string {
  const d = parseUtcDate(dateStr);
  if (!d) return 'Just now';

  const timeStr = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: UAE_TIMEZONE,
  }).format(d);

  const dateStrShort = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: UAE_TIMEZONE,
  }).format(d);

  return `${dateStrShort} · ${timeStr}`;
}

/**
 * Pure presentation transformer: Converts raw forensic audit log entries into concise,
 * executive-grade summary records prioritizing:
 * 1. WHAT HAPPENED (Action Title)
 * 2. WHO DID IT & REFERENCE (Secondary Metadata)
 * 3. WHEN IT HAPPENED (UAE Timestamp)
 *
 * Safely suppresses forensic session IDs, raw IP addresses, and redundant "By: ..." prefixes.
 */
export function formatDashboardActivity(act: DashboardActivityDto): FormattedDashboardActivity {
  const rawAction = (act.actionText || act.action || '').trim();
  const entity = (act.entityName || act.entityType || '').toLowerCase();
  const actor = (act.performedByUsername || act.performedBy || 'Admin').trim();
  const actorDisplay = actor.charAt(0).toUpperCase() + actor.slice(1);
  const role = act.performedByRole || undefined;

  let title = 'System Activity';
  let reference: string | undefined = undefined;
  let category: FormattedDashboardActivity['category'] = 'System';

  // 1. Authentication & Session Actions
  if (/signed in|logged in|login/i.test(rawAction)) {
    const userMatch = rawAction.match(/User\s*['"]([^'"]+)['"]/i);
    const targetUser = userMatch ? userMatch[1] : actorDisplay;
    const targetDisplay = targetUser.charAt(0).toUpperCase() + targetUser.slice(1);
    title = `${targetDisplay} signed in`;
    category = 'User';
  } else if (/signed out|logged out|logout/i.test(rawAction)) {
    const userMatch = rawAction.match(/User\s*['"]([^'"]+)['"]/i);
    const targetUser = userMatch ? userMatch[1] : actorDisplay;
    const targetDisplay = targetUser.charAt(0).toUpperCase() + targetUser.slice(1);
    title = `${targetDisplay} signed out`;
    category = 'User';
  } else if (/refreshed JWT|refresh token/i.test(rawAction)) {
    title = 'Session refreshed';
    category = 'User';
  } else if (/session revoked/i.test(rawAction)) {
    title = 'Session revoked';
    category = 'User';
  }
  // 2. QuickFix Services
  else if (entity === 'quickfix' || /quick\s*fix/i.test(rawAction)) {
    title = 'QuickFix completed';
    const invMatch = rawAction.match(/INV-\d{4}-\d{4}/i);
    const qfMatch = rawAction.match(/QF-\d{4}-\d{4}/i);
    reference = invMatch ? invMatch[0] : (qfMatch ? qfMatch[0] : undefined);
    category = 'Service Ticket';
  }
  // 3. Commercial Quotations (Checked before generic service request to avoid collision)
  else if (entity === 'quotation' || /quotation/i.test(rawAction)) {
    category = 'Quotation';
    const qMatch = rawAction.match(/QT-\d{4}-\d{4}/i) || rawAction.match(/Q-\d+/i);
    if (qMatch) reference = qMatch[0];

    if (/created|new quotation/i.test(rawAction)) {
      title = 'Quotation created';
    } else if (/approved/i.test(rawAction)) {
      title = 'Quotation approved';
    } else if (/sent/i.test(rawAction)) {
      title = 'Quotation sent';
    } else if (/rejected/i.test(rawAction)) {
      title = 'Quotation rejected';
    } else {
      title = 'Quotation updated';
    }
  }
  // 4. Commercial Invoices & Collections (Checked before generic service request)
  else if (entity === 'invoice' || /invoice|payment/i.test(rawAction)) {
    category = 'Invoice';
    const invMatch = rawAction.match(/INV-\d{4}-\d{4}/i);
    if (invMatch) reference = invMatch[0];

    if (/recorded payment|payment of/i.test(rawAction)) {
      title = 'Payment recorded';
      const aedMatch = rawAction.match(/AED\s*[\d,]+(\.\d{2})?/i);
      if (aedMatch) {
        reference = reference ? `${reference} · ${aedMatch[0]}` : aedMatch[0];
      }
    } else if (/created|generated/i.test(rawAction)) {
      title = 'Invoice created';
    } else if (/cancelled/i.test(rawAction)) {
      title = 'Invoice cancelled';
    } else {
      title = 'Invoice updated';
    }
  }
  // 5. Service Requests & Technical Job Cards
  else if (entity === 'servicerequest' || /service request|service ticket|job card/i.test(rawAction)) {
    category = 'Service Ticket';
    const refMatch = rawAction.match(/SR-\d{4}-\d{4}/i) || rawAction.match(/SR-\d+/i);
    if (refMatch) reference = refMatch[0];

    if (/created|new service request/i.test(rawAction)) {
      title = 'Service ticket created';
    } else if (/completed/i.test(rawAction)) {
      title = 'Service ticket completed';
    } else if (/cancelled/i.test(rawAction)) {
      title = 'Service ticket cancelled';
    } else if (/assigned/i.test(rawAction)) {
      title = 'Technician assigned';
    } else {
      title = 'Service ticket updated';
    }
  }
  // 6. Customer Directory
  else if (entity === 'customer' || /customer/i.test(rawAction)) {
    category = 'Customer';
    const nameMatch = rawAction.match(/customer\s+['"]([^'"]+)['"]/i) ||
                      rawAction.match(/for\s+['"]([^'"]+)['"]/i);
    if (nameMatch) reference = nameMatch[1];

    if (/permanently deleted/i.test(rawAction)) {
      title = 'Customer deleted';
    } else if (/inactive|soft-deleted|archived/i.test(rawAction)) {
      title = 'Customer archived';
    } else if (/created|registered/i.test(rawAction)) {
      title = 'Customer registered';
    } else {
      title = 'Customer updated';
    }
  }
  // 7. Commercial Accounts / Client Companies
  else if (entity === 'company' || entity === 'clientcompany' || /corporate|company/i.test(rawAction)) {
    category = 'Customer';
    const nameMatch = rawAction.match(/company\s+['"]([^'"]+)['"]/i);
    if (nameMatch) reference = nameMatch[1];

    if (/created|registered/i.test(rawAction)) {
      title = 'Corporate account registered';
    } else {
      title = 'Corporate account updated';
    }
  }
  // 8. Spare Parts Catalog & Inventory
  else if (entity === 'part' || /spare part|part sku|stock/i.test(rawAction)) {
    category = 'Part Catalog';
    const skuMatch = rawAction.match(/SKU\s*([A-Za-z0-9-_]+)/i) || rawAction.match(/part\s*([A-Za-z0-9-_]+)/i);
    if (skuMatch) reference = skuMatch[1];

    if (/created/i.test(rawAction)) {
      title = 'Spare part created';
    } else if (/stock/i.test(rawAction)) {
      title = 'Stock quantity updated';
    } else {
      title = 'Part catalog updated';
    }
  }
  // 9. Staff Members
  else if (entity === 'staff' || entity === 'staffmember' || /staff/i.test(rawAction)) {
    category = 'Staff Roster';
    if (/created/i.test(rawAction)) {
      title = 'Staff member added';
    } else {
      title = 'Staff member updated';
    }
  }
  // 10. Clean Safe Fallback (strips IP addresses and session IDs)
  else {
    title = rawAction
      .replace(/\s*from IP\s*['"][^'"]+['"]/gi, '')
      .replace(/\s*Session\s*['"][^'"]+['"]\s*(established\.?)?/gi, '')
      .replace(/User\s*['"][^'"]+['"]\s*\([^)]*\)\s*/gi, '')
      .trim();

    if (!title || title.length > 55) {
      title = title ? `${title.substring(0, 52)}...` : 'System action';
    }
    category = 'System';
  }

  return {
    id: act.id,
    title,
    reference,
    actor: actorDisplay,
    role,
    timestamp: formatAuditTimestamp(act.createdAt || act.timestamp),
    category,
  };
}
