import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Product, useCart } from '@/contexts/CartContext';
import { cn } from '@/lib/utils';
import { getINRPrice } from '@/lib/currency';
import { products as staticProducts } from '@/data/products';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard = ({ product, index = 0 }: ProductCardProps) => {
  const { addToWishlist, removeFromWishlist, isInWishlist } = useCart();
  const inWishlist = isInWishlist(product.id);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const staticMatch = staticProducts.find(p => p.id === product.id);
  const displayImage = product.image_url || product.image || staticMatch?.image;

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{
        duration: 1.2,
        delay: index * 0.05,
        ease: [0.16, 1, 0.3, 1]
      }}
      className="group relative"
    >
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative aspect-[4/5] bg-[#F5F5F0] overflow-hidden mb-6 border border-chocolate/5">
          {displayImage ? (
            <motion.img
              src={displayImage}
              alt={product.name}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-all duration-[1200ms] ease-out group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-chocolate/20 bg-chocolate/5">
              <span className="text-[10px] uppercase font-black tracking-widest">{product.category}</span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-chocolate/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

          <motion.button
            onClick={handleWishlistClick}
            className={cn(
              'absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 z-20 overflow-hidden',
              inWishlist
                ? 'bg-chocolate text-cream scale-100 shadow-xl'
                : 'bg-white/40 backdrop-blur-md text-chocolate opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 hover:bg-white'
            )}
            whileTap={{ scale: 0.9 }}
          >
            <AnimatePresence>
              {inWishlist && (
                <motion.span
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 2, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="absolute inset-0 bg-white/20 rounded-full"
                />
              )}
            </AnimatePresence>
            <motion.div
              animate={inWishlist ? { scale: [1, 1.3, 1] } : {}}
              transition={{ duration: 0.4 }}
            >
              <Heart
                className={cn(
                  'w-4 h-4 transition-colors',
                  inWishlist ? 'fill-current text-white' : ''
                )}
                strokeWidth={1.5}
              />
            </motion.div>
          </motion.button>

          <div className="absolute bottom-4 left-4 z-20 flex flex-col gap-2">
            {product.discount_label && (
              <span className="px-3 py-1 bg-denim-light text-cream text-[8px] uppercase font-black tracking-[0.3em] shadow-lg shadow-denim-light/20">
                {product.discount_label}
              </span>
            )}
            {product.stock_quantity === 0 && (
              <span className="px-3 py-1 bg-chocolate text-cream text-[8px] uppercase font-black tracking-[0.3em]">
                Out of Stock
              </span>
            )}
            {product.stock_quantity !== undefined && product.stock_quantity > 0 && product.stock_quantity <= 3 && (
              <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-denim-light text-[8px] uppercase font-black tracking-[0.3em] flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-denim-light rounded-full animate-pulse" />
                Limited Archive
              </span>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-start gap-4">
            <h3 className="font-serif text-lg text-chocolate leading-tight group-hover:text-denim-light transition-colors duration-500">
              {product.name}
            </h3>
            <div className="text-right">
              {product.sale_price && product.sale_price < product.price ? (
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-chocolate/30 line-through decoration-denim-light/40">{getINRPrice(product.price)}</span>
                  <span className="font-serif text-sm italic text-denim-light">{getINRPrice(product.sale_price)}</span>
                </div>
              ) : (
                <p className="font-serif text-sm italic text-chocolate/40 group-hover:text-chocolate transition-colors duration-500">
                  {getINRPrice(product.price)}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="h-[1px] w-6 bg-chocolate/10 group-hover:w-12 group-hover:bg-denim-light transition-all duration-700"></span>
            <p className="text-[9px] uppercase tracking-[0.3em] font-bold text-chocolate/30 group-hover:text-denim-light transition-colors duration-500">
              {product.category}
            </p>
          </div>
        </div>
      </Link>
    </motion.article>
  );
};
