import { useParams, Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Clock, Calendar, Share2, ArrowLeft, Twitter, Copy } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { ReadingProgress } from '@/components/ui/ReadingProgress';
import { journalPosts as staticJournalPosts } from '@/data/products';
import journalImage from '@/assets/journal-quiet-hours.jpg';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, limit, getDocs, setDoc, increment } from 'firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Badge } from '@/components/ui/badge';
import { Heart, Bookmark, MessageCircle, Check } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useState, useRef, useEffect, useMemo } from 'react';
import { SEO } from '@/components/ui/SEO';
import { DiscussSection } from '@/components/blog/DiscussSection';

const FloatingActions = ({ articlePath }: { articlePath: string }) => {
  const { toggleBookmark, isBookmarked, toggleLikeArticle, isArticleLiked } = useCart();
  const [justShared, setJustShared] = useState(false);
  const bookmarked = isBookmarked(articlePath);
  const liked = isArticleLiked(articlePath);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'your20s',
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setJustShared(true);
        setTimeout(() => setJustShared(false), 2000);
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  const scrollToDiscuss = () => {
    const element = document.getElementById('discuss-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.8
      }
    }
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, x: 20, scale: 0.8 },
    show: { opacity: 1, x: 0, scale: 1, transition: { type: "spring", stiffness: 300, damping: 20 } }
  } as const;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="fixed right-6 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-4 perspective-1000"
    >
      <motion.button
        variants={itemVariants}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.85 }}
        onClick={() => toggleLikeArticle(articlePath)}
        className={`w-12 h-12 glass-card rounded-full flex items-center justify-center transition-colors group relative ${liked ? 'text-red-400 bg-red-400/10 border-red-400/20' : 'text-cream/40 hover:text-red-400'}`}
      >
        <Heart size={20} fill={liked ? "currentColor" : "none"} className={liked ? "animate-bounce-short" : ""} />
        <span className="absolute right-14 bg-denim text-cream text-[10px] font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none uppercase tracking-widest">
          {liked ? 'Liked' : 'Like'}
        </span>
      </motion.button>

      <motion.button
        variants={itemVariants}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.85 }}
        onClick={() => toggleBookmark(articlePath)}
        className={`w-12 h-12 glass-card rounded-full flex items-center justify-center transition-colors group relative ${bookmarked ? 'text-denim bg-denim/10 border-denim/20' : 'text-cream/40 hover:text-denim'}`}
      >
        <Bookmark size={20} fill={bookmarked ? "currentColor" : "none"} />
        <span className="absolute right-14 bg-denim text-cream text-[10px] font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none uppercase tracking-widest">
          {bookmarked ? 'Saved' : 'Save'}
        </span>
      </motion.button>

      <motion.button
        variants={itemVariants}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.85 }}
        onClick={handleShare}
        className="w-12 h-12 glass-card rounded-full flex items-center justify-center text-cream/40 hover:text-denim transition-colors group relative"
      >
        {justShared ? <Check size={20} className="text-green-400" /> : <Share2 size={20} />}
        <span className="absolute right-14 bg-denim text-cream text-[10px] font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none uppercase tracking-widest">
          {justShared ? 'Copied' : 'Share'}
        </span>
      </motion.button>

      <motion.button
        variants={itemVariants}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.85 }}
        onClick={scrollToDiscuss}
        className="w-12 h-12 glass-card rounded-full flex items-center justify-center text-cream/40 hover:text-denim transition-colors group relative"
      >
        <MessageCircle size={20} />
        <span className="absolute right-14 bg-denim text-cream text-[10px] font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none uppercase tracking-widest">
          Discuss
        </span>
      </motion.button>
    </motion.div>
  );
};

