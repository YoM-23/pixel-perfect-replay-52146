import { describe, it, expect } from 'vitest';
import { localAnalyze, sampleText, fakeText, initialOffers, hrVisible, dashboardData } from '@/lib/offers';
describe('OfferTrust rules', () => {
  it('flags a fee-demanding fake sample', () => { expect(localAnalyze('Alex', 'alex@email.com', fakeText).verified).toBe(false); });
  it('extracts fixed and variable CTC from the sample', () => { const o = localAnalyze('Alex', 'alex@email.com', sampleText); expect(o.fixed).toBe(20); expect(o.variable).toBe(4); });
  it('does not expose offer details without consent', () => { const result = hrVisible(initialOffers, 'alex.johnson@email.com'); expect(result.find(o => o.id === 'OT-2026-00819')).toEqual({ id: 'OT-2026-00819', locked: true }); });
  it('shares consented offer details with HR', () => { const result = hrVisible(initialOffers, 'ALEX.JOHNSON@email.com'); expect(result.find(o => o.id === 'OT-2026-00842')?.locked).toBe(false); });
  it('aggregates verified offers only and omits personal data', () => { expect(dashboardData(initialOffers)).toEqual([{ company: 'Google', average: 24 }, { company: 'Microsoft', average: 18.5 }]); });
});