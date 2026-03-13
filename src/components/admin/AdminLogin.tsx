import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, Mail, Eye, EyeOff, Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { toast } from 'sonner';

interface AdminLoginProps {
    isOpen: boolean;
    onClose: () => void;
}

export const AdminLogin = ({ isOpen, onClose }: AdminLoginProps) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            if (user.email === 'karanjot032004@gmail.com') {
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (!userDoc.exists() || userDoc.data().role !== 'admin') {
                    await setDoc(doc(db, 'users', user.uid), {
                        email: user.email,
                        name: 'Admin Karan',
                        role: 'admin',
                        updatedAt: new Date().toISOString()
                    }, { merge: true });
                }
            }

            const finalDoc = await getDoc(doc(db, 'users', user.uid));
            if (finalDoc.exists() && finalDoc.data().role === 'admin') {
                toast.success("Administrative access granted.");
                onClose();
                window.location.href = '/admin';
            } else {
                toast.error("Account does not have administrative privileges.");
                await auth.signOut();
            }
        } catch (error: any) {
            toast.error(error.message || "Authentication failed.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-charcoal/90 backdrop-blur-xl"
                        onClick={onClose}
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-md bg-cream p-8 md:p-12 shadow-2xl border border-chocolate/5"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-6 right-6 text-chocolate/40 hover:text-chocolate transition-colors"
                        >
                            <X size={24} />
                        </button>

                        <div className="text-center mb-10">
                            <div className="w-16 h-16 bg-chocolate text-cream flex items-center justify-center rounded-full mx-auto mb-6">
                                <Lock size={24} strokeWidth={1.5} />
                            </div>
                            <h2 className="font-serif text-3xl text-chocolate mb-2">Admin Login</h2>
                            <p className="text-xs uppercase tracking-widest text-chocolate/40 font-bold">Admin Authentication Only</p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-6">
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
                                        autoComplete="off"
                                        className="w-full bg-transparent border-b border-chocolate/10 py-3 pl-8 focus:outline-none focus:border-denim-light transition-colors text-chocolate"
                                        placeholder="Enter your valid details"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 group">
                                <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-chocolate/40 group-focus-within:text-denim-light transition-colors">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete="off"
                                        className="w-full bg-transparent border-b border-chocolate/10 py-3 pr-8 focus:outline-none focus:border-denim-light transition-colors text-chocolate"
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
                                className="w-full py-5 bg-chocolate text-cream hover:bg-denim-light transition-all duration-500 flex items-center justify-center gap-3 group disabled:opacity-50"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        <span className="text-sm uppercase tracking-[0.2em] font-bold">Login</span>
                                    </>
                                )}
                            </button>
                        </form>

                        <p className="mt-8 text-center text-[9px] uppercase tracking-[0.3em] font-bold text-chocolate/20">
                            your20s project © 2026 Admin Portal
                        </p>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
