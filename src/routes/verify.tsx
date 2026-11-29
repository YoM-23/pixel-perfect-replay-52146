import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert, Fingerprint, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { readReceipt } from '@/lib/offers';

export const Route = createFileRoute('/verify')({
  head: () => ({ meta: [
    { title: 'OfferTrust — Public Certificate Integrity Check' },
    { name: 'description', content: 'Check the integrity of an OfferTrust public certificate receipt without exposing candidate identity or compensation.' },
    { property: 'og:title', content: 'OfferTrust — Public Certificate Integrity Check' },
    { property: 'og:description', content: 'Privacy-safe SHA-256 certificate receipt verification. Unsigned receipts do not establish employer authenticity.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: VerifyReceipt,
});
function VerifyReceipt() {
  const [result, setResult] = useState<Awaited<ReturnType<typeof readReceipt>>>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    async function check() { setLoading(true); const receipt = await readReceipt(window.location.hash); if (!cancelled) { setResult(receipt); setLoading(false); } }
    void check(); window.addEventListener('hashchange', check);
    return () => { cancelled = true; window.removeEventListener('hashchange', check); };
  }, []);
  return <main className="public-certificate"><div className="certificate-brand"><ShieldCheck />OfferTrust</div><h1>Public Certificate Check</h1><div className={`verification-status ${result ? 'valid' : ''}`}>{result ? <ShieldCheck size={36} /> : <ShieldAlert size={36} />}<h2>{loading ? 'Checking receipt…' : result ? 'Receipt integrity confirmed' : 'Invalid or altered receipt'}</h2></div>{result && <><h3>{result.receipt.company}</h3><p>{result.receipt.role}</p><dl className="public-receipt-details"><div><dt>Reference</dt><dd>{result.receipt.id}</dd></div><div><dt>Issued</dt><dd>{result.receipt.date}</dd></div><div><dt>Source</dt><dd>{result.receipt.source === 'api' ? 'API-reported · unsigned' : 'Session-only demo'}</dd></div></dl><h4 className="flex items-center gap-2"><Fingerprint size={16} />SHA-256 Integrity Hash</h4><code className="public-hash">{result.hash}</code></>}<p className="notice">This unsigned receipt checks for changes against its included hash, not employer authenticity. Anyone can generate a receipt and hash. No authoritative public registry is connected.</p><p className="subtitle">Candidate identity and compensation are not included.</p><Button asChild variant="outline"><Link to="/"><ArrowLeft />Return to OfferTrust</Link></Button></main>;
}