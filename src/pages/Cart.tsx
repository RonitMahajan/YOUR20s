import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, X as CloseIcon, Loader2, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { useCart } from '@/contexts/CartContext';
import { getINRPrice, convertToINR, formatPrice } from '@/lib/currency';

import { useState } from 'react';
import { seedCoupons } from '@/data/products';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { toast } from 'sonner';

const FREE_SHIPPING_THRESHOLD = 12000;
const SHIPPING_COST = 500;

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, cartTotal, appliedCoupon, applyCoupon, removeCoupon } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [isApplying, setIsApplying] = useState(false);
  const navigate = useNavigate();

  const cartTotalINR = convertToINR(cartTotal);

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setIsApplying(true);

    try {
      const couponsRef = collection(db, 'coupons');
      const q = query(
        couponsRef,
        where('code', '==', couponCode.toUpperCase()),
        where('is_active', '==', true),
        limit(1)
      );

      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        const localCoupon = seedCoupons.find(c => c.code === couponCode.toUpperCase());
        if (localCoupon) {
          if (localCoupon.min_order_amount && cartTotalINR < localCoupon.min_order_amount) {
            toast.error(`Minimum order amount of ${formatPrice(localCoupon.min_order_amount)} required`);
          } else {
            applyCoupon(localCoupon);
            toast.success(`Seed Coupon "${localCoupon.code}" applied!`);
            setCouponCode('');
          }
          return;
        }
        toast.error("Invalid or inactive coupon code");
        return;
      }

      const data = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as any;

      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        toast.error("This coupon has expired");
        return;
      }

      if (data.min_order_amount && cartTotalINR < data.min_order_amount) {
        toast.error(`Minimum order amount of ${formatPrice(data.min_order_amount)} required`);
        return;
      }

      applyCoupon(data);
      toast.success(`Coupon "${data.code}" applied!`);
      setCouponCode('');
    } catch (error) {
      const localCoupon = seedCoupons.find(c => c.code === couponCode.toUpperCase());

      if (localCoupon) {
        if (localCoupon.min_order_amount && cartTotalINR < localCoupon.min_order_amount) {
          toast.error(`Minimum order amount of ${formatPrice(localCoupon.min_order_amount)} required`);
        } else {
          applyCoupon(localCoupon);
          toast.success(`Seed Coupon "${localCoupon.code}" applied!`);
          setCouponCode('');
        }
      } else {
        toast.error("Failed to verify coupon");
      }
    } finally {
      setIsApplying(false);
    }
  };

  const onRemoveCoupon = () => {
    removeCoupon();
    toast.info("Coupon removed");
  };

  const discountAmount = appliedCoupon
    ? appliedCoupon.discount_type === 'percentage'
      ? (cartTotalINR * appliedCoupon.discount_value) / 100
      : appliedCoupon.discount_value
    : 0;

  const subtotalAfterDiscount = Math.max(0, cartTotalINR - discountAmount);
  const shippingCost = subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const orderTotal = subtotalAfterDiscount + shippingCost;

  if (cartItems.length === 0) {
    return (
      <Layout>
        <div className="bg-cream min-h-screen flex flex-col items-center justify-center p-10 pt-32 text-center relative overflow-hidden">
          <div className="grain-overlay opacity-[0.03]" />

          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02] select-none">
            <span className="font-serif text-[60vw] text-chocolate leading-none">VOID</span>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10"
          >
            <div className="mb-12 opacity-10">
              <ShoppingBag size={120} strokeWidth={0.5} className="mx-auto text-chocolate border border-chocolate rounded-full p-8" />
            </div>
            <h1 className="font-serif text-6xl md:text-9xl text-chocolate uppercase tracking-tighter mb-8 leading-[0.8]">
              Your Cart<br />
              <span className="italic opacity-30 lowercase">is empty</span>
            </h1>
            <p className="body-editorial text-chocolate/50 mb-12 max-w-md mx-auto">
              You haven't added anything to your cart yet. Explore our shop to find your favorite items.
            </p>
            <button
              onClick={() => navigate('/collection')}
              className="group relative inline-flex items-center gap-6 bg-chocolate text-cream px-16 py-8 text-[11px] uppercase tracking-[0.5em] font-black hover:bg-denim-light transition-all overflow-hidden"
            >
              <span className="relative z-10 transition-transform group-hover:translate-x-2">Shop Collection</span>
              <ArrowRight size={14} className="relative z-10 group-hover:translate-x-2 transition-transform" />
              <div className="absolute inset-0 bg-white/5 -translate-x-full group-hover:translate-x-0 transition-transform duration-700" />
            </button>
          </motion.div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-cream min-h-screen pt-32 pb-24 relative overflow-hidden">
        <div className="grain-overlay opacity-[0.03]" />

        <div className="absolute top-[20%] right-[-10%] flex items-center justify-center pointer-events-none opacity-[0.02] select-none rotate-90">
          <span className="font-serif text-[30vw] text-chocolate leading-none tracking-tighter">CART</span>
        </div>

        <section className="editorial-container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-32 items-end mb-24">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-8"
            >
              <div className="flex items-center gap-4 mb-10">
                <span className="h-[1px] w-12 bg-chocolate/20"></span>
                <p className="text-[10px] uppercase tracking-[0.4em] font-black text-denim-light">Your Items</p>
              </div>
              <h1 className="font-serif text-8xl md:text-[11rem] leading-[0.85] text-chocolate uppercase tracking-tighter">
                Shopping<br />
                <span className="italic opacity-30">Cart</span>
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="lg:col-span-4 pb-4"
            >
              <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40 leading-relaxed max-w-xs">
                Review your items before proceeding to checkout. We'll hold these for you while you shop.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">

            <div className="lg:col-span-7 flex flex-col">
              <div className="flex justify-between items-center pb-6 border-b border-chocolate/10 mb-12">
                <span className="text-[10px] uppercase tracking-[0.4em] font-black text-chocolate/30">Item Details</span>
                <span className="text-[10px] uppercase tracking-[0.4em] font-black text-chocolate/30">Price</span>
              </div>

              <div className="space-y-20">
                <AnimatePresence>
                  {cartItems.map((item, index) => (
                    <motion.div
                      key={`${item.id}-${item.size}`}
                      initial={{ opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ duration: 0.8, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                      className="flex flex-col md:flex-row gap-12 items-start md:items-center group"
                    >
                      <Link to={`/product/${item.id}`} className="block w-full md:w-48 aspect-[4/5] overflow-hidden bg-white border border-chocolate/5 relative group-hover:border-chocolate/20 transition-colors">
                        {item.image_url || item.image ? (
                          <img
                            src={item.image_url || item.image}
                            alt={item.name}
                            className="w-full h-full object-cover transition-all duration-1000 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[8px] uppercase font-black text-chocolate/20">Preview</div>
                        )}
                        <div className="absolute bottom-4 left-4 z-20">
                          <span className="font-serif text-sm italic text-chocolate/20">Item 0{index + 1}</span>
                        </div>
                      </Link>

                      <div className="flex-1 space-y-6">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <p className="text-[9px] uppercase tracking-[0.4em] font-black text-denim-light mb-3">{item.category}</p>
                            <Link to={`/product/${item.id}`} className="font-serif text-4xl text-chocolate hover:text-denim-light transition-colors leading-tight block">
                              {item.name}
                            </Link>
                          </div>
                        </div>

                        <div className="flex items-center gap-12">
                          <div className="flex flex-col gap-1">
                            <span className="text-[8px] uppercase tracking-[0.3em] font-bold text-chocolate/30">Size</span>
                            <span className="font-serif italic text-lg text-chocolate/80">{item.size}</span>
                          </div>

                          <div className="flex flex-col gap-2">
                            <span className="text-[8px] uppercase tracking-[0.3em] font-bold text-chocolate/30">Quantity</span>
                            <div className="flex items-center h-10 border border-chocolate/10 bg-white">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-10 h-full flex items-center justify-center hover:bg-chocolate hover:text-cream transition-all"
                              >
                                <Minus size={10} strokeWidth={1.5} />
                              </button>
                              <span className="w-12 h-full flex items-center justify-center font-serif text-xs border-x border-chocolate/10 text-chocolate">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-10 h-full flex items-center justify-center hover:bg-chocolate hover:text-cream transition-all"
                              >
                                <Plus size={10} strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>

                          <div className="ml-auto text-right">
                            <div className="flex flex-col items-end">
                              {item.sale_price && item.sale_price < item.price ? (
                                <>
                                  <span className="text-[10px] text-chocolate/30 line-through">{getINRPrice(item.price * item.quantity)}</span>
                                  <p className="font-serif text-2xl text-denim-light">{getINRPrice(item.sale_price * item.quantity)}</p>
                                </>
                              ) : (
                                <p className="font-serif text-2xl text-chocolate">{getINRPrice(item.price * item.quantity)}</p>
                              )}
                            </div>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-[8px] uppercase tracking-[0.4em] font-black text-red-400 hover:text-red-600 transition-colors mt-2"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <div className="mt-24 pt-12 border-t border-chocolate/10 flex flex-col md:flex-row md:items-center justify-between gap-8 opacity-40">
                <div className="flex items-center gap-4">
                  <ShieldCheck size={16} strokeWidth={1.5} />
                  <p className="text-[9px] uppercase tracking-[0.2em] font-bold italic">Safe & Secure Checkout.</p>
                </div>
                <div className="flex items-center gap-4">
                  <Link to="/collection" className="text-[9px] uppercase tracking-[0.4em] font-bold hover:text-denim-light transition-colors underline underline-offset-8">Continue Shopping</Link>
                </div>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="lg:col-span-5"
            >
              <div className="bg-white border border-chocolate/5 p-12 lg:sticky lg:top-32 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.08)] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-chocolate/[0.02] -mr-16 -mt-16 rounded-full group-hover:bg-denim-light/[0.03] transition-colors duration-1000" />

                <div className="relative z-10">
                  <div className="flex justify-between items-center mb-16">
                    <h2 className="font-serif text-2xl text-chocolate uppercase tracking-widest italic">Order Summary</h2>
                    <span className="text-[8px] uppercase tracking-[0.5em] font-black text-chocolate/20">your20s</span>
                  </div>

                  <div className="space-y-8 mb-20">
                    <div className="flex justify-between items-baseline">
                      <span className="text-[9px] uppercase tracking-[0.4em] font-black text-chocolate/30">Subtotal</span>
                      <span className="font-serif text-xl text-chocolate/80">{formatPrice(cartTotalINR)}</span>
                    </div>

                    {appliedCoupon && (
                      <div className="flex justify-between items-center text-denim-light border-y border-denim-light/5 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-1.5 h-1.5 bg-denim-light rounded-full animate-pulse" />
                          <span className="text-[9px] uppercase tracking-[0.4em] font-black">Coupon Applied: {appliedCoupon.code}</span>
                        </div>
                        <div className="flex items-center gap-6">
                          <span className="font-serif text-xl italic">-{formatPrice(discountAmount)}</span>
                          <button onClick={onRemoveCoupon} className="text-chocolate/20 hover:text-red-500 transition-colors">
                            <Trash2 size={12} strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-between items-baseline">
                      <span className="text-[9px] uppercase tracking-[0.4em] font-black text-chocolate/30">Shipping</span>
                      <span className="font-serif text-sm italic text-chocolate/60">{shippingCost === 0 ? 'Free Shipping' : formatPrice(shippingCost)}</span>
                    </div>

                    {!appliedCoupon && (
                      <div className="pt-8 group">
                        <div className="relative">
                          <input
                            type="text"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                            className="w-full bg-cream/30 border-b border-chocolate/10 px-0 py-4 text-[11px] uppercase tracking-[0.5em] font-black focus:outline-none focus:border-denim-light transition-all text-chocolate placeholder:text-chocolate/10"
                            placeholder="PROMO CODE"
                            onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                          />
                          <button
                            onClick={handleApplyCoupon}
                            disabled={isApplying || !couponCode}
                            className="absolute right-0 bottom-4 text-denim-light hover:text-chocolate disabled:opacity-0 transition-all duration-500 transform translate-y-0 disabled:translate-y-2"
                          >
                            {isApplying ? <Loader2 size={16} className="animate-spin" /> : <span className="text-[9px] font-black tracking-widest uppercase">Apply</span>}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-10 border-t-2 border-chocolate/5 mb-16">
                    <div className="flex justify-between items-baseline mb-4">
                      <span className="text-[12px] uppercase tracking-[0.6em] font-black text-chocolate">Total Amount</span>
                      <span className="font-serif text-5xl text-chocolate leading-none">{formatPrice(orderTotal)}</span>
                    </div>
                    <div className="flex justify-end gap-3 items-center opacity-30">
                      <span className="text-[8px] uppercase tracking-[0.3em] font-black italic">INR</span>
                      <div className="w-8 h-[1px] bg-chocolate" />
                      <span className="text-[8px] uppercase tracking-widest font-black">All Taxes Included</span>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate('/checkout')}
                    className="w-full h-24 bg-chocolate text-cream text-[11px] uppercase font-black tracking-[0.8em] hover:bg-denim-light hover:shadow-2xl transition-all duration-700 relative overflow-hidden group/final"
                  >
                    <span className="relative z-10 group-hover:tracking-[1em] transition-all duration-700">Checkout Now</span>
                    <div className="absolute inset-0 bg-white/5 -translate-y-full group-hover:translate-y-0 transition-transform duration-700" />
                  </button>

                  <div className="mt-12 text-center">
                    <div className="inline-flex items-center gap-4 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/20 group-hover:text-chocolate/40 transition-colors duration-1000">
                      <div className="w-6 h-[1px] bg-chocolate/10 group-hover:w-10 group-hover:bg-chocolate/20 transition-all" />
                      <span>Free shipping on all orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}</span>
                      <div className="w-6 h-[1px] bg-chocolate/10 group-hover:w-10 group-hover:bg-chocolate/20 transition-all" />
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-12 right-12 opacity-[0.03] select-none pointer-events-none">
                  <div className="border-4 border-chocolate rounded-full w-32 h-32 flex items-center justify-center p-4">
                    <span className="font-serif text-3xl italic text-center leading-none">Official Receipt</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Cart;
