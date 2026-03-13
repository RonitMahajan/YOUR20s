import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useMemo, useRef, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { journalPosts as seedJournalPosts } from '@/data/products';
import journalImage from '@/assets/journal-quiet-hours.jpg';
import { ArrowUpRight, Clock, Search, X, Filter, ChevronRight, ArrowDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy, doc, getDoc } from 'firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { SEO } from '@/components/ui/SEO';

const CategoryChip = ({ category, active, onClick }: { category: string; active: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`px-5 py-2 rounded-full text-xs font-bold transition-all duration-300 whitespace-nowrap border ${active
      ? 'bg-denim text-cream border-denim shadow-lg shadow-denim/20'
      : 'bg-cream/5 text-cream/60 border-cream/10 hover:border-cream/30 hover:bg-cream/10'
      } uppercase tracking-widest`}
  >
    {category}
  </button>
);

const BriefingListArticle = ({ post }: { post: any }) => (
  <Link
    to={`/blog/${post.slug || post.id}`}
    className="group flex gap-4 py-4 border-b border-cream/5 last:border-0 hover:bg-cream/5 px-2 transition-colors rounded-lg"
  >
    <div className="flex-1">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[10px] font-bold text-denim uppercase tracking-tighter">{post.category}</span>
        <span className="text-[10px] text-cream/40">• {post.read_time || post.readTime}</span>
      </div>
      <h4 className="font-serif text-lg leading-tight group-hover:text-denim transition-colors line-clamp-2">
        {post.title}
      </h4>
    </div>
    <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-cream/5">
      <img
        src={(post.image_url && !post.image_url.startsWith('/journal/')) ? post.image_url : ((post.image && !post.image.startsWith('/journal/')) ? post.image : journalImage)}
        className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-500"
        alt=""
      />
    </div>
  </Link>
);

const FeatureArticleCard = ({ post, index }: { post: any; index: number }) => (
  <motion.article
    initial={{ opacity: 0, scale: 0.95 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8, delay: index * 0.1 }}
    className="group relative col-span-1 md:col-span-2 overflow-hidden rounded-[2.5rem] aspect-[16/9] md:aspect-[2.1/1] shadow-2xl glass-card"
  >
    <Link to={`/blog/${post.slug || post.id}`} className="block h-full w-full">
      <img
        src={(post.image_url && !post.image_url.startsWith('/journal/')) ? post.image_url : ((post.image && !post.image.startsWith('/journal/')) ? post.image : journalImage)}
        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
        alt=""
      />
      <div className="absolute inset-0 bg-gradient-to-t from-chocolate via-chocolate/20 to-transparent opacity-90" />
      <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full">
        <Badge className="bg-denim text-cream border-none mb-6 px-4 py-1 font-bold uppercase tracking-widest text-[10px]">
          {post.category}
        </Badge>
        <h3 className="font-serif text-3xl md:text-5xl lg:text-6xl leading-[0.9] tracking-tighter group-hover:text-denim transition-colors mb-4 md:max-w-3xl">
          {post.title}
        </h3>
        <p className="text-cream/60 line-clamp-2 max-w-xl text-sm md:text-base hidden md:block">
          {post.excerpt}
        </p>
      </div>
    </Link>
  </motion.article>
);

const TextArticleCard = ({ post, index }: { post: any; index: number }) => (
  <motion.article
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6, delay: index * 0.1 }}
    className="group glass-card p-8 flex flex-col justify-center text-center rounded-[2.5rem] aspect-square relative overflow-hidden"
  >
    <div className="absolute -top-10 -right-10 w-32 h-32 bg-denim/10 rounded-full blur-3xl group-hover:bg-denim/20 transition-colors" />
    <Link to={`/blog/${post.slug || post.id}`} className="relative z-10 flex flex-col h-full items-center justify-center">
      <Badge className="bg-cream/10 text-denim-light border-none mb-6 px-4 py-1 font-bold uppercase tracking-[0.2em] text-[10px] self-center">
        {post.category}
      </Badge>
      <h3 className="font-serif text-2xl mb-6 group-hover:text-denim transition-colors leading-tight tracking-tight">
        {post.title}
      </h3>
      <p className="text-cream/40 text-xs md:text-sm line-clamp-3 mb-8">
        {post.excerpt}
      </p>
      <div className="mt-auto inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-denim border-b border-denim pb-1">
        Read Insight <ArrowUpRight className="w-3 h-3" />
      </div>
    </Link>
  </motion.article>
);

