import React, { useMemo, useState } from 'react';
import { Camera, X, Info } from 'lucide-react';
import { Card, Button, Input, Select, Field, Chip, Textarea, ProductImage } from './ui';
import { useStore } from '../lib/store';
import { inr, num, todayPrice, MANDI_BASE } from '../lib/format';
import { CATEGORIES, GRADES } from '../lib/seed';
import type { Grade } from '../lib/types';

export interface ProductFormValues {
  name: string;
  emoji: string;
  category: string;
  grade: Grade;
  qtyKg: number;
  pricePerKg: number;
  description: string;
  organic: boolean;
  harvestedAt: string;
  image?: string;
  negotiable: boolean;
}

export const CROP_EMOJI: Record<string, string> = {
  Tomato: '🍅', Onion: '🧅', Potato: '🥔', 'Ponni Rice': '🍚', Wheat: '🌾', Banana: '🍌',
  'Alphonso Mango': '🥭', Carrot: '🥕', 'Green Chilli': '🌶️', Turmeric: '🟡', Coconut: '🥥',
  Cauliflower: '🥦', Okra: '🥬', Pomegranate: '🍎', Groundnut: '🥜', Cardamom: '🌿',
  Maize: '🌽', Cotton: '🤍', Soybean: '🫘', 'Black Gram': '⚫', Spinach: '🥬',
};

