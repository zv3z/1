// Lightweight TF-IDF + Dictionary heuristic for Arabic phishing detection

const SCAM_KEYWORDS = [
  'عاجل', // urgent
  'حسابك', // your account
  'تحديث', // update
  'محظور', // blocked
  'بنك', // bank
  'كلمة المرور', // password
  'يرجى التحقق', // please verify
  'انقر هنا' // click here
];

export function analyzeArabicText(text) {
  if (!text) return { readabilityScore: 0, nlpMatch: 0, scamProbability: 'Low' };

  let keywordHits = 0;
  SCAM_KEYWORDS.forEach(word => {
    if (text.includes(word)) {
      keywordHits++;
    }
  });

  // Calculate simple "Readability" roughly based on sentence length and complex characters (mock for demo)
  const words = text.split(/\s+/).length;
  const sentences = text.split(/[.!?]+/).length || 1;
  const avgWordsPerSentence = words / sentences;
  
  let readabilityScore = 100 - (avgWordsPerSentence * 2); // Simple heuristic
  readabilityScore = Math.max(0, Math.min(100, readabilityScore));

  const nlpMatchScore = Math.min(100, (keywordHits / SCAM_KEYWORDS.length) * 100 * 2.5); // Boosted match percentage
  
  let scamProbability = 'Low';
  if (nlpMatchScore > 75) scamProbability = 'High';
  else if (nlpMatchScore > 40) scamProbability = 'Medium';

  return {
    readabilityScore: Math.round(readabilityScore),
    nlpMatch: Math.round(nlpMatchScore),
    scamProbability
  };
}