const ArticleCard = ({ post, index }: { post: any; index: number }) => (
  <motion.article
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    className="group bg-cream/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-cream/5 hover:border-cream/20 transition-all duration-500 flex flex-col h-full"
  >
    <Link to={`/blog/${post.slug || post.id}`} className="block relative overflow-hidden aspect-[16/10]">
      <img
        src={(post.image_url && !post.image_url.startsWith('/journal/')) ? post.image_url : ((post.image && !post.image.startsWith('/journal/')) ? post.image : journalImage)}
        alt={post.title}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-105 grayscale-[0.3] group-hover:grayscale-0"
      />
      <div className="absolute top-4 left-4">
        <Badge className="bg-chocolate/80 backdrop-blur-md text-cream border-none font-bold text-[10px] tracking-widest uppercase">
          {post.category}
        </Badge>
      </div>
    </Link>

    <div className="p-6 flex flex-col flex-1">
      <h3 className="font-serif text-xl mb-3 group-hover:text-denim transition-colors duration-300 leading-snug">
        <Link to={`/blog/${post.slug || post.id}`}>
          {post.title}
        </Link>
      </h3>

      <p className="text-cream/50 leading-relaxed line-clamp-2 mb-6 text-sm">
        {post.excerpt}
      </p>

      <div className="mt-auto flex items-center justify-between">
        <span className="text-[10px] text-cream/40 uppercase tracking-widest font-bold">
          {post.read_time || post.readTime}
        </span>
        <ArrowUpRight className="w-4 h-4 text-cream/20 group-hover:text-denim group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
      </div>
    </div>
  </motion.article>
);

