import React, { useId, useState } from "react";

interface TextFieldProps {
  id?: string;
  type?: string;
  placeholder?: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
  touched?: boolean;
  disabled?: boolean;

  /** Optional left icon (SVG URL recommended) */
  leftIconSrc?: string;
  leftIconAlt?: string;

  /** For password fields: optional eye icon (SVG URL recommended) */
  passwordToggleIconSrc?: string;
  passwordToggleIconSrcOff?: string;
  passwordToggleIconAlt?: string;
  showPasswordToggle?: boolean;

  className?: string;
}

const TextField = ({
  id,
  type = "text",
  placeholder,
  name,
  value,
  onChange,
  onBlur,
  error = "",
  touched = false,
  disabled = false,
  leftIconSrc,
  leftIconAlt = "",
  passwordToggleIconSrc,
  passwordToggleIconSrcOff,
  passwordToggleIconAlt = "",
  showPasswordToggle = true,
  className = "",
}: TextFieldProps) => {
  const reactId = useId();
  const inputId = id ?? `${name}-${reactId}`;

  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;
  const toggleIconSrc =
    isPassword && showPassword
      ? passwordToggleIconSrcOff || passwordToggleIconSrc
      : passwordToggleIconSrc;

  const hasError = Boolean(touched && error);

  return (
    <div className={`w-full mb-4 ${className}`}>
      <div
        className={[
          "bg-white border border-[#EFF1F8] h-[56px] w-full rounded-2xl px-5",
          "flex items-center gap-2 transition-all",
          "focus-within:ring-2 focus-within:ring-primary/10",
          hasError
            ? "border-red-500 focus-within:ring-red-200/60"
            : "hover:border-primary/20",
          disabled ? "opacity-60 cursor-not-allowed" : "",
        ].join(" ")}
      >
        {leftIconSrc && (
          <img
            src={leftIconSrc}
            alt={leftIconAlt}
            className="w-5 h-5 shrink-0"
            aria-hidden={leftIconAlt ? undefined : true}
          />
        )}

        <input
          id={inputId}
          name={name}
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          className={[
            "flex-1 w-full bg-transparent outline-none",
            "text-[14px] text-[#0F0F0F] placeholder:text-[#7D7D7D]",
            disabled ? "cursor-not-allowed" : "",
          ].join(" ")}
        />

        {isPassword && showPasswordToggle && toggleIconSrc && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="p-0 bg-transparent border-0 cursor-pointer shrink-0"
            disabled={disabled}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            <img
              src={toggleIconSrc}
              alt={passwordToggleIconAlt}
              className="w-5 h-5"
              aria-hidden={passwordToggleIconAlt ? undefined : true}
            />
          </button>
        )}
      </div>

      {hasError && <div className="text-red-500 text-xs mt-1">{error}</div>}
    </div>
  );
};

export default TextField;
