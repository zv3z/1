// URL Analysis and Shannon Entropy Calculation

export function calculateEntropy(str) {
  const len = str.length;
  let frequencies = Array.from(str)
    .reduce((freq, c) => (freq[c] = (freq[c] || 0) + 1) && freq, {});
  
  return Object.values(frequencies)
    .reduce((sum, f) => sum - f / len * Math.log2(f / len), 0);
}

export function parseURL(urlStr) {
  try {
    let processUrl = urlStr;
    if (!processUrl.startsWith('http')) {
      processUrl = 'https://' + processUrl;
    }
    const url = new URL(processUrl);
    
    // Extract domain (remove www.)
    let domain = url.hostname.replace(/^www\./, '');
    
    // Check for open redirects common patterns
    const openRedirect = url.search.includes('http') || url.search.includes('%3A%2F%2F') || url.search.includes('url=') || url.search.includes('return=');

    return {
      domain,
      hostname: url.hostname,
      protocol: url.protocol,
      search: url.search,
      openRedirect
    };
  } catch (e) {
    return null;
  }
}
