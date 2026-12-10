export default function SectionHeading({ number, label, title, subtitle }) {
  return (
    <div className="mb-10 md:mb-12">
      <div className="flex items-center gap-2.5 text-xs font-mono-tabular tracking-wider text-[var(--text-muted)] mb-3">
        <span className="text-[var(--accent-lime-text)] font-semibold">{number}</span>
        <span aria-hidden="true">/</span>
        <span className="uppercase">{label}</span>
      </div>
      <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] text-balance">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 max-w-2xl text-base text-[var(--text-secondary)] leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
