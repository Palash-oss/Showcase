import { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Magnetic } from './Magnetic';

interface CommonProps {
  children: ReactNode;
  variant?: 'crimson' | 'outline';
  cursorLabel?: string;
  className?: string;
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: never };
type AnchorProps = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/**
 * Magnetic button with Dennis-Snellenberg-style sliding fill curtain on hover.
 */
export function LiquidButton(props: ButtonProps | AnchorProps) {
  const {
    children,
    variant = 'crimson',
    cursorLabel = 'OPEN',
    className = '',
    ...rest
  } = props;

  const baseClass =
    variant === 'crimson'
      ? 'group relative inline-flex items-center justify-center gap-2 overflow-hidden bg-[#dc2626] px-5 py-3 font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#f3f0e8] transition-colors'
      : 'group relative inline-flex items-center justify-center gap-2 overflow-hidden border border-white/25 px-5 py-3 font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#f3f0e8] transition-colors hover:border-[#dc2626]';

  const fillClass =
    variant === 'crimson'
      ? 'pointer-events-none absolute inset-0 translate-y-[102%] rounded-t-[50%] bg-[#f3f0e8] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:rounded-none'
      : 'pointer-events-none absolute inset-0 translate-y-[102%] rounded-t-[50%] bg-[#dc2626] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:rounded-none';

  const contentClass =
    variant === 'crimson'
      ? 'relative z-10 inline-flex items-center gap-2 transition-colors duration-300 group-hover:text-[#09090b]'
      : 'relative z-10 inline-flex items-center gap-2 transition-colors duration-300 group-hover:text-[#f3f0e8]';

  if ('href' in props && props.href) {
    const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <Magnetic strength={0.22}>
        <a
          href={props.href}
          data-cursor={cursorLabel}
          className={`${baseClass} ${className}`}
          {...anchorProps}
        >
          <span aria-hidden="true" className={fillClass} />
          <span className={contentClass}>{children}</span>
        </a>
      </Magnetic>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <Magnetic strength={0.22}>
      <button
        data-cursor={cursorLabel}
        className={`${baseClass} ${className}`}
        {...buttonProps}
      >
        <span aria-hidden="true" className={fillClass} />
        <span className={contentClass}>{children}</span>
      </button>
    </Magnetic>
  );
}
