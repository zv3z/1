// Risk Scoring Engine implementing the 40/25/20/15 formula

export function calculateGlobalRisk(metrics) {
  // metrics expected: 
  // technicalSeverity (0-100)
  // confidence (0-100)
  // context (0-100)
  // iocMatch (0-100)

  const {
    technicalSeverity = 0,
    confidence = 0,
    context = 0,
    iocMatch = 0
  } = metrics;

  // Formula: Technical Severity (40%), Confidence (25%), Context (20%), and IOC Match (15%)
  const score = (technicalSeverity * 0.40) + 
                (confidence * 0.25) + 
                (context * 0.20) + 
                (iocMatch * 0.15);

  let severityLabel = 'Low';
  if (score >= 80) severityLabel = 'Critical';
  else if (score >= 60) severityLabel = 'High';
  else if (score >= 30) severityLabel = 'Medium';

  return {
    score: Math.round(score),
    severityLabel
  };
}
