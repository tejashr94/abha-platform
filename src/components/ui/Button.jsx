const VARIANT_CLASSES = {
    primary: "bg-teal-700 text-white hover:bg-teal-800 focus-visible:ring-teal-600 shadow-sm",
    secondary: "bg-sky-700 text-white hover:bg-sky-800 focus-visible:ring-sky-600 shadow-sm",
    outline: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 focus-visible:ring-teal-600",
    danger: "bg-rose-700 text-white hover:bg-rose-800 focus-visible:ring-rose-600 shadow-sm",
};
const SIZE_CLASSES = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-base",
};
export function Button({ variant = "primary", size = "md", isLoading = false, disabled, className = "", children, ...props }) {
    return (<button disabled={disabled || isLoading} className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`} {...props}>
      {isLoading ? (<span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"/>) : null}
      {children}
    </button>);
}
