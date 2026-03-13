import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Image as ImageIcon, Save, Globe, FileText } from 'lucide-react';
import { db } from '@/lib/firebase';
import { setDoc, doc, serverTimestamp, collection, getDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { RichTextEditor } from './RichTextEditor';

interface JournalEditorProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    post?: any;
}

export const JournalEditor = ({ isOpen, onClose, onSuccess, post }: JournalEditorProps) => {
    const [isLoading, setIsLoading] = useState(false);

    const { data: config } = useQuery({
        queryKey: ['blog-config-editor'],
        queryFn: async () => {
            const docSnap = await getDoc(doc(db, 'site_config', 'blog_config'));
            return docSnap.data();
        }
    });

    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        category: 'Perspectives',
        excerpt: '',
        content: '',
        read_time: '',
        image_url: '',
        meta_title: '',
        meta_description: '',
        meta_keywords: '',
        is_text_only: false
    });

    useEffect(() => {
        if (post) {
            setFormData({
                title: post.title || '',
                slug: post.slug || '',
                category: post.category || 'Perspectives',
                excerpt: post.excerpt || '',
                content: post.content || '',
                read_time: post.read_time || '',
                image_url: post.image_url || '',
                meta_title: post.meta_title || '',
                meta_description: post.meta_description || '',
                meta_keywords: post.meta_keywords || '',
                is_text_only: post.is_text_only || false
            });
        } else {
            setFormData({
                title: '',
                slug: '',
                category: 'Perspectives',
                excerpt: '',
                content: '',
                read_time: '',
                image_url: '',
                meta_title: '',
                meta_description: '',
                meta_keywords: '',
                is_text_only: false
            });
        }
    }, [post, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const postData = {
                ...formData,
                updated_at: serverTimestamp(),
            };

            if (!post) {
                (postData as any).created_at = serverTimestamp();
            }

            const postId = post?.id || doc(collection(db, "journal_posts")).id;
            await setDoc(doc(db, "journal_posts", postId), postData, { merge: true });

            toast.success(post ? "Blog post updated successfully" : "Blog post published successfully");
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.message || "Failed to save entry");
        } finally {
            setIsLoading(false);
        }
    };

    const generateSlug = () => {
        const slug = formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        setFormData(prev => ({ ...prev, slug }));
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[250] flex items-center justify-center p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-charcoal/40 backdrop-blur-sm"
                        onClick={onClose}
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-[95vw] md:max-w-3xl lg:max-w-5xl bg-cream shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
                    >
                        <div className="p-6 border-b border-chocolate/5 flex items-center justify-between bg-white shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-chocolate text-cream rounded-lg">
                                    <FileText size={18} />
                                </div>
                                <div>
                                    <h3 className="font-serif text-xl text-chocolate">{post ? 'Edit Blog Post' : 'New Blog Post'}</h3>
                                    <p className="text-[9px] uppercase tracking-widest text-chocolate/40 font-bold">Blog Management</p>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-chocolate/5 rounded-full transition-colors">
                                <X size={20} className="text-chocolate/40" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                            <section className="space-y-6">
                                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold text-denim-light border-b border-chocolate/5 pb-2">
                                    <ImageIcon size={12} /> Basic Information
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Title</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.title}
                                            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                            onBlur={generateSlug}
                                            className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                            placeholder="The Quiet Hours"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Slug</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.slug}
                                            onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                                            className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                            placeholder="the-quiet-hours"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 bg-chocolate/5 p-4 border border-chocolate/5 rounded-sm">
                                    <input
                                        type="checkbox"
                                        id="is_text_only"
                                        checked={formData.is_text_only}
                                        onChange={(e) => setFormData(prev => ({ ...prev, is_text_only: e.target.checked }))}
                                        className="w-4 h-4 text-denim-light bg-white border-chocolate/20 rounded focus:ring-denim-light"
                                    />
                                    <label htmlFor="is_text_only" className="text-xs text-chocolate font-medium cursor-pointer flex-1">
                                        Text-only Card Design
                                        <span className="block text-[10px] text-chocolate/50 font-normal mt-0.5">Check this to remove the image and display this article as a text-only quote card on the blog page.</span>
                                    </label>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Category</label>
                                        <select
                                            value={formData.category}
                                            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                                            className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                        >
                                            {config?.categories?.map((cat: string) => (
                                                <option key={cat} value={cat}>{cat}</option>
                                            ))}
                                            {!config?.categories && (
                                                <>
                                                    <option>Perspectives</option>
                                                    <option>Mindset</option>
                                                    <option>Style</option>
                                                    <option>Process</option>
                                                </>
                                            )}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Read Time</label>
                                        <input
                                            type="text"
                                            value={formData.read_time}
                                            onChange={(e) => setFormData(prev => ({ ...prev, read_time: e.target.value }))}
                                            className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                            placeholder="5 min read"
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40 block">Article Lead Asset</label>
                                        <div className="flex flex-col gap-4">
                                            <div className="relative w-full h-40 bg-white border border-chocolate/10 flex items-center justify-center overflow-hidden">
                                                {formData.image_url ? (
                                                    <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                                                ) : (
                                                    <ImageIcon className="text-chocolate/10" size={40} />
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Asset URL</label>
                                                <input
                                                    type="text"
                                                    value={formData.image_url}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
                                                    className="w-full bg-white border border-chocolate/10 px-4 py-3 text-xs focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                                    placeholder="Enter image URL..."
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-6">
                                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold text-denim-light border-b border-chocolate/5 pb-2">
                                    <FileText size={12} /> Content & Excerpt
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Excerpt</label>
                                    <textarea
                                        rows={2}
                                        value={formData.excerpt}
                                        onChange={(e) => setFormData(prev => ({ ...prev, excerpt: e.target.value }))}
                                        className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate resize-none"
                                        placeholder="Brief summary for cards..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Content</label>
                                    <RichTextEditor
                                        value={formData.content}
                                        onChange={(val) => setFormData(prev => ({ ...prev, content: val }))}
                                        placeholder="Write your story here..."
                                        className="min-h-[500px]"
                                    />
                                </div>
                            </section>

                            <section className="space-y-6">
                                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold text-denim-light border-b border-chocolate/5 pb-2">
                                    <Globe size={12} /> SEO Optimization
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Meta Title</label>
                                            <input
                                                type="text"
                                                value={formData.meta_title}
                                                onChange={(e) => setFormData(prev => ({ ...prev, meta_title: e.target.value }))}
                                                className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                                placeholder="Custom browser title..."
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Keywords</label>
                                            <input
                                                type="text"
                                                value={formData.meta_keywords}
                                                onChange={(e) => setFormData(prev => ({ ...prev, meta_keywords: e.target.value }))}
                                                className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                                placeholder="minimal, hoodie, genz (comma separated)"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Meta Description</label>
                                        <textarea
                                            rows={5}
                                            value={formData.meta_description}
                                            onChange={(e) => setFormData(prev => ({ ...prev, meta_description: e.target.value }))}
                                            className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate resize-none"
                                            placeholder="Custom search snippet..."
                                        />
                                    </div>
                                </div>
                            </section>
                        </form>

                        <div className="p-6 border-t border-chocolate/5 bg-white flex justify-end gap-4 shrink-0">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-8 py-4 text-[10px] uppercase tracking-widest font-bold text-chocolate/40 hover:text-chocolate transition-colors"
                            >
                                Discard
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isLoading}
                                className="bg-chocolate text-cream px-10 py-4 text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 hover:bg-denim-light transition-all disabled:opacity-50"
                            >
                                {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                {post ? 'Update Post' : 'Publish Post'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
