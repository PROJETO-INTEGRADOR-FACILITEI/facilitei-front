import { type ComponentProps, type ReactNode } from "react";

export type InputProps = ComponentProps<"input"> & {
  label?: string;
  name: string;
  endAdornment?: ReactNode;
  /** Mensagem de erro do campo; deixa a borda vermelha e mostra o texto embaixo. */
  error?: string;
};

export function Input({ label, name, className = "", endAdornment, error, ...props }: InputProps) {
  const errorId = error ? `${name}-error` : undefined;
  return (
    <div className="relative w-full group">
      {label && (
        <label
          htmlFor={name}
          className={`block text-sm font-medium mb-1.5 transition-colors ${
            error ? "text-status-danger" : "text-dark-subtle group-focus-within:text-accent"
          }`}
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={name}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className={`
            min-h-12 w-full rounded-xl border bg-dark-background/55 px-4 py-3 text-base sm:rounded-2xl
            text-dark-text placeholder-dark-subtle/50
            transition-all duration-300 ease-out
            focus:outline-none focus:bg-dark-surface focus:ring-4
            disabled:opacity-50 disabled:cursor-not-allowed
            ${error
              ? "border-status-danger focus:border-status-danger focus:ring-status-danger/15"
              : "border-primary/15 focus:border-primary focus:ring-primary/10"}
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
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-status-danger">
          {error}
        </p>
      )}
    </div>
  );
}
