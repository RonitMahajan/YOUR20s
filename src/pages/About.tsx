import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { AnimatedLink } from '@/components/ui/AnimatedLink';
import heroImage from '@/assets/hero-main.jpg';
import { ArrowUpRight } from 'lucide-react';

const About = () => {
  return (
    <Layout>
      <section className="pt-24 pb-20 md:pt-32 md:pb-32 bg-gradient-to-b from-secondary/50 to-background">
        <div className="editorial-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <motion.p
              className="caption-text text-denim mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              Our Story
            </motion.p>
            <h1 className="hero-heading mb-8">
              <span className="block">Built for the ones</span>{" "}
              <span className="block text-denim italic">who stay up late</span>
            </h1>
            <p className="body-editorial text-muted-foreground max-w-xl">
              A brand born from late nights and quiet ambition. For those building
              something meaningful, one day at a time.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="editorial-container">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative group"
          >
            <div className="aspect-[21/9] overflow-hidden">
              <img
                src={heroImage}
                alt="your20s founder"
                className="w-full h-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-chocolate/60 via-transparent to-transparent" />
            </div>
            <div className="absolute bottom-8 left-8 md:bottom-12 md:left-12">
              <p className="text-cream/80 text-sm uppercase tracking-widest mb-2">Est. 2026</p>
              <p className="text-cream font-serif text-2xl md:text-3xl">New Delhi, India</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="editorial-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-4"
            >
              <div className="lg:sticky lg:top-32">
                <p className="caption-text text-denim mb-6">The Founder</p>
                <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl leading-tight mb-6">
                  It started with a question
                </h2>
                <div className="w-16 h-px bg-denim" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-7 lg:col-start-6"
            >
              <div className="prose prose-lg max-w-none">
                <p className="text-xl md:text-2xl font-serif text-foreground leading-relaxed mb-8">
                  <span className="text-denim text-4xl md:text-5xl font-serif float-left mr-3 mt-1 leading-none">W</span>
                  hat if there was a brand that understood what it really means to be in
                  your twenties? Not the curated version. Not the highlight reel.
                </p>

                <p className="body-editorial text-muted-foreground mb-6">
                  But the real thing—the late nights, the uncertainty, the quiet determination.
                  The moments between the milestones where the real work happens.
                </p>

                <p className="body-editorial text-muted-foreground mb-6">
                  your20s was born from that question. We wanted to create clothes that
                  felt like a uniform for ambition. Simple enough to not distract. Comfortable
                  enough for long hours. Quality that lasts through the journey.
                </p>

                <p className="body-editorial text-muted-foreground mb-6">
                  Every piece we make is designed with intention. We believe in less, but
                  better. In quiet confidence over loud statements. In building something
                  meaningful, even if it takes longer.
                </p>

                <blockquote className="border-l-4 border-denim pl-6 my-10">
                  <p className="font-serif text-xl md:text-2xl text-foreground italic leading-relaxed">
                    "We're not here to be the loudest. We're here to be the ones
                    who show up, every single day."
                  </p>
                  <footer className="text-sm text-muted-foreground mt-4 uppercase tracking-wider">
                    — Founder, your20s
                  </footer>
                </blockquote>

                <p className="body-editorial text-muted-foreground">
                  This is more than a clothing brand. It's a commitment to the process,
                  to the grind, to the beautiful struggle of becoming who you're meant to be.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-24 md:py-32 bg-charcoal text-cream">
        <div className="editorial-container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16 md:mb-24"
          >
            <p className="caption-text text-denim-light mb-6">Our Values</p>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-cream">What we believe</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
            {[
              {
                number: '01',
                title: 'Quiet Ambition',
                description: 'The best work happens when no one is watching. We celebrate the builders who don\'t need applause.',
              },
              {
                number: '02',
                title: 'Intentional Living',
                description: 'Less decisions, more focus. We design clothes that remove friction from your daily life.',
              },
              {
                number: '03',
                title: 'Long-Term Thinking',
                description: 'Quality over quantity. We make pieces that last, for people building something that lasts.',
              },
            ].map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className="text-center group"
              >
                <span className="text-denim-light text-sm tracking-widest mb-4 block">
                  {value.number}
                </span>
                <h3 className="font-serif text-2xl md:text-3xl mb-4 group-hover:text-denim-light transition-colors duration-300">
                  {value.title}
                </h3>
                <p className="text-cream/70 leading-relaxed max-w-xs mx-auto">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* <section className="py-20 md:py-28 border-b border-border">
        <div className="editorial-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {[
              { number: '2026', label: 'Founded' },
              { number: '10K+', label: 'Community' },
              { number: '100%', label: 'Premium Quality' },
              { number: '24/7', label: 'For the Driven' },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <p className="font-serif text-3xl md:text-4xl lg:text-5xl text-denim mb-2">
                  {stat.number}
                </p>
                <p className="text-sm uppercase tracking-widest text-muted-foreground">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section> */}

      <section className="py-24 md:py-32">
        <div className="editorial-container">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl mb-8 leading-tight">
                Ready to join the quiet ones?
              </h2>
              <p className="body-editorial text-muted-foreground mb-10">
                Discover pieces designed for those building in silence.
              </p>
              <AnimatedLink to="/collection">
                Explore the Collection
              </AnimatedLink>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-12 border-t border-border">
        <div className="editorial-container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-muted-foreground">
              Questions? We'd love to hear from you.
            </p>
            <a
              href="mailto:info.your20s@gmail.com"
              className="inline-flex items-center gap-2 text-foreground hover:text-denim transition-colors group"
            >
              <span className="uppercase tracking-wider text-sm">info.your20s@gmail.com</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </a>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
