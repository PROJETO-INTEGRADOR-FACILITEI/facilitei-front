import { useState } from "react";
import { EyeIcon, EyeSlashIcon } from "./Icons";
import { Input, type InputProps } from "./Input";

type PasswordInputProps = Omit<InputProps, "type" | "endAdornment">;

export function PasswordInput(props: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);
  const actionLabel = isVisible ? "Ocultar senha" : "Mostrar senha";

  return (
    <Input
      {...props}
      type={isVisible ? "text" : "password"}
      endAdornment={
        <button
          type="button"
          aria-label={actionLabel}
          aria-pressed={isVisible}
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => setIsVisible((current) => !current)}
          className="inline-flex size-11 items-center justify-center rounded-xl text-dark-subtle transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {isVisible ? (
            <EyeSlashIcon aria-hidden="true" className="size-5" />
          ) : (
            <EyeIcon aria-hidden="true" className="size-5" />
          )}
        </button>
      }
    />
  );
}