export default function ProductForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Partial<ProductFormValues>;
  submitLabel: string;
  onSubmit: (values: ProductFormValues) => void;
}) {
  const { state } = useStore();
  const [name, setName] = useState(initial?.name || '');
  const [category, setCategory] = useState(initial?.category || 'Vegetables');
  const [grade, setGrade] = useState<Grade>(initial?.grade || 'A');
  const [qtyKg, setQtyKg] = useState(initial?.qtyKg || 1000);
  const [pricePerKg, setPricePerKg] = useState(initial?.pricePerKg || 25);
  const [description, setDescription] = useState(initial?.description || '');
  const [organic, setOrganic] = useState(initial?.organic || false);
  const [negotiable, setNegotiable] = useState(initial?.negotiable ?? true);
  const [harvestedAt, setHarvestedAt] = useState(
    initial?.harvestedAt || new Date().toISOString().slice(0, 10),
  );
  const [image, setImage] = useState<string | undefined>(initial?.image);
  const [photoName, setPhotoName] = useState('');

  const suggestion = MANDI_BASE[name] ? todayPrice(MANDI_BASE[name], name) : null;
  const lotValue = useMemo(() => (Number(qtyKg) || 0) * (Number(pricePerKg) || 0), [qtyKg, pricePerKg]);

  const pickCrop = (crop: string) => {
    setName(crop);
    if (CROP_EMOJI[crop]) {
      // keep emoji synced
    }
    if (MANDI_BASE[crop]) setPricePerKg(todayPrice(MANDI_BASE[crop], crop));
  };

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(file);
  };

  const custom = name && !CROP_EMOJI[name];

  return (
    <div className="space-y-5">
      {/* photo */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <Camera size={17} className="text-brand-600" />
          <span className="font-bold text-sm">Add a photo (optional but sells faster)</span>
        </div>
        <div className="flex items-center gap-4">
          <ProductImage emoji={CROP_EMOJI[name] || '🌾'} image={image} seed={name || 'x'} size="lg" className="w-28 h-28 rounded-2xl text-5xl" />
          <div className="flex-1">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-brand-300 text-brand-700 text-sm font-bold cursor-pointer hover:bg-brand-50">
              <Camera size={16} /> Choose photo
              <input type="file" accept="image/*" className="hidden" onChange={onPhoto} />
            </label>
            {photoName && <p className="text-xs text-gray-400 mt-2 truncate max-w-[180px]">📸 {photoName}</p>}
            {image && (
              <button onClick={() => { setImage(undefined); setPhotoName(''); }} className="block text-xs text-red-500 font-semibold mt-1.5">
                Remove photo
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* crop */}
      <Card className="p-5 space-y-4">
        <Field label="What are you selling?" required>
          <div className="flex flex-wrap gap-2 pt-1">
            {Object.keys(CROP_EMOJI).slice(0, 12).map((c) => (
              <Chip key={c} active={name === c} onClick={() => pickCrop(c)}>
                {CROP_EMOJI[c]} {c}
              </Chip>
            ))}
          </div>
        </Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Crop name" required hint={custom ? 'Custom crop — emoji will be 🌾' : undefined}>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Tomato, or type your own" />
          </Field>
          <Field label="Category" required>
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
        </div>
      </Card>

      {/* qty & price */}
      <Card className="p-5 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="How many kg? (complete lot)" required>
            <Input
              type="number" min={1} value={qtyKg}
              onChange={(e) => setQtyKg(Number(e.target.value))}
            />
          </Field>
          <Field
            label="Price per kg (₹)"
            required
            hint={suggestion ? `Nashik-style mandi today: ₹${suggestion}/kg for ${name || 'this crop'}` : undefined}
          >
            <div className="flex">
              <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-gray-300 bg-stone-50 font-bold text-gray-600">₹</span>
              <Input
                type="number" min={1} value={pricePerKg}
                onChange={(e) => setPricePerKg(Number(e.target.value))}
                className="rounded-l-none"
              />
            </div>
          </Field>
        </div>
        {suggestion && (
          <div className="flex items-start gap-2 bg-blue-50 text-blue-900 rounded-xl p-3 text-xs">
            <Info size={14} className="shrink-0 mt-0.5" />
            <span>
              Suggested price <b>₹{suggestion}/kg</b> based on today's mandi. At ₹{pricePerKg}/kg you get{' '}
              <b>{inr(lotValue)}</b> for the whole lot.
            </span>
          </div>
        )}

        <Field label="Quality grade" required>
          <div className="space-y-2">
            {GRADES.map((g) => (
              <button
                key={g.g}
                type="button"
                onClick={() => setGrade(g.g)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-colors ${
                  grade === g.g ? 'border-brand-500 bg-brand-50' : 'border-gray-200 bg-white'
                }`}
              >
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold ${
                  g.g === 'A' ? 'bg-emerald-100 text-emerald-700' : g.g === 'B' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                }`}>{g.g}</span>
                <span>
                  <span className="block text-sm font-bold">{g.label}</span>
                  <span className="block text-xs text-gray-500">{g.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </Field>
      </Card>

      {/* details */}
      <Card className="p-5 space-y-4">
        <Field label="Harvest date">
          <Input type="date" value={harvestedAt} onChange={(e) => setHarvestedAt(e.target.value)} max={new Date().toISOString().slice(0, 10)} />
        </Field>
        <Field label="Tell buyers more" hint="Packing, variety, moisture %, anything helpful">
          <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Freshly harvested same morning, 20kg crate packing" />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Chip active={organic} onClick={() => setOrganic(!organic)}>🌱 {organic ? 'Organic' : 'Not organic'}</Chip>
          <Chip active={negotiable} onClick={() => setNegotiable(!negotiable)}>🤝 {negotiable ? 'Open to offers' : 'Fixed price'}</Chip>
        </div>
      </Card>

      {/* live summary */}
      <Card className="p-5 bg-brand-50 border-brand-200">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-brand-700 uppercase tracking-wide">Complete lot value</div>
            <div className="text-3xl font-extrabold text-brand-800">{inr(lotValue)}</div>
            <div className="text-xs text-gray-500 mt-1">{num(qtyKg || 0)} kg × {inr(pricePerKg || 0)}/kg</div>
          </div>
          <Button
            size="lg"
            onClick={() => {
              if (!name.trim()) return;
              onSubmit({
                name: name.trim(),
                emoji: CROP_EMOJI[name.trim()] || '🌾',
                category,
                grade,
                qtyKg: Number(qtyKg) || 0,
                pricePerKg: Number(pricePerKg) || 0,
                description,
                organic,
                harvestedAt: new Date(harvestedAt).toISOString(),
                image,
                negotiable,
              });
            }}
            disabled={!name.trim() || !qtyKg || !pricePerKg}
          >
            {submitLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
}
