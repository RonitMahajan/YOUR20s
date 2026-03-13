import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { useCart } from '@/contexts/CartContext';
import { convertToINR, formatPrice } from '@/lib/currency';
import { generateWhatsAppMessage } from '@/lib/whatsapp';
import { ArrowLeft, ArrowRight, Send, Loader2, CheckCircle2, Package, Sparkles, MapPin, ShoppingBag, TrendingUp } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { db, auth } from '@/lib/firebase';
import { collection, addDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { toast } from 'sonner';

const FREE_SHIPPING_THRESHOLD = 12000;
const SHIPPING_COST = 500;

const Checkout = () => {
    const { user, cartItems, cartTotal, appliedCoupon, clearCart }: any = useCart();
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [orderId, setOrderId] = useState('');

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        pincode: '',
    });

    useEffect(() => {
        if (user) {
            const fetchUserProfile = async () => {
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (userDoc.exists()) {
                    const data = userDoc.data();
                    setFormData({
                        fullName: data.name || '',
                        email: data.email || user.email || '',
                        phone: (data.shippingAddress && data.shippingAddress.phone) || '',
                        address: (data.shippingAddress && data.shippingAddress.addressLine1) || '',
                        city: (data.shippingAddress && data.shippingAddress.city) || '',
                        pincode: (data.shippingAddress && data.shippingAddress.pincode) || '',
                    });
                } else {
                    setFormData(prev => ({ ...prev, email: user.email || '', fullName: user.displayName || '' }));
                }
            };
            fetchUserProfile();
        }
    }, [user]);

    const cartTotalINR = convertToINR(cartTotal);
    const discountAmount = appliedCoupon
        ? appliedCoupon.discount_type === 'percentage'
            ? (cartTotalINR * appliedCoupon.discount_value) / 100
            : appliedCoupon.discount_value
        : 0;

    const subtotalAfterDiscount = Math.max(0, cartTotalINR - discountAmount);
    const shippingCost = subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
    const orderTotal = subtotalAfterDiscount + shippingCost;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };


    const sanitizeData = (data: any): any => {
        if (Array.isArray(data)) {
            return data.map(v => sanitizeData(v));
        } else if (data !== null && typeof data === 'object' && !(data instanceof Date)) {
            return Object.fromEntries(
                Object.entries(data).map(([k, v]) => [k, sanitizeData(v)])
            );
        }
        return data === undefined ? null : data;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const rawOrderData = {
                userId: user?.uid || 'guest',
                items: cartItems.map((item: any) => ({
                    id: item.id || '',
                    name: item.name || '',
                    price: item.price || 0,
                    quantity: item.quantity || 1,
                    size: item.size || null,
                    image: item.image_url || item.image || null
                })),
                shippingDetails: {
                    fullName: formData.fullName || '',
                    email: formData.email || '',
                    phone: formData.phone || '',
                    address: formData.address || '',
                    city: formData.city || '',
                    pincode: formData.pincode || '',
                },
                subtotal: cartTotalINR || 0,
                discount: discountAmount || 0,
                shipping: shippingCost || 0,
                totalAmount: orderTotal || 0,
                status: 'pending',
                createdAt: new Date().toISOString(),
                serverTimestamp: serverTimestamp(),
                couponCode: appliedCoupon?.code || null
            };

            const orderData = sanitizeData(rawOrderData);

            const docRef = await addDoc(collection(db, 'orders'), orderData);
            setOrderId(docRef.id);

            const whatsappUrl = generateWhatsAppMessage(
                cartItems,
                formData,
                cartTotalINR,
                shippingCost,
                orderTotal,
                discountAmount,
                appliedCoupon?.code || '',
                docRef.id
            );

            setOrderSuccess(true);
            if (typeof clearCart === 'function') clearCart();

            setTimeout(() => {
                window.open(whatsappUrl, '_blank');
            }, 1000);

        } catch (error) {
            console.error("Order creation failed:", error);
            toast.error("Failed to place order.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (orderSuccess) {
        return (
            <Layout>
                <div className="min-h-screen bg-cream flex flex-col items-center justify-center p-10 pt-32 text-center relative overflow-hidden">
                    <div className="grain-overlay opacity-[0.03]" />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                        className="relative z-10 max-w-2xl"
                    >
                        <div className="mb-12 opacity-10">
                            <CheckCircle2 size={120} strokeWidth={0.5} className="mx-auto text-chocolate" />
                        </div>
                        <h1 className="font-serif text-6xl md:text-[9rem] leading-[0.85] text-chocolate uppercase tracking-tighter mb-8">
                            Order<br />
                            <span className="italic opacity-30 lowercase">received</span>
                        </h1>
                        <p className="body-editorial text-chocolate/50 mb-12 italic">
                            Your order <b>#{orderId.slice(0, 8)}</b> has been successfully received.
                            We will contact you on WhatsApp to finalize payment and shipping.
                        </p>

                        <div className="flex flex-col md:flex-row gap-6 justify-center">
                            <button
                                onClick={() => navigate('/profile')}
                                className="group relative inline-flex items-center gap-4 bg-chocolate text-cream px-12 py-6 text-[10px] uppercase tracking-[0.4em] font-black hover:bg-denim-light transition-all overflow-hidden"
                            >
                                <span className="relative z-10 transition-transform group-hover:translate-x-2">Order Archive</span>
                                <ArrowRight size={14} className="relative z-10 group-hover:translate-x-2 transition-transform" />
                                <div className="absolute inset-0 bg-white/5 -translate-x-full group-hover:translate-x-0 transition-transform duration-700" />
                            </button>
                            <button
                                onClick={() => navigate('/')}
                                className="group relative inline-flex items-center gap-4 border-2 border-chocolate/10 text-chocolate px-12 py-6 text-[10px] uppercase tracking-[0.4em] font-black hover:bg-chocolate/5 transition-all"
                            >
                                <span className="relative z-10">Return Home</span>
                            </button>
                        </div>
                    </motion.div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="bg-cream min-h-screen pt-32 pb-24 relative overflow-hidden">
                <div className="grain-overlay opacity-[0.03]" />

                <section className="editorial-container relative z-10">
                    <div className="mb-20">
                        <Link to="/cart" className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] font-black text-chocolate/40 hover:text-chocolate transition-all group mb-12">
                            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                            Back to Cart
                        </Link>

                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1 }}
                        >
                            <div className="flex items-center gap-4 mb-8">
                                <span className="h-[1px] w-12 bg-chocolate/20"></span>
                                <p className="text-[10px] uppercase tracking-[0.4em] font-black text-denim-light">Shipping Details</p>
                            </div>
                            <h1 className="font-serif text-7xl md:text-[9rem] leading-none text-chocolate uppercase tracking-tighter">
                                Checkout<br />
                                <span className="italic opacity-30 lowercase">order</span>
                            </h1>
                        </motion.div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
                        <div className="lg:col-span-7">
                            <form onSubmit={handleSubmit} className="space-y-16">
                                <div className="space-y-12">
                                    <h3 className="text-[10px] uppercase tracking-[0.3em] font-black text-chocolate/20 flex items-center gap-3">
                                        <span className="h-[4px] w-[4px] bg-denim-light/40 rounded-full"></span>
                                        Contact Information
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <InputGroup label="Full Name" name="fullName" value={formData.fullName} onChange={handleInputChange} required />
                                        <InputGroup label="Email Address" name="email" type="email" value={formData.email} onChange={handleInputChange} required />
                                    </div>
                                    <InputGroup label="WhatsApp Number" name="phone" type="tel" value={formData.phone} onChange={handleInputChange} required />
                                </div>

                                <div className="space-y-12 pt-12 border-t border-chocolate/5">
                                    <h3 className="text-[10px] uppercase tracking-[0.3em] font-black text-chocolate/20 flex items-center gap-3">
                                        <span className="h-[4px] w-[4px] bg-denim-light/40 rounded-full"></span>
                                        Shipping Address
                                    </h3>
                                    <InputGroup label="Street Address" name="address" value={formData.address} onChange={handleInputChange} required isTextArea />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                        <InputGroup label="City" name="city" value={formData.city} onChange={handleInputChange} required />
                                        <InputGroup label="Pincode" name="pincode" value={formData.pincode} onChange={handleInputChange} required />
                                    </div>
                                </div>

                                <div className="pt-12">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full h-24 bg-chocolate text-cream text-[11px] uppercase font-black tracking-[0.5em] hover:bg-denim-light hover:shadow-2xl transition-all duration-700 relative overflow-hidden group/final shadow-2xl flex items-center justify-center gap-6"
                                    >
                                        {isSubmitting ? (
                                            <Loader2 size={24} className="animate-spin opacity-50" />
                                        ) : (
                                            <>
                                                <span className="relative z-10 transition-transform group-hover/final:translate-x-2">Place Order via WhatsApp</span>
                                                <Send size={16} className="relative z-10 group-hover/final:translate-x-2 group-hover/final:-translate-y-2 transition-transform" />
                                            </>
                                        )}
                                        <div className="absolute inset-0 bg-white/5 -translate-x-full group-hover/final:translate-x-0 transition-transform duration-700" />
                                    </button>
                                    <div className="mt-8 flex items-center gap-4 text-chocolate/30 opacity-60">
                                        <p className="text-[8px] uppercase tracking-[0.3em] font-black italic">Your order details will be sent via WhatsApp to finalize placement.</p>
                                    </div>
                                </div>
                            </form>
                        </div>

                        <div className="lg:col-span-5">
                            <div className="bg-white border border-chocolate/5 p-12 lg:sticky lg:top-32 shadow-[40px_40px_80px_-20px_rgba(0,0,0,0.04)]">
                                <h2 className="font-serif text-3xl text-chocolate mb-12 border-b border-chocolate/5 pb-8">Order Summary</h2>

                                <div className="space-y-10 mb-12 max-h-[400px] overflow-y-auto pr-4 custom-scrollbar">
                                    {cartItems.map((item: any) => (
                                        <div key={`${item.id}-${item.size}`} className="flex gap-6 group">
                                            <div className="w-16 h-20 bg-chocolate/5 border border-chocolate/5 overflow-hidden relative">
                                                {(item.image_url || item.image) ? (
                                                    <img src={item.image_url || item.image} alt={item.name} className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-[7px] uppercase font-black text-chocolate/20">Preview</div>
                                                )}
                                                <div className="absolute top-1 left-1 opacity-10">
                                                    <span className="font-serif text-[10px] italic text-chocolate">20</span>
                                                </div>
                                            </div>
                                            <div className="flex-1 flex flex-col justify-center">
                                                <h4 className="font-serif text-lg text-chocolate leading-tight mb-1">{item.name}</h4>
                                                <div className="flex justify-between items-baseline">
                                                    <p className="text-[8px] text-chocolate/40 uppercase tracking-widest font-black">
                                                        {item.size} <span className="opacity-20 mx-1">/</span> QTY: {item.quantity}
                                                    </p>
                                                    <p className="font-serif text-sm text-chocolate/60">
                                                        {formatPrice(convertToINR(((item.sale_price && item.sale_price < item.price) ? item.sale_price : item.price) * item.quantity))}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-6 pt-10 border-t border-chocolate/10 border-dashed">
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-[10px] uppercase tracking-[0.2em] font-black text-chocolate/30">Subtotal</span>
                                        <span className="font-serif text-lg text-chocolate/60">{formatPrice(cartTotalINR)}</span>
                                    </div>
                                    {appliedCoupon && (
                                        <div className="flex justify-between items-baseline text-denim-light">
                                            <span className="text-[10px] uppercase tracking-[0.2em] font-black">Discount applied</span>
                                            <span className="font-serif text-lg italic">-{formatPrice(discountAmount)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between items-baseline">
                                        <span className="text-[10px] uppercase tracking-[0.2em] font-black text-chocolate/30">Shipping</span>
                                        <span className="font-serif text-sm italic text-chocolate/60">{shippingCost === 0 ? 'Complimentary' : formatPrice(shippingCost)}</span>
                                    </div>

                                    <div className="pt-8 mt-8 border-t border-chocolate/10">
                                        <div className="flex justify-between items-baseline mb-2">
                                            <span className="text-[11px] uppercase tracking-[0.4em] font-black text-chocolate">Total Amount</span>
                                            <span className="font-serif text-4xl text-chocolate">{formatPrice(orderTotal)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </Layout>
    );
};

const InputGroup = ({ label, name, type = 'text', value, onChange, required, isTextArea = false }: any) => (
    <div className="space-y-4 group">
        <label htmlFor={name} className="text-[10px] uppercase tracking-[0.3em] font-black text-chocolate/60 group-focus-within:text-denim-light transition-colors">
            {label} {required && <span className="text-denim-light ml-1 text-lg leading-none inline-block">•</span>}
        </label>
        {isTextArea ? (
            <textarea
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
                rows={3}
                className="w-full bg-transparent border-b-2 border-chocolate/10 py-4 focus:outline-none focus:border-denim-light transition-all text-chocolate resize-none font-serif text-xl placeholder:text-chocolate/10"
                placeholder="Enter your address..."
            />
        ) : (
            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                required={required}
                className="w-full bg-transparent border-b-2 border-chocolate/10 py-4 focus:outline-none focus:border-denim-light transition-all text-chocolate font-serif text-xl placeholder:text-chocolate/10"
                placeholder="Enter details..."
            />
        )}
    </div>
);

export default Checkout;
