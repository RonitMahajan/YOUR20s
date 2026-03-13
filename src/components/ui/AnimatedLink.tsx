import { Link, LinkProps } from 'react-router-dom';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface AnimatedLinkProps extends Omit<LinkProps, 'className'> {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'muted';
}

export const AnimatedLink = ({
  children,
  className,
  variant = 'default',
  ...props
}: AnimatedLinkProps) => {
  return (
    <Link
      {...props}
      className={cn(
        'group relative inline-flex items-center gap-2 text-sm uppercase tracking-[0.1em]',
        variant === 'default' && 'text-foreground hover:text-denim',
        variant === 'muted' && 'text-muted-foreground hover:text-denim',
        className
      )}
    >
      <span className="relative">
        {children}
        <motion.span
          className="absolute bottom-0 left-0 h-px bg-denim origin-left"
          initial={{ scaleX: 0 }}
          whileHover={{ scaleX: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: '100%' }}
        />
        <span className="absolute bottom-0 left-0 w-0 h-px bg-denim transition-all duration-500 ease-editorial group-hover:w-full" />
      </span>
      <motion.span
        className="inline-block text-denim"
        initial={{ x: 0, opacity: 0.7 }}
        whileHover={{ x: 6, opacity: 1 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        →
      </motion.span>
    </Link>
  );
};
