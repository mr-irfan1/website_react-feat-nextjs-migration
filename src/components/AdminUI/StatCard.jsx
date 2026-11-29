import React from "react";

const VARIANT_STYLES = {
    rose: {
        bg: "bg-[#FFF1F2]",
        border: "border-[#FFE4E6]",
        text: "text-[#F43F5E]",
    },
    sky: {
        bg: "bg-[#F0F9FF]",
        border: "border-[#E0F2FE]",
        text: "text-[#0284C7]",
    },
    emerald: {
        bg: "bg-[#ECFDF5]",
        border: "border-[#D1FAE5]",
        text: "text-[#10B981]",
    },
    amber: {
        bg: "bg-[#FFFBEB]",
        border: "border-[#FEF3C7]",
        text: "text-[#F59E0B]",
    },
    indigo: {
        bg: "bg-[#EEF2FF]",
        border: "border-[#E0E7FF]",
        text: "text-[#4F46E5]",
    },
    purple: {
        bg: "bg-[#FAF5FF]",
        border: "border-[#F3E8FF]",
        text: "text-[#9333EA]",
    },
};

export default function StatCard({
    icon: IconComponent,
    label,
    value,
    variant = "sky",
    customIconStyle,
    className = "",
    onClick,
}) {
    const variantStyle = VARIANT_STYLES[variant] || VARIANT_STYLES.sky;

    return (
        <div
            onClick={onClick}
            className={`bg-white border border-[#D9D9D9] rounded-2xl p-3 sm:p-4 shadow-xs flex items-center gap-3 sm:gap-4 hover:shadow-md transition-shadow min-w-0 ${
                onClick ? "cursor-pointer" : ""
            } ${className}`}
        >
            <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                    customIconStyle || `${variantStyle.bg} ${variantStyle.border} ${variantStyle.text}`
                }`}
            >
                {React.isValidElement(IconComponent) ? (
                    IconComponent
                ) : IconComponent ? (
                    <IconComponent className="w-4 h-4 sm:w-5 sm:h-5 stroke-[1.8]" />
                ) : null}
            </div>
            <div className="min-w-0 flex-1">
                <div className="text-[11px] sm:text-xs text-[#64748B] font-medium truncate">{label}</div>
                <div className="text-xl sm:text-2xl font-bold text-[#0F172A] leading-tight mt-0.5">{value}</div>
            </div>
        </div>
    );
}
