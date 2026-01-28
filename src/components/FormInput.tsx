import React, { useState } from "react";
import { Icon } from "@iconify/react";

export interface SelectOption {
  value: string;
  label: string;
}

export interface FormInputProps {
  // Field identification
  name: string;
  type?:
    | "text"
    | "email"
    | "password"
    | "number"
    | "tel"
    | "url"
    | "select"
    | "textarea";

  // Value and handlers
  value: string;
  onChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => void;
  onBlur?: (
    e: React.FocusEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => void;

  // Display
  label?: string;
  placeholder?: string;
  icon?: string;
  iconColor?: string;

  // Select specific
  options?: SelectOption[];

  // Validation
  error?: string;
  touched?: boolean;
  required?: boolean;

  // Styling variants
  variant?: "default" | "formField"; // default: simple, formField: with icon card wrapper

  // Additional props
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
  helpText?: string;
  showPasswordToggle?: boolean;

  // Textarea specific
  rows?: number;
}

const FormInput: React.FC<FormInputProps> = ({
  name,
  type = "text",
  value,
  onChange,
  onBlur,
  label,
  placeholder,
  icon,
  iconColor = "text-primary",
  options = [],
  error,
  touched,
  required = false,
  variant = "default",
  disabled = false,
  className = "",
  containerClassName = "",
  helpText,
  showPasswordToggle = true,
  rows = 4,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const isSelect = type === "select";
  const isTextarea = type === "textarea";
  const inputType = isPassword && showPassword ? "text" : type;

  const hasError = touched && error;

  // Base input classes
  const baseInputClasses = `w-full px-4 py-2.5 rounded-lg border text-sm text-dark-color outline-none transition-all focus:ring-2 bg-white ${
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/15"
      : "border-border-color/50 focus:border-primary focus:ring-primary/15"
  } ${disabled ? "bg-gray-50 cursor-not-allowed opacity-60" : ""} ${className}`;

  const inputClasses = isTextarea
    ? `${baseInputClasses} resize-y`
    : `${baseInputClasses} ${isPassword ? "pr-12" : ""}`;

  // Render the input/select/textarea element
  const renderInput = () => {
    if (isSelect) {
      return (
        <div className="relative">
          <select
            name={name}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            disabled={disabled}
            className={inputClasses + " pr-8"} // Add extra padding right for the pseudo-caret
            required={required}
            style={{
              // Override browser default select caret to the right
              backgroundPosition: "right 1rem center",
              backgroundRepeat: "no-repeat",
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg fill='none' stroke='gray' stroke-width='1' width='16' height='16' viewBox='0 0 16 16' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M13 6l-5 5-5-5'/%3E%3C/svg%3E\")",
              appearance: "none",
              WebkitAppearance: "none",
              MozAppearance: "none",
            }}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (isTextarea) {
      return (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
          className={inputClasses}
          required={required}
        />
      );
    }

    return (
      <div className="relative">
        <input
          type={inputType}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          className={inputClasses}
          required={required}
        />
        {isPassword && showPasswordToggle && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent text-font-color cursor-pointer hover:text-dark-color transition-colors p-0 flex items-center"
            disabled={disabled}
          >
            <Icon
              icon={showPassword ? "mdi:eye-off-outline" : "mdi:eye-outline"}
              className="text-xl"
            />
          </button>
        )}
      </div>
    );
  };

  // FormField variant (with icon card wrapper)
  if (variant === "formField") {
    return (
      <div className={`w-full md:w-1/2 px-2 mb-4 ${containerClassName}`}>
        <div className="bg-gradient-to-br from-white to-gray-50/50 p-5 rounded-xl border border-border-color/30 hover:border-primary/40 hover:shadow-md transition-all duration-300 group">
          <div className="flex items-start gap-3">
            {icon && (
              <div
                className={`${iconColor} bg-primary/10 p-2.5 rounded-lg group-hover:scale-110 transition-transform duration-300`}
              >
                <Icon icon={icon} className="text-xl" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              {label && (
                <label className="text-xs font-semibold text-font-color uppercase tracking-wider block mb-2">
                  {label} {required && <span className="text-red-500">*</span>}
                </label>
              )}
              {renderInput()}
              {hasError && (
                <p className="text-xs text-red-600 mt-1 mb-0">{error}</p>
              )}
              {!hasError && helpText && (
                <p className="text-xs text-font-color mt-2 mb-0">{helpText}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default variant (simple)
  return (
    <div className={`mb-4 ${containerClassName}`}>
      {label && (
        <label className="flex items-center gap-2 mb-2">
          {icon && <Icon icon={icon} className="text-lg text-primary" />}
          <span className="text-sm font-normal text-dark-color">
            {label} {required && <span className="text-red-500">*</span>}
          </span>
        </label>
      )}
      {renderInput()}
      {hasError && <p className="text-xs text-red-600 mt-1 mb-0">{error}</p>}
      {!hasError && helpText && (
        <p className="text-xs text-font-color mt-2 mb-0">{helpText}</p>
      )}
    </div>
  );
};

export default FormInput;
