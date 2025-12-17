import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { AppHeader } from './AppHeader';
import { BottomNav } from './BottomNav';
import { useLanguage } from '@/contexts/LanguageContext';

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
  showNav?: boolean;
}

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export function AppLayout({ children, title, showNav = true }: AppLayoutProps) {
  const { dir } = useLanguage();

  return (
    <div className="min-h-screen bg-background" dir={dir}>
      <AppHeader title={title} />
      <motion.main
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.3 }}
        className="pb-20 px-4 pt-4 max-w-lg mx-auto"
      >
        {children}
      </motion.main>
      {showNav && <BottomNav />}
    </div>
  );
}
