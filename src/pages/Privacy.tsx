import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { ShieldCheck } from 'lucide-react';

const Privacy = () => {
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
                        <ShieldCheck className="text-denim-light mb-8 mx-auto md:mx-0 opacity-60" size={40} strokeWidth={1} />
                        <div className="flex items-center gap-4 mb-4 justify-center md:justify-start">
                            <span className="h-[1px] w-8 bg-chocolate/20"></span>
                            <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-denim-light">Data Protection</p>
                        </div>
                        <h1 className="font-serif text-5xl md:text-8xl text-chocolate uppercase tracking-tighter mb-8 leading-none">
                            Privacy <br />
                            <span className="italic opacity-30">Policy</span>
                        </h1>
                        <p className="body-editorial text-chocolate/60 md:max-w-xl">
                            We value the sanctity of your inbox and the privacy of your browsing. Here is how we handle your data with the utmost respect.
                        </p>
                    </motion.div>

                    <div className="space-y-16">
                        <PolicySection title="1. Information Collection">
                            <p>When you visit your20s, we collect certain information about your device, your interaction with the Site, and information necessary to process your purchases. We may also collect additional information if you contact us for customer support.</p>
                            <p>In this Privacy Policy, we refer to any information that can uniquely identify an individual (including the information below) as "Personal Information".</p>
                            <ul className="list-disc pl-5 mt-4 space-y-2 text-chocolate/70">
                                <li><strong>Order Information:</strong> name, billing address, shipping address, payment information, email address, and phone number.</li>
                                <li><strong>Device Information:</strong> version of web browser, IP address, time zone, cookie information, what sites or products you view, search terms, and how you interact with the Site.</li>
                            </ul>
                        </PolicySection>

                        <PolicySection title="2. Usage of Information">
                            <p>We use the Order Information that we collect generally to fulfill any orders placed through the Site (including processing your payment information, arranging for shipping, and providing you with invoices and/or order confirmations).</p>
                            <p>Additionally, we use this Order Information to:</p>
                            <ul className="list-disc pl-5 mt-4 space-y-2 text-chocolate/70">
                                <li>Communicate with you.</li>
                                <li>Screen our orders for potential risk or fraud.</li>
                                <li>When in line with the preferences you have shared with us, provide you with information or advertising relating to our products or services.</li>
                            </ul>
                        </PolicySection>

                        <PolicySection title="3. Data Sharing & Security">
                            <p>We share your Personal Information with service providers to help us provide our services and fulfill our contracts with you, as described above. For example, we use third-party payment processors designed for secure transactions.</p>
                            <p>We may also share your Personal Information to comply with applicable laws and regulations, to respond to a subpoena, search warrant or other lawful request for information we receive, or to otherwise protect our rights.</p>
                        </PolicySection>

                        <PolicySection title="4. Your Rights">
                            <p>If you are a resident of certain territories, you have the right to access the Personal Information we hold about you and to ask that your Personal Information be corrected, updated, or erased.</p>
                            <p>If you would like to exercise this right, please contact us through the contact information provided below.</p>
                        </PolicySection>

                        <PolicySection title="5. Contact Information">
                            <p>For more information about our privacy practices, if you have questions, or if you would like to make a complaint, please contact us by e-mail at <a href="mailto:hello@your20s.in" className="text-denim-light hover:underline font-bold">hello@your20s.in</a>.</p>
                        </PolicySection>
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

const PolicySection = ({ title, children }: { title: string, children: React.ReactNode }) => (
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

export default Privacy;
