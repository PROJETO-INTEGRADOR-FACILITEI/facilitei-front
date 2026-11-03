import { type ComponentProps, type ReactNode } from "react";

export type InputProps = ComponentProps<"input"> & {
  label?: string;
  name: string;
  endAdornment?: ReactNode;
};

export function Input({ label, name, className = "", endAdornment, ...props }: InputProps) {
  return (
    <div className="relative w-full group">
      {label && (
        <label
          htmlFor={name}
          className="block text-sm font-medium text-dark-subtle mb-1.5 transition-colors group-focus-within:text-accent"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={name}
          name={name}
          className={`
            min-h-12 w-full rounded-xl border border-primary/15 bg-dark-background/55 px-4 py-3 text-base sm:rounded-2xl
            text-dark-text placeholder-dark-subtle/50
            transition-all duration-300 ease-out
            focus:outline-none focus:border-primary focus:bg-dark-surface focus:ring-4 focus:ring-primary/10
            disabled:opacity-50 disabled:cursor-not-allowed
            ${endAdornment ? "pr-12" : ""}
            ${className}
          `}
          {...props}
        />
        {endAdornment && (
          <div className="absolute inset-y-0 right-1 flex items-center">
            {endAdornment}
          </div>
        )}
      </div>
    </div>
  );
}
