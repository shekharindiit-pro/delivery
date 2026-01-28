import React from "react";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  startIcon?: React.ReactNode;
  wrapperClassName?: string;
};

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = "", wrapperClassName = "", startIcon, ...props }, ref) => {
    const hasStart = Boolean(startIcon);

    return (
      <div className={["relative", wrapperClassName].join(" ").trim()}>
        {hasStart && (
          <div className="absolute left-4 top-4 pointer-events-none">
            {startIcon}
          </div>
        )}

        <textarea
          ref={ref}
          className={[
            "w-full rounded-[12px] border border-[#eff1f8] bg-white",
            "text-[14px] text-[#070f1b] placeholder:text-[#888889]",
            "outline-none transition-colors resize-none",
            "focus:border-[#0882df]/40 focus:ring-2 focus:ring-[#0882df]/10",
            "disabled:opacity-60 disabled:cursor-not-allowed",
            hasStart ? "pl-11 pr-4 pt-3 pb-4" : "px-4 py-3",
            className,
          ].join(" ")}
          {...props}
        />
      </div>
    );
  }
);

Textarea.displayName = "Textarea";


