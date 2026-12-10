import Image from 'next/image';

export function Logo({
  className = '',
  withText = true,
  size = 'sm',
  subtitle,
  hideTextOnSmall = false,
}: {
  className?: string;
  withText?: boolean;
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  /** Mark-only below 420px (header use, where back+search+menu compete for width). */
  hideTextOnSmall?: boolean;
}) {
  const sizes = {
    sm: { container: 'w-8 h-8 rounded-lg', text: 'text-base' },
    md: { container: 'w-9 h-9 rounded-xl', text: 'text-lg' },
    lg: { container: 'w-12 h-12 rounded-2xl', text: 'text-2xl' },
  };

  const s = sizes[size];

  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 group ${className}`}>
      <div
        className={`relative flex items-center justify-center ${s.container} overflow-hidden border transition-transform duration-200 group-hover:scale-105`}
        style={{
          backgroundColor: 'var(--surface-card)',
          borderColor: 'var(--border-2)',
        }}
      >
        <Image
          src="/Crazy Learners logo.png"
          alt="CrazyLearners mark"
          fill
          className="object-contain p-1"
          sizes="48px"
          priority
        />
      </div>
      {withText && (
        <div className={`leading-none text-left ${hideTextOnSmall ? 'hidden min-[420px]:block' : ''}`}>
          <span
            className={`font-extrabold tracking-tight ${s.text} block`}
            style={{ color: 'var(--text-1)' }}
          >
            Crazy<span style={{ color: 'var(--brand)' }}>Learners</span>
          </span>
          {subtitle && (
            <span
              className="block text-[10px] font-medium tracking-wide mt-0.5"
              style={{ color: 'var(--text-3)' }}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
