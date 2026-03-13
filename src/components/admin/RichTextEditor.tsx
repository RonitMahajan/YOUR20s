import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Markdown } from 'tiptap-markdown';
import {
    Bold, Italic, Underline as UnderlineIcon, Quote, List,
    Heading2, Link as LinkIcon, Highlighter, Undo, Redo,
    Type, ListOrdered, Code, Baseline
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

const DENIM_HEX = '#4A72B2';

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export const RichTextEditor = ({ value, onChange, placeholder, className }: RichTextEditorProps) => {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: {
                    levels: [1, 2, 3],
                },
            }),
            TextStyle,
            Color,
            Underline,
            Highlight.configure({
                multicolor: false,
                HTMLAttributes: {
                    class: 'bg-denim/20 text-chocolate px-1 rounded-sm',
                    style: `background-color: ${DENIM_HEX}33;`,
                },
            }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-denim hover:underline cursor-pointer transition-all',
                },
            }),
            Placeholder.configure({
                placeholder: placeholder || 'Write your story...',
            }),
            Markdown.configure({
                html: true,
                tightLists: true,
                tightListClass: 'tight',
                bulletListMarker: '-',
                linkify: true,
                breaks: true,
            }),
        ],
        content: value,
        editorProps: {
            attributes: {
                class: 'prose prose-denim focus:outline-none max-w-none min-h-[400px] p-8 text-chocolate/80 leading-relaxed font-sans prose-headings:font-serif prose-headings:text-chocolate prose-headings:font-medium prose-p:font-normal prose-strong:text-chocolate prose-strong:font-bold prose-em:font-serif prose-em:italic prose-em:text-chocolate',
            },
        },
        onUpdate: ({ editor }) => {
            const markdown = (editor.storage as any).markdown.getMarkdown();
            onChange(markdown);
        },
    });

    useEffect(() => {
        if (editor && value !== (editor.storage as any).markdown.getMarkdown()) {
            editor.commands.setContent(value);
        }
    }, [value, editor]);

    if (!editor) {
        return null;
    }

    const ToolbarButton = ({
        icon: Icon,
        onClick,
        label,
        active = false,
        disabled = false,
        activeColor = false
    }: any) => (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={cn(
                "p-2.5 rounded transition-all group relative disabled:opacity-10",
                active
                    ? "bg-chocolate text-cream shadow-inner"
                    : activeColor
                        ? "text-denim bg-denim/5"
                        : "text-chocolate/40 hover:bg-chocolate/5 hover:text-chocolate"
            )}
            title={label}
        >
            <Icon size={16} strokeWidth={2.5} />
            <span className="absolute -top-9 left-1/2 -translate-x-1/2 bg-chocolate text-cream text-[8px] uppercase tracking-widest px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-all scale-95 group-hover:scale-100 whitespace-nowrap z-[100]">
                {label}
            </span>
        </button>
    );

    return (
        <div className={cn("border border-chocolate/10 bg-white overflow-hidden flex flex-col rounded-sm focus-within:border-denim-light focus-within:ring-1 focus-within:ring-denim-light/20 transition-all", className)}>
            <div className="flex flex-wrap items-center gap-1 p-3 border-b border-chocolate/5 bg-white shrink-0 sticky top-0 z-50">
                <div className="flex items-center gap-1 pr-1 border-r border-chocolate/5 mr-1">
                    <ToolbarButton
                        icon={Undo}
                        onClick={() => editor.chain().focus().undo().run()}
                        disabled={!editor.can().undo()}
                        label="Undo (Ctrl+Z)"
                    />
                    <ToolbarButton
                        icon={Redo}
                        onClick={() => editor.chain().focus().redo().run()}
                        disabled={!editor.can().redo()}
                        label="Redo (Ctrl+Y)"
                    />
                </div>

                <ToolbarButton
                    icon={Bold}
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    active={editor.isActive('bold')}
                    label="Bold"
                />
                <ToolbarButton
                    icon={Italic}
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    active={editor.isActive('italic')}
                    label="Italic"
                />
                <ToolbarButton
                    icon={UnderlineIcon}
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    active={editor.isActive('underline')}
                    label="Underline"
                />

                <div className="w-[1px] h-4 bg-chocolate/10 mx-2" />

                <ToolbarButton
                    icon={Baseline}
                    onClick={() => {
                        if (editor.isActive('textStyle', { color: DENIM_HEX })) {
                            editor.chain().focus().unsetColor().run();
                        } else {
                            editor.chain().focus().setColor(DENIM_HEX).run();
                        }
                    }}
                    activeColor={editor.isActive('textStyle', { color: DENIM_HEX })}
                    label="Denim Text Color"
                />
                <ToolbarButton
                    icon={Highlighter}
                    onClick={() => editor.chain().focus().toggleHighlight().run()}
                    active={editor.isActive('highlight')}
                    label="Denim Highlight"
                />

                <div className="w-[1px] h-4 bg-chocolate/10 mx-2" />

                <ToolbarButton
                    icon={Heading2}
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    active={editor.isActive('heading', { level: 2 })}
                    label="Heading"
                />
                <ToolbarButton
                    icon={Quote}
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    active={editor.isActive('blockquote')}
                    label="Quote"
                />
                <ToolbarButton
                    icon={List}
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    active={editor.isActive('bulletList')}
                    label="Bullet List"
                />
                <ToolbarButton
                    icon={ListOrdered}
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    active={editor.isActive('orderedList')}
                    label="Numbered List"
                />

                <div className="w-[1px] h-4 bg-chocolate/10 mx-2" />

                <ToolbarButton
                    icon={LinkIcon}
                    onClick={() => {
                        const url = window.prompt('Enter URL');
                        if (url) editor.chain().focus().setLink({ href: url }).run();
                    }}
                    active={editor.isActive('link')}
                    label="Add Link"
                />

                <div className="ml-auto px-4 hidden lg:flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-denim animate-pulse" />
                    <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-chocolate/30">Live Editorial Editor</span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar bg-white">
                <EditorContent editor={editor} />
            </div>

            <div className="px-5 py-3 bg-white border-t border-chocolate/5 flex justify-between items-center text-[9px] uppercase tracking-[0.2em] font-bold text-chocolate/40 shrink-0">
                <div className="flex gap-6">
                    <span className="flex items-center gap-2">
                        <span className="text-chocolate/20">Chars</span>
                        {(editor.storage as any).markdown.getMarkdown().length}
                    </span>
                    <span className="flex items-center gap-2">
                        <span className="text-chocolate/20">Words</span>
                        {editor.state.doc.textContent.split(/\s+/).filter(Boolean).length}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <Code size={10} className="text-denim" />
                    <span className="text-denim/60">Markdown Sync</span>
                </div>
            </div>
        </div>
    );
};
