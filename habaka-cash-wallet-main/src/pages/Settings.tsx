import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Lock, Mail, Sun, Moon, Globe, LogOut, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { AppLayout } from '@/components/AppLayout';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { NativeBanner } from '@/components/ads/NativeBanner';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const passwordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function Settings() {
  const { user, signOut } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({ username: '', paypal_email: '' });
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [paypalEmail, setPaypalEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [savingPaypal, setSavingPaypal] = useState(false);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('profiles')
      .select('username, paypal_email')
      .eq('user_id', user.id)
      .single();

    if (data) {
      setProfile({ username: data.username, paypal_email: data.paypal_email || '' });
      setPaypalEmail(data.paypal_email || '');
    }
  };

  const handleChangePassword = async () => {
    const result = passwordSchema.safeParse({ currentPassword, newPassword });
    if (!result.success) {
      toast({
        title: result.error.errors[0].message,
        variant: 'destructive',
      });
      return;
    }

    setSavingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      toast({ title: error.message, variant: 'destructive' });
    } else {
      toast({ title: t('settingsSaved') });
      setCurrentPassword('');
      setNewPassword('');
    }
    setSavingPassword(false);
  };

  const handleSavePaypal = async () => {
    if (!user) return;

    setSavingPaypal(true);
    const { error } = await supabase
      .from('profiles')
      .update({ paypal_email: paypalEmail })
      .eq('user_id', user.id);

    if (error) {
      toast({ title: t('errorOccurred'), variant: 'destructive' });
    } else {
      toast({ title: t('settingsSaved') });
    }
    setSavingPaypal(false);
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <AppLayout title="settings">
      <div className="space-y-5">
        {/* Logo Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center py-4"
        >
          <Logo size="lg" />
        </motion.div>

        {/* Profile Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-elevated p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <User className="h-4 w-4 text-primary-foreground" />
            </div>
            <h3 className="font-display font-semibold">{t('profile')}</h3>
          </div>

          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground">{t('username')}</Label>
              <p className="font-display font-medium text-lg">{profile.username}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{t('email')}</Label>
              <p className="font-medium">{user?.email}</p>
            </div>
          </div>
        </motion.div>

        {/* PayPal Email */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card-elevated p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center">
              <Mail className="h-4 w-4 text-accent-foreground" />
            </div>
            <h3 className="font-display font-semibold">{t('paypalEmail')}</h3>
          </div>

          <div className="space-y-3">
            <Input
              type="email"
              value={paypalEmail}
              onChange={(e) => setPaypalEmail(e.target.value)}
              placeholder="your@paypal.com"
              className="h-12 rounded-xl"
            />
            <Button
              onClick={handleSavePaypal}
              disabled={savingPaypal}
              size="sm"
              className="w-full rounded-xl"
            >
              {savingPaypal ? <Loader2 className="h-4 w-4 animate-spin" /> : t('save')}
            </Button>
          </div>
        </motion.div>

        {/* Change Password */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card-elevated p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
              <Lock className="h-4 w-4 text-secondary-foreground" />
            </div>
            <h3 className="font-display font-semibold">{t('changePassword')}</h3>
          </div>

          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="font-medium">{t('currentPassword')}</Label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="font-medium">{t('newPassword')}</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-12 rounded-xl"
              />
            </div>
            <Button
              onClick={handleChangePassword}
              disabled={savingPassword}
              size="sm"
              className="w-full rounded-xl"
            >
              {savingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : t('save')}
            </Button>
          </div>
        </motion.div>

        {/* Theme Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card-elevated p-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                {theme === 'light' ? (
                  <Sun className="h-4 w-4 text-secondary-foreground" />
                ) : (
                  <Moon className="h-4 w-4 text-secondary-foreground" />
                )}
              </div>
              <div>
                <h3 className="font-display font-semibold">{t('theme')}</h3>
                <p className="text-xs text-muted-foreground">
                  {theme === 'light' ? t('lightMode') : t('darkMode')}
                </p>
              </div>
            </div>
            <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
          </div>
        </motion.div>

        {/* Language Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card-elevated p-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                <Globe className="h-4 w-4 text-secondary-foreground" />
              </div>
              <h3 className="font-display font-semibold">{t('language')}</h3>
            </div>
            <div className="flex gap-2">
              <Button
                variant={language === 'en' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLanguage('en')}
                className="rounded-lg"
              >
                EN
              </Button>
              <Button
                variant={language === 'ar' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setLanguage('ar')}
                className="rounded-lg"
              >
                AR
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Native Banner Ad */}
        <NativeBanner />

        {/* Logout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <Button
            onClick={handleLogout}
            variant="destructive"
            size="lg"
            className="w-full h-12 font-display rounded-xl"
          >
            <LogOut className="h-5 w-5" />
            {t('logout')}
          </Button>
        </motion.div>

        {/* Version */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center py-6"
        >
          <p className="text-xs text-muted-foreground font-medium">{t('version')}</p>
        </motion.div>
      </div>
    </AppLayout>
  );
}
