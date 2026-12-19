import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, ChevronDown, Send, CheckCircle } from 'lucide-react';
import { usePageTitle, Card, Button, Input, Textarea, Field, Badge } from '../../components/ui';

const FAQS = [
  {
    q: 'Is AgriBulk free for farmers?',
    a: 'Yes. Listing produce and receiving offers is completely free. We charge traders a 1.5% platform fee per completed lot — never the farmer.',
  },
  {
    q: 'Why must traders buy the complete lot?',
    a: 'Complete-lot buying means the farmer sells the entire listed quantity at once — no leftover produce, no re-marketing, no distress selling of remainders.',
  },
  {
    q: 'How do payments work?',
    a: 'Trader payment is held in escrow and released to the farmer within 48 hours of pickup verification. In this demo, payments are simulated — no real money moves.',
  },
  {
    q: 'Which languages does the farmer app support?',
    a: 'English, தமிழ் (Tamil), हिन्दी (Hindi), తెలుగు (Telugu), ಕನ್ನಡ (Kannada), മലയാളം (Malayalam) and বাংলা (Bengali) — switchable anytime with voice guidance.',
  },
  {
    q: 'Do you handle transport?',
    a: 'Farmers can book AgriBulk trucks (mini truck, tractor trolley, reefer) at per-km rates, or self-deliver. Transport cost is always quoted upfront in ₹.',
  },
];

export default function Contact() {
  usePageTitle('Contact Us');
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.message) return;
    setSent(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <Badge tone="green" className="mb-3"><MessageCircle size={12} /> We reply within a day</Badge>
        <h1 className="text-3xl md:text-5xl font-extrabold">Talk to AgriBulk</h1>
        <p className="text-gray-600 mt-3">Questions about selling, buying or partnerships? Our team speaks farmer, trader and 7 languages.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-5 mb-10">
        {[
          { icon: Phone, t: 'Farmer Helpline', d: '1800-AGR-BULK (toll free)', s: '6 AM – 9 PM, all days' },
          { icon: Mail, t: 'Email', d: 'hello@agribulk.in', s: 'Replies within 24 hours' },
          { icon: MapPin, t: 'Head Office', d: 'No. 14, Thanjavur Agri Park', s: 'Tamil Nadu 613001' },
        ].map((c) => (
          <Card key={c.t} className="p-5 flex items-start gap-3">
            <span className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center shrink-0"><c.icon size={20} /></span>
            <div>
              <div className="font-bold text-sm">{c.t}</div>
              <div className="text-sm text-gray-700 mt-0.5">{c.d}</div>
              <div className="text-xs text-gray-400 mt-0.5">{c.s}</div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6">
          {sent ? (
            <div className="text-center py-10">
              <CheckCircle size={48} className="text-brand-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg">Message sent!</h3>
              <p className="text-sm text-gray-500 mt-2">Thanks {form.name.split(' ')[0]}, our team will reach you at {form.email || 'your phone'} shortly.</p>
              <Button variant="secondary" className="mt-6" onClick={() => { setSent(false); setForm({ name: '', email: '', message: '' }); }}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h3 className="font-bold text-lg">Send us a message</h3>
              <Field label="Your name" required>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Lakshmi Devi" />
              </Field>
              <Field label="Email or phone">
                <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com or 98765 43210" />
              </Field>
              <Field label="Message" required>
                <Textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" />
              </Field>
              <Button type="submit" size="lg" full><Send size={16} /> Send Message</Button>
            </form>
          )}
        </Card>

        <div>
          <h3 className="font-bold text-lg mb-3">Frequently asked questions</h3>
          <div className="space-y-2.5">
            {FAQS.map((f, i) => (
              <Card key={f.q} className="overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left"
                >
                  <span className="font-semibold text-sm">{f.q}</span>
                  <ChevronDown size={16} className={`shrink-0 text-gray-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && <p className="px-5 pb-4 text-sm text-gray-500 leading-relaxed">{f.a}</p>}
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
