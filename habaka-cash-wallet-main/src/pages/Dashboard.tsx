import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Coins, DollarSign, TrendingUp, Zap } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { NativeBanner } from '@/components/ads/NativeBanner';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const CONVERSION_RATE = 100000; // 1000 coins = $0.01 USD (100000 coins = $1)

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [balance, setBalance] = useState({ coins: 0, usd_balance: 0 });
  const [loading, setLoading] = useState(true);
  const [earning, setEarning] = useState(false);

  useEffect(() => {
    if (user) {
      fetchBalance();
    }
  }, [user]);

  const fetchBalance = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('user_balances')
      .select('coins, usd_balance')
      .eq('user_id', user.id)
      .single();

    if (data) {
      setBalance({
        coins: data.coins,
        usd_balance: Number(data.usd_balance),
      });
    }
    setLoading(false);
  };

  const handleEarn = async () => {
    if (!user || earning) return;
    
    setEarning(true);
    
    // Simulate earning coins (in production, this would have ad interaction logic)
    const coinsEarned = Math.floor(Math.random() * 10) + 5;
    
    const { error } = await supabase
      .from('user_balances')
      .update({ coins: balance.coins + coinsEarned })
      .eq('user_id', user.id);

    if (!error) {
      setBalance((prev) => ({ ...prev, coins: prev.coins + coinsEarned }));
      toast({
        title: `+${coinsEarned} ${t('coins')}!`,
        description: 'Keep earning to exchange for USD!',
      });
    }
    
    setTimeout(() => setEarning(false), 2000);
  };

  const usdValue = (balance.coins / CONVERSION_RATE).toFixed(4);

  return (
    <AppLayout title="earn">
      <div className="space-y-6">
        {/* Balance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-primary rounded-3xl p-6 shadow-xl text-primary-foreground"
        >
          <p className="text-sm opacity-80 mb-1">{t('yourBalance')}</p>
          
          <div className="flex items-center gap-6 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Coins className="h-6 w-6" />
                <span className="text-4xl font-display font-bold">{balance.coins.toLocaleString()}</span>
              </div>
              <p className="text-sm opacity-80">{t('coins')}</p>
            </div>
            
            <div className="h-16 w-px bg-primary-foreground/30" />
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="h-6 w-6" />
                <span className="text-4xl font-display font-bold">${balance.usd_balance.toFixed(2)}</span>
              </div>
              <p className="text-sm opacity-80">{t('usdBalance')}</p>
            </div>
          </div>

          <div className="bg-primary-foreground/10 rounded-xl p-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            <span className="text-sm font-semibold">
              {t('coinsPerUsd')}
            </span>
          </div>
        </motion.div>

        {/* Coin Value Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-elevated p-5 text-center"
        >
          <p className="text-sm text-muted-foreground mb-2">Your coins are worth</p>
          <p className="text-3xl font-display font-bold gradient-text">${usdValue} USD</p>
        </motion.div>

        {/* Earn Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Button
            onClick={handleEarn}
            disabled={earning}
            size="xl"
            className="w-full gradient-primary shadow-glow animate-pulse-glow font-display text-lg"
          >
            <Zap className={`h-6 w-6 ${earning ? 'animate-pulse' : ''}`} />
            {earning ? 'Earning...' : t('earnCoins')}
          </Button>
        </motion.div>

        {/* Native Banner Ad */}
        <NativeBanner />
      </div>
    </AppLayout>
  );
}
