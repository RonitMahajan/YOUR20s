import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, User, Phone } from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { setDoc, doc } from 'firebase/firestore';
import { Layout } from '@/components/layout/Layout';
import { toast } from 'sonner';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            await updateProfile(user, { displayName: name });

            await setDoc(doc(db, 'users', user.uid), {
                name,
                email,
                phone: phone,
                role: 'customer',
                createdAt: new Date().toISOString(),
                shippingAddress: {
                    fullName: name,
                    phone: phone,
                    addressLine1: '',
                    city: '',
                    state: '',
                    pincode: ''
                }
            });

            toast.success("Account created successfully. Welcome!");
            navigate('/');
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Registration failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Layout>
            <div className="min-h-screen bg-cream flex items-center justify-center pt-24 pb-12 px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="w-full max-w-md bg-white p-10 md:p-14 border border-chocolate/5 shadow-[0_20px_50px_rgba(0,0,0,0.02)]"
                >
                    <div className="text-center mb-12">
                        <p className="caption-text text-denim-light mb-4">Account Registration</p>
                        <h1 className="font-serif text-5xl text-chocolate mb-4">Join Us</h1>
                        <p className="body-editorial text-chocolate/40 text-sm">Join our community and start your journey.</p>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-6">
                        <div className="space-y-2 group">
                            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-chocolate/40 group-focus-within:text-denim-light transition-colors">
                                Full Name
                            </label>
                            <div className="relative">
                                <User className="absolute left-0 top-1/2 -translate-y-1/2 text-chocolate/20" size={16} />
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-transparent border-b border-chocolate/10 py-4 pl-8 focus:outline-none focus:border-denim-light transition-colors text-chocolate font-medium"
                                    placeholder="John Doe"
                                />
                            </div>
                        </div>

                        <div className="space-y-2 group">
                            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-chocolate/40 group-focus-within:text-denim-light transition-colors">
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-0 top-1/2 -translate-y-1/2 text-chocolate/20" size={16} />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-transparent border-b border-chocolate/10 py-4 pl-8 focus:outline-none focus:border-denim-light transition-colors text-chocolate font-medium"
                                    placeholder="your@email.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2 group">
                            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-chocolate/40 group-focus-within:text-denim-light transition-colors">
                                Mobile Number
                            </label>
                            <div className="relative">
                                <Phone className="absolute left-0 top-1/2 -translate-y-1/2 text-chocolate/20" size={16} />
                                <input
                                    type="tel"
                                    required
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full bg-transparent border-b border-chocolate/10 py-4 pl-8 focus:outline-none focus:border-denim-light transition-colors text-chocolate font-medium"
                                    placeholder="+91 XXXXX XXXXX"
                                />
                            </div>
                        </div>

                        <div className="space-y-2 group">
                            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-chocolate/40 group-focus-within:text-denim-light transition-colors">
                                Password
                            </label>
                            <div className="relative">
                                <Lock className="absolute left-0 top-1/2 -translate-y-1/2 text-chocolate/20" size={16} />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-transparent border-b border-chocolate/10 py-4 pl-8 pr-8 focus:outline-none focus:border-denim-light transition-colors text-chocolate font-medium"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-0 top-1/2 -translate-y-1/2 text-chocolate/20 hover:text-denim-light transition-colors"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-5 bg-chocolate text-cream hover:bg-denim-light transition-all duration-500 flex items-center justify-center gap-3 group disabled:opacity-50 shadow-xl"
                        >
                            {isLoading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <span className="text-sm uppercase tracking-[0.2em] font-bold">Create Account</span>
                                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-12 text-center pt-8 border-t border-chocolate/5">
                        <p className="text-xs text-chocolate/40 mb-4">Already have an account?</p>
                        <Link
                            to="/login"
                            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-chocolate hover:text-denim-light transition-colors"
                        >
                            Sign In Instead
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                </motion.div>
            </div>
        </Layout>
    );
};

export default Register;
