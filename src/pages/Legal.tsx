import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { FileText } from 'lucide-react';

const Legal = () => {
    return (
        <Layout>
            <div className="bg-cream min-h-screen pt-32 pb-24 relative overflow-hidden">
                <div className="grain-overlay opacity-[0.03]" />

                <section className="editorial-container relative z-10 max-w-4xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                        className="mb-16 md:mb-24 text-center md:text-left"
                    >
                        <FileText className="text-denim-light mb-8 mx-auto md:mx-0 opacity-60" size={40} strokeWidth={1} />
                        <div className="flex items-center gap-4 mb-4 justify-center md:justify-start">
                            <span className="h-[1px] w-8 bg-chocolate/20"></span>
                            <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-denim-light">Terms of Service</p>
                        </div>
                        <h1 className="font-serif text-5xl md:text-8xl text-chocolate uppercase tracking-tighter mb-8 leading-none">
                            Legal <br />
                            <span className="italic opacity-30">Agreement</span>
                        </h1>
                        <p className="body-editorial text-chocolate/60 md:max-w-xl">
                            The terms governing your interaction with the your20s platform, designed to protect both the creators and the community.
                        </p>
                    </motion.div>

                    <div className="space-y-16">
                        <LegalSection title="1. Acceptance of Terms">
                            <p>By accessing and using this website (your20s.in), you accept and agree to be bound by the terms and provision of this agreement. In addition, when using these particular services, you shall be subject to any posted guidelines or rules applicable to such services.</p>
                            <p>Any participation in this service will constitute acceptance of this agreement. If you do not agree to abide by the above, please do not use this service.</p>
                        </LegalSection>

                        <LegalSection title="2. Intellectual Property">
                            <p>The Site and its original content, features, and functionality are owned by your20s and are protected by international copyright, trademark, patent, trade secret, and other intellectual property or proprietary rights laws.</p>
                            <p>Our aesthetic, product designs, editorial content, and brand name are our most valuable assets. Unauthorized reproduction or imitation will be aggressively pursued.</p>
                        </LegalSection>

                        <LegalSection title="3. Product Availability & Pricing">
                            <p>All descriptions of products or product pricing are subject to change at any time without notice, at the sole discretion of us. We reserve the right to discontinue any product at any time.</p>
                            <p>We have made every effort to display as accurately as possible the colors and images of our products that appear at the store. We cannot guarantee that your computer monitor's display of any color will be accurate.</p>
                        </LegalSection>

                        <LegalSection title="4. User Accounts & Conduct">
                            <p>To use certain features of the Site, you must register for an account. You agree to provide accurate, current and complete information during the registration process and to update such information to keep it accurate, current and complete.</p>
                            <p>You are responsible for safeguarding your password. You agree not to disclose your password to any third party and to take sole responsibility for any activities or actions under your account.</p>
                        </LegalSection>

                        <LegalSection title="5. Limitation of Liability">
                            <p>In no event shall your20s, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from (i) your access to or use of or inability to access or use the Service; (ii) any conduct or content of any third party on the Service.</p>
                        </LegalSection>
                    </div>

                    <div className="mt-24 pt-8 border-t border-chocolate/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] uppercase tracking-widest font-bold text-chocolate/40">
                        <p>Last Updated: March 2026</p>
                        <p>© 2026 your20s. All Rights Reserved.</p>
                    </div>
                </section>
            </div>
        </Layout>
    );
};

const LegalSection = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.8 }}
        className="prose-editorial max-w-none"
    >
        <h2 className="font-serif text-3xl text-chocolate mb-6 border-b border-chocolate/5 pb-4">{title}</h2>
        <div className="body-editorial text-chocolate/70 space-y-4 leading-relaxed">
            {children}
        </div>
    </motion.div>
);

export default Legal;
