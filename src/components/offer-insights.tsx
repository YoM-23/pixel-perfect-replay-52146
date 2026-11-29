import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Award, Copy, Fingerprint, ScanLine, ShieldCheck, AlertTriangle, Wallet, Radar, LockKeyhole } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { certificateReceipt, receiptHash, monthlySalary, ghostingRadar, type Offer } from '@/lib/offers';

export function DigitalCertificate({ offer }: { offer: Offer }) {
  const [open, setOpen] = useState(false);
  const [certificate, setCertificate] = useState<{ hash: string; url: string } | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setCertificate(null); setError(false);
    const receipt = certificateReceipt(offer);
    void receiptHash(receipt).then(hash => {
      if (!cancelled) setCertificate({ hash, url: `${window.location.origin}/verify#${encodeURIComponent(JSON.stringify({ ...receipt, hash }))}` });
    }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [open, offer]);
  if (!offer.verified) return null;
  async function copy() {
    if (!certificate) return;
    try { await navigator.clipboard.writeText(certificate.url); toast.success('Public verification link copied.'); }
    catch { toast.error('Clipboard unavailable. Select and copy the link below.'); }
  }
  return <><Button variant="outline" size="sm" className="certificate-trigger" onClick={() => setOpen(true)}><Award />View Digital Certificate</Button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="certificate-dialog"><DialogHeader><div className="certificate-brand"><ShieldCheck />OfferTrust <span>Digital credentials</span></div><DialogTitle className="certificate-title">Verified Offer Certificate</DialogTitle><DialogDescription>{offer.source === 'api' ? 'API-reported verification · Unsigned integrity receipt' : 'Demo certificate · Not an employer-issued credential'}</DialogDescription></DialogHeader>
      <div className="certificate-person"><div className="certificate-seal"><Award size={32} /></div><span className="eyebrow">OFFER RECIPIENT</span><h3>{offer.name}</h3><p>{offer.role} · {offer.company}</p></div>
      <div className="certificate-facts"><div><span>Annual compensation</span><strong>₹{offer.fixed + offer.variable} LPA</strong></div><div><span>Offer reference</span><strong>{offer.id}</strong></div></div>
      <div className="certificate-proof"><div className="certificate-qr">{certificate ? <QRCodeSVG value={certificate.url} size={148} level="M" marginSize={2} title="Public offer integrity receipt" /> : <ScanLine size={40} className="text-muted-foreground" />}</div><div><h4><Fingerprint size={16} />SHA-256 Integrity Hash</h4><code>{certificate?.hash ?? (error ? 'Hash unavailable. Please retry.' : 'Generating certificate…')}</code><p>Detects changes to the public receipt. Not a digital signature or proof of employer authenticity.</p></div></div>
      <div className="certificate-privacy"><LockKeyhole size={14} />Public link excludes your name, email, and salary.</div>
      <Button onClick={copy} disabled={!certificate}><Copy />Copy Public Verification Link</Button>{certificate && <input className="certificate-link" aria-label="Public verification link" readOnly value={certificate.url} onFocus={e => e.currentTarget.select()} />}
    </DialogContent></Dialog></>;
}

const rupees = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;
export function ForensicBreakdown({ offer }: { offer: Offer }) {
  const salary = monthlySalary(offer.fixed);
  const flags = offer.redFlags ?? [];
  return <div className="forensic-breakdown"><div className="insight-heading"><ScanLine size={16} /><h4>Forensic red-flag breakdown</h4><span className="count-pill">{flags.length} signals</span></div><p className="insight-disclaimer">Local text screening · Not AI findings or conclusive fraud evidence</p>
    <div className="red-flag-list">{flags.map(flag => <div key={flag.code}><span className="red-flag-badge"><AlertTriangle size={12} />{flag.label}</span><p>{flag.detail}</p></div>)}{flags.length === 0 && <span className="clear-signal"><ShieldCheck size={14} />No known red-flag phrases detected</span>}</div>
    <div className="salary-estimate"><div className="insight-heading"><Wallet size={16} /><h4>Estimated Monthly In-Hand</h4></div>{offer.fixed > 0 ? <><div className="salary-total">{rupees(salary.net)}<span>/ month</span></div><dl><div><dt>Monthly fixed gross</dt><dd>{rupees(salary.gross)}</dd></div><div><dt>Illustrative withholding (20%)</dt><dd>−{rupees(salary.withholding)}</dd></div><div><dt>Assumed employee PF</dt><dd>−{rupees(salary.providentFund)}</dd></div><div><dt>Variable bonus</dt><dd>Excluded</dd></div></dl></> : <p>Salary estimate unavailable: fixed compensation was not found.</p>}<p className="insight-disclaimer">Illustrative only: 20% withholding, PF at 12% capped at ₹1,800/month. Actual tax, PF, and deductions depend on your employer and tax regime.</p></div>
  </div>;
}

export function GhostingRadar({ offers, email }: { offers: Offer[]; email: string }) {
  const radar = ghostingRadar(offers, email);
  return <div className={`ghosting-radar risk-${radar.risk.toLowerCase()}`}><div className="insight-heading"><Radar size={18} /><h3>HR Ghosting Risk Radar</h3><span className="active-offers-badge">Active Offers Held <strong>{radar.active}</strong></span></div><div className="risk-summary"><span>Ghosting risk <strong>{radar.risk}</strong></span><span>{radar.limited ? 'Limited visibility' : 'Shared offers only'}</span></div><div className="risk-meter" role="meter" aria-label="Illustrative ghosting risk" aria-valuemin={0} aria-valuemax={3} aria-valuenow={radar.risk === 'High' ? 3 : radar.risk === 'Medium' ? 2 : 1} aria-valuetext={radar.risk}><i /><i /><i /></div><div className="risk-labels"><span>Low</span><span>Medium</span><span>High</span></div><p>Illustrative competition signal, not a behavioral prediction. Counts only consented, verified offers still marked Offered: 0–1 Low, 2 Medium, 3+ High. Private offers are excluded.</p></div>;
}