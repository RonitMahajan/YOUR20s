import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Instagram, Twitter, Mail, Globe } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';

const footerLinks = {
  company: [
    { href: '/about', label: 'About' },
    { href: '/blog', label: 'Blog' },
    { href: '/contact', label: 'Contact' },
  ],
  support: [
    { href: '/shipping', label: 'Shipping' },
    { href: '/returns', label: 'Returns' },
    { href: '/size-guide', label: 'Size Guide' },
  ],
};

export const Footer = () => {
  const { data: categories = [] } = useQuery({
    queryKey: ['footer-categories'],
    queryFn: async () => {
      const categoriesRef = collection(db, 'categories');
      const q = query(categoriesRef, orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
  });

  return (
    <footer className="bg-chocolate text-cream border-t border-chocolate-light/10 relative overflow-hidden">
      <div className="editorial-container relative z-10">
        <section className="py-6 md:py-16">
          <div className="flex flex-col lg:flex-row justify-between items-start gap-8 lg:gap-8">
            <div className="max-w-xs">
              <Link to="/" className="inline-block mb-4 md:mb-6">
                <div className="flex items-baseline gap-0.5">
                  <span className="font-serif text-lg md:text-xl text-cream tracking-tight">your</span>
                  <span className="font-serif text-2xl md:text-3xl text-denim-light italic tracking-tight px-1">20</span>
                  <span className="font-serif text-lg md:text-xl text-cream tracking-tight">s</span>
                </div>
              </Link>
              <p className="text-xs text-cream/40 leading-relaxed uppercase tracking-wider mb-4 md:mb-6">
                Celebrating the quiet ambition of the decade that shapes everything.
              </p>
              <div className="flex items-center gap-4">
                <SocialIcon href="https://instagram.com" icon={<Instagram size={16} />} />
                <SocialIcon href="https://twitter.com" icon={<Twitter size={16} />} />
                <SocialIcon href="mailto:hello@your20s.in" icon={<Mail size={16} />} />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-12 gap-y-6 md:gap-y-8">
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-denim-light mb-3 md:mb-4">Navigation</h4>
                <ul className="space-y-2">
                  {footerLinks.company.map((link) => (
                    <FooterLink key={link.href} to={link.href}>{link.label}</FooterLink>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-denim-light mb-3 md:mb-4">Catalogue</h4>
                <ul className="space-y-2">
                  <FooterLink to="/collection">All Products</FooterLink>
                  {categories.map((cat: any) => (
                    <FooterLink
                      key={cat.id}
                      to={`/collection?category=${(cat.name || '').toLowerCase()}`}
                    >
                      {cat.name}
                    </FooterLink>
                  ))}
                </ul>
              </div>
              <div className="col-span-2 md:col-span-1">
                <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-denim-light mb-3 md:mb-4">Concierge</h4>
                <ul className="space-y-2">
                  {footerLinks.support.map((link) => (
                    <FooterLink key={link.href} to={link.href}>{link.label}</FooterLink>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="py-4 md:py-8 border-t border-cream/5 flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6">
          <div className="flex items-center gap-6 text-[9px] uppercase tracking-[0.2em] font-bold text-cream/20">
            <span>© 2026 your20s</span>
            <span className="hidden md:inline w-1 h-1 bg-cream/10 rounded-full" />
            <span>Built in Silence</span>
          </div>

          <div className="flex items-center gap-8">
            <Link to="/legal" className="text-[9px] uppercase tracking-[0.2em] font-bold text-cream/20 hover:text-denim-light transition-colors">Legal</Link>
            <Link to="/privacy" className="text-[9px] uppercase tracking-[0.2em] font-bold text-cream/20 hover:text-denim-light transition-colors">Privacy</Link>
            <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] font-bold text-denim-light/40">
              <Globe size={10} />
              <span>India</span>
            </div>
          </div>
        </section>
      </div>
    </footer>
  );
};

const FooterLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <li>
    <Link
      to={to}
      className="text-sm font-serif text-cream/60 hover:text-denim-light transition-all duration-300 relative group block w-fit"
    >
      {children}
      <span className="absolute -bottom-1 left-0 w-0 h-px bg-denim-light group-hover:w-full transition-all duration-300" />
    </Link>
  </li>
);

const SocialIcon = ({ href, icon }: { href: string; icon: React.ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="w-10 h-10 flex items-center justify-center rounded-full border border-cream/10 text-cream/40 hover:text-denim-light hover:border-denim-light transition-all duration-500 hover:bg-cream/5 group"
  >
    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
      {icon}
    </motion.div>
  </a>
);