const Blog = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [visibleCount, setVisibleCount] = useState(6);
  const navigate = useNavigate();

  useEffect(() => {
    setVisibleCount(6);
  }, [searchQuery, activeCategory]);
  const containerRef = useRef(null);
  const featuredRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const { scrollYProgress: featuredScroll } = useScroll({
    target: featuredRef,
    offset: ["start end", "end start"]
  });

  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  const featuredImgY = useTransform(featuredScroll, [0, 1], ["-10%", "10%"]);
  const smoothFeaturedY = useSpring(featuredImgY, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const { data: config } = useQuery({
    queryKey: ['blog-config'],
    queryFn: async () => {
      const docSnap = await getDoc(doc(db, 'site_config', 'blog_config'));
      return docSnap.exists() ? docSnap.data() : null;
    }
  });

  const categories = useMemo(() => {
    if (config?.categories) return ['All', ...config.categories];
    return ['All', 'Perspectives', 'Mindset', 'Style', 'Process'];
  }, [config]);

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['journal-posts'],
    queryFn: async () => {
      const postsRef = collection(db, 'journal_posts');
      const q = query(postsRef, orderBy('created_at', 'desc'));
      const querySnapshot = await getDocs(q);
      const firebasePosts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];

      const allPosts: any[] = [...firebasePosts];
      seedJournalPosts.forEach(seed => {
        const existingIndex = allPosts.findIndex(p => p.id === seed.id);
        if (existingIndex >= 0) {
          if (!allPosts[existingIndex].title) {
            allPosts[existingIndex] = { ...seed, ...allPosts[existingIndex] };
          }
        } else {
          allPosts.push(seed);
        }
      });
      return allPosts;
    }
  });

  const featuredPost = useMemo(() => {
    if (config?.featured_post_id) {
      const found = posts.find(p => p.id === config.featured_post_id);
      if (found) return found;
    }
    return posts[0];
  }, [posts, config]);

  const filteredPosts = useMemo(() => {
    let result = posts.filter((post: any) => {
      const matchesSearch =
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All' || post.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
    return result;
  }, [posts, searchQuery, activeCategory]);

  const sidePosts = useMemo(() => {
    return filteredPosts.filter(p => p.id !== featuredPost?.id).slice(0, 4);
  }, [filteredPosts, featuredPost]);

  const remainingPosts = useMemo(() => {
    return filteredPosts.filter(p => p.id !== featuredPost?.id);
  }, [filteredPosts, featuredPost]);

  const marqueeTopics = useMemo(() => {
    if (config?.marquee_topics) return config.marquee_topics;
    return [
      { category: 'Mindset', title: 'Building in Silence' },
      { category: 'Perspective', title: 'The Quiet Hours' },
      { category: 'Style', title: 'The Uniform of Focus' }
    ];
  }, [config]);

  return (
    <Layout>
      <SEO
        title="Blog | your20s"
        description="A curated briefing for the space between midnight and dawn. Read perspectives on mindset, style, and process for the ones building in silence."
        url="https://your20s.in/blog"
      />
      <div className="bg-chocolate text-cream min-h-screen">
        <section className="pt-32 pb-8 bg-chocolate relative overflow-hidden">
          <div className="editorial-container relative z-10" ref={containerRef}>
            <motion.div
              style={{ y: heroY, opacity: heroOpacity }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-cream/10 pb-8"
            >
              <div>
                <motion.h1
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="font-serif text-5xl md:text-7xl tracking-tighter mb-2"
                >
                  Your <span className="text-denim italic">briefing</span>
                </motion.h1>
                <p className="text-cream/40 uppercase tracking-[0.3em] text-[10px] font-bold">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
              </div>

              <div className="w-full md:w-80 group relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/20 group-focus-within:text-denim transition-colors" />
                <Input
                  type="text"
                  placeholder="Search stories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-cream/5 border-cream/10 focus:border-denim/50 pl-11 rounded-xl text-sm h-11 placeholder:text-cream/20"
                />
              </div>
            </motion.div>

            <div className="flex items-center gap-2 overflow-x-auto py-6 no-scrollbar relative z-20">
              {categories.map((cat) => (
                <CategoryChip
                  key={cat}
                  category={cat}
                  active={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="pb-24">
          <div className="editorial-container">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-32 space-y-6">
                <div className="w-12 h-12 border-4 border-denim/20 border-t-denim rounded-full animate-spin" />
                <p className="text-cream/40 font-serif italic text-xl">Curating your briefing...</p>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="text-center py-32 bg-cream/5 rounded-3xl border border-dashed border-cream/10">
                <h3 className="text-2xl font-serif mb-3">Found no stories</h3>
                <p className="text-cream/40 px-4">Try adjusting your filters or search terms.</p>
              </div>
            ) : (
              <>
                {!searchQuery && activeCategory === 'All' && featuredPost && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-24 items-start">
                    <div className="lg:col-span-8 flex flex-col">
                      <div className="flex items-center gap-4 mb-6 group cursor-pointer">
                        <h2 className="font-serif text-3xl hover:text-denim transition-colors">Top stories</h2>
                        <ChevronRight className="w-6 h-6 text-denim" />
                      </div>
                      <Link
                        to={`/blog/${(featuredPost as any).slug || (featuredPost as any).id}`}
                        className="group block relative overflow-hidden rounded-3xl aspect-[16/9] mb-8 shadow-2xl"
                        ref={featuredRef}
                      >
                        <motion.img
                          style={{ y: smoothFeaturedY, scale: 1.15 }}
                          src={(featuredPost as any).image_url || journalImage}
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-[1.2] origin-center"
                          alt=""
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-chocolate/90 via-chocolate/20 to-transparent pointer-events-none" />
                        <div className="absolute bottom-10 left-10 right-10">
                          <Badge className="bg-denim text-cream border-none mb-4 tracking-widest">{(featuredPost as any).category}</Badge>
                          <h3 className="font-serif text-3xl md:text-5xl leading-tight group-hover:text-denim transition-colors">
                            {(featuredPost as any).title}
                          </h3>
                        </div>
                      </Link>
                    </div>

                    <div className="lg:col-span-4 bg-cream/5 rounded-3xl p-6 backdrop-blur-md border border-cream/10 self-stretch">
                      <h3 className="font-serif text-xl border-b border-cream/10 pb-4 mb-2">Picks for you</h3>
                      <div className="flex flex-col">
                        {sidePosts.map((post) => (
                          <BriefingListArticle key={post.id} post={post} />
                        ))}
                      </div>
                      <button onClick={() => setActiveCategory('All')} className="mt-6 w-full flex items-center justify-between text-xs font-bold text-denim uppercase tracking-widest hover:text-cream transition-colors group text-left">
                        See more headlines
                        <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                )}

                {!searchQuery && (
                  <div className="mt-24 mb-16 overflow-hidden">
                    <div className="flex whitespace-nowrap py-12 border-y border-cream/5 overflow-hidden">
                      <motion.div
                        animate={{ x: ["0%", "-33.33%"] }}
                        transition={{
                          duration: 20,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                        className="flex gap-24 items-center"
                      >
                        {[...marqueeTopics, ...marqueeTopics, ...marqueeTopics].map((topic, i) => (
                          <div key={i} className="flex items-center gap-6 group cursor-default pr-12">
                            <span className="text-[10px] font-mono text-denim-light">0{i + 1}</span>
                            <div className="flex flex-col">
                              <span className="text-[10px] uppercase font-black text-denim-light tracking-widest">{topic.category}</span>
                              <span className="font-serif text-3xl md:text-5xl text-cream hover:text-denim-light transition-colors">{topic.title}</span>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    </div>
                  </div>
                )}

                <div className="space-y-16">
                  <div className="flex items-center justify-between gap-8">
                    <h2 className="font-serif text-4xl md:text-6xl tracking-tighter">
                      {searchQuery ? 'Search results' : 'Explore more'}
                    </h2>
                    <div className="h-px flex-1 bg-gradient-to-r from-cream/20 to-transparent" />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
                    {remainingPosts.slice(0, visibleCount).map((post, index) => {
                      const isFeature = !searchQuery && index % 7 === 0;
                      const isTextOnly = post.is_text_only || (!searchQuery && index % 5 === 2 && post.is_text_only !== false);

                      if (isFeature) return <FeatureArticleCard key={post.id} post={post} index={index} />;
                      if (isTextOnly) return <TextArticleCard key={post.id} post={post} index={index} />;

                      return <ArticleCard key={post.id} post={post} index={index} />;
                    })}
                  </div>

                  {remainingPosts.length > visibleCount && (
                    <div className="flex justify-center mt-12 mb-8">
                      <button
                        onClick={() => setVisibleCount(prev => prev + 6)}
                        className="px-8 py-4 bg-cream/5 text-cream border border-cream/10 hover:bg-denim text-[10px] font-bold uppercase tracking-[0.3em] hover:text-cream transition-all rounded-full flex items-center gap-3 group"
                      >
                        Load more stories
                        <ArrowDown className="w-3 h-3 group-hover:translate-y-1 transition-transform" />
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Blog;
