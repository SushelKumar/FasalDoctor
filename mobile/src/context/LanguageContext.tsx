import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert, I18nManager } from 'react-native';
import { tMobile } from '../data/constants';
import type { Language } from '../types';

const LANG_KEY = 'fd_mobile_lang_v1';

interface LanguageContextValue {
  language: Language;
  isRtl: boolean;
  setLanguage: (lang: Language) => Promise<void>;
  toggleLanguage: () => Promise<void>;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLangState] = useState<Language>('en');

  useEffect(() => {
    void AsyncStorage.getItem(LANG_KEY).then((saved) => {
      if (saved === 'ur') {
        setLangState('ur');
      }
    });
  }, []);

  const setLanguage = async (lang: Language) => {
    setLangState(lang);
    await AsyncStorage.setItem(LANG_KEY, lang);
    const shouldBeRtl = lang === 'ur';
    if (I18nManager.isRTL !== shouldBeRtl) {
      try {
        I18nManager.allowRTL(shouldBeRtl);
        I18nManager.forceRTL(shouldBeRtl);
      } catch {
        // Some Expo Go environments apply native RTL on restart; directional styles also update immediately
      }
      if (shouldBeRtl) {
        Alert.alert(
          'اردو (RTL)',
          'Urdu language enabled. Directional alignment is active; reload app if native navigation headers require full RTL mirroring.'
        );
      }
    }
  };

  const toggleLanguage = async () => {
    await setLanguage(language === 'en' ? 'ur' : 'en');
  };

  const t = (key: string) => tMobile(language, key);

  return (
    <LanguageContext.Provider
      value={{
        language,
        isRtl: language === 'ur',
        setLanguage,
        toggleLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
