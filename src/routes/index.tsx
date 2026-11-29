import { createFileRoute } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { ShieldCheck, Shield, UserRound, Building2, BarChart3, ShieldAlert, Settings2, ChevronDown, FileCheck2, FileText, LockKeyhole, Sparkles, FlaskConical, ArrowUpRight, CircleCheck, Clock3, Info, Fingerprint, Eye, AlertTriangle, Upload, ArrowRight, Check, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Stat, Badge, HRPortal, Transparency, FraudPortal } from '@/components/offer-workspace';
import { initialOffers, sampleText, fakeText, localAnalyze, type Offer, type OfferStatus, type FraudReport } from '@/lib/offers';
import { toast } from 'sonner';
import { DigitalCertificate, ForensicBreakdown } from '@/components/offer-insights';
import { normalizeApiUrl, useApiSettings } from '@/hooks/use-api-settings';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'OfferTrust — Transparent & Verified Recruitment Offers' },
    { name: 'description', content: 'Verify recruitment offers, control compensation sharing, explore transparent salary insights, and report fraudulent offers with OfferTrust.' },
    { property: 'og:title', content: 'OfferTrust — Transparent & Verified Recruitment Offers' },
    { property: 'og:description', content: 'A trust-first recruitment workspace for candidates, companies, and fraud reviewers.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: OfferTrust,
});
const roles = [
  { id: 'candidate', label: 'Candidate View', icon: UserRound },
  { id: 'hr', label: 'HR & Company View', icon: Building2 },
  { id: 'transparency', label: 'Transparency Dashboard', icon: BarChart3 },
  { id: 'fraud', label: 'Fraud & Blacklist Admin', icon: ShieldAlert },
] as const;
type Role = typeof roles[number]['id'];
const apiResultSchema = z.object({ id: z.string().min(1), company: z.string().min(1), role: z.string().min(1), fixed: z.number().nonnegative(), variable: z.number().nonnegative(), score: z.number().min(0).max(100), verified: z.boolean() });
const headings: Record<Role, { eyebrow: string; title: string; subtitle: string }> = {
  candidate: { eyebrow: 'CANDIDATE WORKSPACE', title: 'Your next opportunity. Verified.', subtitle: 'Verify your offers, stay in control of your data, and take the next step with confidence.' },
  hr: { eyebrow: 'HR & COMPANY WORKSPACE', title: 'Hire with clarity. Offer with trust.', subtitle: 'Verify shared candidate offers and issue transparent compensation packages.' },
  transparency: { eyebrow: 'TRANSPARENCY DASHBOARD', title: 'Real offers. A clearer picture.', subtitle: 'Anonymized compensation insights from verified recruitment offers.' },
  fraud: { eyebrow: 'FRAUD & BLACKLIST ADMIN', title: 'Protect every opportunity.', subtitle: 'Report suspicious recruitment activity and review evidence with accountability.' },
};
function OfferTrust() {
  const [role, setRole] = useState<Role>('candidate');
  const [offers, setOffers] = useState<Offer[]>(initialOffers);
  const [reports, setReports] = useState<FraudReport[]>([{ id: 'FR-2026-001', company: 'Global Tech Solutions', evidence: 'Requested a ₹15,000 registration fee and promised guaranteed placement without an interview.', status: 'Pending', remark: '', audit: [] }]);
  const [settings, setSettings] = useState(false);
  const { apiUrl, setApiUrl, apiEnabled, setApiEnabled, ready, storageFailed } = useApiSettings();
  const [draftUrl, setDraftUrl] = useState(apiUrl);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Offer | null>(null);
  const [candidateEmail, setCandidateEmail] = useState('alex.johnson@email.com');
  const [filter, setFilter] = useState('All offers');
  const candidateOffers = offers.filter(o => o.email.toLowerCase() === candidateEmail.toLowerCase());
  const shownOffers = candidateOffers.filter(o => filter === 'All offers' || (filter === 'Verified' ? o.verified : !o.verified));
  const verified = candidateOffers.filter(o => o.verified).length;
  const heading = headings[role];
  function fillSample(fake: boolean) { setName('Alex Johnson'); setEmail('alex.johnson@email.com'); setText(fake ? fakeText : sampleText); setResult(null); }
  function updateOffer(id: string, change: Partial<Offer>) { setOffers(previous => previous.map(o => o.id === id ? { ...o, ...change } : o)); }
  async function analyze(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ready) return;
    if (text.trim().length < 30) { toast.error('Paste at least 30 characters of offer letter text.'); return; }
    setBusy(true); setResult(null);
    try {
      let offer = localAnalyze(name.trim(), email.trim(), text);
      if (apiEnabled) {
        try {
          const response = await fetch(`${apiUrl.replace(/\/$/, '')}/api/offers/analyze-and-upload`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ candidateName: name.trim(), email: email.trim(), offerText: text }), signal: AbortSignal.timeout(8000) });
          if (!response.ok) throw new Error('API request failed');
          const parsed = apiResultSchema.parse(await response.json());
          offer = { ...offer, ...parsed, source: 'api' };
        } catch { toast.warning('API unavailable or response incompatible. Showing a local demo analysis instead.'); }
      }
      setOffers(previous => [offer, ...previous]); setCandidateEmail(offer.email); setResult(offer); setFilter('All offers');
      toast.success(offer.verified ? 'Offer analyzed and added to your offers.' : 'Suspicious offer flagged for review.');
    } finally { setBusy(false); }
  }
  function saveSettings(e: FormEvent<HTMLFormElement>) { e.preventDefault(); try { setApiUrl(normalizeApiUrl(draftUrl)); setSettings(false); toast.success('API settings updated.'); } catch { toast.error('Enter a valid HTTP or HTTPS URL without credentials, query parameters, or fragments.'); } }
  return <div className="min-h-screen">
    <header className="app-header"><div className="header-inner"><div className="brand"><div className="brand-mark"><ShieldCheck size={39} strokeWidth={1.9} /></div><div><div className="brand-name">Offer<span>Trust</span></div><div className="brand-tagline">Transparent & Verified Recruitment</div></div></div><div className="header-tools"><span className="environment"><i />{apiEnabled ? 'API connected mode' : 'Demo workspace'}</span><Button variant="ghost" size="icon" title="Backend API URL" aria-label="Backend API URL" onClick={() => { setDraftUrl(apiUrl); setSettings(true); }}><Settings2 size={18} /></Button><div className="h-6 border-l border-border mx-1" /><div className="avatar">AJ</div><ChevronDown size={13} className="text-muted-foreground" /></div></div></header>
    <nav className="role-bar" aria-label="Quick Role Switcher"><div className="role-inner"><span className="role-caption">QUICK ROLE SWITCHER</span><div className="role-tabs" role="tablist" aria-label="Portal views">{roles.map(r => <Button variant="ghost" role="tab" aria-selected={role === r.id} aria-controls="workspace-content" id={`tab-${r.id}`} className="role-tab" key={r.id} onClick={() => setRole(r.id)}><r.icon size={15} />{r.label}</Button>)}</div></div></nav>
    <main className="workspace" id="workspace-content" role="tabpanel" aria-labelledby={`tab-${role}`}><div className="page-heading"><div><div className="eyebrow">{heading.eyebrow}</div><h1>{heading.title}</h1><p className="subtitle">{heading.subtitle}</p></div><div className="trust-pill"><ShieldCheck size={15} className="text-success" />Your data. Your control.</div></div>
      {role === 'candidate' && <>
        <div className="stats"><Stat label="My total offers" value={candidateOffers.length.toString().padStart(2,'0')} note="All your opportunities, one place" icon={FileText} /><Stat label="Verified offers" value={verified.toString().padStart(2,'0')} note="Checked for authenticity" icon={ShieldCheck} tone="green" /><Stat label="Flagged offers" value={(candidateOffers.length-verified).toString().padStart(2,'0')} note="Stay a step ahead of fraud" icon={ShieldAlert} tone="red" /><Stat label="Offers accepted" value={candidateOffers.filter(o => o.status === 'Accepted').length.toString().padStart(2,'0')} note="Your next chapter starts here" icon={CircleCheck} tone="amber" /></div>
        <div className="candidate-grid"><section className="panel"><div className="panel-heading"><h2 className="section-title"><Upload />Upload & verify offer</h2><p>A little clarity before your next big decision.</p></div><form className="offer-form" onSubmit={analyze}><div className="field-row"><label className="field">Candidate name <input required placeholder="Enter your full name" value={name} onChange={e => setName(e.target.value)} /></label><label className="field">Email address<input required type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} /></label></div><label className="field"><div className="textarea-label">Offer letter text <span>Paste the complete offer</span></div><textarea required value={text} onChange={e => setText(e.target.value)} placeholder={'Paste your offer letter here…\n\nInclude the company name, job role, compensation\nbreakdown, and any terms mentioned in your offer.'} /></label><div className="sample-actions"><Button type="button" variant="outline" onClick={() => fillSample(false)}><FileText />Fill Sample Offer Text</Button><Button type="button" variant="outline" onClick={() => fillSample(true)}><FlaskConical />Fill Fake Offer Sample</Button></div><Button className="analyze-button" type="submit" disabled={busy}>{busy ? <RefreshCw className="animate-spin" /> : <Sparkles />}{busy ? 'Analyzing offer…' : 'Analyze with AI'}{!busy && <ArrowRight className="ml-auto" />}</Button><p className="secure-note"><LockKeyhole size={11} />{apiEnabled ? 'Offer text is sent to your configured API' : 'Local demo checks · No external AI connected'}</p></form>
          {result && <div className="result" role="status"><div className="result-top"><div className={`score-ring ${result.verified ? '' : 'low'}`} aria-label={`Trust score ${result.score} out of 100`}>{result.score}</div><div><h3>{result.source === 'api' ? 'AI Trust Score' : 'Demo Trust Score'} <span className="text-muted-foreground font-normal">/ 100</span></h3><p>{result.verified ? 'No suspicious signals found.' : 'Warning: suspicious or incomplete offer.'}</p><Badge verified={result.verified} /></div></div><p>Fixed: ₹{result.fixed}L · Variable: ₹{result.variable}L</p><p>Unique Offer ID: <strong>{result.id}</strong></p>{result.source === 'demo' && <p>Heuristic demonstration only. Confirm authenticity directly with the employer.</p>}<ForensicBreakdown offer={result} /></div>}
          <div className="info-strip"><Info size={16} /><div><strong>What makes an offer trustworthy?</strong>We check compensation details, company signals, and suspicious patterns to give you a clearer picture.</div></div></section>
        <section><div className="offers-heading"><h2 className="section-title">My offers <span className="count-pill">{candidateOffers.length}</span></h2><select aria-label="Filter offers" className="status-select" value={filter} onChange={e => setFilter(e.target.value)}><option>All offers</option><option>Verified</option><option>Flagged Fake</option></select></div><div className="offer-list">{shownOffers.map(o => <article className="offer-card" key={o.id}><div className="offer-main"><div className="offer-top"><div className={`company-logo ${!o.verified ? 'fraud' : ''}`}>{!o.verified ? <Building2 size={21} /> : o.company.charAt(0)}</div><div><h3 className="company-name">{o.company}</h3><p className="offer-role">{o.role}</p></div><Badge verified={o.verified} /></div><div className="offer-details"><div><div className="ctc">₹{o.fixed+o.variable} <small>LPA</small></div><p className="breakdown">Fixed ₹{o.fixed}L <span className="mx-1">·</span> Variable ₹{o.variable}L</p></div><select aria-label={`Status for ${o.company}`} className="status-select" value={o.status} onChange={e => { updateOffer(o.id, { status: e.target.value as OfferStatus }); toast.success('Offer status updated.'); }}><option>Offered</option><option>Accepted</option><option>Declined</option></select></div><div className="offer-meta"><span>{o.id} · {o.source === 'api' ? 'API' : 'Demo'}</span><span>{o.date}</span></div>{o.verified && <DigitalCertificate offer={o} />}</div>{!o.verified && <div className="fraud-note"><AlertTriangle size={12} />Suspicious patterns detected. Verify with the employer.</div>}<div className="offer-footer"><span className="consent-label"><LockKeyhole size={12} />Consent: Share with HR</span><div className="flex items-center gap-2"><span className={o.consent ? 'text-success' : 'text-ink-soft'}>{o.consent ? 'Sharing enabled' : 'Private'}</span><Switch className="offer-switch" aria-label={`Share ${o.company} offer with HR`} checked={o.consent} onCheckedChange={consent => { updateOffer(o.id, { consent }); toast.success(consent ? 'HR can now view this offer.' : 'Offer is now private.'); }} /></div></div></article>)}</div>{shownOffers.length === 0 && <div className="empty-state">No offers match this filter.</div>}<div className="mt-4 flex items-center justify-end gap-2"><label htmlFor="candidate-picker" className="text-[10px] text-muted-foreground">Candidate</label><select id="candidate-picker" aria-label="Candidate offers" value={candidateEmail} onChange={e => setCandidateEmail(e.target.value)} className="status-select !w-auto max-w-64">{Array.from(new Set(offers.map(o => o.email))).map(v => <option key={v}>{v}</option>)}</select></div></section></div>
      </>}
      {role === 'hr' && <HRPortal offers={offers} addOffer={o => setOffers(previous => [o, ...previous])} />}
      {role === 'transparency' && <Transparency offers={offers} />}
      {role === 'fraud' && <FraudPortal reports={reports} setReports={setReports} />}
      <div className="bottom-assurance"><div className="assurance-item"><ShieldCheck /><div><strong>Verification-first</strong><span>Authenticity at every step</span></div></div><div className="assurance-item"><LockKeyhole /><div><strong>Privacy by design</strong><span>You decide what you share</span></div></div><div className="assurance-item"><Eye /><div><strong>Transparent insights</strong><span>Real data. Better decisions.</span></div></div><div className="assurance-item"><Fingerprint /><div><strong>Built on accountability</strong><span>Every offer has a traceable ID</span></div></div></div><footer className="app-footer"><span>© 2026 OfferTrust. Building trust in every opportunity.</span><span className="flex items-center gap-1.5"><Shield size={12} />{apiEnabled ? 'External API mode · Demo fallback enabled' : 'Demo data · Changes last for this session'}</span></footer>
    </main>
    <Dialog open={settings} onOpenChange={setSettings}><DialogContent><DialogHeader><DialogTitle>Backend API URL</DialogTitle><DialogDescription>Connect your Spring Boot service or continue with local demo analysis.</DialogDescription></DialogHeader><form onSubmit={saveSettings}><label className="field">API base URL<input type="url" required value={draftUrl} onChange={e => setDraftUrl(e.target.value)} /></label><div className="flex items-center justify-between text-sm mb-4"><span>Use external API for analysis</span><Switch aria-label="Use external API" checked={apiEnabled} onCheckedChange={setApiEnabled} /></div>{storageFailed && <p role="alert" className="text-destructive text-sm mb-4">Browser storage is unavailable. Settings will last only for this session.</p>}<p className="subtitle mb-4">POST /api/offers/analyze-and-upload<br />Request: candidateName, email, offerText.<br />Response: id, company, role, fixed, variable (₹ lakhs), score (0–100), verified.<br />Enable CORS for this app’s origin. An unavailable API falls back to clearly labeled demo checks.</p><Button type="submit" className="w-full"><Check />Save settings</Button></form></DialogContent></Dialog>
  </div>;
}