const BlogArticle = () => {
  const { articleId } = useParams();
  const heroRef = useRef(null);
  const [shareMenu, setShareMenu] = useState<{ x: number, y: number, text: string } | null>(null);
  const [justCopied, setJustCopied] = useState(false);

  useEffect(() => {
    const handleMouseUp = () => {
      const selection = window.getSelection();
      if (selection && selection.toString().trim().length > 0) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setShareMenu({
          x: rect.left + rect.width / 2,
          y: rect.top - 10,
          text: selection.toString().trim()
        });
      } else {
        setShareMenu(null);
      }
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => document.removeEventListener('mouseup', handleMouseUp);
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const heroImageY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const heroTextY = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const { data: articleData, isLoading } = useQuery({
    queryKey: ['blog-article', articleId],
    queryFn: async () => {
      if (!articleId) return null;

      let firestoreData = null;

      const docRef = doc(db, 'journal_posts', articleId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        firestoreData = { id: docSnap.id, ...docSnap.data() };
        if (firestoreData.title) {
          return firestoreData;
        }
      }

      if (!firestoreData) {
        const postsRef = collection(db, 'journal_posts');
        const q = query(postsRef, where('slug', '==', articleId), limit(1));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const d = querySnapshot.docs[0];
          firestoreData = { id: d.id, ...d.data() };
          if (firestoreData.title) {
            return firestoreData;
          }
        }
      }

      const staticPost = staticJournalPosts.find(p => p.id === articleId || (p as any).slug === articleId);

      if (staticPost) {
        return { ...staticPost, ...firestoreData };
      }

    }
  });

  const article = articleData as any;

  const headings = useMemo(() => {
    if (!article?.content) return [];
    const regex = /^(#{2,3})\s+(.+)$/gm;
    const matches = Array.from(article.content.matchAll(regex));
    return matches.map((m: any) => ({
      id: m[2].toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      text: m[2],
      level: m[1].length
    }));
  }, [article?.content]);

  const [activeHeading, setActiveHeading] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      const headingElements = document.querySelectorAll('h2, h3');
      let current = '';
      headingElements.forEach((el) => {
        const top = el.getBoundingClientRect().top;
        if (top < 300) {
          current = el.id;
        }
      });
      if (current) setActiveHeading(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!articleId || isLoading || !articleData) return;

    const trackView = async () => {
      const viewedKey = `viewed_${articleId}`;
      if (!sessionStorage.getItem(viewedKey)) {
        try {
          const docRef = doc(db, 'journal_posts', articleId);
          await setDoc(docRef, {
            views: increment(1)
          }, { merge: true });
          sessionStorage.setItem(viewedKey, 'true');
        } catch (error) {
          console.error('Error tracking view:', error);
        }
      }
    };

    trackView();
  }, [articleId, isLoading, articleData]);

  if (isLoading) return (
    <div className="min-h-screen bg-chocolate flex flex-col items-center justify-center font-serif text-cream/40">
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 180, 360],
          borderRadius: ["20%", "50%", "20%"]
        }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="w-12 h-12 bg-denim/20 border-2 border-denim mb-6"
      />
      <span className="tracking-[0.3em] uppercase text-[10px] font-bold text-denim animate-pulse">Unfolding perspective...</span>
    </div>
  );

  if (!article) {
    return (
      <Layout>
        <div className="editorial-container section-spacing pt-24 md:pt-32 text-center bg-chocolate text-cream min-h-[60vh]">
          <h1 className="font-serif text-2xl mb-4">Article not found</h1>
          <Link to="/blog" className="text-denim hover:text-cream transition-colors font-bold uppercase tracking-widest text-xs">
            Back to Blog
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO
        title={article.meta_title || `${article.title} | your20s`}
        description={article.meta_description || article.excerpt || (article.content ? article.content.substring(0, 150) + '...' : '')}
        image={(article.image_url && !article.image_url.startsWith('/journal/')) ? article.image_url : ((article.image && !article.image.startsWith('/journal/')) ? article.image : journalImage)}
        url={`https://your20s.in/blog/${article.slug || article.id}`}
        type="article"
        keywords={article.meta_keywords ? article.meta_keywords.split(',').map((k: string) => k.trim()) : ['your20s', 'blog', article.category, 'Gen Z lifestyle']}
      />
      <ReadingProgress />

      <AnimatePresence>
        {shareMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            className="fixed z-50 flex items-center gap-1 bg-cream text-chocolate p-1.5 rounded-xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] border border-chocolate/5"
            style={{
              left: shareMenu.x,
              top: shareMenu.y,
              x: '-50%',
              y: '-100%'
            }}
          >
            <button
              onClick={() => {
                window.open(`https://twitter.com/intent/tweet?text="${shareMenu.text}" — your20s.in/blog/${article.slug || article.id}`, '_blank');
                setShareMenu(null);
              }}
              className="py-2 px-3 hover:bg-chocolate/5 rounded-lg transition-colors flex items-center gap-2"
            >
              <Twitter size={14} /> <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:inline">Quote</span>
            </button>
            <div className="w-px h-4 bg-chocolate/10 mx-1" />
            <button
              onClick={() => {
                navigator.clipboard.writeText(`"${shareMenu.text}"`);
                setJustCopied(true);
                setTimeout(() => setJustCopied(false), 2000);
              }}
              className="py-2 px-3 hover:bg-chocolate/5 rounded-lg transition-colors flex items-center gap-2"
            >
              {justCopied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
              <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:inline">{justCopied ? 'Copied' : 'Copy'}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-chocolate min-h-screen selection:bg-denim/30 selection:text-cream">
        <article className="bg-chocolate text-cream">
          <section className="pt-24 md:pt-56 pb-12 md:pb-16 flex flex-col items-center" ref={heroRef}>
            <div className="editorial-container relative z-10">
              <FloatingActions articlePath={window.location.pathname} />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-12 relative">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    className="relative aspect-[4/3] sm:aspect-[16/6] md:aspect-[21/7] overflow-hidden rounded-[2rem] md:rounded-[3rem] shadow-2xl glass-card group"
                  >
                    <motion.img
                      style={{ y: heroImageY, scale: 1.1 }}
                      src={(article.image_url && !article.image_url.startsWith('/journal/')) ? article.image_url : ((article.image && !article.image.startsWith('/journal/')) ? article.image : journalImage)}
                      alt={article.title}
                      className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-[filter,transform] duration-[2s] origin-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-chocolate/20 to-chocolate/80 pointer-events-none" />
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 100 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ y: heroTextY, opacity: heroOpacity }}
                    transition={{ duration: 1, delay: 0.4 }}
                    className="relative lg:absolute lg:-bottom-20 lg:left-0 w-full text-center lg:text-left mt-4 lg:mt-0 px-4 z-10 pointer-events-none"
                  >
                    <Badge className="px-6 py-2 bg-denim text-cream border-none font-bold uppercase tracking-[0.3em] text-[10px] mb-4 md:mb-6 shadow-xl">
                      {article.category}
                    </Badge>
                    <h1 className="font-serif leading-[0.85] tracking-tighter text-cream mix-blend-difference drop-shadow-2xl">
                      <span className="block text-5xl sm:text-6xl md:text-7xl lg:text-[10rem] xl:text-[12rem] mb-2">{article.title ? article.title.split(' ')[0] : ''}{" "}</span>
                      <span className="block lg:pl-40 italic text-outline text-4xl sm:text-5xl md:text-6xl lg:text-[8rem] xl:text-[10rem]">{article.title ? article.title.split(' ').slice(1).join(' ') : ''}</span>
                    </h1>
                  </motion.div>
                </div>
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-12 mt-8 lg:mt-48 text-[10px] font-bold uppercase tracking-[0.4em] text-cream/30">
                <span className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-denim" />
                  {article.read_time || '5 min read'}
                </span>
                <div className="w-1.5 h-1.5 rounded-full bg-cream/10" />
                <span className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-denim" />
                  {new Date(article.published_at || article.created_at?.seconds * 1000 || Date.now()).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>
          </section>


          <section className="pb-20 md:pb-48">
            <div className="editorial-container px-6 md:px-0">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 items-start">

                {headings.length > 0 && (
                  <div className="hidden xl:block xl:col-span-3 sticky top-32">
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-denim mb-6 block">Contents</span>
                    <nav className="flex flex-col gap-3 border-l border-cream/10 pl-4 py-2">
                      {headings.map((h, i) => (
                        <a
                          key={i}
                          href={`#${h.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className={`text-sm transition-all duration-300 ${h.level === 3 ? 'pl-4 text-xs' : ''} ${activeHeading === h.id
                            ? 'text-denim font-bold translate-x-1'
                            : 'text-cream/40 hover:text-cream'
                            }`}
                        >
                          {h.text}
                        </a>
                      ))}
                    </nav>
                  </div>
                )}

                <div className={`xl:col-span-8 ${headings.length > 0 ? 'xl:col-start-4' : 'mx-auto max-w-3xl'} w-full`}>
                  <div className="prose prose-invert prose-sm sm:prose-base lg:prose-xl xl:prose-2xl prose-headings:font-serif prose-headings:text-cream prose-p:text-cream/70 prose-p:leading-[1.8] prose-p:tracking-wide prose-img:rounded-[2rem] md:prose-img:rounded-[3rem] prose-blockquote:border-l-4 prose-blockquote:border-denim prose-blockquote:bg-denim/5 prose-blockquote:py-8 md:prose-blockquote:py-12 prose-blockquote:px-8 md:prose-blockquote:px-12 prose-blockquote:rounded-r-[2rem] md:prose-blockquote:rounded-r-[3rem] prose-blockquote:text-cream/60 prose-blockquote:italic prose-blockquote:not-italic prose-blockquote:font-serif prose-blockquote:text-2xl md:prose-blockquote:text-4xl prose-blockquote:tracking-tighter max-w-none [&>h1:first-child]:hidden">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeRaw]}
                      components={{
                        h2: ({ node, ...props }) => <h2 id={props.children?.toString().toLowerCase().replace(/[^a-z0-9]+/g, '-')} className="scroll-mt-32" {...props} />,
                        h3: ({ node, ...props }) => <h3 id={props.children?.toString().toLowerCase().replace(/[^a-z0-9]+/g, '-')} className="scroll-mt-32" {...props} />,
                      }}
                    >
                      {article.content}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="discuss-section" className="py-24 md:py-32 border-t border-cream/5">
            <div className="editorial-container">
              <div className="max-w-3xl mx-auto text-center">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-denim mb-6 block">The Community</span>
                <h2 className="font-serif text-4xl md:text-6xl text-cream mb-8">Join the Conversation</h2>
                <DiscussSection articleId={article.id} />
              </div>
            </div>
          </section>

          <section className="py-16 md:py-24 bg-cream/5">
            <div className="editorial-container px-0 md:px-4">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-6 px-6 md:px-0">
                <div className="text-center md:text-left">
                  <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-denim mb-3 block">Personalized Selection</span>
                  <h2 className="font-serif text-3xl md:text-5xl text-cream leading-tight">Similar Interests</h2>
                </div>
                <Link to="/blog" className="text-[10px] font-bold uppercase tracking-[0.3em] text-cream/30 hover:text-denim transition-all pb-2 border-b border-transparent hover:border-denim w-fit mx-auto md:mx-0">
                  Browse all stories
                </Link>
              </div>

              <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory px-6 md:px-0 pb-8">
                {staticJournalPosts
                  .filter(p => p.id !== article.id && (p.category === article.category || p.category === 'Mindset'))
                  .slice(0, 3)
                  .map((post, i) => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      viewport={{ once: true }}
                      className="min-w-[85vw] md:min-w-0 snap-center"
                    >
                      <Link to={`/blog/${post.id}`} className="group block h-full">
                        <div className="glass-card rounded-[2rem] overflow-hidden p-3 h-full flex flex-col transition-all duration-700 hover:shadow-[0_40px_80px_-15px_rgba(0,0,0,0.3)] border border-cream/5">
                          <div className="aspect-video rounded-[1.5rem] overflow-hidden mb-5">
                            <img
                              src={(post.image && !post.image.startsWith('/journal/')) ? post.image : journalImage}
                              alt={post.title}
                              className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 scale-105 group-hover:scale-100"
                            />
                          </div>
                          <div className="px-3 pb-6 flex-1 flex flex-col">
                            <div className="mb-2">
                              <Badge className="w-fit bg-denim/10 text-denim border-none text-[8px] uppercase tracking-widest">
                                {post.category}
                              </Badge>
                            </div>
                            <h3 className="font-serif text-xl md:text-2xl text-cream mb-2 group-hover:text-denim transition-colors leading-tight line-clamp-2">
                              {post.title}
                            </h3>
                            <p className="text-cream/40 text-xs md:text-[13px] leading-relaxed line-clamp-2">
                              {post.excerpt}
                            </p>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))
                }
              </div>
            </div>
          </section>
        </article>
      </div>
    </Layout >
  );
};

export default BlogArticle;
