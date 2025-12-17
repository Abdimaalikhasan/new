import { Logo } from './Logo';
import { useLanguage } from '@/contexts/LanguageContext';

interface AppHeaderProps {
  title?: string;
}

export function AppHeader({ title }: AppHeaderProps) {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="flex items-center justify-between h-16 px-4 max-w-lg mx-auto">
        <Logo size="sm" showText={false} />
        {title && (
          <h1 className="text-xl font-display font-bold">{t(title)}</h1>
        )}
        <div className="w-8" />
      </div>
    </header>
  );
}
