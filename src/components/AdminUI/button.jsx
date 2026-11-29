import React, { forwardRef } from "react";
import { Loader2 } from "lucide-react";

const VARIANTS = {
    primary: "bg-[#1D68DC] hover:bg-[#1855B5] text-white shadow-sm border-0",
    success: "bg-[#2A9B61] hover:bg-[#238251] text-white shadow-sm border-0",
    outline: "bg-white hover:bg-slate-50 border border-[#D9D9D9] text-[#1E293B] shadow-xs",
    secondary: "bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#1E293B] border-0",
    danger: "bg-[#DC2626] hover:bg-[#B91C1C] text-white shadow-sm border-0",
    ghost: "bg-transparent hover:bg-slate-100 text-[#64748B] hover:text-[#0F172A] border-0",
};

const SIZES = {
    sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
    md: "h-10 px-4 py-2 text-sm rounded-xl gap-1.5",
    lg: "h-12 px-6 text-base rounded-2xl gap-2",
    icon: "h-10 w-10 p-2 rounded-xl justify-center",
};

const Button = forwardRef(function Button(
    {
        children,
        type = "button",
        variant = "primary",
        size = "md",
        icon: IconComponent,
        isLoading = false,
        disabled = false,
        className = "",
        ...props
    },
    ref
) {
    const variantClasses = VARIANTS[variant] || VARIANTS.primary;
    const sizeClasses = SIZES[size] || SIZES.md;

    return (
        <button
            ref={ref}
            type={type}
            disabled={disabled || isLoading}
            className={`font-medium transition-all flex items-center shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none ${variantClasses} ${sizeClasses} ${className}`}
            {...props}
        >
            {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : React.isValidElement(IconComponent) ? (
                IconComponent
            ) : IconComponent ? (
                <IconComponent className="w-4 h-4 stroke-[2.2] shrink-0" />
            ) : null}
            {children}
        </button>
    );
});

export default Button;
