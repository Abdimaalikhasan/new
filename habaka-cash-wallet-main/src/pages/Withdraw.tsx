import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Mail, History, Loader2, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const MIN_WITHDRAW = 15;

const withdrawSchema = z.object({
  amount: z.number().min(MIN_WITHDRAW, `Minimum withdrawal is $${MIN_WITHDRAW}`),
  paypalEmail: z.string().email('Invalid PayPal email'),
});

interface WithdrawRecord {
  id: string;
  amount: number;
  paypal_email: string;
  status: string;
  created_at: string;
}

export default function Withdraw() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [balance, setBalance] = useState(0);
  const [paypalEmail, setPaypalEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [history, setHistory] = useState<WithdrawRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);

    const [balanceRes, profileRes, historyRes] = await Promise.all([
      supabase
        .from('user_balances')
        .select('usd_balance')
        .eq('user_id', user.id)
        .single(),
      supabase
        .from('profiles')
        .select('paypal_email')
        .eq('user_id', user.id)
        .single(),
      supabase
        .from('withdraw_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

    if (balanceRes.data) {
      setBalance(Number(balanceRes.data.usd_balance));
    }

    if (profileRes.data?.paypal_email) {
      setPaypalEmail(profileRes.data.paypal_email);
    }

    if (historyRes.data) {
      setHistory(historyRes.data);
    }

    setLoading(false);
  };

  const handleWithdraw = async () => {
    if (!user) return;
    setErrors({});

    const amountNum = parseFloat(amount);
    const result = withdrawSchema.safeParse({ amount: amountNum, paypalEmail });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (amountNum > balance) {
      setErrors({ amount: t('insufficientBalance') });
      return;
    }

    setWithdrawing(true);

    // Update balance
    const newBalance = balance - amountNum;
    const { error: balanceError } = await supabase
      .from('user_balances')
      .update({ usd_balance: newBalance })
      .eq('user_id', user.id);

    if (balanceError) {
      toast({ title: t('errorOccurred'), variant: 'destructive' });
      setWithdrawing(false);
      return;
    }

    // Record withdrawal
    await supabase.from('withdraw_history').insert({
      user_id: user.id,
      amount: amountNum,
      paypal_email: paypalEmail,
      status: 'pending',
    });

    // Save PayPal email to profile
    await supabase
      .from('profiles')
      .update({ paypal_email: paypalEmail })
      .eq('user_id', user.id);

    setBalance(newBalance);
    setAmount('');
    toast({ title: t('withdrawSuccess') });
    fetchData();
    setWithdrawing(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-success" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-warning" />;
      default:
        return <AlertCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <AppLayout title="withdraw">
      <div className="space-y-6">
        {/* Current Balance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-success rounded-3xl p-6 text-center text-success-foreground shadow-xl"
        >
          <p className="text-sm opacity-80 mb-2">{t('usdBalance')}</p>
          <p className="text-5xl font-display font-bold">${balance.toFixed(2)}</p>
        </motion.div>

        {/* Withdraw Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-elevated p-6"
        >
          <h2 className="text-xl font-display font-semibold mb-5">{t('withdrawTo')}</h2>

          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="font-medium">{t('paypalEmail')}</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="email"
                  value={paypalEmail}
                  onChange={(e) => setPaypalEmail(e.target.value)}
                  className="pl-12 h-14 text-base rounded-xl"
                  placeholder="your@paypal.com"
                />
              </div>
              {errors.paypalEmail && (
                <p className="text-xs text-destructive">{errors.paypalEmail}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="font-medium">{t('amount')}</Label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-12 h-14 text-lg font-display rounded-xl"
                  placeholder="0.00"
                  step="0.01"
                  min={MIN_WITHDRAW}
                  max={balance}
                />
              </div>
              {errors.amount && (
                <p className="text-xs text-destructive">{errors.amount}</p>
              )}
              <p className="text-xs text-muted-foreground">{t('minimumWithdraw')}</p>
            </div>

            <Button
              onClick={handleWithdraw}
              disabled={withdrawing || !amount || !paypalEmail}
              size="lg"
              className="w-full h-14 font-display text-lg rounded-xl gradient-success"
              variant="success"
            >
              {withdrawing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                t('withdrawNow')
              )}
            </Button>
          </div>
        </motion.div>

        {/* Withdraw History */}
        {history.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card-elevated p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <History className="h-5 w-5 text-muted-foreground" />
              <h3 className="font-display font-semibold">{t('withdrawHistory')}</h3>
            </div>

            <div className="space-y-3">
              {history.map((record) => (
                <div
                  key={record.id}
                  className="flex justify-between items-center py-3 border-b border-border last:border-0"
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(record.status)}
                    <div>
                      <p className="font-display font-semibold">${Number(record.amount).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        {record.paypal_email}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs capitalize text-muted-foreground font-medium">
                      {t(record.status)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(record.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
