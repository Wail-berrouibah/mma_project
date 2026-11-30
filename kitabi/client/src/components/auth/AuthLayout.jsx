export default function AuthLayout({
  step,
  title,
  subtitle,
  asideEyebrow,
  asideTitle,
  asideLede,
  asideMarks = [],
  footer,
  children,
}) {
  return (
    <main className="auth">
      <aside className="auth__aside">
        <div className="brand">
          <span className="brand__mark">K</span>
          <span className="brand__word">Kitabi</span>
        </div>

        <div>
          <p className="eyebrow">{asideEyebrow}</p>
          <h2 className="display">{asideTitle}</h2>
          <p className="lede">{asideLede}</p>
          {asideMarks.length > 0 && (
            <ul className="marks">
              {asideMarks.map((mark) => (
                <li key={mark}>{mark}</li>
              ))}
            </ul>
          )}
        </div>

        <p className="aside__foot">Vol. I — The Reading Room</p>
      </aside>

      <section className="auth__panel">
        <div className="auth__inner">
          {step && <p className="eyebrow">{step}</p>}
          <h1 className="title">{title}</h1>
          {subtitle && <p className="sub">{subtitle}</p>}
          {children}
          {footer}
        </div>
      </section>
    </main>
  )
}
