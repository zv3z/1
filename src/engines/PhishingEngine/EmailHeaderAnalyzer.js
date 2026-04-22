// Email Header parsing logic (Offline-first)

export function analyzeHeaders(rawHeaders) {
  const result = {
    spf: 'NONE',
    dkim: 'NONE',
    dmarc: 'NONE',
    returnPath: null,
    receivedFrom: []
  };

  if (!rawHeaders) return result;

  // Extract Return-Path
  const returnPathMatch = rawHeaders.match(/^Return-Path:\s*<(.*?)>/im);
  if (returnPathMatch) {
    result.returnPath = returnPathMatch[1];
  }

  // Extract Authentication-Results
  const authResultsMatch = rawHeaders.match(/^Authentication-Results:.*?spf=(\w+).*?dkim=(\w+).*?dmarc=(\w+)/is);
  
  if (authResultsMatch) {
    result.spf = authResultsMatch[1].toUpperCase();
    result.dkim = authResultsMatch[2].toUpperCase();
    result.dmarc = authResultsMatch[3].toUpperCase();
  } else {
    // Fallback: look for individual Received-SPF etc.
    const spfMatch = rawHeaders.match(/^Received-SPF:\s*(\w+)/im);
    if (spfMatch) result.spf = spfMatch[1].toUpperCase();

    // Check DKIM-Signature presence
    const dkimMatch = rawHeaders.match(/^DKIM-Signature:\s*v=1/im);
    if (dkimMatch) result.dkim = 'PRESENT (Validation req)';
  }

  return result;
}
