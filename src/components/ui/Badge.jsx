const TONE_CLASSES = {
    teal: "bg-teal-50 text-teal-800 ring-teal-200",
    blue: "bg-sky-50 text-sky-800 ring-sky-200",
    green: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    amber: "bg-amber-50 text-amber-800 ring-amber-200",
    red: "bg-rose-50 text-rose-800 ring-rose-200",
    slate: "bg-slate-100 text-slate-700 ring-slate-200",
};
export function Badge({ tone = "slate", children, className = "" }) {
    return (<span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${TONE_CLASSES[tone]} ${className}`}>
      {children}
    </span>);
}
