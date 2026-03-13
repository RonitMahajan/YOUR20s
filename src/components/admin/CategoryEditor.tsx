import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Save, Layers, Hash } from 'lucide-react';
import { db } from '@/lib/firebase';
import { setDoc, doc, serverTimestamp, collection } from 'firebase/firestore';
import { toast } from 'sonner';

interface CategoryEditorProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    category?: any;
}

export const CategoryEditor = ({ isOpen, onClose, onSuccess, category }: CategoryEditorProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        image: '',
    });

    useEffect(() => {
        if (category) {
            setFormData({
                name: category.name || '',
                slug: category.slug || '',
                description: category.description || '',
                image: category.image || '',
            });
        } else {
            setFormData({
                name: '',
                slug: '',
                description: '',
                image: '',
            });
        }
    }, [category, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const categoryData = {
                ...formData,
                updated_at: serverTimestamp(),
            };

            if (!category || !category.created_at) {
                (categoryData as any).created_at = serverTimestamp();
            }

            const categoryId = category?.id || formData.slug.toLowerCase().replace(/\s+/g, '-');
            await setDoc(doc(db, "categories", categoryId), categoryData, { merge: true });

            toast.success(category ? "Collection updated successfully" : "Collection created successfully");
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.message || "Failed to save collection");
        } finally {
            setIsLoading(false);
        }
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
                        className="relative w-full max-w-xl bg-cream shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        <div className="p-6 border-b border-chocolate/5 flex items-center justify-between bg-white shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-chocolate text-cream rounded-lg">
                                    <Layers size={18} />
                                </div>
                                <div>
                                    <h3 className="font-serif text-xl text-chocolate">{category ? 'Edit Collection' : 'New Collection'}</h3>
                                    <p className="text-[9px] uppercase tracking-widest text-chocolate/40 font-bold">Category Architecture</p>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-chocolate/5 rounded-full transition-colors">
                                <X size={20} className="text-chocolate/40" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6 bg-cream overflow-y-auto custom-scrollbar">
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Display Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => {
                                                const name = e.target.value;
                                                setFormData(prev => ({
                                                    ...prev,
                                                    name,
                                                    slug: !category ? name.toLowerCase().replace(/\s+/g, '-') : prev.slug
                                                }));
                                            }}
                                            className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                            placeholder="e.g. Outerwear"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">URL Slug</label>
                                        <div className="relative">
                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-chocolate/20">
                                                <Hash size={14} />
                                            </div>
                                            <input
                                                type="text"
                                                required
                                                value={formData.slug}
                                                onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                                                className="w-full bg-white border border-chocolate/10 pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                                placeholder="outerwear"
                                                disabled={!!category}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Cover Image URL</label>
                                    <input
                                        type="text"
                                        value={formData.image}
                                        onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                                        className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                        placeholder="https://images.unsplash.com/..."
                                    />
                                    {formData.image && (
                                        <div className="mt-2 w-full h-32 bg-chocolate/5 overflow-hidden border border-chocolate/5">
                                            <img src={formData.image} alt="Preview" className="w-full h-full object-cover opacity-60" />
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Editorial Description</label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                        className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate h-24 resize-none"
                                        placeholder="Briefly describe this collection..."
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-6 border-t border-chocolate/5">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="px-6 py-3 text-[10px] uppercase tracking-widest font-bold text-chocolate/40 hover:text-chocolate transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="bg-chocolate text-cream px-8 py-3 text-[10px] uppercase tracking-widest font-bold flex items-center gap-2 hover:bg-denim-light transition-all disabled:opacity-50"
                                >
                                    {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                    {category ? 'Update Collection' : 'Create Collection'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
