import React from 'react';
import {
  BookOpen,
  CloudSun,
  MessageCircle,
  Mic,
  ScanLine,
  Smartphone,
  Stethoscope,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { useLanguage } from '../../context/LanguageContext';

export const FarmerMobileAppPage: React.FC = () => {
  const { language } = useLanguage();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Farmer Mobile App' }]} />

      <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-xs space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-[#166534]">
          <Smartphone className="h-4 w-4" />
          <span>FasalDoctor Farmer Mobile App (React Native & Expo)</span>
        </div>

        <h1 className="text-3xl font-extrabold text-[#17251B] sm:text-4xl">
          {language === 'ur'
            ? 'کسانوں کی تمام سہولیات اب فصل ڈاکٹر موبائل ایپ میں'
            : 'Farmer Services Have Moved to the FasalDoctor Mobile App'}
        </h1>

        <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[#64748B]">
          {language === 'ur'
            ? 'کاشتکار موبائل ایپ کے ذریعے فصل کے پتے کی تصویر اسکین، موسمی مشورہ، اردو/انگریزی وائس اسسٹنٹ اور زرعی ماہرین سے براہِ راست مشاورت حاصل کر سکتے ہیں۔ تمام ڈیٹا اسی فاسٹ اے پی آئی بیک اینڈ اور پوسٹگری ایس کیو ایل ڈیٹا بیس سے منسلک ہے۔'
            : 'Melon farmers use the dedicated Expo React Native mobile app—connected to the exact same FastAPI & PostgreSQL backend as the Expert and Admin Web Portals.'}
        </p>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 pt-2">
          {[
            { icon: ScanLine, title: 'AI Disease Detection', desc: 'Capture or upload melon leaf photos for MobileNetV2 screening.' },
            { icon: CloudSun, title: '7-Day Weather Advisory', desc: 'Humidity & rainfall fungal risk guidance by city.' },
            { icon: MessageCircle, title: 'Ask FasalDoctor (EN/UR)', desc: 'Bilingual agricultural assistant with RTL support.' },
            { icon: Mic, title: 'Voice Assistant', desc: 'Push-to-talk speech-to-text via Faster-Whisper.' },
            { icon: Stethoscope, title: 'Expert Consultations', desc: 'Submit crop cases and view expert recommendations in-app.' },
            { icon: BookOpen, title: 'Knowledge Center', desc: 'Bilingual melon care guides published by Admins.' },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-2xl border border-slate-200/80 bg-[#F7FAF7] p-4 space-y-1.5"
              >
                <Icon className="h-5 w-5 text-[#166534]" />
                <h2 className="text-sm font-bold text-[#17251B]">{f.title}</h2>
                <p className="text-xs text-[#64748B]">{f.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-xs text-[#17251B] space-y-2">
          <p className="font-bold text-[#166534]">How to Launch the Farmer Mobile App</p>
          <p className="font-mono bg-white rounded-xl px-3 py-2 border border-emerald-200">
            cd mobile &amp;&amp; npm install &amp;&amp; npx expo start
          </p>
          <p className="text-[#64748B]">
            Are you an Agricultural Expert or Administrator?{' '}
            <Link to="/login" className="font-semibold text-[#166534] hover:underline">
              Sign in to the Web Portal →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
