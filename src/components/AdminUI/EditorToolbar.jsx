// Similar to Modal.tsx, this component also uses Radix UI via @/components/ui/dropdown-menu

import React from "react";
import { useEditorState } from "@tiptap/react";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
    Bold,
    Italic,
    Underline,
    Strikethrough,
    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignJustify,
    List,
    ListOrdered,
    Code,
    Image as ImageIcon,
    ChevronDown,
} from "lucide-react";

export default function EditorToolbar({
    editor,
    insertImagePrompt,
    className = "",
}) {
    const editorState = useEditorState({
        editor,
        selector: ({ editor: currentEditor }) => {
            if (!currentEditor) {
                return {
                    blockLabel: "Paragraph",
                    isBold: false,
                    isItalic: false,
                    isUnderline: false,
                    isStrike: false,
                    isCode: false,
                    isBullet: false,
                    isOrdered: false,
                    isAlignLeft: false,
                    isAlignCenter: false,
                    isAlignRight: false,
                    isAlignJustify: false,
                    isParagraph: false,
                    isHeading1: false,
                    isHeading2: false,
                    isHeading3: false,
                    isBlockquote: false,
                };
            }

            const isHeading1 = currentEditor.isActive("heading", { level: 1 });
            const isHeading2 = currentEditor.isActive("heading", { level: 2 });
            const isHeading3 = currentEditor.isActive("heading", { level: 3 });
            const isBlockquote = currentEditor.isActive("blockquote");

            let blockLabel = "Paragraph";
            if (isHeading1) blockLabel = "Heading 1";
            else if (isHeading2) blockLabel = "Heading 2";
            else if (isHeading3) blockLabel = "Heading 3";
            else if (isBlockquote) blockLabel = "Blockquote";

            return {
                blockLabel,
                isBold: currentEditor.isActive("bold"),
                isItalic: currentEditor.isActive("italic"),
                isUnderline: currentEditor.isActive("underline"),
                isStrike: currentEditor.isActive("strike"),
                isCode: currentEditor.isActive("codeBlock"),
                isBullet: currentEditor.isActive("bulletList"),
                isOrdered: currentEditor.isActive("orderedList"),
                isAlignLeft: currentEditor.isActive({ textAlign: "left" }),
                isAlignCenter: currentEditor.isActive({ textAlign: "center" }),
                isAlignRight: currentEditor.isActive({ textAlign: "right" }),
                isAlignJustify: currentEditor.isActive({ textAlign: "justify" }),
                isParagraph: currentEditor.isActive("paragraph"),
                isHeading1,
                isHeading2,
                isHeading3,
                isBlockquote,
            };
        },
    });

    const handleHeadingClick = (level) => {
        if (!editor) return;
        if (level === 0) {
            editor.chain().focus().setParagraph().run();
        } else {
            editor.chain().focus().toggleHeading({ level }).run();
        }
    };

    const handleBlockquoteClick = () => {
        if (!editor) return;
        editor.chain().focus().toggleBlockquote().run();
    };

    const handleBoldClick = () => {
        if (!editor) return;
        editor.chain().focus().toggleBold().run();
    };

    const handleItalicClick = () => {
        if (!editor) return;
        editor.chain().focus().toggleItalic().run();
    };

    const handleUnderlineClick = () => {
        if (!editor) return;
        editor.chain().focus().toggleUnderline().run();
    };

    const handleStrikeClick = () => {
        if (!editor) return;
        editor.chain().focus().toggleStrike().run();
    };

    const handleAlignClick = (align) => {
        if (!editor) return;
        editor.chain().focus().toggleTextAlign(align).run();
    };

    const handleBulletListClick = () => {
        if (!editor) return;
        editor.chain().focus().toggleBulletList().run();
    };

    const handleOrderedListClick = () => {
        if (!editor) return;
        editor.chain().focus().toggleOrderedList().run();
    };

    const handleCodeBlockClick = () => {
        if (!editor) return;
        editor.chain().focus().toggleCodeBlock({ language: "python" }).run();
    };

    const isBoldActive = editorState?.isBold ?? false;
    const isItalicActive = editorState?.isItalic ?? false;
    const isUnderlineActive = editorState?.isUnderline ?? false;
    const isStrikeActive = editorState?.isStrike ?? false;
    const isCodeActive = editorState?.isCode ?? false;
    const isBulletActive = editorState?.isBullet ?? false;
    const isOrderedActive = editorState?.isOrdered ?? false;
    const isAlignLeftActive = editorState?.isAlignLeft ?? false;
    const isAlignCenterActive = editorState?.isAlignCenter ?? false;
    const isAlignRightActive = editorState?.isAlignRight ?? false;
    const isAlignJustifyActive = editorState?.isAlignJustify ?? false;
    const blockLabel = editorState?.blockLabel ?? "Paragraph";

    const getBtnClass = (isActive) =>
        `p-1.5 rounded-lg border transition-colors cursor-pointer shadow-2xs ${isActive
            ? "bg-[#38141B] text-[#E2E8F0] border-[#CBD5E1]"
            : "bg-white text-[#475569] hover:text-[#1E293B] hover:bg-[#F1F5F9] border-[#E2E8F0] hover:border-[#8a6e74]"
        }`;

    return (
        <div
            className={`bg-white border-b border-[#E2E8F0] px-3 sm:px-6 py-2 flex h-auto min-h-max items-center gap-1 sm:gap-1.5 overflow-x-auto min-w-0 sticky top-0 z-20 shadow-xs ${className}`}
        >
            {/* Paragraph / Heading Selector */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white text-xs font-medium text-[#1E293B] hover:bg-[#F8FAFC] hover:border-[#8a6e74] transition-colors outline-none mr-1 cursor-pointer shrink-0"
                    >
                        <span>{blockLabel}</span>
                        <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align="start"
                    className="bg-white border border-[#E2E8F0] rounded-xl p-1 shadow-lg text-xs z-50 min-w-[130px]"
                >
                    <DropdownMenuItem
                        onClick={() => handleHeadingClick(0)}
                        className={`px-3 py-1.5 cursor-pointer rounded-lg hover:bg-[#F1F5F9] ${editorState?.isParagraph ? "font-bold text-[#38141B]" : ""
                            }`}
                    >
                        Paragraph
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() => handleHeadingClick(1)}
                        className={`px-3 py-1.5 font-bold cursor-pointer rounded-lg hover:bg-[#F1F5F9] ${editorState?.isHeading1 ? "text-[#38141B]" : ""
                            }`}
                    >
                        Heading 1
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() => handleHeadingClick(2)}
                        className={`px-3 py-1.5 font-semibold cursor-pointer rounded-lg hover:bg-[#F1F5F9] ${editorState?.isHeading2 ? "text-[#38141B]" : ""
                            }`}
                    >
                        Heading 2
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() => handleHeadingClick(3)}
                        className={`px-3 py-1.5 font-medium cursor-pointer rounded-lg hover:bg-[#F1F5F9] ${editorState?.isHeading3 ? "text-[#38141B]" : ""
                            }`}
                    >
                        Heading 3
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={handleBlockquoteClick}
                        className={`px-3 py-1.5 italic cursor-pointer rounded-lg hover:bg-[#F1F5F9] ${editorState?.isBlockquote ? "font-semibold text-[#38141B]" : ""
                            }`}
                    >
                        Blockquote
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Inline Formatting Buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
                <button
                    type="button"
                    onClick={handleBoldClick}
                    title="Bold (Ctrl+B)"
                    className={getBtnClass(isBoldActive)}
                >
                    <Bold className="w-3.5 h-3.5 stroke-[2.4]" />
                </button>
                <button
                    type="button"
                    onClick={handleItalicClick}
                    title="Italic (Ctrl+I)"
                    className={getBtnClass(isItalicActive)}
                >
                    <Italic className="w-3.5 h-3.5 stroke-[2.4]" />
                </button>
                <button
                    type="button"
                    onClick={handleUnderlineClick}
                    title="Underline (Ctrl+U)"
                    className={getBtnClass(isUnderlineActive)}
                >
                    <Underline className="w-3.5 h-3.5 stroke-[2.4]" />
                </button>
                <button
                    type="button"
                    onClick={handleStrikeClick}
                    title="Strikethrough"
                    className={getBtnClass(isStrikeActive)}
                >
                    <Strikethrough className="w-3.5 h-3.5 stroke-[2.4]" />
                </button>

                {/* Alignments */}
                <button
                    type="button"
                    onClick={() => handleAlignClick("left")}
                    title="Align Left"
                    className={getBtnClass(isAlignLeftActive)}
                >
                    <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => handleAlignClick("center")}
                    title="Align Center"
                    className={getBtnClass(isAlignCenterActive)}
                >
                    <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => handleAlignClick("right")}
                    title="Align Right"
                    className={getBtnClass(isAlignRightActive)}
                >
                    <AlignRight className="w-3.5 h-3.5" />
                </button>
                <button
                    type="button"
                    onClick={() => handleAlignClick("justify")}
                    title="Justify"
                    className={getBtnClass(isAlignJustifyActive)}
                >
                    <AlignJustify className="w-3.5 h-3.5" />
                </button>

                {/* Lists & Embeds */}
                <button
                    type="button"
                    onClick={handleBulletListClick}
                    title="Bullet List"
                    className={getBtnClass(isBulletActive)}
                >
                    <List className="w-3.5 h-3.5" />
                </button>
                <button
                    type="button"
                    onClick={handleOrderedListClick}
                    title="Numbered List"
                    className={getBtnClass(isOrderedActive)}
                >
                    <ListOrdered className="w-3.5 h-3.5" />
                </button>
                <button
                    type="button"
                    onClick={handleCodeBlockClick}
                    title="Code Block"
                    className={getBtnClass(isCodeActive)}
                >
                    <Code className="w-3.5 h-3.5" />
                </button>
                <button
                    type="button"
                    onClick={insertImagePrompt}
                    title="Insert Image"
                    className="p-1.5 rounded-lg border bg-[#861D1D] border-[#E2E8F0] text-white hover:bg-[#3B1014] hover:border-[#DFA43A] transition-colors shadow-2xs cursor-pointer shrink-0"
                >
                    <ImageIcon className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
}
