import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Coins, DollarSign, History, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeBanner } from '@/components/ads/NativeBanner';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const CONVERSION_RATE = 100000; // 1000 coins = $0.01 USD (100000 coins = $1)
const MIN_EXCHANGE = 1000; // Minimum 1,000 coins to exchange

interface ExchangeRecord {
  id: string;
  coins_exchanged: number;
  usd_received: number;
  created_at: string;
}

export default function Exchange() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [balance, setBalance] = useState({ coins: 0, usd_balance: 0 });
  const [coinsToExchange, setCoinsToExchange] = useState('');
  const [history, setHistory] = useState<ExchangeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [exchanging, setExchanging] = useState(false);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);

    const [balanceRes, historyRes] = await Promise.all([
      supabase
        .from('user_balances')
        .select('coins, usd_balance')
        .eq('user_id', user.id)
        .single(),
      supabase
        .from('exchange_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

    if (balanceRes.data) {
      setBalance({
        coins: balanceRes.data.coins,
        usd_balance: Number(balanceRes.data.usd_balance),
      });
    }

    if (historyRes.data) {
      setHistory(historyRes.data);
    }

    setLoading(false);
  };

  const usdPreview = coinsToExchange
    ? (parseInt(coinsToExchange) / CONVERSION_RATE).toFixed(2)
    : '0.00';

  const handleExchange = async () => {
    if (!user || !coinsToExchange) return;

    const coins = parseInt(coinsToExchange);
    if (coins < MIN_EXCHANGE) {
      toast({
        title: t('minimumExchange'),
        variant: 'destructive',
      });
      return;
    }
    if (coins > balance.coins) {
      toast({
        title: t('insufficientCoins'),
        variant: 'destructive',
      });
      return;
    }

    setExchanging(true);

    const usdAmount = coins / CONVERSION_RATE;
    const newCoins = balance.coins - coins;
    const newUsd = balance.usd_balance + usdAmount;

    // Update balance
    const { error: balanceError } = await supabase
      .from('user_balances')
      .update({ coins: newCoins, usd_balance: newUsd })
      .eq('user_id', user.id);

    if (balanceError) {
      toast({ title: t('errorOccurred'), variant: 'destructive' });
      setExchanging(false);
      return;
    }

    // Record exchange
    await supabase.from('exchange_history').insert({
      user_id: user.id,
      coins_exchanged: coins,
      usd_received: usdAmount,
      exchange_rate: 1 / CONVERSION_RATE,
    });

    setBalance({ coins: newCoins, usd_balance: newUsd });
    setCoinsToExchange('');
    toast({ title: t('exchangeSuccess') });
    fetchData();
    setExchanging(false);
  };

  return (
    <AppLayout title="exchange">
      <div className="space-y-6">
        {/* Current Balance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-elevated p-5"
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
                <Coins className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <span className="font-display font-bold text-2xl">{balance.coins.toLocaleString()}</span>
                <p className="text-xs text-muted-foreground">{t('coins')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-success flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-success-foreground" />
              </div>
              <div className="text-right">
                <span className="font-display font-bold text-2xl">${balance.usd_balance.toFixed(2)}</span>
                <p className="text-xs text-muted-foreground">{t('usdBalance')}</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Exchange Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-elevated p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-display font-semibold">{t('exchangeCoins')}</h2>
            <span className="text-sm font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">
              1,000 coins = $0.01
            </span>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="font-medium">{t('coinsToExchange')}</Label>
              <div className="relative">
                <Coins className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="number"
                  value={coinsToExchange}
                  onChange={(e) => setCoinsToExchange(e.target.value)}
                  className="pl-12 h-14 text-lg font-display rounded-xl"
                  placeholder="0"
                  max={balance.coins}
                />
              </div>
            </div>

            <div className="flex items-center justify-center py-2">
              <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center">
                <ArrowRight className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>

            <div className="gradient-primary rounded-2xl p-5 text-center text-primary-foreground">
              <p className="text-sm opacity-80 mb-1">{t('youWillReceive')}</p>
              <p className="text-4xl font-display font-bold">${usdPreview}</p>
            </div>

            <Button
              onClick={handleExchange}
              disabled={exchanging || !coinsToExchange || parseInt(coinsToExchange) < MIN_EXCHANGE}
              size="lg"
              className="w-full h-14 font-display text-lg rounded-xl"
            >
              {exchanging ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                t('exchangeNow')
              )}
            </Button>
          </div>
        </motion.div>

        {/* Exchange History */}
        {history.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card-elevated p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <History className="h-5 w-5 text-muted-foreground" />
              <h3 className="font-display font-semibold">{t('exchangeHistory')}</h3>
            </div>

            <div className="space-y-3">
              {history.map((record) => (
                <div
                  key={record.id}
                  className="flex justify-between items-center py-3 border-b border-border last:border-0"
                >
                  <div>
                    <p className="font-semibold">
                      {record.coins_exchanged.toLocaleString()} {t('coins')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(record.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="text-success font-display font-bold text-lg">
                    +${Number(record.usd_received).toFixed(4)}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Native Banner Ad */}
        <NativeBanner />
      </div>
    </AppLayout>
  );
}
