import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowLeftRight, Wallet, Settings } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/dashboard', icon: Sparkles, labelKey: 'earn' },
  { path: '/exchange', icon: ArrowLeftRight, labelKey: 'exchange' },
  { path: '/withdraw', icon: Wallet, labelKey: 'withdraw' },
  { path: '/settings', icon: Settings, labelKey: 'settings' },
];

export function BottomNav() {
  const { t } = useLanguage();
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border/50 safe-area-pb">
      <div className="flex items-center justify-around h-18 max-w-lg mx-auto py-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'relative flex flex-col items-center justify-center flex-1 h-full gap-1 transition-all duration-200',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute -top-2 h-1 w-10 gradient-primary rounded-full"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <div className={cn(
                'p-2 rounded-xl transition-colors',
                isActive && 'bg-primary/10'
              )}>
                <item.icon className={cn('h-5 w-5', isActive && 'text-primary')} />
              </div>
              <span className="text-[10px] font-medium">{t(item.labelKey)}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
