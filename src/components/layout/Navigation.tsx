import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { Menu, X, ShoppingBag, Heart, ArrowLeft, Share2, Bookmark, Check, Instagram, Twitter, Mail, User } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

const leftNavLinks = [
  { href: '/', label: 'Home' },
  { href: '/collection', label: 'Collection' },
];

const rightNavLinks = [
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
];

const allNavLinks = [...leftNavLinks, ...rightNavLinks];

export const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, cartCount, wishlistItems, bookmarks, toggleBookmark, isBookmarked: checkBookmarked, toggleLikeArticle, isArticleLiked } = useCart();
  const location = useLocation();
  const { scrollY } = useScroll();
  const isHome = location.pathname === '/';
  const isArticlePage = location.pathname.startsWith('/blog/') && location.pathname !== '/blog';
  const isBlogPage = location.pathname.startsWith('/blog');
  const isWishlistPage = location.pathname === '/wishlist';


  const [justShared, setJustShared] = useState(false);

  const isBookmarked = checkBookmarked(location.pathname);

  const handleToggleBookmark = () => {
    toggleBookmark(location.pathname);
  };

  const handleShare = async () => {
    const shareData = {
      title: 'your20s',
      text: 'Check out this article on your20s',
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        setJustShared(true);
        setTimeout(() => setJustShared(false), 2000);
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 50);
  });

  const isActive = (path: string) => location.pathname === path;

  const barVariants = {
    top: {
      maxWidth: '100%',
      borderRadius: '0px',
      marginTop: '0px',
      backgroundColor: 'rgba(255, 255, 255, 0)',
      backdropFilter: 'blur(0px)',
      boxShadow: 'none',
      borderBottom: '1px solid rgba(255, 255, 255, 0)',
    },
    scrolled: {
      maxWidth: window.innerWidth < 768 ? '94%' : '85%',
      borderRadius: '100px',
      marginTop: window.innerWidth < 768 ? '16px' : '24px',
      backgroundColor: 'hsla(12, 18%, 15%, 0.95)',
      backdropFilter: 'blur(20px)',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
      border: '1px solid rgba(255, 255, 255, 0.05)'
    },
    scrolledBlog: {
      maxWidth: window.innerWidth < 768 ? '94%' : '85%',
      borderRadius: '100px',
      marginTop: window.innerWidth < 768 ? '16px' : '24px',
      backgroundColor: 'hsla(40, 33%, 96%, 0.95)',
      backdropFilter: 'blur(20px)',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.1)',
      border: '1px solid hsla(12, 18%, 15%, 0.1)'
    }
  };

  const isScrolledBlog = isScrolled && isBlogPage;
  const isDarkBgPage = isHome || isBlogPage || isWishlistPage;
  const navColorClass = isScrolledBlog ? 'text-chocolate' : (isScrolled || isDarkBgPage ? 'text-cream' : 'text-chocolate');
  const navColorMutedClass = isScrolledBlog ? 'text-chocolate/60' : (isScrolled || isDarkBgPage ? 'text-cream/80' : 'text-chocolate/80');

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <motion.header
        variants={barVariants}
        initial="top"
        animate={isScrolled ? (isBlogPage ? "scrolledBlog" : "scrolled") : "top"}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full h-14 md:h-16 pointer-events-auto flex items-center overflow-hidden relative"
      >
        <div className="editorial-container w-full h-full flex items-center justify-between">
          <nav className="w-full flex items-center justify-between">
            <div className="flex items-center lg:flex-1">
              <Link to="/" className="relative flex items-center group">
                <div className="flex items-baseline gap-0.5">
                  <span className={`font-serif text-lg md:text-xl ${navColorClass} tracking-tight`}>your</span>
                  <span className="font-serif text-2xl md:text-3xl text-denim-light italic tracking-tight px-1">20</span>
                  <span className={`font-serif text-lg md:text-xl ${navColorClass} tracking-tight`}>s</span>
                </div>
              </Link>
            </div>

            <div className="hidden lg:flex items-center justify-center flex-1">
              {!isArticlePage && (
                <div className="flex items-center gap-10">
                  {allNavLinks.map((link) => (
                    <NavLink
                      key={link.href}
                      link={link}
                      isActive={isActive(link.href)}
                      isScrolled={isScrolled}
                      isHome={isHome}
                      isBlogPage={isBlogPage}
                      isWishlistPage={isWishlistPage}
                    />
                  ))}
                </div>
              )}
              {isArticlePage && (
                <Link
                  to="/blog"
                  className={`inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.25em] uppercase transition-all duration-300 ${navColorMutedClass} hover:text-denim-light`}
                >
                  <ArrowLeft size={14} />
                  <span>Back to Blog</span>
                </Link>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 md:gap-6 lg:flex-1">
              {isArticlePage && !isHome && (
                <Link
                  to="/blog"
                  className={`lg:hidden p-2 transition-all ${navColorClass} hover:text-denim-light`}
                >
                  <ArrowLeft size={18} />
                </Link>
              )}

              {isArticlePage && (
                <div className="flex lg:hidden items-center gap-1 sm:gap-2">
                  <button
                    onClick={() => toggleLikeArticle(location.pathname)}
                    className={`p-1.5 sm:p-2 transition-all rounded-full ${navColorClass} ${isArticleLiked(location.pathname) ? 'text-red-400' : 'hover:text-red-400'}`}
                  >
                    <Heart size={16} sm-size={17} fill={isArticleLiked(location.pathname) ? "currentColor" : "none"} strokeWidth={1.5} />
                  </button>
                  <button
                    onClick={handleToggleBookmark}
                    className={`p-1.5 sm:p-2 transition-all rounded-full ${navColorClass} ${isBookmarked ? 'text-denim-light' : 'hover:text-denim-light'}`}
                  >
                    <Bookmark size={16} sm-size={17} fill={isBookmarked ? "currentColor" : "none"} strokeWidth={1.5} />
                  </button>
                  <button
                    onClick={handleShare}
                    className={`p-1.5 sm:p-2 transition-all rounded-full ${navColorClass} hover:text-denim-light`}
                  >
                    {justShared ? <Check size={16} sm-size={17} strokeWidth={1.5} /> : <Share2 size={16} sm-size={17} strokeWidth={1.5} />}
                  </button>
                  <div className={`hidden sm:block w-px h-4 mx-1 ${isScrolledBlog ? 'bg-chocolate/10' : (isScrolled || isHome || isBlogPage ? 'bg-cream/10' : 'bg-chocolate/10')}`} />
                </div>
              )}

              <div className={isArticlePage ? "hidden md:flex items-center gap-6" : "flex items-center gap-3 md:gap-6"}>
                <ActionIcon
                  to="/wishlist"
                  icon={<Heart size={18} strokeWidth={1.5} />}
                  count={wishlistItems.length + bookmarks.length}
                  isScrolled={isScrolled}
                  isHome={isHome}
                  isBlogPage={isBlogPage}
                  isWishlistPage={isWishlistPage}
                  hasPreview
                />
                <ActionIcon
                  to={user ? "/profile" : "/login"}
                  icon={<User size={18} strokeWidth={1.5} />}
                  isScrolled={isScrolled}
                  isHome={isHome}
                  isBlogPage={isBlogPage}
                  isWishlistPage={isWishlistPage}
                  label={user ? user.displayName?.split(' ')[0] : undefined}
                />
              </div>
              <ActionIcon
                to="/cart"
                icon={<ShoppingBag size={18} strokeWidth={1.5} />}
                count={cartCount}
                isScrolled={isScrolled}
                isHome={isHome}
                isBlogPage={isBlogPage}
                isWishlistPage={isWishlistPage}
              />

              <motion.button
                onClick={() => setIsMenuOpen(true)}
                className={`lg:hidden p-2 transition-colors ${navColorClass}`}
                whileTap={{ scale: 0.9 }}
              >
                <Menu size={20} strokeWidth={1.5} />
              </motion.button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-charcoal pointer-events-auto flex flex-col"
          >
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none overflow-hidden">
              <span className="font-serif text-[80vw] text-cream leading-none">20</span>
            </div>

            <button
              onClick={() => setIsMenuOpen(false)}
              className="absolute top-10 right-10 text-cream p-4 z-[70] hover:text-denim-light transition-colors"
            >
              <X size={32} strokeWidth={1} />
            </button>

            <div className="flex-1 flex flex-col justify-center px-10 relative z-10">
              <div className="flex flex-col gap-6">
                <motion.div
                  key="account"
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    to={user ? "/profile" : "/login"}
                    onClick={() => setIsMenuOpen(false)}
                    className="group flex flex-col items-start"
                  >
                    <motion.div
                      className="flex items-center gap-4 mb-2"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      <span className="font-serif italic text-cream/10 text-xl tracking-tighter">00</span>
                    </motion.div>

                    <div className="relative">
                      <span className="font-serif text-6xl md:text-8xl text-cream uppercase tracking-tighter block leading-none group-hover:text-denim-light transition-all duration-700">
                        {user ? user.displayName?.split(' ')[0] : 'Sign In'}
                      </span>
                      {user && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.1 }}
                          className="absolute -bottom-4 left-0 font-serif italic text-4xl text-cream lowercase tracking-normal"
                        >
                          personal session
                        </motion.span>
                      )}
                    </div>
                  </Link>
                </motion.div>
                {allNavLinks.map((link, index) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      to={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="group flex items-baseline gap-4"
                    >
                      <span className="font-serif text-cream/20 text-xl">0{index + 1}</span>
                      <span className="font-serif text-5xl md:text-7xl text-cream group-hover:text-denim-light transition-colors">
                        {link.label}
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="px-10 py-12 border-t border-cream/5 relative z-10"
            >
              <div className="flex flex-col gap-8">
                <div className="flex justify-between items-end">
                  <div className="space-y-4">
                    <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-denim-light">Socials</p>
                    <div className="flex gap-6">
                      <a href="#" className="text-cream/40 hover:text-denim-light transition-colors"><Instagram size={20} /></a>
                      <a href="#" className="text-cream/40 hover:text-denim-light transition-colors"><Twitter size={20} /></a>
                      <a href="mailto:hello@your20s.in" className="text-cream/40 hover:text-denim-light transition-colors"><Mail size={20} /></a>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-cream/20">Est. 2026</p>
                    <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-cream/20">New Delhi, India</p>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[9px] uppercase tracking-[0.2em] font-bold text-cream/20">
                  <div className="flex gap-6">
                    <Link to="/legal" onClick={() => setIsMenuOpen(false)}>Legal</Link>
                    <Link to="/privacy" onClick={() => setIsMenuOpen(false)}>Privacy</Link>
                  </div>
                  <span>© your20s project</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const NavLink = ({ link, isActive, isScrolled, isHome, isBlogPage, isWishlistPage }: { link: any, isActive: boolean, isScrolled: boolean, isHome: boolean, isBlogPage: boolean, isWishlistPage?: boolean }) => {
  const isScrolledBlog = isScrolled && isBlogPage;
  const isDarkBgPage = isHome || isBlogPage || isWishlistPage;
  const textColor = isScrolledBlog ? 'text-chocolate/80' : (isScrolled || isDarkBgPage ? 'text-cream/80' : 'text-chocolate/80');
  const activeColor = 'text-denim-light';

  return (
    <Link
      to={link.href}
      className={`relative text-[10px] font-bold tracking-[0.25em] uppercase transition-all duration-300 ${isActive ? `${activeColor} font-black` : `${textColor} hover:text-denim-light`
        }`}
    >
      <span>{link.label}</span>
      {isActive && (
        <motion.span
          layoutId="active-nav-line"
          className="absolute -bottom-1.5 left-0 right-0 h-px bg-denim-light shadow-[0_0_8px_rgba(113,153,204,0.4)]"
        />
      )}
    </Link>
  );
};

const ActionIcon = ({
  to,
  icon,
  count = 0,
  isScrolled,
  isHome,
  isBlogPage,
  isWishlistPage,
  hasPreview = false,
  label
}: {
  to: string,
  icon: any,
  count?: number,
  isScrolled: boolean,
  isHome: boolean,
  isBlogPage: boolean,
  isWishlistPage?: boolean,
  hasPreview?: boolean,
  label?: string
}) => {
  const isScrolledBlog = isScrolled && isBlogPage;
  const isDarkBgPage = isHome || isBlogPage || isWishlistPage;
  const iconColorClass = isScrolledBlog ? 'text-chocolate' : (isScrolled || isDarkBgPage ? 'text-cream' : 'text-chocolate');
  const navColorClass = isScrolledBlog ? 'text-chocolate' : (isScrolled || isDarkBgPage ? 'text-cream' : 'text-chocolate');
  const [showPreview, setShowPreview] = useState(false);
  const { wishlistItems, removeFromWishlist } = useCart();

  return (
    <div
      className="relative flex items-center gap-1.5"
      onMouseEnter={() => hasPreview && setShowPreview(true)}
      onMouseLeave={() => hasPreview && setShowPreview(false)}
    >
      {label && (
        <span className={`hidden xl:block text-[10px] lowercase font-serif italic ${navColorClass} opacity-60`}>
          {label}
        </span>
      )}
      <Link
        to={to}
        className={`relative p-2 transition-all rounded-full group flex items-center justify-center ${iconColorClass} hover:text-denim-light`}
      >
        <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
          {icon}
        </motion.div>
        {count > 0 && (
          <motion.span
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            key={count}
            className="absolute top-1 right-1 w-3.5 h-3.5 bg-denim-light text-cream text-[7px] flex items-center justify-center rounded-full font-black shadow-[0_0_10px_rgba(113,153,204,0.4)]"
          >
            {count}
            <motion.span
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-denim-light rounded-full"
            />
          </motion.span>
        )}
      </Link>

      <AnimatePresence>
        {hasPreview && showPreview && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-full right-0 mt-4 w-80 bg-white shadow-[0_20px_60px_-10px_rgba(0,0,0,0.1)] border border-chocolate/5 p-6 z-[100] origin-top-right rounded-sm"
          >
            <div className="flex justify-between items-center mb-6">
              <span className="text-[9px] uppercase tracking-[0.3em] font-black text-chocolate/40">Your Wishlist</span>
              <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-chocolate/20 italic">{wishlistItems.length} items</span>
            </div>

            {wishlistItems.length === 0 ? (
              <div className="py-10 text-center">
                <p className="font-serif text-sm italic text-chocolate/30">Archives are vacant.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[400px] overflow-y-auto no-scrollbar">
                {wishlistItems.map((item) => (
                  <div key={item.id} className="flex gap-4 group/item">
                    <div className="w-16 h-20 bg-chocolate/5 overflow-hidden flex-shrink-0">
                      <img src={item.image_url || item.image} alt="" className="w-full h-full object-cover grayscale group-hover/item:grayscale-0 transition-all duration-700" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <h4 className="font-serif text-sm text-chocolate leading-tight">{item.name}</h4>
                        <p className="text-[8px] uppercase tracking-widest text-chocolate/40 mt-1">{item.category}</p>
                      </div>
                      <div className="flex justify-between items-end">
                        <span className="text-[10px] font-medium text-chocolate/60">₹{item.price.toLocaleString()}</span>
                        <button
                          onClick={() => removeFromWishlist(item.id)}
                          className="text-[8px] uppercase tracking-[0.2em] font-bold text-red-400 hover:text-red-600 transition-colors opacity-0 group-hover/item:opacity-100"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Link
              to="/wishlist"
              className="mt-6 block w-full bg-chocolate text-cream text-[9px] uppercase font-black tracking-[0.4em] py-4 text-center hover:bg-denim-light transition-all"
            >
              Full Selection Detail
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
