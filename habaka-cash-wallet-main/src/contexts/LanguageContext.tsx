// Language context for i18n support
import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './AuthContext';

type Language = 'en' | 'ar';

interface Translations {
  [key: string]: {
    en: string;
    ar: string;
  };
}

const translations: Translations = {
  // Common
  appName: { en: 'HABAKA CASH', ar: 'حبكة كاش' },
  version: { en: 'HABAKA CASH — Version 1.0', ar: 'حبكة كاش — الإصدار 1.0' },
  loading: { en: 'Loading...', ar: 'جاري التحميل...' },
  save: { en: 'Save', ar: 'حفظ' },
  cancel: { en: 'Cancel', ar: 'إلغاء' },
  confirm: { en: 'Confirm', ar: 'تأكيد' },
  back: { en: 'Back', ar: 'رجوع' },
  
  // Auth
  login: { en: 'Login', ar: 'تسجيل الدخول' },
  signup: { en: 'Sign Up', ar: 'إنشاء حساب' },
  logout: { en: 'Logout', ar: 'تسجيل الخروج' },
  email: { en: 'Email', ar: 'البريد الإلكتروني' },
  password: { en: 'Password', ar: 'كلمة المرور' },
  username: { en: 'Username', ar: 'اسم المستخدم' },
  confirmPassword: { en: 'Confirm Password', ar: 'تأكيد كلمة المرور' },
  forgotPassword: { en: 'Forgot Password?', ar: 'نسيت كلمة المرور؟' },
  noAccount: { en: "Don't have an account?", ar: 'ليس لديك حساب؟' },
  hasAccount: { en: 'Already have an account?', ar: 'لديك حساب بالفعل؟' },
  
  // Navigation
  dashboard: { en: 'Dashboard', ar: 'لوحة التحكم' },
  earn: { en: 'Earn', ar: 'اكسب' },
  exchange: { en: 'Exchange', ar: 'تبادل' },
  withdraw: { en: 'Withdraw', ar: 'سحب' },
  settings: { en: 'Settings', ar: 'الإعدادات' },
  
  // Dashboard
  yourBalance: { en: 'Your Balance', ar: 'رصيدك' },
  coins: { en: 'Coins', ar: 'عملات' },
  usdBalance: { en: 'USD Balance', ar: 'رصيد الدولار' },
  earnCoins: { en: 'Earn Coins', ar: 'اكسب عملات' },
  conversionRate: { en: 'Conversion Rate', ar: 'سعر التحويل' },
  coinsPerUsd: { en: '1,000 coins = $0.01 USD', ar: '1,000 عملة = 0.01$ دولار' },
  
  // Exchange
  exchangeCoins: { en: 'Exchange Coins', ar: 'تبادل العملات' },
  coinsToExchange: { en: 'Coins to Exchange', ar: 'العملات للتبادل' },
  youWillReceive: { en: 'You will receive', ar: 'ستحصل على' },
  exchangeNow: { en: 'Exchange Now', ar: 'تبادل الآن' },
  exchangeHistory: { en: 'Exchange History', ar: 'سجل التبادل' },
  insufficientCoins: { en: 'Insufficient coins', ar: 'عملات غير كافية' },
  minimumExchange: { en: 'Minimum exchange: 1,000 coins ($0.01)', ar: 'الحد الأدنى للتبادل: 1,000 عملة (0.01$)' },
  
  // Withdraw
  withdrawFunds: { en: 'Withdraw Funds', ar: 'سحب الأموال' },
  withdrawTo: { en: 'Withdraw to PayPal', ar: 'سحب إلى باي بال' },
  minimumWithdraw: { en: 'Minimum withdrawal: $15.00', ar: 'الحد الأدنى للسحب: 15.00$' },
  paypalEmail: { en: 'PayPal Email', ar: 'بريد باي بال' },
  amount: { en: 'Amount', ar: 'المبلغ' },
  withdrawNow: { en: 'Withdraw Now', ar: 'سحب الآن' },
  withdrawHistory: { en: 'Withdrawal History', ar: 'سجل السحب' },
  pending: { en: 'Pending', ar: 'قيد الانتظار' },
  completed: { en: 'Completed', ar: 'مكتمل' },
  insufficientBalance: { en: 'Insufficient balance', ar: 'رصيد غير كافي' },
  
  // Settings
  profile: { en: 'Profile', ar: 'الملف الشخصي' },
  changePassword: { en: 'Change Password', ar: 'تغيير كلمة المرور' },
  currentPassword: { en: 'Current Password', ar: 'كلمة المرور الحالية' },
  newPassword: { en: 'New Password', ar: 'كلمة المرور الجديدة' },
  theme: { en: 'Theme', ar: 'المظهر' },
  lightMode: { en: 'Light Mode', ar: 'الوضع الفاتح' },
  darkMode: { en: 'Dark Mode', ar: 'الوضع الداكن' },
  language: { en: 'Language', ar: 'اللغة' },
  english: { en: 'English', ar: 'الإنجليزية' },
  arabic: { en: 'Arabic', ar: 'العربية' },
  
  // Messages
  loginSuccess: { en: 'Login successful!', ar: 'تم تسجيل الدخول بنجاح!' },
  signupSuccess: { en: 'Account created successfully!', ar: 'تم إنشاء الحساب بنجاح!' },
  exchangeSuccess: { en: 'Exchange successful!', ar: 'تم التبادل بنجاح!' },
  withdrawSuccess: { en: 'Withdrawal request submitted!', ar: 'تم تقديم طلب السحب!' },
  settingsSaved: { en: 'Settings saved!', ar: 'تم حفظ الإعدادات!' },
  errorOccurred: { en: 'An error occurred', ar: 'حدث خطأ' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  dir: 'ltr' | 'rtl';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // Fetch language preference from profile
      supabase
        .from('profiles')
        .select('language')
        .eq('user_id', user.id)
        .single()
        .then(({ data }) => {
          if (data?.language) {
            setLanguageState(data.language as Language);
          }
        });
    }
  }, [user]);

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    if (user) {
      await supabase
        .from('profiles')
        .update({ language: lang })
        .eq('user_id', user.id);
    }
  };

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  const dir = language === 'ar' ? 'rtl' : 'ltr';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
