/**
 * ============================================================================
 * COMPONENT: Modal (AdminUI)
 * ============================================================================
 *
 * WHAT IS THIS?
 * A reusable, fully-accessible popup dialog built on top of Radix UI Dialog.
 * It provides a clean white card layout with a dimmed backdrop, keyboard
 * navigation (Escape key to close, focus trapping), a sleek scrollbar for long
 * content (capped at 90% viewport height), and automatic header & footer slots.
 *
 * ----------------------------------------------------------------------------
 * HOW TO RE-USE THIS COMPONENT:
 * ----------------------------------------------------------------------------
 * 1. Import the component:
 *    import { Modal } from "@/components/AdminUI";
 *
 * 2. Create a boolean state in your component:
 *    const [isModalOpen, setIsModalOpen] = useState(false);
 *
 * 3. Render the Modal in your JSX:
 *    <Modal
 *      open={isModalOpen}
 *      onOpenChange={setIsModalOpen}
 *      title="Delete Item"
 *      description="This action cannot be undone."
 *      size="sm"
 *      footer={
 *        <div className="flex justify-end gap-2 w-full">
 *          <button onClick={() => setIsModalOpen(false)}>Cancel</button>
 *          <button onClick={handleDelete}>Delete</button>
 *        </div>
 *      }
 *    >
 *      <p>Place your custom form, text, or preview elements here.</p>
 *    </Modal>
 *
 * ----------------------------------------------------------------------------
 * AVAILABLE SIZES (`size` prop):
 * - "sm"  : 384px  -> Best for small confirmation dialogs & delete alerts
 * - "md"  : 448px  -> Best for small forms with 1-2 inputs
 * - "lg"  : 576px  -> (Default) Best for standard forms & image previews
 * - "xl"  : 672px  -> Best for medium-to-large multi-column forms
 * - "2xl" : 896px  -> Best for wide data tables or rich editors
 * ============================================================================
 */

import React from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";

export type ModalSize = "sm" | "md" | "lg" | "xl" | "2xl";

const MODAL_SIZES: Record<ModalSize, string> = {
    sm: "max-w-sm",   // 384px - Ideal for small alerts & delete confirmations
    md: "max-w-md",   // 448px - Ideal for small prompt dialogs
    lg: "max-w-xl",   // 576px - (Default) Standard forms & previews
    xl: "max-w-2xl",  // 672px - Medium forms & multi-column modals
    "2xl": "max-w-4xl", // 896px - Large data tables or full editors
};

export interface ModalProps {
    /** Whether the modal is currently visible. */
    open: boolean;
    /** Callback fired when opening or closing. */
    onOpenChange: (open: boolean) => void;
    /** Modal title heading. */
    title?: React.ReactNode;
    /** Subtitle or helpful description. */
    description?: React.ReactNode;
    /** Lucide icon component or JSX element displayed above/beside the title. */
    icon?: React.ComponentType<{ className?: string }> | React.ReactNode;
    /** Maximum width breakpoint of the modal. Defaults to "lg". */
    size?: ModalSize;
    /** Main body content. */
    children?: React.ReactNode;
    /** Action buttons rendered at the bottom (Cancel, Save, etc.). */
    footer?: React.ReactNode;
    /** Optional additional Tailwind classes for the dialog card. */
    className?: string;
}

export default function Modal({
    open,
    onOpenChange,
    title,
    description,
    icon: IconComponent,
    size = "lg",
    children,
    footer,
    className = "",
}: ModalProps) {
    const sizeClass = MODAL_SIZES[size] || MODAL_SIZES.lg;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={`w-full ${sizeClass} max-h-[90vh] overflow-y-auto bg-white border border-[#D9D9D9] text-[#191A1D] rounded-2xl p-6 shadow-2xl flex flex-col [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-slate-400 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] ${className}`}
            >
                {(title || description || IconComponent) && (
                    <DialogHeader>
                        {IconComponent && (
                            <div className="mb-1">
                                {React.isValidElement(IconComponent) ? (
                                    IconComponent
                                ) : typeof IconComponent === "function" || typeof IconComponent === "object" ? (
                                    React.createElement(IconComponent as React.ComponentType<{ className?: string }>, {
                                        className: "w-5 h-5",
                                    })
                                ) : null}
                            </div>
                        )}
                        {title && (
                            <DialogTitle className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                                {title}
                            </DialogTitle>
                        )}
                        {description && (
                            <DialogDescription className="text-xs text-[#64748B]">
                                {description}
                            </DialogDescription>
                        )}
                    </DialogHeader>
                )}

                {children}

                {footer && (
                    <DialogFooter className="pt-3 gap-2 border-t border-[#F1F5F9]">
                        {footer}
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
}

export {
    DialogHeader as ModalHeader,
    DialogTitle as ModalTitle,
    DialogDescription as ModalDescription,
    DialogFooter as ModalFooter,
};
