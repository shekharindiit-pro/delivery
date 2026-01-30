import React from "react";

export type SelectOption = {
  value: string;
  label: string;
};

export type SelectProps = Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "children"
> & {
  options: SelectOption[];
  placeholder?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  wrapperClassName?: string;
  error?: string;
};

export const Select: React.FC<SelectProps> = ({
  options,
  placeholder = "Select",
  startIcon,
  endIcon,
  value,
  className = "",
  wrapperClassName = "",
  error,
  ...props
}) => {
  const hasStart = Boolean(startIcon);
  const hasEnd = Boolean(endIcon);
  const isEmpty = value === undefined || value === null || String(value) === "";

  const selectedLabel =
    options.find((o) => o.value === String(value))?.label ?? "";

  return (
    <div className={["relative", wrapperClassName].join(" ").trim()}>
      {hasStart && (
        <div className={`absolute left-4  pointer-events-none ${error ? 'top-[17px]' : 'top-1/2 -translate-y-1/2'}`}>
          {startIcon}
        </div>
      )}

      {hasEnd && (
        <div className={`absolute right-4  pointer-events-none ${error ? 'top-[17px]' : 'top-1/2 -translate-y-1/2'}`}>
          {endIcon}
        </div>
      )}

      <div
        className={[
          "w-full h-[52px] rounded-[16px] border bg-white",
          "text-[13px] flex items-center outline-none",
          "transition-colors",
          error
            ? "border-red-500"
            : "border-[#eff1f8] focus-within:border-[#0882df]/40 focus-within:ring-2 focus-within:ring-[#0882df]/10",
          hasStart ? "pl-11" : "pl-4",
          hasEnd ? "pr-11" : "pr-4",
          isEmpty ? "text-[#888889]" : "text-[#070f1b]",
          className,
        ].join(" ")}
      >
        {isEmpty ? placeholder : selectedLabel}
      </div>

      <select
        value={value}
        className="absolute inset-0 opacity-0 cursor-pointer"
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}
    </div>
  );
};
