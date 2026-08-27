export interface ParsedJobInfo {
  reportedIssue: string;
  equipmentType?: string;
  serviceType?: string;
  priority?: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  location?: string;
  rawDescription: string;
  isExtractedFromLegacyText: boolean;
}

/**
 * Parses a service request's problem description and structured fields,
 * separating legacy bracketed metadata (e.g. [Brand: LPU] [Model: CSE])
 * from the actual customer-reported problem description.
 */
export function parseServiceRequestJobInfo(data: {
  problemDescription?: string | null;
  equipmentType?: string | null;
  equipmentModel?: string | null;
  equipmentSummary?: string | null;
  priority?: string | number | null;
  serviceType?: string | number | null;
  serviceLocation?: string | null;
  serviceAddress?: string | null;
  locationArea?: string | null;
  locationName?: string | null;
  landmarkNotes?: string | null;
  equipment?: {
    brand?: string | null;
    model?: string | null;
    serialNumber?: string | null;
    equipmentType?: string | null;
  } | null;
}): ParsedJobInfo {
  const raw = (data.problemDescription || '').trim();
  const tags: Record<string, string> = {};
  let isExtracted = false;

  // 1. Match [Key: Value] patterns (case-insensitive keys)
  // e.g. [Location: ...], [Service: ...], [Brand: ...], [Model: ...], [Serial: ...], [Urgency: ...]
  const tagRegex = /\[([A-Za-z0-9\s_-]+):\s*([^\]]+)\]/g;
  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(raw)) !== null) {
    isExtracted = true;
    const key = match[1].trim().toLowerCase();
    const val = match[2].trim();
    tags[key] = val;
  }

  // 2. Remove all matched [Key: Value] tags
  let cleaned = raw.replace(tagRegex, '').trim();

  // 3. Match leading standalone brackets like [Commercial Washer-Extractor] or [QUICK FIX]
  const standaloneBracketRegex = /^\[([^\]]+)\]\s*/;
  const standaloneMatch = cleaned.match(standaloneBracketRegex);
  if (standaloneMatch) {
    isExtracted = true;
    const bracketContent = standaloneMatch[1].trim();
    if (bracketContent.toUpperCase() === 'QUICK FIX') {
      if (!tags['service']) tags['service'] = 'Quick Fix';
    } else {
      if (!tags['equipment']) tags['equipment'] = bracketContent;
    }
    cleaned = cleaned.replace(standaloneBracketRegex, '').trim();
  }

  // 4. Remove any remaining standalone bracket tags (e.g. [Urgency: Emergency])
  cleaned = cleaned.replace(/\[[^\]]*\]/g, '').trim();

  // 5. Clean up leading/trailing punctuation or whitespace (e.g. "- breakdown" or ": issue")
  cleaned = cleaned.replace(/^[,\-–—:\s]+/, '').trim();

  // Determine final reported issue
  let reportedIssue = cleaned;
  if (!reportedIssue) {
    if (tags['service'] === 'Quick Fix') {
      reportedIssue = 'On-site emergency Quick Fix requested.';
    } else if (raw.length > 0 && !isExtracted) {
      reportedIssue = raw;
    } else {
      reportedIssue = 'Service inspection and technical diagnostics requested.';
    }
  }

  // Priority mapping
  let priorityStr: string | undefined;
  if (data.priority !== null && data.priority !== undefined) {
    priorityStr = String(data.priority);
  } else if (tags['urgency'] || tags['priority']) {
    priorityStr = tags['urgency'] || tags['priority'];
  }

  // Equipment mapping
  const equipmentType =
    data.equipmentType ||
    data.equipment?.equipmentType ||
    tags['equipment'] ||
    tags['equipment type'] ||
    (data.equipmentSummary ? data.equipmentSummary.split('(')[0].trim() : undefined);

  const brand =
    data.equipment?.brand ||
    tags['brand'] ||
    tags['make'] ||
    undefined;

  const model =
    data.equipmentModel ||
    data.equipment?.model ||
    tags['model'] ||
    undefined;

  const serialNumber =
    data.equipment?.serialNumber ||
    tags['serial'] ||
    tags['serial number'] ||
    tags['serialnumber'] ||
    tags['sn'] ||
    undefined;

  let serviceType = tags['service'] || tags['service type'] || tags['service required'];
  if (!serviceType) {
    if (data.serviceType === 2 || String(data.serviceType).toLowerCase().includes('quickfix')) {
      serviceType = 'Quick Fix';
    } else if (data.serviceType === 1 || String(data.serviceType).toLowerCase().includes('standard')) {
      serviceType = 'Standard Service';
    } else if (data.serviceType) {
      serviceType = String(data.serviceType);
    } else {
      serviceType = 'Standard Service';
    }
  }

  // Consolidated location
  let location = data.serviceLocation;
  if (!location) {
    const parts = [
      data.locationName,
      data.serviceAddress,
      data.locationArea,
      data.landmarkNotes ? `(${data.landmarkNotes})` : null,
    ].filter(Boolean);
    location = parts.length > 0 ? parts.join(', ') : tags['location'];
  }

  return {
    reportedIssue,
    equipmentType,
    serviceType,
    priority: priorityStr,
    brand,
    model,
    serialNumber,
    location,
    rawDescription: raw,
    isExtractedFromLegacyText: isExtracted,
  };
}
