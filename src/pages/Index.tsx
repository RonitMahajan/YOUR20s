import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useEmblaCarousel from 'embla-carousel-react';
import { ShoppingBag, ChevronRight, ChevronLeft, ArrowRight, Star, ArrowLeft } from 'lucide-react';
import { useIsMobile } from "@/hooks/use-mobile";
import { Layout } from '@/components/layout/Layout';
import { products as staticProducts, journalPosts as seedJournalPosts } from '@/data/products';
import heroImage from '@/assets/hero-main.jpg';
import journalImage from '@/assets/journal-quiet-hours.jpg';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, limit, doc, getDoc } from 'firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { formatPrice, getINRPrice } from '@/lib/currency';
import { ProductCard } from '@/components/ui/ProductCard';

const Index = () => {
  const { data: products = [], isLoading: isProductsLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: async () => {
      const productsRef = collection(db, 'products');
      const querySnapshot = await getDocs(productsRef);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];
    }
  });

  const { data: blogConfig } = useQuery({
    queryKey: ['blog-config'],
    queryFn: async () => {
      const docSnap = await getDoc(doc(db, 'site_config', 'blog_config'));
      return docSnap.exists() ? docSnap.data() : null;
    }
  });

  const { data: blogPosts = [], isLoading: isBlogLoading } = useQuery({
    queryKey: ['recent-blog-posts'],
    queryFn: async () => {
      const postsRef = collection(db, 'journal_posts');
      const q = query(
        postsRef,
        orderBy('created_at', 'desc'),
        limit(10)
      );
      const querySnapshot = await getDocs(q);
      const firebasePosts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      const allPosts = [...firebasePosts];
      seedJournalPosts.forEach(seed => {
        if (!allPosts.some(p => p.id === seed.id)) {
          allPosts.push(seed);
        }
      });
      return allPosts;
    }
  });

  const featuredBlogs = useMemo(() => {
    if (blogConfig?.home_featured_ids && blogPosts.length > 0) {
      return blogConfig.home_featured_ids
        .map((id: string) => blogPosts.find((p: any) => p.id === id))
        .filter(Boolean)
        .slice(0, 3);
    }
    return blogPosts.slice(0, 3);
  }, [blogPosts, blogConfig]);

  const displayProducts = useMemo(() => {
    const featured = products.filter((p: any) => p.is_featured);
    const others = products.filter((p: any) => !p.is_featured);

    let items = [...featured];

    if (items.length < 8) {
      items = [...items, ...others].slice(0, 8);
    }

    if (items.length < 4) {
      staticProducts.forEach(p => {
        if (items.length < 8 && !items.find((m: any) => m.id === p.id || (m as any).sku === p.sku)) {
          items.push(p);
        }
      });
    }
    return items.slice(0, 8);
  }, [products]);

  const isMobile = useIsMobile();
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: true
  });

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  return (
    <Layout>
      <section className="relative h-[90vh] md:h-screen w-full overflow-hidden bg-charcoal">
        <motion.div
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.6 }}
          transition={{ duration: 1.5, ease: [0.19, 1, 0.22, 1] }}
          className="absolute inset-0 z-0"
        >
          <img
            src={heroImage}
            alt="Hero Background"
            className="h-full w-full object-cover"
          />
        </motion.div>

        <div className="absolute inset-0 z-10 bg-gradient-to-b from-charcoal/20 via-transparent to-charcoal/40" />

        <div className="editorial-container relative z-20 h-full flex flex-col justify-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="max-w-3xl"
          >
            <p className="caption-text text-cream/60 mb-2 flex items-center gap-4">
              <span className="w-12 h-[1px] bg-cream/20" />
              Est. 2026 — New Your20s
            </p>
            <h1 className="font-serif text-5xl md:text-8xl lg:text-9xl text-cream leading-[0.9] mb-4 md:mb-16 tracking-tight">
              Quiet <br />
              <span className="italic pl-4 md:pl-24">Ambition</span>
            </h1>
            <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
              <Link to="/collection" className="group flex items-center gap-4 bg-cream text-charcoal px-8 py-4 sm:px-10 sm:py-5 rounded-full font-bold uppercase tracking-widest text-[9px] sm:text-[10px] hover:bg-denim-light hover:text-white transition-all duration-500 shadow-2xl">
                Explore Collection
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <p className="body-editorial text-cream/40 max-w-xs leading-relaxed text-xs sm:text-sm">
                A curated uniform for the space between midnight and dawn.
              </p>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-12 right-12 hidden md:block z-20">
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col items-center gap-4"
          >
            <p className="[writing-mode:vertical-lr] text-[8px] uppercase tracking-[0.5em] font-bold text-cream/20">Scroll Down</p>
            <div className="w-[1px] h-12 bg-cream/10" />
          </motion.div>
        </div>
      </section>

      <section className="section-spacing bg-cream">
        <div className="editorial-container">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-12 md:mb-20">
            <div className="max-w-xl">
              <p className="caption-text text-denim-light mb-4">The Collection</p>
              <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-chocolate leading-tight mb-8">
                Featured{" "}
                <span className="md:hidden">Essentials</span>
                <br className="hidden md:block" />
                <span className="hidden md:block">Essentials</span>
              </h2>
            </div>
            <div className="flex gap-4 md:self-auto">
              <button
                onClick={scrollPrev}
                className="w-10 h-10 md:w-16 md:h-16 rounded-full border border-chocolate/5 flex items-center justify-center text-chocolate hover:bg-chocolate hover:text-cream transition-all duration-500"
              >
                <ChevronLeft size={18} className="md:hidden" />
                <ChevronLeft size={24} className="hidden md:block" />
              </button>
              <button
                onClick={scrollNext}
                className="w-10 h-10 md:w-16 md:h-16 rounded-full border border-chocolate/5 flex items-center justify-center text-chocolate hover:bg-chocolate hover:text-cream transition-all duration-500"
              >
                <ChevronRight size={18} className="md:hidden" />
                <ChevronRight size={24} className="hidden md:block" />
              </button>
            </div>
          </div>

          <div className="embla overflow-hidden" ref={emblaRef}>
            <div className="embla__container flex gap-8">
              {displayProducts.map((product, idx) => (
                <div key={product.id} className="embla__slide flex-[0_0_85%] sm:flex-[0_0_45%] lg:flex-[0_0_30%] min-w-0">
                  <ProductCard product={product} index={idx} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-40 bg-charcoal text-cream overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-chocolate/5 -skew-x-12 translate-x-20" />
        <div className="editorial-container relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
            >
              <Star className="mx-auto text-denim-light mb-12" size={32} />
              <h2 className="font-serif text-3xl md:text-6xl mb-8 md:mb-12 leading-snug lg:px-20">
                Building for the decade where every decision
                <span className="italic text-cream/40 px-4">matters the most.</span>
              </h2>
              <p className="body-editorial text-cream/40 mb-16 max-w-2xl mx-auto">
                Your twenties aren't about having it figured out. They're about the beautiful mess of figuring it out. We provide the uniform for those who choose focus over noise.
              </p>
              <Link to="/about" className="inline-flex items-center gap-4 text-[10px] uppercase tracking-[0.4em] font-bold border-b border-cream/20 pb-4 hover:border-cream transition-all">
                The Philosophy <ArrowRight size={14} />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="section-spacing bg-white">
        <div className="editorial-container">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-24 gap-8 px-4 md:px-0">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="h-px w-12 bg-denim-light/30"></div>
                <p className="text-[10px] md:text-xs uppercase tracking-[0.4em] font-bold text-denim-light">Curated Perspectives</p>
              </div>
              <h2 className="font-serif text-5xl md:text-8xl text-chocolate leading-none mb-6">Latest <span className="italic block mt-2 text-chocolate/80">Editorials</span></h2>
              <p className="text-sm md:text-base text-chocolate/40 font-serif italic max-w-sm">Diving deep into the nuances of modern ambition, style, and self-discovery.</p>
            </div>
            <Link to="/blog" className="flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate group pb-2 border-b border-chocolate/10 hover:border-denim-light transition-all">
              Browse all stories <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>


          <div className="grid grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-12 lg:gap-20">
            {featuredBlogs.map((post: any, idx) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: idx * 0.1 }}
                className={`group cursor-pointer relative ${idx === 1 ? 'mt-4 md:mt-0 lg:mt-32' : ''}`}
              >
                <Link to={`/blog/${post.id}`} className="block">
                  <div className="relative mb-4 md:mb-10 overflow-hidden rounded-[2px] shadow-2xl shadow-chocolate/5 bg-chocolate/5">
                    <div className="absolute top-2 left-2 md:top-6 md:left-6 z-20 mix-blend-difference pointer-events-none">
                      <span className="font-serif italic text-xl md:text-4xl text-cream/40 opacity-0 group-hover:opacity-100 transition-all duration-700 translate-y-2 group-hover:translate-y-0 inline-block">0{idx + 1}</span>
                    </div>

                    <div className="aspect-[3/4] overflow-hidden">
                      <img
                        src={(post.image_url && !post.image_url.startsWith('/journal/')) ? post.image_url : ((post.image && !post.image.startsWith('/journal/')) ? post.image : journalImage)}
                        alt={post.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-[2s] ease-editorial group-hover:scale-110 grayscale-[0.2] group-hover:grayscale-0"
                      />
                    </div>
                    <div className="absolute inset-0 bg-chocolate/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                  </div>

                  <div className="space-y-2 md:space-y-6 relative">
                    <div className="flex items-center gap-1 md:gap-3">
                      <span className="text-[6px] md:text-[9px] uppercase tracking-[0.2em] md:tracking-[0.4em] font-black text-denim-light shrink-0">{post.category}</span>
                      <div className="h-px flex-1 bg-chocolate/5 transition-all duration-700 group-hover:bg-denim-light/30"></div>
                    </div>

                    <h3 className="font-serif text-sm md:text-4xl text-chocolate leading-tight group-hover:text-denim transition-all duration-500 line-clamp-2 md:line-clamp-none">
                      {post.title}
                    </h3>
                    <p className="hidden md:block text-sm md:text-base font-serif italic text-chocolate/50 line-clamp-2 leading-relaxed opacity-0 group-hover:opacity-100 transition-all duration-700 translate-y-2 group-hover:translate-y-0">
                      {post.excerpt}
                    </p>

                    <div className="hidden md:flex items-center gap-2 pt-4 opacity-0 group-hover:opacity-100 transition-all duration-700 delay-100">
                      <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-denim">Read Perspective</span>
                      <ChevronRight size={12} className="text-denim" />
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
