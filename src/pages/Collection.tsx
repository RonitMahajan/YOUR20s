import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ProductCard } from '@/components/ui/ProductCard';
import { products as staticProducts } from '@/data/products';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, where, getDocs } from 'firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import { Product } from '@/contexts/CartContext';
import { SlidersHorizontal, Sparkles } from 'lucide-react';
import { FilterPanel } from '@/components/layout/FilterPanel';

const Collection = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCategory = searchParams.get('category');

  const [activeCategory, setActiveCategory] = useState('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000]);
  const [sortBy, setSortBy] = useState('newest');
  const [showInStockOnly, setShowInStockOnly] = useState(false);

  const { data: dbCategories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const categoriesRef = collection(db, 'categories');
      const q = query(categoriesRef, orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
  });

  const categories = useMemo(() => {
    const list = dbCategories.map((cat: any) => cat.name);
    return ['All', ...list];
  }, [dbCategories]);

  useEffect(() => {
    if (urlCategory) {
      const matched = categories.find(c => c.toLowerCase() === urlCategory.toLowerCase());
      if (matched) {
        setActiveCategory(matched);
      } else {
        setActiveCategory('All');
      }
    } else {
      setActiveCategory('All');
    }
  }, [urlCategory, categories]);

  const handleCategoryChange = (cat: string) => {
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat.toLowerCase());
    }
    setSearchParams(searchParams);
    setActiveCategory(cat);
  };

  const { data: dbProducts = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const productsRef = collection(db, 'products');
      const querySnapshot = await getDocs(productsRef);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
  });

  const filteredProducts = useMemo(() => {
    let merged = [...dbProducts];

    staticProducts.forEach(p => {
      const isDuplicate = merged.find(m =>
        m.id === p.id ||
        (p.sku && (m as any).sku === p.sku)
      );

      if (!isDuplicate) {
        merged.push({ ...p, created_at: { seconds: 0 } } as any);
      }
    });

    let result = merged.filter((p: any) => {
      const normalizeCat = (c: string) => (c || '').toLowerCase().trim().replace(/s$/, '');
      const activeNormalized = normalizeCat(activeCategory);
      const productNormalized = normalizeCat(p.category);

      const matchesCategory = activeCategory === 'All' || productNormalized === activeNormalized;
      const effectivePrice = (p.sale_price && p.sale_price < p.price) ? p.sale_price : p.price;
      const matchesPrice = effectivePrice >= priceRange[0] && effectivePrice <= priceRange[1];
      const matchesStock = !showInStockOnly || (p.stock_quantity !== undefined && p.stock_quantity > 0);

      return matchesCategory && matchesPrice && matchesStock;
    });

    result.sort((a: any, b: any) => {
      const priceA = (a.sale_price && a.sale_price < a.price) ? a.sale_price : a.price;
      const priceB = (b.sale_price && b.sale_price < b.price) ? b.sale_price : b.price;

      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'newest') {
        const timeA = a.created_at?.seconds || 0;
        const timeB = b.created_at?.seconds || 0;
        return timeB - timeA;
      }
      return 0;
    });

    return result as Product[];
  }, [dbProducts, activeCategory, priceRange, sortBy, showInStockOnly]);

  return (
    <Layout>
      <div className="bg-cream min-h-screen pt-32 pb-24 relative overflow-hidden">
        <div className="grain-overlay opacity-[0.03]" />

        <section className="editorial-container mb-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-4 mb-4">
              <span className="h-[1px] w-8 bg-chocolate/20"></span>
              <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-denim-light">Recent Arrivals</p>
            </div>

            <div className="relative">
              <h1 className="font-serif text-6xl md:text-8xl text-chocolate uppercase tracking-tighter mb-4">
                Our<br />
                <span className="italic opacity-30">Collection</span>
              </h1>

              <div className="absolute top-0 right-0 hidden lg:block opacity-[0.05] pointer-events-none">
                <span className="font-serif text-[25vw] leading-none italic select-none">20</span>
              </div>
            </div>

            <div className="max-w-xl">
              <p className="body-editorial text-chocolate/60">
                Explore our latest designs, curated for those who value quality and minimalist style.
                Each piece is a study in form, function, and effortless confidence.
              </p>
            </div>
          </motion.div>
        </section>

        <section className="editorial-container mb-16 border-y border-chocolate/5 py-8 relative z-10 overflow-x-auto no-scrollbar">
          <div className="flex items-center justify-between min-w-max md:min-w-0">
            <div className="flex gap-8 md:gap-12">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryChange(category)}
                  className={`relative py-2 text-[10px] uppercase tracking-[0.3em] font-black transition-all duration-500 ${activeCategory === category ? 'text-chocolate' : 'text-chocolate/20 hover:text-chocolate/40'
                    }`}
                >
                  {category}
                  {activeCategory === category && (
                    <motion.div
                      layoutId="active-cat"
                      className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-1 h-1 bg-denim-light rounded-full"
                    />
                  )}
                </button>
              ))}
            </div>

            <button
              onClick={() => setIsFilterOpen(true)}
              className="group flex items-center gap-3 text-chocolate/40 hover:text-chocolate transition-colors"
            >
              <SlidersHorizontal size={14} className="group-hover:rotate-180 transition-transform duration-500" />
              <span className="text-[10px] uppercase tracking-widest font-bold">Filter & Sort</span>
              {(priceRange[0] > 0 || priceRange[1] < 50000 || showInStockOnly || sortBy !== 'newest') && (
                <span className="w-1.5 h-1.5 bg-denim-light rounded-full" />
              )}
            </button>
          </div>
        </section>

        <section className="editorial-container relative z-10">
          <AnimatePresence mode="wait">
            {isLoading && filteredProducts.length === 0 ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-16"
              >
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="space-y-6">
                    <div className="aspect-[4/5] bg-chocolate/5 animate-pulse" />
                    <div className="h-4 w-3/4 bg-chocolate/5 animate-pulse" />
                    <div className="h-4 w-1/4 bg-chocolate/5 animate-pulse" />
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key={activeCategory + sortBy + priceRange.join('-') + showInStockOnly}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-16 md:gap-y-24"
              >
                {filteredProducts.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {!isLoading && filteredProducts.length === 0 && (
            <div className="text-center py-40 border border-dashed border-chocolate/10">
              <Sparkles size={40} className="mx-auto text-chocolate/10 mb-6" />
              <p className="font-serif text-2xl text-chocolate/30 italic">No pieces found matching your filter.</p>
              <button
                onClick={() => {
                  handleCategoryChange('All');
                  setPriceRange([0, 50000]);
                  setShowInStockOnly(false);
                  setSortBy('newest');
                }}
                className="mt-8 text-[10px] uppercase tracking-widest font-bold text-denim-light hover:underline underline-offset-8"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </section>

        <FilterPanel
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
          categories={categories}
          priceRange={priceRange}
          onPriceRangeChange={setPriceRange}
          sortBy={sortBy}
          onSortChange={setSortBy}
          showInStockOnly={showInStockOnly}
          onInStockToggle={setShowInStockOnly}
        />
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .no-scrollbar::-webkit-scrollbar {
              display: none;
          }
          .no-scrollbar {
              -ms-overflow-style: none;
              scrollbar-width: none;
          }
      `}} />
    </Layout>
  );
};

export default Collection;
