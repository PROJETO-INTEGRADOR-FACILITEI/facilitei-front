import { type ComponentProps } from "react";

type TextareaProps = ComponentProps<"textarea"> & {
  label?: string;
  name: string;
  /** Mensagem de erro do campo; deixa a borda vermelha e mostra o texto embaixo. */
  error?: string;
};

export function Textarea({
  label,
  name,
  className = "",
  error,
  ...props
}: TextareaProps) {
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
      <textarea
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={`
          w-full bg-dark-background/55 border rounded-2xl px-4 py-3.5
          text-dark-text placeholder-dark-subtle/50 min-h-[120px] resize-y
          transition-all duration-300 ease-out
          focus:outline-none focus:bg-dark-surface focus:ring-4
          disabled:opacity-50 disabled:cursor-not-allowed
          ${error
            ? "border-status-danger focus:border-status-danger focus:ring-status-danger/15"
            : "border-primary/15 focus:border-primary focus:ring-primary/10"}
          ${className}
        `}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-status-danger">
          {error}
        </p>
      )}
    </div>
  );
}
