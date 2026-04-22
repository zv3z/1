import Dexie from 'dexie';

export const db = new Dexie('DFAS_LocalDB');

// Define database schema
// ++id means auto-incremented primary key
db.version(1).stores({
  cases: '++id, title, status, severity, createdAt, updatedAt', // Case Management System
  threatVault: '++id, type, value, confidence, source, dateAdded', // Local Threat Intel (IPs, Domains, Hashes)
  analysisLogs: '++id, caseId, engineType, resultSummary, riskScore, timestamp', // Logs linked to cases
});

export async function addCase(title, severity) {
  return await db.cases.add({
    title,
    status: 'Open',
    severity,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
}

export async function addThreatIntel(type, value, confidence, source) {
  return await db.threatVault.add({
    type, // 'IP', 'Domain', 'URL', 'Hash'
    value,
    confidence, // 0-100
    source, // e.g., 'PhishTank', 'Manual'
    dateAdded: new Date().toISOString()
  });
}
