import React from "react";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  wrapperClassName?: string;
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { className = "", wrapperClassName = "", startIcon, endIcon, ...props },
    ref
  ) => {
    const hasStart = Boolean(startIcon);
    const hasEnd = Boolean(endIcon);

    return (
      <div className={["relative", wrapperClassName].join(" ").trim()}>
        {hasStart && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
            {startIcon}
          </div>
        )}

        {hasEnd && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            {endIcon}
          </div>
        )}

        <input
          ref={ref}
          className={[
            "w-full h-[52px] rounded-[16px] border border-[#eff1f8] bg-white",
            "text-[13px] text-[#070f1b] placeholder:text-[#888889]",
            "outline-none transition-colors",
            "focus:border-[#0882df]/40 focus:ring-2 focus:ring-[#0882df]/10",
            "disabled:opacity-60 disabled:cursor-not-allowed",
            hasStart ? "pl-11" : "pl-4",
            hasEnd ? "pr-11" : "pr-4",
            className,
          ].join(" ")}
          {...props}
        />
      </div>
    );
  }
);

Input.displayName = "Input";
