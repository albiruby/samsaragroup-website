/** The one <h1> of a top-level page, sized to leave the content in view. */
export default function PageTitle({ children, className = "" }) {
  return (
    <h1
      className={`text-balance font-display text-[clamp(28px,8.6vw,40px)] uppercase leading-[1.05] tracking-[-0.01em] text-on-surface lg:text-headline-lg ${className}`}
    >
      {children}
    </h1>
  );
}
