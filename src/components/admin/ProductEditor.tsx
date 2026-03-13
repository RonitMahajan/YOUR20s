import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Save, Package, DollarSign, BarChart3, Image as ImageIcon } from 'lucide-react';
import { db } from '@/lib/firebase';
import { setDoc, doc, serverTimestamp, collection, getDocs } from 'firebase/firestore';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Product } from '@/contexts/CartContext';
import { useQuery } from '@tanstack/react-query';

interface ProductEditorProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    product?: any;
}

export const ProductEditor = ({ isOpen, onClose, onSuccess, product }: ProductEditorProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const { data: categories = [] } = useQuery({
        queryKey: ['admin-categories'],
        queryFn: async () => {
            const categoriesRef = collection(db, 'categories');
            const querySnapshot = await getDocs(categoriesRef);
            return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
    });
    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        price: '',
        category: 'Hoodies',
        description: '',
        image_url: '',
        sale_price: '',
        discount_label: '',
        is_featured: false
    });
    const [sizes, setSizes] = useState<Record<string, number>>({});
    const [newSize, setNewSize] = useState('');
    const [newStock, setNewStock] = useState('');

    useEffect(() => {
        const defaultCategory = categories.length > 0 ? (categories[0] as any).name : 'Hoodies';
        if (product) {
            setFormData({
                name: product.name || '',
                sku: product.sku || '',
                price: product.price?.toString() || '',
                category: product.category || defaultCategory,
                description: product.description || '',
                image_url: product.image_url || '',
                sale_price: product.sale_price?.toString() || '',
                discount_label: product.discount_label || '',
                is_featured: product.is_featured || false
            });
            setSizes(product.sizes || {});
        } else {
            setFormData({
                name: '',
                sku: '',
                price: '',
                category: defaultCategory,
                description: '',
                image_url: '',
                sale_price: '',
                discount_label: '',
                is_featured: false
            });
            setSizes({});
            setNewSize('');
            setNewStock('');
        }
    }, [product, isOpen, categories]);

    const handleAddSize = () => {
        if (newSize && !sizes[newSize]) {
            const stock = parseInt(newStock) || 0;
            setSizes(prev => ({ ...prev, [newSize]: stock }));
            setNewSize('');
            setNewStock('');
        }
    };

    const handleRemoveSize = (size: string) => {
        setSizes(prev => {
            const next = { ...prev };
            delete next[size];
            return next;
        });
    };

    const handleStockUpdate = (size: string, stock: number) => {
        setSizes(prev => ({ ...prev, [size]: stock }));
    };

    const totalStock = Object.values(sizes).reduce((sum, s) => sum + s, 0);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const productData = {
                ...formData,
                price: parseFloat(formData.price) || 0,
                sale_price: formData.sale_price ? parseFloat(formData.sale_price) : null,
                discount_label: formData.discount_label || null,
                sizes,
                stock_quantity: totalStock,
                updated_at: serverTimestamp(),
            };

            if (!product || !product.created_at) {
                (productData as any).created_at = serverTimestamp();
            }

            const productId = product?.id || doc(collection(db, "products")).id;
            await setDoc(doc(db, "products", productId), productData, { merge: true });

            toast.success(product ? "Product updated successfully" : "Product added to collection");
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.message || "Failed to save product");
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
                        className="relative w-full max-w-[95vw] md:max-w-3xl lg:max-w-5xl bg-cream shadow-2xl overflow-hidden flex flex-col max-h-[95vh]"
                    >
                        <div className="p-6 border-b border-chocolate/5 flex items-center justify-between bg-white shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-chocolate text-cream rounded-lg">
                                    <Package size={18} />
                                </div>
                                <div>
                                    <h3 className="font-serif text-xl text-chocolate">{product ? 'Edit Product' : 'Add to Collection'}</h3>
                                    <p className="text-[9px] uppercase tracking-widest text-chocolate/40 font-bold">Inventory Management</p>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-chocolate/5 rounded-full transition-colors">
                                <X size={20} className="text-chocolate/40" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto overflow-x-hidden p-6 md:p-8 space-y-10 custom-scrollbar">
                            <section className="space-y-6">
                                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold text-denim-light border-b border-chocolate/5 pb-2">
                                    <BarChart3 size={12} /> Product Identity
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Product Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                            className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                            placeholder="Essential Hoodie"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">SKU / ID</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.sku}
                                            onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
                                            className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                            placeholder="ES-001"
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-6">
                                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold text-denim-light border-b border-chocolate/5 pb-2">
                                    <DollarSign size={12} /> Commercial Configuration
                                </div>
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                                    <div className="lg:col-span-1 space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Price (₹)</label>
                                            <input
                                                type="number"
                                                required
                                                value={formData.price}
                                                onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                                                className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                                placeholder="12000"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Category</label>
                                            <select
                                                value={formData.category}
                                                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                                                className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                            >
                                                {categories.map((cat: any) => (
                                                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Sale Price (₹) <span className="text-[8px] font-normal italic">(Optional)</span></label>
                                            <input
                                                type="number"
                                                value={formData.sale_price}
                                                onChange={(e) => setFormData(prev => ({ ...prev, sale_price: e.target.value }))}
                                                className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate placeholder:text-chocolate/10"
                                                placeholder="9999"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Discount Label <span className="text-[8px] font-normal italic">(e.g. -20%)</span></label>
                                            <input
                                                type="text"
                                                value={formData.discount_label}
                                                onChange={(e) => setFormData(prev => ({ ...prev, discount_label: e.target.value }))}
                                                className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate placeholder:text-chocolate/10"
                                                placeholder="LIMITED OFFER"
                                            />
                                        </div>
                                    </div>

                                    <div className="lg:col-span-2 space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Sizes & Inventory</label>
                                            <div className="flex flex-wrap sm:flex-nowrap gap-2">
                                                <input
                                                    type="text"
                                                    value={newSize}
                                                    onChange={(e) => setNewSize(e.target.value.toUpperCase())}
                                                    className="flex-1 min-w-[120px] bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light text-chocolate transition-all"
                                                    placeholder="Size (e.g. XL)"
                                                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSize())}
                                                />
                                                <input
                                                    type="number"
                                                    value={newStock}
                                                    onChange={(e) => setNewStock(e.target.value)}
                                                    className="w-full sm:w-24 bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light text-chocolate transition-all"
                                                    placeholder="Units"
                                                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSize())}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleAddSize}
                                                    className="w-full sm:w-auto bg-chocolate text-cream px-6 py-3 text-[10px] uppercase font-bold hover:bg-denim-light transition-all flex items-center justify-center"
                                                >
                                                    Add Size
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                                            {Object.entries(sizes).length > 0 ? (
                                                <div className="grid grid-cols-1 gap-2">
                                                    {Object.entries(sizes).map(([size, stock]) => (
                                                        <motion.div
                                                            layout
                                                            initial={{ opacity: 0, x: -10 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            key={size}
                                                            className="flex items-center gap-4 bg-white border border-chocolate/10 p-3 group hover:border-denim-light transition-colors"
                                                        >
                                                            <span className="text-xs font-bold text-chocolate min-w-[40px] uppercase tracking-tighter">{size}</span>
                                                            <div className="flex-1 flex items-center gap-2">
                                                                <span className="text-[10px] uppercase tracking-widest font-bold text-chocolate/30">Stock:</span>
                                                                <input
                                                                    type="number"
                                                                    value={stock}
                                                                    onChange={(e) => handleStockUpdate(size, parseInt(e.target.value) || 0)}
                                                                    className="w-full bg-transparent border-none text-sm focus:ring-0 text-chocolate p-0 font-medium"
                                                                    placeholder="0"
                                                                />
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveSize(size)}
                                                                className="text-chocolate/20 hover:text-red-500 p-2 transition-colors"
                                                            >
                                                                <X size={14} />
                                                            </button>
                                                        </motion.div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="py-8 text-center border border-dashed border-chocolate/10 bg-chocolate/[0.02]">
                                                    <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-chocolate/20">No sizes configured</p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40 flex justify-between pt-4 border-t border-chocolate/5">
                                            <span>Current Total Inventory</span>
                                            <span className={cn(
                                                "transition-colors",
                                                totalStock > 0 ? "text-denim" : "text-amber-600"
                                            )}>{totalStock} Units</span>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-6">
                                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-bold text-denim-light border-b border-chocolate/5 pb-2">
                                    <ImageIcon size={12} /> Assets & Visibility
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40 block">Product Imagery</label>
                                    <div className="flex flex-col gap-6">
                                        <div className="relative w-full h-64 md:h-80 bg-white border border-chocolate/10 flex items-center justify-center overflow-hidden">
                                            {formData.image_url ? (
                                                <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="flex flex-col items-center gap-2">
                                                    <ImageIcon className="text-chocolate/10" size={40} />
                                                    <p className="text-[10px] font-bold text-chocolate/20 uppercase tracking-widest">No Asset Loaded</p>
                                                </div>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Remote Asset URL</label>
                                            <input
                                                type="text"
                                                value={formData.image_url}
                                                onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
                                                className="w-full bg-white border border-chocolate/10 px-4 py-4 text-xs focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                                placeholder="Enter image URL (from Imgur, Cloudinary, etc.)"
                                            />
                                            <p className="text-[9px] text-muted-foreground">Since Storage is disabled, please paste direct links to your images here.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 bg-chocolate/5 p-4 rounded-lg">
                                        <input
                                            type="checkbox"
                                            id="is_featured"
                                            checked={formData.is_featured}
                                            onChange={(e) => setFormData(prev => ({ ...prev, is_featured: e.target.checked }))}
                                            className="w-4 h-4 rounded border-chocolate/20 text-chocolate focus:ring-denim-light"
                                        />
                                        <label htmlFor="is_featured" className="text-xs font-bold text-chocolate tracking-wide cursor-pointer">
                                            Featured in flagship collection
                                        </label>
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-2">
                                <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Editorial Description</label>
                                <textarea
                                    rows={4}
                                    value={formData.description}
                                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                    className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate resize-none"
                                    placeholder="Crafted for the quiet hours..."
                                />
                            </section>
                        </form>

                        <div className="p-6 border-t border-chocolate/5 bg-white flex justify-end gap-4">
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
                                {product ? 'Update Details' : 'Add Product'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
