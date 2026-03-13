import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, User, X } from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { Layout } from '@/components/layout/Layout';
import { toast } from 'sonner';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [resetEmail, setResetEmail] = useState('');
    const [isResetting, setIsResetting] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();
    const from = (location.state as any)?.from?.pathname || '/';

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            let loginEmail = email;

            const isPhone = /^[0-9+\s-]+$/.test(email) && email.length > 5;

            if (isPhone) {
                const usersRef = collection(db, 'users');
                const q = query(usersRef, where('phone', '==', email.trim()), limit(1));
                const querySnapshot = await getDocs(q);

                if (querySnapshot.empty) {
                    throw new Error("No account found with this phone number.");
                }
                loginEmail = querySnapshot.docs[0].data().email;
            }

            await signInWithEmailAndPassword(auth, loginEmail, password);
            toast.success("Successfully signed in.");
            navigate(from, { replace: true });
        } catch (error: any) {
            console.error(error);
            toast.error(error.message || "Invalid credentials. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!resetEmail.trim()) {
            toast.error("Please enter your email address.");
            return;
        }

        setIsResetting(true);
        try {
            await sendPasswordResetEmail(auth, resetEmail.trim());
            toast.success("Password reset email sent! Check your inbox.");
            setIsResetModalOpen(false);
            setResetEmail('');
        } catch (error: any) {
            console.error(error);
            if (error.code === 'auth/user-not-found') {
                toast.error("No account found with this email.");
            } else {
                toast.error("Failed to send reset email. Please try again.");
            }
        } finally {
            setIsResetting(false);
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
                        <p className="caption-text text-denim-light mb-4">Sign In</p>
                        <h1 className="font-serif text-5xl text-chocolate mb-4">Sign In</h1>
                        <p className="body-editorial text-chocolate/40 text-sm">Sign in to your account to continue your journey.</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-8">
                        <div className="space-y-2 group">
                            <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-chocolate/40 group-focus-within:text-denim-light transition-colors">
                                Email or Mobile Number
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-0 top-1/2 -translate-y-1/2 text-chocolate/20" size={16} />
                                <input
                                    type="text"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-transparent border-b border-chocolate/10 py-4 pl-8 focus:outline-none focus:border-denim-light transition-colors text-chocolate font-medium"
                                    placeholder="your@email.com or +91..."
                                />
                            </div>
                        </div>

                        <div className="space-y-2 group">
                            <div className="flex justify-between items-center">
                                <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-chocolate/40 group-focus-within:text-denim-light transition-colors">
                                    Password
                                </label>
                                <button type="button" onClick={() => setIsResetModalOpen(true)} className="text-[9px] uppercase tracking-widest font-bold text-chocolate/40 hover:text-denim-light transition-colors">
                                    Forgot?
                                </button>
                            </div>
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
                                    <span className="text-sm uppercase tracking-[0.2em] font-bold">Sign In</span>
                                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-12 text-center pt-8 border-t border-chocolate/5">
                        <p className="text-xs text-chocolate/40 mb-4">Don't have an account yet?</p>
                        <Link
                            to="/register"
                            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-chocolate hover:text-denim-light transition-colors"
                        >
                            Create One Now
                            <ArrowRight size={14} />
                        </Link>
                    </div>
                </motion.div>
            </div>

            {isResetModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-chocolate/80 backdrop-blur-sm"
                        onClick={() => setIsResetModalOpen(false)}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-lg bg-cream flex flex-col shadow-2xl overflow-hidden"
                    >
                        <div className="p-6 md:p-10">
                            <button
                                onClick={() => setIsResetModalOpen(false)}
                                className="absolute top-6 right-6 p-2 text-chocolate/40 hover:text-chocolate hover:bg-white transition-all rounded-full"
                            >
                                <X size={20} />
                            </button>

                            <h2 className="font-serif text-3xl md:text-4xl text-chocolate mb-4">Reset Password</h2>
                            <p className="body-editorial text-chocolate/60 text-sm mb-8">
                                Enter your email address and we'll send you a link to securely reset your password.
                            </p>

                            <form onSubmit={handleResetPassword} className="space-y-8">
                                <div className="space-y-2 group">
                                    <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-chocolate/40 group-focus-within:text-denim-light transition-colors">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-0 top-1/2 -translate-y-1/2 text-chocolate/20" size={16} />
                                        <input
                                            type="email"
                                            required
                                            value={resetEmail}
                                            onChange={(e) => setResetEmail(e.target.value)}
                                            className="w-full bg-transparent border-b border-chocolate/10 py-4 pl-8 focus:outline-none focus:border-denim-light transition-colors text-chocolate font-medium"
                                            placeholder="your@email.com"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isResetting}
                                    className="w-full py-5 bg-chocolate text-cream hover:bg-denim-light transition-all duration-500 flex items-center justify-center gap-3 group disabled:opacity-50 shadow-xl"
                                >
                                    {isResetting ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <>
                                            <span className="text-sm uppercase tracking-[0.2em] font-bold">Send Reset Link</span>
                                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </motion.div>
                </div>
            )}
        </Layout>
    );
};

export default Login;
