import { forwardRef } from "react";
export const Input = forwardRef(function Input({ label, error, hint, id, className = "", ...props }, ref) {
    const inputId = id ?? props.name;
    return (<div className="flex flex-col gap-1.5">
      {label ? (<label htmlFor={inputId} className="text-sm font-medium text-slate-800">
          {label}
        </label>) : null}
      <input ref={ref} id={inputId} aria-invalid={Boolean(error)} aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined} className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${error
            ? "border-rose-500 focus:border-rose-600 focus:ring-rose-500"
            : "border-slate-300 focus:border-teal-600 focus:ring-teal-600"} ${className}`} {...props}/>
      {error ? (<p id={`${inputId}-error`} role="alert" className="text-xs font-medium text-rose-700">
          {error}
        </p>) : hint ? (<p id={`${inputId}-hint`} className="text-xs text-slate-500">
          {hint}
        </p>) : null}
    </div>);
});
