import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Save, Ticket, Percent, Calendar, DollarSign } from 'lucide-react';
import { db } from '@/lib/firebase';
import { setDoc, doc, serverTimestamp, collection } from 'firebase/firestore';
import { toast } from 'sonner';

interface CouponEditorProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    coupon?: any;
}

export const CouponEditor = ({ isOpen, onClose, onSuccess, coupon }: CouponEditorProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        code: '',
        discount_type: 'percentage',
        discount_value: '',
        min_order_amount: '',
        expires_at: '',
        is_active: true
    });

    useEffect(() => {
        if (coupon) {
            setFormData({
                code: coupon.code || '',
                discount_type: coupon.discount_type || 'percentage',
                discount_value: coupon.discount_value?.toString() || '',
                min_order_amount: coupon.min_order_amount?.toString() || '',
                expires_at: coupon.expires_at ? new Date(coupon.expires_at).toISOString().split('T')[0] : '',
                is_active: coupon.is_active ?? true
            });
        } else {
            setFormData({
                code: '',
                discount_type: 'percentage',
                discount_value: '',
                min_order_amount: '',
                expires_at: '',
                is_active: true
            });
        }
    }, [coupon, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const couponData = {
                ...formData,
                discount_value: parseFloat(formData.discount_value),
                min_order_amount: parseFloat(formData.min_order_amount || '0'),
                expires_at: formData.expires_at ? new Date(formData.expires_at).toISOString() : null,
                updated_at: serverTimestamp(),
            };

            if (!coupon) {
                (couponData as any).created_at = serverTimestamp();
            }

            const couponId = coupon?.id || doc(collection(db, "coupons")).id;
            await setDoc(doc(db, "coupons", couponId), couponData, { merge: true });

            toast.success(coupon ? "Campaign updated" : "Campaign activated");
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.message || "Failed to save campaign");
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
                        className="relative w-full max-w-md bg-cream shadow-2xl overflow-hidden flex flex-col"
                    >
                        <div className="p-6 border-b border-chocolate/5 flex items-center justify-between bg-white">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-chocolate text-cream rounded-lg">
                                    <Ticket size={18} />
                                </div>
                                <div>
                                    <h3 className="font-serif text-xl text-chocolate">{coupon ? 'Edit Campaign' : 'Initiate Reward'}</h3>
                                    <p className="text-[9px] uppercase tracking-widest text-chocolate/40 font-bold">Reward Engine</p>
                                </div>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-chocolate/5 rounded-full transition-colors">
                                <X size={20} className="text-chocolate/40" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-8">
                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Campaign Code</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.code}
                                    onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                                    className="w-full bg-white border border-chocolate/10 px-4 py-3 text-lg font-serif uppercase focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                    placeholder="WELCOME20"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Discount Type</label>
                                    <div className="flex bg-white border border-chocolate/10 p-1">
                                        <button
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, discount_type: 'percentage' }))}
                                            className={`flex-1 py-2 text-[10px] uppercase font-bold transition-all ${formData.discount_type === 'percentage' ? 'bg-chocolate text-cream' : 'text-chocolate/40'}`}
                                        >
                                            %
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, discount_type: 'fixed' }))}
                                            className={`flex-1 py-2 text-[10px] uppercase font-bold transition-all ${formData.discount_type === 'fixed' ? 'bg-chocolate text-cream' : 'text-chocolate/40'}`}
                                        >
                                            ₹
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Benefit Value</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            required
                                            value={formData.discount_value}
                                            onChange={(e) => setFormData(prev => ({ ...prev, discount_value: e.target.value }))}
                                            className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                            placeholder="20"
                                        />
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-chocolate/20">
                                            {formData.discount_type === 'percentage' ? <Percent size={14} /> : <span className="text-xs">₹</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">
                                    <div className="flex items-center gap-1"><DollarSign size={10} /> Qualification Threshold (Min spend)</div>
                                </label>
                                <input
                                    type="number"
                                    value={formData.min_order_amount}
                                    onChange={(e) => setFormData(prev => ({ ...prev, min_order_amount: e.target.value }))}
                                    className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                    placeholder="5000"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">
                                    <div className="flex items-center gap-1"><Calendar size={10} /> Campaign Expiry</div>
                                </label>
                                <input
                                    type="date"
                                    value={formData.expires_at}
                                    onChange={(e) => setFormData(prev => ({ ...prev, expires_at: e.target.value }))}
                                    className="w-full bg-white border border-chocolate/10 px-4 py-3 text-sm focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                />
                            </div>

                            <div className="flex items-center gap-3 bg-chocolate/5 p-4 rounded-lg">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={formData.is_active}
                                    onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                                    className="w-4 h-4 rounded border-chocolate/20 text-chocolate focus:ring-denim-light"
                                />
                                <label htmlFor="is_active" className="text-xs font-bold text-chocolate tracking-wide cursor-pointer">
                                    Activate campaign immediately
                                </label>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="flex-1 py-4 text-[10px] uppercase tracking-widest font-bold text-chocolate/40 hover:text-chocolate transition-colors border border-chocolate/5"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex-1 bg-chocolate text-cream py-4 text-[10px] uppercase tracking-widest font-bold flex items-center justify-center gap-2 hover:bg-denim-light transition-all disabled:opacity-50"
                                >
                                    {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                    {coupon ? 'Confirm Changes' : 'Launch Campaign'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
