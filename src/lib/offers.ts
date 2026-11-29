export type OfferStatus = 'Offered' | 'Accepted' | 'Declined';
export type Offer = { id: string; name: string; email: string; company: string; role: string; fixed: number; variable: number; score: number; verified: boolean; consent: boolean; status: OfferStatus; date: string; source: 'demo' | 'api' | 'official' };
export type FraudReport = { id: string; company: string; evidence: string; status: 'Pending' | 'Blacklisted' | 'Dismissed'; remark: string; audit: string[] };
export const sampleText = `Dear Alex Johnson,\n\nWe are pleased to offer you the position of Software Engineer at Google India.\nYour annual compensation (CTC) is INR 24,00,000.\nFixed salary: INR 20,00,000 per annum.\nVariable bonus: INR 4,00,000 per annum.\nJoining date: 15 December 2026.\n\nThis offer is subject to background verification. Please confirm your acceptance within 7 days.\n\nRegards,\nPeople Operations\ncareers@google.com`;
export const fakeText = `Dear Alex Johnson,\nCongratulations! You are GUARANTEED a job as Software Engineer at Global Tech Solutions.\nCTC: INR 35,00,000. Fixed salary: INR 30,00,000. Variable bonus: INR 5,00,000.\nPay a refundable registration fee of INR 15,000 immediately to secure your position. No interview required.\nContact: globaltech.recruitment@gmail.com`;
export const initialOffers: Offer[] = [
  { id: 'OT-2026-00842', name: 'Alex Johnson', email: 'alex.johnson@email.com', company: 'Google', role: 'Software Engineer', fixed: 20, variable: 4, score: 96, verified: true, consent: true, status: 'Offered', date: 'Nov 28, 2026', source: 'demo' },
  { id: 'OT-2026-00819', name: 'Alex Johnson', email: 'alex.johnson@email.com', company: 'Microsoft', role: 'Product Designer', fixed: 16, variable: 2.5, score: 94, verified: true, consent: false, status: 'Accepted', date: 'Nov 26, 2026', source: 'demo' },
  { id: 'OT-2026-00791', name: 'Alex Johnson', email: 'alex.johnson@email.com', company: 'Global Tech Solutions', role: 'Software Engineer', fixed: 30, variable: 5, score: 18, verified: false, consent: false, status: 'Declined', date: 'Nov 24, 2026', source: 'demo' },
];
export function localAnalyze(name: string, email: string, text: string): Offer {
  const suspicious = /registration fee|processing fee|refundable.*fee|no interview|guaranteed|pay.*immediately/i.test(text);
  const amount = (label: string) => {
    const match = text.match(new RegExp(`${label}[^\\d\\n]*([\\d,]+(?:\\.\\d+)?)\\s*(lakh|lpa)?`, 'i'));
    if (!match?.[1]) return 0;
    const value = Number(match[1].replaceAll(',', ''));
    return match[2] || value < 1000 ? value : value / 100000;
  };
  const company = text.match(/(?:at|company:)\s+([^\n.]+?)(?:\.|\n|$)/i)?.[1]?.trim() || 'Unidentified company';
  const role = text.match(/(?:position of|job as|role:)\s+(.+?)(?:\s+at|\n|\.|$)/i)?.[1]?.trim() || 'Unspecified role';
  const fixed = amount('fixed(?: salary)?');
  const variable = amount('variable(?: bonus)?');
  return { id: `OT-${new Date().getUTCFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, name, email, company, role, fixed, variable, score: suspicious ? 18 : fixed > 0 && /@/.test(text) ? 96 : 62, verified: !suspicious && fixed > 0 && /@/.test(text), consent: false, status: 'Offered', date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), source: 'demo' };
}
export function hrVisible(offers: Offer[], email: string) {
  return offers.filter(o => o.email.toLowerCase() === email.trim().toLowerCase()).map(o => o.consent ? { id: o.id, locked: false as const, offer: o } : { id: o.id, locked: true as const });
}
export function dashboardData(offers: Offer[]) {
  const groups = new Map<string, { total: number; count: number }>();
  offers.filter(o => o.verified).forEach(o => { const previous = groups.get(o.company) || { total: 0, count: 0 }; groups.set(o.company, { total: previous.total + o.fixed + o.variable, count: previous.count + 1 }); });
  return Array.from(groups, ([company, value]) => ({ company, average: Number((value.total / value.count).toFixed(1)) }));
}