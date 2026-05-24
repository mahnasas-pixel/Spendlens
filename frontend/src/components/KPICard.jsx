export default function KPICard({ label, value, subtitle, icon, variant = 'default', onClick = null }) {
  const isClickable = !!onClick;

  return (
    <div
      className={`bg-surface-container-lowest p-stack-md flex flex-col justify-between h-32 transition-all duration-200 hover:bg-surface
        ${isClickable ? 'cursor-pointer hover:scale-[1.015] hover:shadow-md active:scale-[0.99]' : ''}`}
      onClick={onClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick(); } : undefined}
    >
      <div className="flex items-center justify-between">
        <span className="font-body text-[13px] leading-[1.2] tracking-[0.05em] font-medium text-on-surface-variant uppercase">
          {label}
        </span>
        {icon && (
          <span className={`material-symbols-outlined text-[20px] ${variant === 'error' ? 'text-error' : 'text-primary'}`}>
            {icon}
          </span>
        )}
      </div>
      <div className="flex items-end justify-between">
        <span className="font-headline text-[48px] leading-[1.1] tracking-[-0.02em] text-primary">
          {value}
        </span>
        {subtitle && (
          <span className={`font-body text-[16px] leading-[1.5] font-light ${variant === 'error' ? 'text-error' : 'text-outline'}
            ${isClickable ? 'underline decoration-1 underline-offset-2' : ''}`}>
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
