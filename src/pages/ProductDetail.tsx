import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ChevronLeft, Loader2, Sparkles, ShieldCheck, Ruler, Truck } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { useCart } from '@/contexts/CartContext';
import { products as staticProducts } from '@/data/products';
import { cn } from '@/lib/utils';
import { getINRPrice } from '@/lib/currency';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import { Product } from '@/contexts/CartContext';
import { toast } from 'sonner';

const ProductDetail = () => {
  const { productId } = useParams();
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      if (!productId) return null;
      const docRef = doc(db, 'products', productId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Product;
      }
      return null;
    },
    enabled: !!productId
  });

  const staticMatch = staticProducts.find(p => p.id === productId);
  const mergedProduct = product
    ? { ...product, image: (product as any).image_url || (product as any).image || staticMatch?.image }
    : staticMatch;
  const inWishlist = mergedProduct ? isInWishlist(mergedProduct.id) : false;

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center bg-cream">
          <Loader2 className="w-10 h-10 animate-spin text-chocolate/20" />
        </div>
      </Layout>
    );
  }

  if (!mergedProduct) {
    return (
      <Layout>
        <div className="editorial-container section-spacing pt-32 text-center bg-cream min-h-[60vh]">
          <h1 className="font-serif text-5xl text-chocolate mb-8 italic">Product not found</h1>
          <Link to="/collection" className="text-[10px] uppercase tracking-[0.3em] font-black text-denim-light hover:underline underline-offset-8">
            Return to Collection
          </Link>
        </div>
      </Layout>
    );
  }

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Size specification required.");
      return;
    }
    addToCart(mergedProduct as Product, selectedSize);
    toast.success("Item added to cart.");
  };

  const handleWishlistToggle = () => {
    if (inWishlist) {
      removeFromWishlist(mergedProduct.id);
      toast.info("Removed from curated list.");
    } else {
      addToWishlist(mergedProduct as Product);
      toast.success("Added to curated list.");
    }
  };

  return (
    <Layout>
      <div className="bg-cream min-h-screen relative overflow-hidden">
        <div className="grain-overlay opacity-[0.03]" />

        <div className="editorial-container pt-32 pb-4 relative z-10">
          <Link
            to="/collection"
            className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] font-black text-chocolate/40 hover:text-chocolate transition-all group"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Collection
          </Link>
        </div>

        <section className="editorial-container pb-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">

            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative aspect-[4/5] bg-[#F5F5F0] overflow-hidden border border-chocolate/5 group"
              >
                {(mergedProduct as any).image_url || (mergedProduct as any).image ? (
                  <img
                    src={(mergedProduct as any).image_url || (mergedProduct as any).image}
                    alt={mergedProduct.name}
                    className="w-full h-full object-cover grayscale-0 group-hover:scale-105 transition-transform duration-[2000ms]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-chocolate/10 uppercase tracking-[0.5em] font-black text-2xl italic">
                    Visual Missing
                  </div>
                )}
                <div className="absolute top-8 left-8 opacity-10 pointer-events-none">
                  <span className="font-serif text-8xl italic text-chocolate">20</span>
                </div>
              </motion.div>

              <div className="grid grid-cols-2 gap-8 mt-8">
                <div className="aspect-[4/5] bg-chocolate/[0.02] border border-chocolate/5 p-8 flex flex-col justify-end">
                  <ShieldCheck className="text-chocolate/20 mb-4" strokeWidth={1} size={32} />
                  <p className="text-[10px] uppercase tracking-widest font-bold text-chocolate/60">Authentic Material</p>
                  <p className="font-serif italic text-chocolate/40 text-sm">Grown and crafted with intention.</p>
                </div>
                <div className="aspect-[4/5] bg-chocolate/[0.02] border border-chocolate/5 p-8 flex flex-col justify-end">
                  <Sparkles className="text-chocolate/20 mb-4" strokeWidth={1} size={32} />
                  <p className="text-[10px] uppercase tracking-widest font-bold text-chocolate/60">Limited Release</p>
                  <p className="font-serif italic text-chocolate/40 text-sm">Archival entry #{mergedProduct.id.slice(0, 4)}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1, delay: 0.3 }}
              >
                <div className="mb-12">
                  <p className="text-[10px] uppercase tracking-[0.4em] font-black text-denim-light mb-6 flex items-center gap-4">
                    <span className="h-[1px] w-8 bg-denim-light/30"></span>
                    {mergedProduct.category}
                  </p>
                  <h1 className="font-serif text-5xl md:text-8xl lg:text-[10rem] text-chocolate uppercase tracking-tighter mb-4 leading-none">
                  {mergedProduct.name}{" "}
                  <span className="block italic opacity-20 text-4xl md:text-6xl mt-2 tracking-normal lowercase">Piece</span>
                </h1>
                  {mergedProduct.sale_price && mergedProduct.sale_price < mergedProduct.price ? (
                    <div className="space-y-1">
                      <div className="flex items-center gap-4">
                        <span className="text-lg text-chocolate/30 line-through decoration-denim-light/40">{getINRPrice(mergedProduct.price)}</span>
                        <span className="px-3 py-1 bg-denim-light text-cream text-[9px] uppercase font-black tracking-[0.3em]">
                          {mergedProduct.discount_label || 'Special Entry'}
                        </span>
                      </div>
                      <p className="font-serif text-4xl text-denim-light italic animate-pulse-slow">{getINRPrice(mergedProduct.sale_price)}</p>
                    </div>
                  ) : (
                    <p className="font-serif text-3xl text-chocolate/80 italic">{getINRPrice(mergedProduct.price)}</p>
                  )}
                </div>


                <div className="mb-16">
                  <div className="flex justify-between items-baseline mb-6">
                    <p className="text-[10px] uppercase tracking-[0.3em] font-black text-chocolate/30">Select Size</p>
                    <button className="text-[8px] uppercase tracking-widest font-black text-denim-light border-b border-denim-light/20 pb-0.5 opacity-50 hover:opacity-100 transition-opacity">Size Guide</button>
                  </div>

                  <div className="flex flex-wrap gap-4">
                    {mergedProduct.sizes && typeof mergedProduct.sizes === 'object' && Object.entries(mergedProduct.sizes as any).map(([size, stock]) => {
                      const isOutOfStock = (stock as number) <= 0;
                      return (
                        <button
                          key={size}
                          onClick={() => !isOutOfStock && setSelectedSize(size)}
                          disabled={isOutOfStock}
                          className={cn(
                            'min-w-[70px] h-16 flex flex-col items-center justify-center transition-all duration-500 relative px-6 border-2',
                            selectedSize === size
                              ? 'border-chocolate bg-chocolate text-cream scale-105 shadow-xl'
                              : isOutOfStock
                                ? 'border-chocolate/5 bg-chocolate/[0.02] text-chocolate/20 cursor-not-allowed'
                                : 'border-chocolate/10 text-chocolate/60 hover:border-chocolate/30 hover:scale-105'
                          )}
                        >
                          <span className="text-xs font-black tracking-widest uppercase">{size}</span>
                          {isOutOfStock && (
                            <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                              <div className="w-[120%] h-[1px] bg-chocolate/10 rotate-[25deg]" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-8 mb-16">
                  <div className="relative">
                    <p className="text-[10px] uppercase tracking-[0.2em] font-black text-chocolate/30 mb-4">Description</p>
                    <p className="body-editorial text-chocolate/70 leading-relaxed indent-8">
                      {mergedProduct.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-8 pt-8 border-t border-chocolate/5">
                    <div>
                      <div className="flex items-center gap-2 mb-2 text-chocolate/40">
                        <Ruler size={14} strokeWidth={1.5} />
                        <p className="text-[8px] uppercase tracking-[0.2em] font-black">Fit Guide</p>
                      </div>
                      <p className="font-serif italic text-sm text-chocolate/60">Relaxed Fit</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2 text-chocolate/40">
                        <Truck size={14} strokeWidth={1.5} />
                        <p className="text-[8px] uppercase tracking-[0.2em] font-black">Shipping</p>
                      </div>
                      <p className="font-serif italic text-sm text-chocolate/60">Worldwide Shipping</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={handleAddToCart}
                    disabled={!selectedSize}
                    className={cn(
                      'flex-1 h-20 text-[10px] uppercase font-black tracking-[0.4em] transition-all duration-700 relative overflow-hidden group/btn',
                      selectedSize
                        ? 'bg-chocolate text-cream hover:bg-denim-light hover:shadow-[0_20px_40px_rgba(0,0,0,0.2)]'
                        : 'bg-chocolate/5 text-chocolate/20 cursor-not-allowed'
                    )}
                  >
                    <span className="relative z-10">{selectedSize ? 'Add to Cart' : 'Select Size'}</span>
                    <div className="absolute inset-0 bg-white/5 -translate-x-full group-hover/btn:translate-x-0 transition-transform duration-700 font-black" />
                  </button>

                  <button
                    onClick={handleWishlistToggle}
                    className={cn(
                      'w-20 h-20 border-2 flex items-center justify-center transition-all duration-500 group/wish',
                      inWishlist
                        ? 'bg-chocolate border-chocolate text-cream'
                        : 'border-chocolate/10 bg-white text-chocolate hover:border-chocolate/30'
                    )}
                  >
                    <Heart
                      className={cn(
                        'w-6 h-6 transition-all duration-500 group-hover/wish:scale-110',
                        inWishlist ? 'fill-current' : 'group-hover:text-denim-light'
                      )}
                      strokeWidth={1.5}
                    />
                  </button>
                </div>

                <div className="mt-12 flex items-center gap-4 text-chocolate/30 opacity-60">
                  <p className="text-[8px] uppercase tracking-[0.3em] font-black">Product ID</p>
                  <span className="h-[1px] flex-1 bg-chocolate/5"></span>
                  <p className="font-mono text-[9px]">{mergedProduct.id}</p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default ProductDetail;
