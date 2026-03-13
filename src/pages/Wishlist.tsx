import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ProductCard } from '@/components/ui/ProductCard';
import { useCart } from '@/contexts/CartContext';
import { journalPosts } from '@/data/products';
import { Clock, ArrowRight, Heart, Bookmark } from 'lucide-react';
import journalImage from '@/assets/journal-quiet-hours.jpg';
import { Badge } from '@/components/ui/badge';

const Wishlist = () => {
  const { wishlistItems, bookmarks } = useCart();

  const bookmarkedArticles = journalPosts.filter(post =>
    bookmarks.includes(`/blog/${post.id}`) || bookmarks.includes(`/journal/${post.id}`)
  );

  const hasItems = wishlistItems.length > 0 || bookmarkedArticles.length > 0;

  if (!hasItems) {
    return (
      <Layout>
        <div className="editorial-container section-spacing pt-32 md:pt-48 text-center bg-chocolate min-h-[70vh] flex flex-col items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-md"
          >
            <div className="w-20 h-20 bg-cream/5 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <Heart className="w-8 h-8 text-cream/20" />
            </div>
            <h1 className="font-serif text-4xl mb-6 text-cream">Your Collection is Empty</h1>
            <p className="body-editorial text-cream/40 mb-10">
              Pieces and perspectives you save will appear here for easy access.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/collection"
                className="w-full sm:w-auto px-8 py-3 bg-denim text-cream rounded-full font-bold uppercase tracking-wider hover:bg-cream hover:text-chocolate transition-colors"
              >
                Explore Pieces
              </Link>
              <Link
                to="/blog"
                className="w-full sm:w-auto px-8 py-3 border border-cream/10 text-cream rounded-full font-bold uppercase tracking-wider hover:bg-cream hover:text-chocolate transition-all"
              >
                Read Stories
              </Link>
            </div>
          </motion.div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="pt-32 pb-24 md:pt-48 md:pb-32 bg-chocolate min-h-screen text-cream">
        <div className="editorial-container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-16 md:mb-32 text-center"
          >
            <Badge variant="outline" className="mb-6 px-4 py-1 border-cream/20 text-cream/60 uppercase tracking-[0.2em] font-medium">
              Curated Selection
            </Badge>
            <h1 className="font-serif text-5xl md:text-8xl text-cream tracking-tighter">Saved Items</h1>
          </motion.div>

          {wishlistItems.length > 0 && (
            <div className="mb-32">
              <div className="flex items-center justify-between mb-12 border-b border-cream/10 pb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-denim/10 rounded-xl flex items-center justify-center">
                    <Heart className="w-5 h-5 text-denim" />
                  </div>
                  <h2 className="font-serif text-3xl text-cream">Pieces</h2>
                </div>
                <Badge variant="secondary" className="bg-cream/5 text-cream/40 border-none font-bold">
                  {wishlistItems.length} ITEMS
                </Badge>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-10">
                {wishlistItems.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>
            </div>
          )}

          {bookmarkedArticles.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-12 border-b border-cream/10 pb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-denim/10 rounded-xl flex items-center justify-center">
                    <Bookmark className="w-5 h-5 text-denim" />
                  </div>
                  <h2 className="font-serif text-3xl text-cream">Reading List</h2>
                </div>
                <Badge variant="secondary" className="bg-cream/5 text-cream/40 border-none font-bold">
                  {bookmarkedArticles.length} ARTICLES
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
                {bookmarkedArticles.map((post, index) => (
                  <motion.article
                    key={post.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="group bg-cream/5 rounded-2xl overflow-hidden border border-cream/5 hover:border-cream/20 hover:shadow-2xl transition-all duration-500 flex flex-col h-full"
                  >
                    <Link to={`/blog/${post.id}`} className="block relative overflow-hidden aspect-[16/10]">
                      <img
                        src={journalImage}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-105 grayscale-[0.3] group-hover:grayscale-0"
                      />
                      <div className="absolute top-4 left-4">
                        <Badge className="bg-chocolate/80 backdrop-blur-md text-cream border-none font-bold text-[10px] tracking-widest uppercase">
                          {post.category}
                        </Badge>
                      </div>
                    </Link>

                    <div className="p-6 md:p-8 flex flex-col flex-1">
                      <div className="flex items-center gap-3 mb-4 text-[10px] font-bold text-cream/40 uppercase tracking-widest">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {post.readTime}
                        </span>
                      </div>

                      <h3 className="font-serif text-2xl md:text-3xl mb-4 group-hover:text-denim transition-colors duration-300 leading-snug">
                        <Link to={`/blog/${post.id}`}>
                          {post.title}
                        </Link>
                      </h3>

                      <p className="text-cream/50 leading-relaxed line-clamp-2 mb-8 text-sm md:text-base">
                        {post.excerpt}
                      </p>

                      <div className="mt-auto">
                        <Link
                          to={`/blog/${post.id}`}
                          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cream group-hover:text-denim transition-colors"
                        >
                          Read Story
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Wishlist;
