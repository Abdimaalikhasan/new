import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
}

const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-14 w-14',
  xl: 'h-20 w-20',
};

export function Logo({ size = 'md', className, showText = true }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      {/* Logo Icon - Replace this div with <img src="/your-logo.png" /> when you have the logo */}
      <div className={cn(
        'gradient-primary rounded-2xl flex items-center justify-center font-display font-bold text-primary-foreground shadow-md',
        sizeClasses[size],
        size === 'sm' && 'text-sm rounded-xl',
        size === 'md' && 'text-lg',
        size === 'lg' && 'text-2xl',
        size === 'xl' && 'text-4xl rounded-3xl',
      )}>
        H
      </div>
      {showText && (
        <span className={cn(
          'font-display font-bold tracking-tight',
          size === 'sm' && 'text-lg',
          size === 'md' && 'text-xl',
          size === 'lg' && 'text-2xl',
          size === 'xl' && 'text-4xl',
        )}>
          <span className="gradient-text">HABAKA</span>
          <span className="text-foreground"> CASH</span>
        </span>
      )}
    </div>
  );
}