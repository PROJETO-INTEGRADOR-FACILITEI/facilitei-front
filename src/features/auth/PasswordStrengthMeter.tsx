import {
  evaluatePassword,
  type PasswordStrengthLevel,
} from "./passwordStrength";

type PasswordStrengthMeterProps = {
  password: string;
  userInputs?: string[];
  id: string;
};

type MeterLevel = Exclude<PasswordStrengthLevel, "empty" | "incomplete">;

const levelValue: Record<MeterLevel, number> = {
  weak: 1,
  reasonable: 2,
  strong: 3,
};

const activeSegmentClass: Record<
  MeterLevel,
  string
> = {
  weak: "bg-[#E98563]",
  reasonable: "bg-amber-400",
  strong: "bg-accent",
};

export function PasswordStrengthMeter({
  password,
  userInputs = [],
  id,
}: PasswordStrengthMeterProps) {
  const result = evaluatePassword(password, userInputs);

  if (result.level === "empty" || result.level === "incomplete") {
    return (
      <p id={id} className="mt-2 text-xs font-medium text-dark-subtle" aria-live="polite">
        Use pelo menos 12 caracteres.
      </p>
    );
  }

  const level: MeterLevel = result.level;
  const value = levelValue[level];

  return (
    <div id={id} className="mt-3 space-y-2" aria-live="polite">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-dark-subtle">Força da senha</span>
        <span className="font-extrabold text-dark-text">{result.label}</span>
      </div>

      <div
        className="grid grid-cols-3 gap-1.5"
        role="progressbar"
        aria-label="Força da senha"
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={value}
        aria-valuetext={result.label}
      >
        {[1, 2, 3].map((segment) => (
          <span
            key={segment}
            aria-hidden="true"
            className={`h-1.5 rounded-full transition-colors duration-200 ${
              segment <= value
                ? activeSegmentClass[level]
                : "bg-primary/10"
            }`}
          />
        ))}
      </div>

      <p className="text-xs leading-5 text-dark-subtle">{result.message}</p>
    </div>
  );
}
