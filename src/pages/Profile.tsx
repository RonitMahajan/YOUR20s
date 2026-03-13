import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Package, Heart, LogOut, ChevronRight, MapPin, Loader2, Edit2, Check, X, Sparkles, ShieldCheck, AlertTriangle } from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import { signOut, onAuthStateChanged, updateProfile, deleteUser } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs, orderBy, updateDoc, deleteDoc } from 'firebase/firestore';
import { Layout } from '@/components/layout/Layout';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { formatPrice } from '@/lib/currency';

const Profile = () => {
    const [user, setUser] = useState<any>(null);
    const [profileData, setProfileData] = useState<any>(null);
    const [orders, setOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'orders' | 'profile'>('orders');

    const [isEditingName, setIsEditingName] = useState(false);
    const [editedName, setEditedName] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeletingAccount, setIsDeletingAccount] = useState(false);

    const navigate = useNavigate();


    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
                setEditedName(currentUser.displayName || '');
                await fetchProfileAndOrders(currentUser.uid);
            } else {
                navigate('/login');
            }
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, [navigate]);

    const fetchProfileAndOrders = async (uid: string) => {
        try {
            const profileDoc = await getDoc(doc(db, 'users', uid));
            if (profileDoc.exists()) {
                setProfileData(profileDoc.data());
            }

            const ordersRef = collection(db, 'orders');
            const q = query(ordersRef, where('userId', '==', uid), orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            setOrders(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (error) {
            console.error("Error fetching profile details:", error);
        }
    };

    const handleUpdateName = async () => {
        if (!editedName.trim() || editedName === user.displayName) {
            setIsEditingName(false);
            return;
        }

        setIsUpdating(true);
        try {
            await updateProfile(auth.currentUser!, { displayName: editedName });
            await updateDoc(doc(db, 'users', user.uid), { name: editedName });
            setProfileData((prev: any) => ({ ...prev, name: editedName }));
            setIsEditingName(false);
            toast.success("Identity archive updated.");
        } catch (error: any) {
            toast.error("Failed to sync identity.");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
            toast.success("Session closed.");
            navigate('/');
        } catch (error) {
            toast.error("Logout failed.");
        }
    };

    const handleDeleteAccount = async () => {
        setIsDeletingAccount(true);
        try {
            const userId = user.uid;

            await deleteDoc(doc(db, 'users', userId));

            await deleteUser(user);

            toast.success("Account permanently deleted.");
            navigate('/');
        } catch (error: any) {
            console.error("Error deleting account:", error);
            if (error.code === 'auth/requires-recent-login') {
                toast.error("For security, please log out and log back in before deleting your account.");
            } else {
                toast.error("Failed to delete account. Please try again.");
            }
        } finally {
            setIsDeletingAccount(false);
            setShowDeleteConfirm(false);
        }
    };

    if (isLoading) {
        return (
            <Layout>
                <div className="min-h-screen flex items-center justify-center bg-cream">
                    <Loader2 className="w-10 h-10 animate-spin text-chocolate/20" />
                </div>
            </Layout>
        );
    }

    const firstName = profileData?.name?.split(' ')[0] || 'Member';

    return (
        <Layout>
            <div className="bg-cream min-h-screen pt-32 pb-24 relative overflow-hidden">
                <div className="grain-overlay opacity-[0.03]" />

                <section className="editorial-container mb-24 relative overflow-hidden z-10">
                    <div className="absolute top-0 right-0 pointer-events-none opacity-[0.03] -translate-y-1/4 translate-x-1/4">
                        <span className="font-serif text-[30vw] text-chocolate select-none leading-none italic">20</span>
                    </div>

                    <div className="relative z-10">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <div className="flex items-center gap-4 mb-8">
                                <span className="h-[1px] w-12 bg-chocolate/20"></span>
                                <p className="text-[10px] uppercase tracking-[0.4em] font-black text-denim-light">Member Profile</p>
                            </div>

                            <div className="relative">
                                {isEditingName ? (
                                    <div className="flex flex-col md:flex-row items-start md:items-end gap-10 mb-4">
                                        <input
                                            type="text"
                                            value={editedName}
                                            onChange={(e) => setEditedName(e.target.value)}
                                            className="font-serif text-6xl md:text-[8rem] text-chocolate bg-transparent border-b-4 border-denim-light/20 py-4 focus:outline-none focus:border-denim-light uppercase tracking-tighter w-full max-w-[1000px] transition-all"
                                            autoFocus
                                        />
                                        <div className="flex gap-4 mb-6">
                                            <button onClick={handleUpdateName} disabled={isUpdating} className="w-20 h-20 bg-chocolate text-cream hover:bg-denim-light transition-all flex items-center justify-center shadow-xl">{isUpdating ? <Loader2 className="animate-spin" /> : <Check size={28} />}</button>
                                            <button onClick={() => setIsEditingName(false)} className="w-20 h-20 border-2 border-chocolate/10 text-chocolate hover:bg-chocolate/5 flex items-center justify-center"><X size={28} /></button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="group cursor-pointer inline-block" onClick={() => setIsEditingName(true)}>
                                        <h1 className="font-serif text-7xl md:text-[11rem] leading-[0.85] text-chocolate uppercase tracking-tighter relative">
                                            {firstName}
                                            <span className="block italic opacity-20 text-5xl md:text-7xl mt-4 tracking-normal lowercase">Account Identity</span>
                                            <motion.div
                                                className="absolute -right-16 top-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                                animate={{ y: [0, -15, 0] }}
                                                transition={{ duration: 4, repeat: Infinity }}
                                            >
                                                <Sparkles className="text-denim-light w-12 h-12" strokeWidth={1} />
                                            </motion.div>
                                        </h1>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </section>

                <div className="editorial-container relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-20">
                        <div className="lg:col-span-3 space-y-4">
                            <p className="text-[9px] uppercase tracking-[0.4em] font-black text-chocolate/20 mb-8 px-2 flex items-center gap-2">
                                <ShieldCheck size={12} strokeWidth={2} />
                                Archival System
                            </p>
                            <NavButton
                                active={activeTab === 'orders'}
                                onClick={() => setActiveTab('orders')}
                                label="Order Archive"
                                index="01"
                                icon={<Package size={14} />}
                            />
                            <NavButton
                                active={activeTab === 'profile'}
                                onClick={() => setActiveTab('profile')}
                                label="Account Integrity"
                                index="02"
                                icon={<User size={14} />}
                            />
                            <a href="/wishlist" className="flex items-center justify-between p-8 bg-white border border-chocolate/5 hover:border-denim-light transition-all group shadow-sm hover:shadow-xl hover:scale-[1.02] duration-700">
                                <div className="flex items-center gap-5 text-[11px] uppercase tracking-widest font-black text-chocolate/60">
                                    <span className="font-serif italic text-chocolate/20 text-sm">03</span>
                                    <span>Curated Selection</span>
                                </div>
                                <Heart size={14} className="text-chocolate/20 group-hover:text-red-400 group-hover:fill-current transition-all" />
                            </a>

                            <div className="pt-12 space-y-4">
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-4 p-8 text-[11px] uppercase tracking-widest font-black text-chocolate/40 hover:text-chocolate transition-all border border-transparent hover:border-chocolate/5 group bg-white shadow-sm"
                                >
                                    <LogOut size={14} className="group-hover:-translate-x-1 transition-transform" />
                                    <span>Logout</span>
                                </button>

                                <button
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className="w-full flex items-center gap-4 p-8 text-[11px] uppercase tracking-widest font-black text-red-900/40 hover:text-red-600 transition-all border border-transparent hover:border-red-100/30 group bg-red-50/30 shadow-sm"
                                >
                                    <AlertTriangle size={14} className="group-hover:-translate-x-1 transition-transform" />
                                    <span>Delete Account</span>
                                </button>
                            </div>
                        </div>

                        <div className="lg:col-span-9">
                            <AnimatePresence mode="wait">
                                {activeTab === 'orders' ? (
                                    <motion.div
                                        key="orders"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                                    >
                                        <div className="flex justify-between items-baseline border-b border-chocolate/5 pb-8 mb-16">
                                            <h2 className="font-serif text-4xl text-chocolate uppercase tracking-tight">Fulfillment <span className="italic opacity-30 lowercase">History</span></h2>
                                            <p className="text-[10px] uppercase font-black tracking-widest text-chocolate/20">{orders.length} Entries secured</p>
                                        </div>

                                        {orders.length > 0 ? (
                                            <div className="grid grid-cols-1 gap-16">
                                                {orders.map((order) => (
                                                    <OrderCard key={order.id} order={order} />
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="py-40 text-center bg-white border border-chocolate/5 shadow-inner">
                                                <Package className="mx-auto text-chocolate/5 mb-10" size={80} strokeWidth={0.5} />
                                                <p className="font-serif text-3xl text-chocolate/20 italic mb-12">No pieces acquired yet.</p>
                                                <button
                                                    onClick={() => navigate('/collection')}
                                                    className="inline-block bg-chocolate text-cream px-16 py-6 text-[10px] uppercase tracking-[0.4em] font-black hover:bg-denim-light transition-all shadow-xl"
                                                >
                                                    Explore Archive
                                                </button>
                                            </div>
                                        )}
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="profile"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -20 }}
                                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                                        className="space-y-24"
                                    >
                                        <div className="flex justify-between items-baseline border-b border-chocolate/5 pb-8 mb-16">
                                            <h2 className="font-serif text-4xl text-chocolate uppercase tracking-tight">Identity <span className="italic opacity-30 lowercase">Records</span></h2>
                                            <p className="text-[10px] uppercase font-black tracking-widest text-denim-light">Secure Access High</p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-16">
                                            <ProfileInfo label="Account Holder" value={profileData?.name} onEdit={() => setIsEditingName(true)} />
                                            <ProfileInfo label="Digital Coordinate" value={profileData?.email} />
                                            <ProfileInfo label="Archive Initiation" value={profileData?.createdAt ? new Date(profileData?.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '—'} />
                                            <ProfileInfo label="Access Authority" value={profileData?.role?.toUpperCase()} isHighlight />
                                        </div>

                                        <div className="pt-24 border-t border-chocolate/5">
                                            <h3 className="font-serif text-3xl text-chocolate mb-12 italic uppercase tracking-tighter opacity-30">Shipping Dossier</h3>
                                            <div className="bg-white p-16 border border-chocolate/5 shadow-[50px_50px_100px_-30px_rgba(0,0,0,0.04)] relative group overflow-hidden">
                                                <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity duration-1000">
                                                    <MapPin size={120} />
                                                </div>
                                                {profileData?.shippingAddress?.addressLine1 ? (
                                                    <div className="space-y-10 relative z-10">
                                                        <p className="font-serif text-2xl text-chocolate/80 leading-relaxed italic">
                                                            {profileData.shippingAddress.fullName}<br />
                                                            {profileData.shippingAddress.addressLine1}, {profileData.shippingAddress.city}<br />
                                                            {profileData.shippingAddress.state} {profileData.shippingAddress.pincode}<br />
                                                            Contact Signal: {profileData.shippingAddress.phone}
                                                        </p>
                                                        <button className="text-[10px] uppercase tracking-[0.3em] font-black text-denim-light border-b border-denim-light/20 pb-1 hover:border-denim-light transition-all">Revise Dispatch Coordinate</button>
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-16">
                                                        <MapPin className="mx-auto mb-8 text-chocolate/5" size={64} strokeWidth={0.5} />
                                                        <p className="font-serif text-xl text-chocolate/30 italic mb-12 uppercase tracking-widest">No primary destination archived.</p>
                                                        <button className="bg-chocolate text-cream px-12 py-5 text-[10px] uppercase tracking-[0.3em] font-black hover:bg-denim-light transition-all shadow-lg">Initialize Shipping Record</button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {showDeleteConfirm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-chocolate/80 backdrop-blur-sm"
                            onClick={() => !isDeletingAccount && setShowDeleteConfirm(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-lg bg-cream flex flex-col shadow-2xl overflow-hidden border-t-4 border-red-600"
                        >
                            <div className="p-8 md:p-12 text-center">
                                <div className="w-16 h-16 bg-red-100/50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600">
                                    <AlertTriangle size={32} strokeWidth={1.5} />
                                </div>
                                <h2 className="font-serif text-3xl md:text-4xl text-chocolate mb-4 mt-2">Delete Account?</h2>
                                <p className="body-editorial text-chocolate/60 text-sm mb-8 leading-relaxed">
                                    Are you sure you want to delete your account? This will permanently remove all your data, including your profile information and order history from our database. <br /><br /><strong>This action cannot be undone.</strong>
                                </p>

                                <div className="flex flex-col gap-4">
                                    <button
                                        onClick={handleDeleteAccount}
                                        disabled={isDeletingAccount}
                                        className="w-full py-5 bg-red-600 text-cream hover:bg-red-700 transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 shadow-lg text-[11px] uppercase tracking-widest font-black"
                                    >
                                        {isDeletingAccount ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                Yes, Delete My Account
                                            </>
                                        )}
                                    </button>
                                    <button
                                        onClick={() => setShowDeleteConfirm(false)}
                                        disabled={isDeletingAccount}
                                        className="w-full py-5 border border-chocolate/10 text-chocolate hover:bg-chocolate/5 transition-all duration-300 flex items-center justify-center text-[11px] uppercase tracking-widest font-black"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </Layout>
    );
};

const NavButton = ({ active, onClick, label, index, icon }: any) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center justify-between p-8 transition-all duration-1000 group relative ${active ? 'bg-chocolate text-cream shadow-2xl scale-[1.05] z-10' : 'bg-white border border-chocolate/5 text-chocolate/40 hover:border-denim-light hover:scale-[1.02]'}`}
    >
        <div className="flex items-center gap-6 relative z-10">
            <span className={`font-serif italic text-sm transition-colors duration-1000 ${active ? 'text-cream/20' : 'text-chocolate/10'}`}>{index}</span>
            <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.2em] font-black">
                <span className={`transition-transform duration-1000 ${active ? 'scale-110' : 'group-hover:translate-x-1'}`}>{icon}</span>
                <span className="group-hover:tracking-[0.25em] transition-all duration-1000">{label}</span>
            </div>
        </div>
        {active && (
            <motion.div
                layoutId="nav-glow"
                className="absolute inset-0 bg-gradient-to-r from-denim-light/10 to-transparent pointer-events-none"
            />
        )}
        {active && <motion.div layoutId="nav-dot" className="w-1.5 h-1.5 bg-denim-light rounded-full shadow-[0_0_10px_#8fb1e9] relative z-10" />}
    </button>
);

const ProfileInfo = ({ label, value, onEdit, isHighlight }: any) => (
    <div className="space-y-6 group">
        <label className="text-[9px] uppercase tracking-[0.4em] font-black text-chocolate/20 flex items-center gap-3">
            <span className="h-[4px] w-[4px] bg-denim-light rounded-full opacity-30"></span>
            {label}
        </label>
        <div className="flex items-center justify-between pb-6 border-b border-chocolate/5 transition-all group-hover:border-chocolate/10">
            <p className={`font-serif text-3xl ${isHighlight ? 'text-denim-light italic' : 'text-chocolate/80 group-hover:text-chocolate transition-colors duration-1000'}`}>{value || '—'}</p>
            {onEdit && (
                <button onClick={onEdit} className="p-3 text-chocolate/10 hover:text-chocolate hover:bg-white transition-all opacity-0 group-hover:opacity-100 shadow-sm border border-transparent hover:border-chocolate/5">
                    <Edit2 size={16} strokeWidth={1} />
                </button>
            )}
        </div>
    </div>
);

const OrderCard = ({ order }: { order: any }) => (
    <div className="bg-white border border-chocolate/5 p-12 group hover:border-denim-light transition-all duration-1000 shadow-[20px_20px_60px_-10px_rgba(0,0,0,0.03)] hover:shadow-[50px_50px_100px_-20px_rgba(0,0,0,0.05)] relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 pointer-events-none opacity-0 group-hover:opacity-[0.03] transition-opacity duration-[2000ms]">
            <Package size={150} strokeWidth={0.5} className="text-chocolate" />
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-12 mb-16 relative z-10">
            <div>
                <p className="text-[10px] uppercase tracking-[0.5em] font-black text-denim-light/50 mb-4 underline decoration-denim-light/10 underline-offset-8">Transaction Archive #{order.id.slice(0, 8)}</p>
                <h3 className="font-serif text-5xl text-chocolate leading-none">
                    {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                    <span className="block italic opacity-20 text-3xl mt-2 font-normal lowercase tracking-widest">{new Date(order.createdAt).getFullYear()} catalog entry</span>
                </h3>
            </div>
            <div className="flex flex-col md:items-end">
                <span className="text-[9px] uppercase font-black tracking-[0.3em] text-chocolate/20 mb-4">Archive Value</span>
                <span className="font-serif text-4xl text-chocolate">{formatPrice(order.totalAmount)}</span>
            </div>
        </div>

        <div className="flex flex-wrap gap-8 mb-16 relative z-10">
            {order.items.map((item: any, i: number) => (
                <div key={i} className="flex gap-6 items-center bg-cream/30 p-4 pr-10 border border-chocolate/5 hover:border-chocolate/20 transition-all duration-700 hover:shadow-lg hover:scale-[1.02] group/item">
                    <div className="w-20 h-24 overflow-hidden grayscale group-hover/item:grayscale-0 transition-all duration-1000 border border-chocolate/5 relative">
                        <img src={item.image} alt="" className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-1000" />
                        <div className="absolute inset-0 bg-chocolate/5 opacity-20 group-hover/item:opacity-0 transition-opacity" />
                    </div>
                    <div>
                        <p className="font-serif text-lg text-chocolate mb-1 leading-tight tracking-tight">{item.name}</p>
                        <p className="text-[9px] uppercase tracking-[0.3em] font-black text-chocolate/30">Spec: <span className="text-chocolate/60">{item.size}</span> <span className="mx-3 opacity-10">|</span> Qty: <span className="text-chocolate/60 font-serif italic text-[11px]">{item.quantity}</span></p>
                    </div>
                </div>
            ))}
        </div>

        <div className="flex justify-between items-center pt-10 border-t border-chocolate/10 relative z-10">
            <div className="flex gap-4">
                <span className="px-8 py-2 bg-chocolate text-cream text-[9px] uppercase font-black tracking-[0.4em] shadow-lg">{order.status}</span>
                <span className="px-8 py-2 border-2 border-chocolate/5 text-chocolate/40 text-[9px] uppercase font-black tracking-[0.4em]">Archived System</span>
            </div>
            <button className="text-[10px] uppercase tracking-[0.4em] font-black text-chocolate/20 hover:text-denim-light flex items-center gap-4 group/btn transition-colors">
                Request Archives <ChevronRight size={16} className="group-hover/btn:translate-x-2 transition-transform duration-500" />
            </button>
        </div>
    </div>
);

export default Profile;
