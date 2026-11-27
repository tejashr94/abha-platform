export function Card({ title, subtitle, headerAction, className = "", children, ...props }) {
    return (<section className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`} {...props}>
      {title || subtitle || headerAction ? (<header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            {title ? (<h2 className="text-base font-semibold text-slate-900">{title}</h2>) : null}
            {subtitle ? (<p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>) : null}
          </div>
          {headerAction ? <div>{headerAction}</div> : null}
        </header>) : null}
      <div className="p-5">{children}</div>
    </section>);
}
