const SIZE_MAP = {
    sm: "h-4 w-4 border-2",
    md: "h-7 w-7 border-2",
    lg: "h-10 w-10 border-3",
};
export function Spinner({ size = "md", label = "Loading..." }) {
    return (<div role="status" className="inline-flex items-center gap-2.5 text-teal-700">
      <span aria-hidden="true" className={`animate-spin rounded-full border-teal-700 border-t-transparent ${SIZE_MAP[size]}`}/>
      <span className="text-sm font-medium text-slate-600">{label}</span>
    </div>);
}
