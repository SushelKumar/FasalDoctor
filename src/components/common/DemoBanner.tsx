import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { checkBackendHealth } from '../../services/api';

interface DemoBannerProps {
  text?: string;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({ text }) => {
  const { language } = useLanguage();
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    void checkBackendHealth().then((ok) => {
      if (active) setBackendOnline(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  if (backendOnline === true) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2 text-xs text-[#166534]">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />
        <p>
          {language === 'ur'
            ? 'فاسٹ اے پی آئی (FastAPI) بیک اینڈ اور مشترکہ ڈیٹا بیس سے منسلک ہے۔'
            : 'Connected to shared FastAPI backend & PostgreSQL data layer.'}
        </p>
      </div>
    );
  }

  const defaultText =
    language === 'ur'
      ? 'ڈیمو موڈ فعال ہے: بیک اینڈ دستیاب نہ ہونے کی وجہ سے عارضی نمائشی ڈیٹا استعمال ہو رہا ہے۔'
      : 'Offline Demo Fallback: FastAPI backend is currently unreachable, so simulated mock data is displayed.';

  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
      <p className="leading-relaxed">{text ?? defaultText}</p>
    </div>
  );
};
