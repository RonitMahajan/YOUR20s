import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import journalImage from '@/assets/journal-quiet-hours.jpg';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import {
    collection,
    query,
    where,
    getDocs,
    deleteDoc,
    doc,
    orderBy,
    getDoc,
    setDoc,
    increment,
    serverTimestamp
} from 'firebase/firestore';
import { Layout } from '@/components/layout/Layout';
import {
    Plus,
    Search,
    Trash2,
    Edit3,
    FileText,
    ShoppingBag,
    Ticket,
    ExternalLink,
    ChevronRight,
    TrendingUp,
    Package,
    Clock,
    Loader2,
    ShieldAlert,
    UserMinus,
    Eye,
    Star,
    History,
    Settings,
    X,
    MessageCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { JournalEditor } from './JournalEditor';
import { ProductEditor } from './ProductEditor';
import { CouponEditor } from './CouponEditor';
import { products as seedProducts, journalPosts as seedJournalPosts, seedCoupons, seedCategories } from '@/data/products';
import { CategoryEditor } from './CategoryEditor';


type Tab = 'journal' | 'inventory' | 'coupons' | 'sales' | 'customers' | 'blog_settings' | 'comments';

export const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState<Tab>('journal');
    const [user, setUser] = useState<any>(null);
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (userDoc.exists() && userDoc.data().role === 'admin') {
                    setUser(user);
                } else {
                    toast.error("Administrative access required.");
                    window.location.href = '/';
                    return;
                }
            } else {
                if (window.location.pathname === '/admin') {
                    window.location.href = '/';
                    return;
                }
            }
            setIsCheckingAuth(false);
        });
        return () => unsubscribe();
    }, []);

    if (isCheckingAuth) return null;
    if (!user) return null;

    return (
        <Layout>
            <div className="section-spacing pt-32 bg-cream min-h-screen">
                <div className="editorial-container">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-16">
                        <div>
                            <p className="caption-text text-denim-light mb-4">Command Center</p>
                            <h1 className="font-serif text-5xl md:text-7xl text-chocolate">Dashboard</h1>
                        </div>

                        <div className="flex bg-chocolate/5 p-1 rounded-full border border-chocolate/5">
                            <TabButton
                                active={activeTab === 'journal'}
                                onClick={() => setActiveTab('journal')}
                                icon={<FileText size={14} />}
                                label="Blog"
                            />
                            <TabButton
                                active={activeTab === 'inventory'}
                                onClick={() => setActiveTab('inventory')}
                                icon={<ShoppingBag size={14} />}
                                label="Inventory"
                            />
                            <TabButton
                                active={activeTab === 'coupons'}
                                onClick={() => setActiveTab('coupons')}
                                icon={<Ticket size={14} />}
                                label="Coupons"
                            />
                            <TabButton
                                active={activeTab === 'sales'}
                                onClick={() => setActiveTab('sales')}
                                icon={<TrendingUp size={14} />}
                                label="Sales"
                            />
                            <TabButton
                                active={activeTab === 'customers'}
                                onClick={() => setActiveTab('customers')}
                                icon={<Package size={14} />}
                                label="Customers"
                            />
                            <TabButton
                                active={activeTab === 'blog_settings'}
                                onClick={() => setActiveTab('blog_settings')}
                                icon={<Settings size={14} />}
                                label="Blog Settings"
                            />
                            <TabButton
                                active={activeTab === 'comments'}
                                onClick={() => setActiveTab('comments')}
                                icon={<MessageCircle size={14} />}
                                label="Comments"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                        <div className="lg:col-span-12">
                            {activeTab === 'journal' && <JournalManager />}
                            {activeTab === 'inventory' && <InventoryManager />}
                            {activeTab === 'coupons' && <CouponManager />}
                            {activeTab === 'sales' && <SalesManager />}
                            {activeTab === 'customers' && <CustomerManager />}
                            {activeTab === 'blog_settings' && <BlogSettingsManager />}
                            {activeTab === 'comments' && <CommentManager />}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

const TabButton = ({ active, onClick, icon, label }: any) => (
    <button
        onClick={onClick}
        className={`
      flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] uppercase tracking-[0.2em] font-bold transition-all duration-500
      ${active ? 'bg-chocolate text-cream shadow-xl' : 'text-chocolate/60 hover:text-chocolate'}
    `}
    >
        {icon}
        {label}
    </button>
);

const JournalManager = () => {
    const queryClient = useQueryClient();
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [selectedPost, setSelectedPost] = useState<any>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const { data: posts = [], isLoading } = useQuery({
        queryKey: ['admin-journal', searchQuery],
        queryFn: async () => {
            const postsRef = collection(db, 'journal_posts');
            let q = query(postsRef, orderBy('created_at', 'desc'));

            const querySnapshot = await getDocs(q);
            let data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as any[];

            seedJournalPosts.forEach(post => {
                const existingIndex = data.findIndex(d => d.id === post.id || (d as any).slug === post.id);
                if (existingIndex >= 0) {
                    if (!data[existingIndex].title) {
                        data[existingIndex] = { ...post, ...data[existingIndex], is_seed: true } as any;
                    }
                } else {
                    data.push({
                        ...post,
                        is_seed: true,
                        created_at: { seconds: new Date(post.date).getTime() / 1000 }
                    } as any);
                }
            });

            if (searchQuery) {
                data = data.filter((post: any) =>
                    post.title.toLowerCase().includes(searchQuery.toLowerCase())
                );
            }
            return data;
        }
    });

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this entry?')) return;
        try {
            await deleteDoc(doc(db, 'journal_posts', id));
            toast.success("Entry deleted");
            queryClient.invalidateQueries({ queryKey: ['admin-journal'] });
        } catch (error) {
            toast.error("Failed to delete entry");
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-6 border border-chocolate/5">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-chocolate/20" size={18} />
                    <input
                        type="text"
                        placeholder="Search perspective..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-chocolate/5 border-none focus:ring-1 focus:ring-denim-light text-sm text-chocolate"
                    />
                </div>
                <button
                    onClick={() => { setSelectedPost(null); setIsEditorOpen(true); }}
                    className="w-full md:w-auto flex items-center justify-center gap-3 bg-chocolate text-cream px-8 py-4 text-xs uppercase tracking-widest font-bold hover:bg-denim-light transition-all"
                >
                    <Plus size={16} />
                    Write New Blog Post
                </button>
            </div>

            {isLoading ? (
                <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-chocolate/20" /></div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {posts.map((post: any) => (
                        <div key={post.id} className="group flex items-center justify-between p-6 bg-white border border-chocolate/5 hover:border-denim-light transition-all duration-500">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-20 bg-chocolate/5 overflow-hidden">
                                    <img src={(post.image_url && !post.image_url.startsWith('/journal/')) ? post.image_url : ((post.image && !post.image.startsWith('/journal/')) ? post.image : journalImage)} alt="" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[9px] uppercase tracking-[0.2em] font-bold text-denim-light">{post.category}</span>
                                    <h3 className="font-serif text-xl text-chocolate">{post.title}</h3>
                                    <div className="flex items-center gap-4 text-[10px] pr-2 text-chocolate/40 font-bold uppercase tracking-widest flex-wrap">
                                        <span className="flex items-center gap-1"><Clock size={10} /> {new Date(post.created_at?.seconds * 1000 || post.date).toLocaleDateString()}</span>
                                        <span className="flex items-center gap-1"><TrendingUp size={10} /> {post.slug || post.id}</span>
                                        <span className="flex items-center gap-1 text-denim" title="Total Views"><Eye size={12} /> {post.views || 0}</span>
                                        <span className="flex items-center gap-1 text-chocolate" title="Total Comments"><MessageCircle size={12} /> {post.commentCount || 0}</span>
                                        {post.is_seed && <span className="text-denim-light border border-denim-light/20 px-1 rounded-[2px] text-[8px]">Seeded</span>}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => { setSelectedPost(post); setIsEditorOpen(true); }}
                                    className="p-3 text-chocolate/20 hover:text-denim-light hover:bg-denim-light/5 transition-all"
                                >
                                    <Edit3 size={18} />
                                </button>
                                <button
                                    onClick={() => handleDelete(post.id)}
                                    className="p-3 text-chocolate/20 hover:text-red-500 hover:bg-red-50 transition-all"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                    {posts.length === 0 && <div className="text-center py-20 text-chocolate/20 font-serif">No entries found</div>}
                </div>
            )}

            <JournalEditor
                isOpen={isEditorOpen}
                onClose={() => setIsEditorOpen(false)}
                onSuccess={() => queryClient.invalidateQueries({ queryKey: ['admin-journal'] })}
                post={selectedPost}
            />
        </div>
    );
};

const InventoryManager = () => {
    const queryClient = useQueryClient();
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [selectedCategory, setSelectedCategory] = useState<any>(null);
    const [inventoryView, setInventoryView] = useState<'products' | 'categories'>('products');
    const [searchQuery, setSearchQuery] = useState('');
    const [isCategoryEditorOpen, setIsCategoryEditorOpen] = useState(false);

    const { data: products = [], isLoading } = useQuery({
        queryKey: ['admin-products', searchQuery],
        queryFn: async () => {
            const productsRef = collection(db, 'products');
            const querySnapshot = await getDocs(productsRef);
            let data = querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));

            seedProducts.forEach(product => {
                if (!data.find(d => d.id === product.id)) {
                    data.push({
                        ...product,
                        is_seed: true,
                        created_at: { seconds: Date.now() / 1000 }
                    } as any);
                }
            });

            if (searchQuery) {
                data = data.filter((product: any) =>
                    product.name.toLowerCase().includes(searchQuery.toLowerCase())
                );
            }
            return data;
        }
    });

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this item from collection?')) return;
        try {
            await deleteDoc(doc(db, 'products', id));
            toast.success("Product removed");
            queryClient.invalidateQueries({ queryKey: ['admin-products'] });
        } catch (error) {
            toast.error("Failed to delete product");
        }
    };

    const { data: categories = [] } = useQuery({
        queryKey: ['admin-categories'],
        queryFn: async () => {
            const categoriesRef = collection(db, 'categories');
            const querySnapshot = await getDocs(categoriesRef);
            let data = querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));

            if (data.length === 0) {
                for (const cat of seedCategories) {
                    await setDoc(doc(db, 'categories', cat.slug), {
                        ...cat,
                        is_seed: true,
                        created_at: serverTimestamp(),
                        updated_at: serverTimestamp()
                    });
                }
                const freshSnapshot = await getDocs(categoriesRef);
                data = freshSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            }
            return data;
        }
    });

    const handleDeleteCategory = async (id: string) => {
        if (!confirm('Delete this collection? This may affect product visibility.')) return;
        try {
            await deleteDoc(doc(db, 'categories', id));
            toast.success("Collection removed");
            await queryClient.refetchQueries({ queryKey: ['admin-categories'] });
        } catch (error: any) {
            console.error("Delete Category Error:", error);
            toast.error(error.message || "Failed to delete collection");
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex bg-chocolate/5 p-1 rounded-full border border-chocolate/5 w-fit">
                <button
                    onClick={() => setInventoryView('products')}
                    className={`px-6 py-2 rounded-full text-[10px] uppercase tracking-widest font-bold transition-all ${inventoryView === 'products' ? 'bg-chocolate text-cream shadow-lg' : 'text-chocolate/40 hover:text-chocolate'}`}
                >
                    Products
                </button>
                <button
                    onClick={() => setInventoryView('categories')}
                    className={`px-6 py-2 rounded-full text-[10px] uppercase tracking-widest font-bold transition-all ${inventoryView === 'categories' ? 'bg-chocolate text-cream shadow-lg' : 'text-chocolate/40 hover:text-chocolate'}`}
                >
                    Collections
                </button>
            </div>

            {inventoryView === 'products' ? (
                <>
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-6 border border-chocolate/5">
                        <div className="flex items-center gap-8 flex-1">
                            <div className="text-center md:text-left">
                                <p className="text-[9px] uppercase tracking-[0.2em] font-bold text-chocolate/30 mb-1">Total Assets</p>
                                <div className="flex items-center gap-2">
                                    <Package className="text-denim-light" size={16} />
                                    <span className="font-serif text-2xl text-chocolate">{products.length}</span>
                                </div>
                            </div>
                            <div className="h-10 w-px bg-chocolate/5 hidden md:block" />
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-chocolate/20" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-chocolate/5 border-none focus:ring-1 focus:ring-denim-light text-sm text-chocolate"
                                />
                            </div>
                        </div>
                        <button
                            onClick={() => { setSelectedProduct(null); setIsEditorOpen(true); }}
                            className="w-full md:w-auto flex items-center justify-center gap-3 bg-chocolate text-cream px-8 py-4 text-xs uppercase tracking-widest font-bold hover:bg-denim-light transition-all"
                        >
                            <Plus size={16} />
                            Add Product
                        </button>
                    </div>

                    <div className="overflow-x-auto bg-white border border-chocolate/5">
                        {isLoading ? (
                            <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-chocolate/20" /></div>
                        ) : (
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-chocolate/5">
                                        <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40">Product</th>
                                        <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40">Price</th>
                                        <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40">Stock</th>
                                        <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-chocolate/5">
                                    {products.map((product: any) => (
                                        <tr key={product.id} className="group hover:bg-chocolate/[0.01] transition-colors">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-12 bg-chocolate/5 flex-shrink-0 overflow-hidden">
                                                        <img src={product.image_url || product.image || seedProducts.find(p => p.id === product.id)?.image} alt="" className="w-full h-full object-cover" />
                                                    </div>
                                                    <span className="font-serif text-chocolate">{product.name}</span>
                                                    {product.is_seed && <span className="text-denim-light border border-denim-light/20 px-1 rounded-[2px] text-[8px] uppercase tracking-tighter">Seed</span>}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-sm">
                                                {product.sale_price && product.sale_price < product.price ? (
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] text-chocolate/30 line-through">₹{product.price.toLocaleString()}</span>
                                                        <span className="font-bold text-denim-light">₹{product.sale_price.toLocaleString()}</span>
                                                    </div>
                                                ) : (
                                                    <span className="font-bold text-chocolate">₹{product.price.toLocaleString()}</span>
                                                )}
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`text-xs ${product.stock_quantity < 5 ? 'text-red-500 font-bold' : 'text-chocolate/60'}`}>
                                                    {product.stock_quantity} Units
                                                </span>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => { setSelectedProduct(product); setIsEditorOpen(true); }}
                                                        className="p-2 text-chocolate/20 hover:text-denim-light transition-all"
                                                    >
                                                        <Edit3 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(product.id)}
                                                        className="p-2 text-chocolate/20 hover:text-red-500 transition-all"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                        {!isLoading && products.length === 0 && <div className="text-center py-20 text-chocolate/20 font-serif">No products found</div>}
                    </div>

                    <ProductEditor
                        isOpen={isEditorOpen}
                        onClose={() => {
                            setIsEditorOpen(false);
                            setSelectedProduct(null);
                        }}
                        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['admin-products'] })}
                        product={selectedProduct}
                    />
                </>
            ) : (
                <div className="space-y-6">
                    <div className="flex justify-between items-center bg-white p-6 border border-chocolate/5">
                        <div className="space-y-1">
                            <h3 className="font-serif text-2xl text-chocolate">Collections Architecture</h3>
                            <p className="text-[10px] uppercase tracking-widest font-bold text-chocolate/40">Manage global store categories</p>
                        </div>
                        <button
                            onClick={() => { setSelectedCategory(null); setIsCategoryEditorOpen(true); }}
                            className="bg-chocolate text-cream px-8 py-4 text-xs uppercase tracking-widest font-bold hover:bg-denim-light transition-all flex items-center gap-2"
                        >
                            <Plus size={16} />
                            New Collection
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categories.map((cat: any) => (
                            <div key={cat.id} className="bg-white border border-chocolate/5 p-8 relative group hover:border-denim-light transition-all">
                                <span className="text-[9px] uppercase tracking-[0.3em] font-bold text-denim-light mb-2 block flex items-center gap-2">
                                    Collection Detail
                                    {cat.is_seed && <span className="text-[7px] border border-denim-light/20 px-1 rounded-[2px]">Core</span>}
                                </span>
                                <h4 className="font-serif text-3xl text-chocolate mb-6">{cat.name}</h4>
                                <div className="flex items-center justify-between pt-6 border-t border-chocolate/5">
                                    <span className="text-[10px] uppercase font-bold text-chocolate/30 tracking-widest">Slug: {cat.slug}</span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => { setSelectedCategory(cat); setIsCategoryEditorOpen(true); }}
                                            className="p-2 text-chocolate/20 hover:text-denim-light transition-colors"
                                        >
                                            <Edit3 size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteCategory(cat.id)}
                                            className="p-2 text-chocolate/20 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <CategoryEditor
                        isOpen={isCategoryEditorOpen}
                        onClose={() => {
                            setIsCategoryEditorOpen(false);
                            setSelectedCategory(null);
                        }}
                        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['admin-categories'] })}
                        category={selectedCategory}
                    />
                </div>
            )}
        </div>
    );
};

const CouponManager = () => {
    const queryClient = useQueryClient();
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [selectedCoupon, setSelectedCoupon] = useState<any>(null);

    const { data: coupons = [], isLoading } = useQuery({
        queryKey: ['admin-coupons'],
        queryFn: async () => {
            const couponsRef = collection(db, 'coupons');
            const q = query(couponsRef, orderBy('created_at', 'desc'));
            const querySnapshot = await getDocs(q);
            let data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            seedCoupons.forEach(coupon => {
                if (!data.find(d => d.id === coupon.id || (d as any).code === coupon.code)) {
                    data.push({
                        ...coupon,
                        is_seed: true,
                        created_at: { seconds: Date.now() / 1000 },
                        min_order_amount: coupon.min_order_amount || 0
                    } as any);
                }
            });

            return data;
        }
    });

    const handleDelete = async (id: string) => {
        if (!confirm('Deactivate and delete this campaign?')) return;
        try {
            await deleteDoc(doc(db, 'coupons', id));
            toast.success("Campaign terminated");
            queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
        } catch (error) {
            toast.error("Failed to delete campaign");
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-6 border border-chocolate/5">
                <div className="flex-1">
                    <h3 className="font-serif text-2xl text-chocolate">Active Campaigns</h3>
                    <p className="text-[10px] text-chocolate/40 uppercase tracking-widest font-bold">Manage discounts and rewards</p>
                </div>
                <button
                    onClick={() => { setSelectedCoupon(null); setIsEditorOpen(true); }}
                    className="w-full md:w-auto flex items-center justify-center gap-3 bg-chocolate text-cream px-8 py-4 text-xs uppercase tracking-widest font-bold hover:bg-denim-light transition-all"
                >
                    <Plus size={16} />
                    Create Coupon
                </button>
            </div>

            {isLoading ? (
                <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-chocolate/20" /></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {coupons.map((coupon: any) => (
                        <div key={coupon.id} className="bg-white border border-chocolate/5 p-8 relative overflow-hidden group hover:border-denim-light transition-all duration-500">
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-chocolate/5 rounded-full group-hover:bg-denim-light/5 transition-colors" />

                            <div className="relative mb-8">
                                <span className={`text-[9px] uppercase tracking-[0.4em] font-bold mb-2 block ${coupon.is_active ? 'text-denim-light' : 'text-red-400'}`}>
                                    {coupon.is_active ? 'Campaign active' : 'Campaign paused'}
                                    {coupon.is_seed && <span className="ml-2 text-denim-light border border-denim-light/20 px-1 rounded-[2px] text-[7px] uppercase tracking-tighter">Seeded</span>}
                                </span>
                                <h4 className="font-serif text-3xl text-chocolate tracking-tighter">{coupon.code}</h4>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold">
                                    <span className="text-chocolate/40">Value</span>
                                    <span className="text-chocolate">{coupon.discount_value}{coupon.discount_type === 'percentage' ? '%' : '₹'} Off</span>
                                </div>
                                <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold">
                                    <span className="text-chocolate/40">Minimum</span>
                                    <span className="text-chocolate">₹{(coupon.min_order_amount || 0).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold">
                                    <span className="text-chocolate/40">Expiry</span>
                                    <span className="text-chocolate">{coupon.expires_at ? new Date(coupon.expires_at).toLocaleDateString() : 'Never'}</span>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => handleDelete(coupon.id)}
                                    className="flex-1 py-3 border border-chocolate/10 text-[9px] uppercase tracking-widest font-bold text-chocolate hover:bg-chocolate hover:text-cream transition-all"
                                >
                                    Terminate
                                </button>
                                <button
                                    onClick={() => { setSelectedCoupon(coupon); setIsEditorOpen(true); }}
                                    className="p-3 bg-chocolate/5 text-chocolate/40 hover:text-denim-light transition-all"
                                >
                                    <Edit3 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                    {coupons.length === 0 && <div className="lg:col-span-3 text-center py-20 text-chocolate/20 font-serif">No reward campaigns found</div>}
                </div>
            )}

            <CouponEditor
                isOpen={isEditorOpen}
                onClose={() => setIsEditorOpen(false)}
                onSuccess={() => queryClient.invalidateQueries({ queryKey: ['admin-coupons'] })}
                coupon={selectedCoupon}
            />
        </div>
    );
};

const SalesManager = () => {
    const { data: orders = [], isLoading } = useQuery({
        queryKey: ['admin-orders'],
        queryFn: async () => {
            const ordersRef = collection(db, 'orders');
            const q = query(ordersRef, orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
    });

    const totalRevenue = orders.reduce((sum: number, order: any) => sum + (order.totalAmount || 0), 0);

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard label="Total Revenue" value={`₹${totalRevenue.toLocaleString()}`} icon={<TrendingUp className="text-denim-light" />} />
                <StatCard label="Total Orders" value={orders.length.toString()} icon={<ShoppingBag className="text-denim-light" />} />
                <StatCard label="Avg. Order Value" value={`₹${orders.length ? Math.round(totalRevenue / orders.length).toLocaleString() : 0}`} icon={<TrendingUp className="text-denim-light" />} />
            </div>

            <div className="bg-white border border-chocolate/5 overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-chocolate/5 bg-chocolate/[0.01]">
                            <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40">Order ID</th>
                            <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40">Customer</th>
                            <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40">Amount</th>
                            <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40 text-right">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-chocolate/5">
                        {orders.map((order: any) => (
                            <tr key={order.id} className="hover:bg-chocolate/[0.01] transition-colors">
                                <td className="px-8 py-6 text-xs font-mono text-chocolate/60">#{order.id.slice(0, 8)}</td>
                                <td className="px-8 py-6">
                                    <div className="flex flex-col">
                                        <span className="font-serif text-chocolate">{order.shippingDetails?.fullName}</span>
                                        <span className="text-[10px] text-chocolate/40">{order.shippingDetails?.email}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-6 font-bold text-chocolate text-sm">₹{order.totalAmount?.toLocaleString()}</td>
                                <td className="px-8 py-6 text-right">
                                    <span className="text-[9px] uppercase tracking-widest font-bold px-3 py-1 bg-denim-light/10 text-denim-light border border-denim-light/20">
                                        {order.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {isLoading && <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-chocolate/20" /></div>}
            </div>
        </div>
    );
};

const CustomerManager = () => {
    const queryClient = useQueryClient();
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

    const { data: customers = [], isLoading: loadingUsers } = useQuery({
        queryKey: ['admin-customers'],
        queryFn: async () => {
            const usersRef = collection(db, 'users');
            const querySnapshot = await getDocs(usersRef);
            return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
    });

    const { data: allOrders = [], isLoading: loadingOrders } = useQuery({
        queryKey: ['admin-all-orders'],
        queryFn: async () => {
            const ordersRef = collection(db, 'orders');
            const querySnapshot = await getDocs(ordersRef);
            return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
    });

    const { data: allWishlists = [], isLoading: loadingWishlists } = useQuery({
        queryKey: ['admin-all-wishlists'],
        queryFn: async () => {
            const wishlistsRef = collection(db, 'wishlists');
            const querySnapshot = await getDocs(wishlistsRef);
            return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
    });

    const handlePromote = async (id: string, currentRole: string) => {
        if (currentRole === 'admin') return;
        if (!confirm('Promote this user to Administrator? This grants full system access.')) return;
        try {
            await setDoc(doc(db, 'users', id), { role: 'admin' }, { merge: true });
            toast.success("User promoted to Admin");
            queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
        } catch (error) {
            toast.error("Promotion failed");
        }
    };

    const handleDeleteCustomer = async (id: string, name: string) => {
        if (!confirm(`Permanently delete account for ${name}? This only removes their data record.`)) return;
        try {
            await deleteDoc(doc(db, 'users', id));
            toast.success("Account record deleted");
            queryClient.invalidateQueries({ queryKey: ['admin-customers'] });
        } catch (error) {
            toast.error("Deletion failed");
        }
    };

    const getCustomerStats = (userId: string) => {
        const userOrders = allOrders.filter((o: any) => o.userId === userId);
        const userWishlist = allWishlists.find((w: any) => w.userId === userId || w.id === userId);
        return {
            orderCount: userOrders.length,
            orders: userOrders,
            wishlistCount: ((userWishlist as any)?.items || []).length + ((userWishlist as any)?.articles || []).length,
            wishlist: userWishlist
        };
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="bg-white border border-chocolate/5 overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-chocolate/5 bg-chocolate/[0.01]">
                            <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40">Identity</th>
                            <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40 text-center">Engagement</th>
                            <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40">Role</th>
                            <th className="px-8 py-6 text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-chocolate/5">
                        {customers.map((customer: any) => {
                            const stats = getCustomerStats(customer.id);
                            return (
                                <tr key={customer.id} className="hover:bg-chocolate/[0.01] transition-colors group/row">
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col">
                                            <span className="font-serif text-chocolate flex items-center gap-2">
                                                {customer.name}
                                                {customer.role === 'admin' && <ShieldAlert size={10} className="text-denim-light" />}
                                            </span>
                                            <span className="text-[10px] text-chocolate/40">{customer.email}</span>
                                            {customer.phone && <span className="text-[10px] text-chocolate/60 font-bold">{customer.phone}</span>}
                                            <span className="text-[9px] text-chocolate/30 font-mono">ID: {customer.id.slice(0, 8)}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center justify-center gap-6">
                                            <div className="text-center">
                                                <p className="text-[9px] text-chocolate/20 uppercase font-black">Orders</p>
                                                <span className="text-sm font-bold text-chocolate">{stats.orderCount}</span>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-[9px] text-chocolate/20 uppercase font-black">Wishlist</p>
                                                <span className="text-sm font-bold text-chocolate">{stats.wishlistCount}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={`text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 border ${customer.role === 'admin' ? 'bg-chocolate text-cream border-chocolate' : 'border-chocolate/10 text-chocolate/60'}`}>
                                            {customer.role}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                onClick={() => setSelectedCustomer({ ...customer, stats })}
                                                className="p-2 text-chocolate/20 hover:text-denim-light hover:bg-denim-light/5 transition-all"
                                                title="View Insights"
                                            >
                                                <Eye size={16} />
                                            </button>
                                            {customer.role !== 'admin' && (
                                                <button
                                                    onClick={() => handlePromote(customer.id, customer.role)}
                                                    className="p-2 text-chocolate/20 hover:text-amber-600 hover:bg-amber-50 transition-all"
                                                    title="Promote to admin"
                                                >
                                                    <ShieldAlert size={16} />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDeleteCustomer(customer.id, customer.name)}
                                                className="p-2 text-chocolate/20 hover:text-red-500 hover:bg-red-50 transition-all"
                                                title="Delete record"
                                            >
                                                <UserMinus size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {(loadingUsers || loadingOrders || loadingWishlists) && (
                    <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-chocolate/20" /></div>
                )}
            </div>

            <AnimatePresence>
                {selectedCustomer && (
                    <div className="fixed inset-0 z-[300] flex items-center justify-center p-6">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedCustomer(null)} className="absolute inset-0 bg-charcoal/60 backdrop-blur-sm" />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-4xl bg-cream max-h-[80vh] overflow-y-auto custom-scrollbar border border-chocolate/5 shadow-2xl">
                            <div className="sticky top-0 bg-cream p-8 border-b border-chocolate/5 flex justify-between items-center z-20">
                                <div>
                                    <h2 className="font-serif text-3xl text-chocolate">{selectedCustomer.name}</h2>
                                    <div className="flex flex-wrap gap-x-4">
                                        <p className="text-[10px] uppercase tracking-widest text-chocolate/40 font-bold">{selectedCustomer.email}</p>
                                        {selectedCustomer.phone && <p className="text-[10px] uppercase tracking-widest text-chocolate/60 font-bold">{selectedCustomer.phone}</p>}
                                    </div>
                                </div>
                                <button onClick={() => setSelectedCustomer(null)} className="p-2 hover:bg-chocolate/5 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-8 space-y-12">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="bg-white p-6 border border-chocolate/5">
                                        <div className="flex items-center gap-3 mb-4">
                                            <History size={18} className="text-denim-light" />
                                            <h3 className="text-[10px] uppercase tracking-widest font-black text-chocolate">Order History</h3>
                                        </div>
                                        <div className="space-y-4">
                                            {selectedCustomer.stats.orders.length ? selectedCustomer.stats.orders.map((order: any) => (
                                                <div key={order.id} className="flex justify-between items-center py-2 border-b border-chocolate/5 last:border-0">
                                                    <div>
                                                        <p className="font-serif text-sm text-chocolate">#{order.id.slice(0, 8)}</p>
                                                        <p className="text-[9px] text-chocolate/40">{new Date(order.createdAt).toLocaleDateString()}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-bold text-sm text-chocolate">₹{order.totalAmount.toLocaleString()}</p>
                                                        <p className="text-[8px] uppercase font-black text-denim-light">{order.items.length} Items</p>
                                                    </div>
                                                </div>
                                            )) : (
                                                <p className="text-xs italic text-chocolate/30 py-4 text-center">No orders secured yet.</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="bg-white p-6 border border-chocolate/5">
                                        <div className="flex items-center gap-3 mb-4">
                                            <Star size={18} className="text-amber-500" />
                                            <h3 className="text-[10px] uppercase tracking-widest font-black text-chocolate">Curated Wishlist</h3>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            {selectedCustomer.stats.wishlistCount === 0 ? (
                                                <div className="col-span-2 py-4 text-center">
                                                    <p className="text-xs italic text-chocolate/30">Nothing saved in archive.</p>
                                                </div>
                                            ) : (
                                                <>
                                                    {(selectedCustomer.stats.wishlist?.items || []).map((item: any) => (
                                                        <div key={item.id} className="flex gap-3 items-center p-2 bg-chocolate/5">
                                                            <div className="w-8 h-10 bg-chocolate/10 flex-shrink-0" />
                                                            <div className="overflow-hidden">
                                                                <p className="text-[10px] font-serif text-chocolate truncate">{item.name}</p>
                                                                <p className="text-[8px] text-chocolate/40 uppercase">Product</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {(selectedCustomer.stats.wishlist?.articles || []).map((article: any) => (
                                                        <div key={article.id} className="flex gap-3 items-center p-2 bg-denim-light/5">
                                                            <div className="w-8 h-10 bg-denim-light/10 flex-shrink-0" />
                                                            <div className="overflow-hidden">
                                                                <p className="text-[10px] font-serif text-chocolate truncate">{article.title}</p>
                                                                <p className="text-[8px] text-denim-light/40 uppercase">Perspective</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

const BlogSettingsManager = () => {
    const queryClient = useQueryClient();
    const [isSaving, setIsSaving] = useState(false);
    const [newCategory, setNewCategory] = useState('');

    const { data: config, isLoading: isConfigLoading } = useQuery({
        queryKey: ['blog-config'],
        queryFn: async () => {
            const docRef = doc(db, 'site_config', 'blog_config');
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) return docSnap.data();

            const initialConfig = {
                categories: ['Perspectives', 'Mindset', 'Style', 'Process'],
                marquee_topics: [
                    { category: 'Mindset', title: 'Building in Silence' },
                    { category: 'Perspectives', title: 'The Quiet Hours' },
                    { category: 'Style', title: 'The Uniform of Focus' }
                ],
                featured_post_id: 'the-quiet-hours',
                home_featured_ids: ['the-quiet-hours', 'building-in-silence', 'the-quiet-hours']
            };
            await setDoc(docRef, initialConfig);
            return initialConfig;
        }
    });

    const { data: posts = [] } = useQuery({
        queryKey: ['admin-journal-list'],
        queryFn: async () => {
            const querySnapshot = await getDocs(collection(db, 'journal_posts'));
            const firebasePosts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            return [...firebasePosts, ...seedJournalPosts];
        }
    });

    const handleSave = async (updatedConfig: any) => {
        setIsSaving(true);
        try {
            await setDoc(doc(db, 'site_config', 'blog_config'), updatedConfig);
            toast.success("Blog settings updated");
            queryClient.invalidateQueries({ queryKey: ['blog-config'] });
        } catch (error) {
            toast.error("Failed to update settings");
        } finally {
            setIsSaving(false);
        }
    };

    if (isConfigLoading) return <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-chocolate/20" /></div>;

    return (
        <div className="space-y-12 animate-fade-in pb-20">
            <section className="bg-white p-8 border border-chocolate/5 space-y-6">
                <div className="flex items-center gap-3 border-b border-chocolate/5 pb-4">
                    <Settings size={18} className="text-denim-light" />
                    <h3 className="font-serif text-2xl text-chocolate">Content Categories</h3>
                </div>
                <div className="flex flex-wrap gap-3">
                    {config.categories.map((cat: string) => (
                        <div key={cat} className="flex items-center gap-2 bg-chocolate/5 px-4 py-2 rounded-full group">
                            <span className="text-xs font-bold text-chocolate italic capitalize">{cat}</span>
                            <button
                                onClick={() => handleSave({ ...config, categories: config.categories.filter((c: string) => c !== cat) })}
                                className="text-chocolate/20 hover:text-red-500 transition-colors"
                            >
                                <X size={12} />
                            </button>
                        </div>
                    ))}
                </div>
                <div className="flex gap-4 max-w-md">
                    <input
                        type="text"
                        placeholder="New category name..."
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="flex-1 bg-chocolate/5 border-none px-4 py-3 text-sm focus:ring-1 focus:ring-denim-light"
                    />
                    <button
                        onClick={() => {
                            if (!newCategory) return;
                            handleSave({ ...config, categories: [...config.categories, newCategory] });
                            setNewCategory('');
                        }}
                        className="bg-chocolate text-cream px-6 text-xs uppercase font-bold tracking-widest hover:bg-denim-light transition-all"
                    >
                        Add
                    </button>
                </div>
            </section>

            <section className="bg-white p-8 border border-chocolate/5 space-y-6">
                <div className="flex items-center gap-3 border-b border-chocolate/5 pb-4">
                    <Star size={18} className="text-denim-light" />
                    <h3 className="font-serif text-2xl text-chocolate">Featured Placement</h3>
                </div>
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase font-black text-chocolate/30 tracking-widest">Blog Hero (Top Story)</label>
                        <select
                            value={config.featured_post_id}
                            onChange={(e) => handleSave({ ...config, featured_post_id: e.target.value })}
                            className="w-full bg-chocolate/5 border-none px-4 py-3 text-sm focus:ring-1 focus:ring-denim-light"
                        >
                            {posts.map((p: any) => <option key={p.id} value={p.id}>{p.title}</option>)}
                        </select>
                    </div>

                    <div className="space-y-4">
                        <label className="text-[10px] uppercase font-black text-chocolate/30 tracking-widest">Home Page Spotlight (Select 3)</label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[0, 1, 2].map(idx => (
                                <select
                                    key={idx}
                                    value={config.home_featured_ids[idx]}
                                    onChange={(e) => {
                                        const newIds = [...config.home_featured_ids];
                                        newIds[idx] = e.target.value;
                                        handleSave({ ...config, home_featured_ids: newIds });
                                    }}
                                    className="w-full bg-chocolate/5 border-none px-4 py-3 text-sm focus:ring-1 focus:ring-denim-light"
                                >
                                    {posts.map((p: any) => <option key={p.id} value={p.id}>{p.title}</option>)}
                                </select>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-white p-8 border border-chocolate/5 space-y-6">
                <div className="flex items-center gap-3 border-b border-chocolate/5 pb-4">
                    <TrendingUp size={18} className="text-denim-light" />
                    <h3 className="font-serif text-2xl text-chocolate">Marquee Topics</h3>
                </div>
                <div className="space-y-4">
                    {config.marquee_topics.map((topic: any, idx: number) => (
                        <div key={idx} className="flex gap-4 items-center animate-fade-in group">
                            <span className="text-[10px] font-mono text-chocolate/20">0{idx + 1}</span>
                            <input
                                type="text"
                                value={topic.title}
                                onChange={(e) => {
                                    const newMarquee = [...config.marquee_topics];
                                    newMarquee[idx].title = e.target.value;
                                    handleSave({ ...config, marquee_topics: newMarquee });
                                }}
                                className="flex-1 bg-chocolate/5 border-none px-4 py-2 text-sm focus:ring-1 focus:ring-denim-light"
                            />
                            <select
                                value={topic.category}
                                onChange={(e) => {
                                    const newMarquee = [...config.marquee_topics];
                                    newMarquee[idx].category = e.target.value;
                                    handleSave({ ...config, marquee_topics: newMarquee });
                                }}
                                className="w-40 bg-chocolate/5 border-none px-4 py-2 text-xs focus:ring-1 focus:ring-denim-light"
                            >
                                {config.categories.map((c: string) => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <button
                                onClick={() => {
                                    const newMarquee = config.marquee_topics.filter((_: any, i: number) => i !== idx);
                                    handleSave({ ...config, marquee_topics: newMarquee });
                                }}
                                className="p-2 text-chocolate/10 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    ))}
                    <button
                        onClick={() => handleSave({ ...config, marquee_topics: [...config.marquee_topics, { title: 'New Topic', category: config.categories[0] }] })}
                        className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-denim-light hover:text-chocolate transition-colors"
                    >
                        <Plus size={14} /> Add Marquee Topic
                    </button>
                </div>
            </section>

            {isSaving && (
                <div className="fixed bottom-10 right-10 bg-chocolate text-cream px-6 py-3 rounded-full flex items-center gap-3 shadow-2xl animate-bounce">
                    <Loader2 size={16} className="animate-spin" />
                    <span className="text-[10px] uppercase font-bold tracking-widest">Syncing Changes...</span>
                </div>
            )}
        </div>
    );
};

const StatCard = ({ label, value, icon }: any) => (
    <div className="bg-white p-8 border border-chocolate/5 group hover:border-denim-light transition-all duration-500">
        <div className="flex justify-between items-start mb-4">
            <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-chocolate/40">{label}</p>
            <div className="p-2 bg-denim-light/5 rounded-lg group-hover:scale-110 transition-transform">
                {icon}
            </div>
        </div>
        <p className="font-serif text-3xl text-chocolate">{value}</p>
    </div>
);

const CommentManager = () => {
    const queryClient = useQueryClient();

    const { data: comments = [], isLoading } = useQuery({
        queryKey: ['admin-comments'],
        queryFn: async () => {
            const commentsRef = collection(db, 'comments');
            const q = query(commentsRef, orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
    });

    const handleDelete = async (id: string, articleId: string) => {
        if (!confirm('Are you sure you want to delete this comment?')) return;
        try {
            await deleteDoc(doc(db, 'comments', id));

            await setDoc(doc(db, 'journal_posts', articleId), {
                commentCount: increment(-1)
            }, { merge: true });

            toast.success("Comment deleted");
            queryClient.invalidateQueries({ queryKey: ['admin-comments'] });
            queryClient.invalidateQueries({ queryKey: ['admin-journal'] });
        } catch (error) {
            toast.error("Failed to delete comment");
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {isLoading ? (
                <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-chocolate/20" /></div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {comments.map((comment: any) => (
                        <div key={comment.id} className="group flex items-start justify-between p-6 bg-white border border-chocolate/5 hover:border-denim-light transition-all duration-500">
                            <div className="flex items-start gap-6">
                                <div className="w-12 h-12 rounded-full bg-chocolate/5 flex items-center justify-center text-chocolate font-serif text-xl border border-chocolate/10 flex-shrink-0">
                                    {comment.authorName ? comment.authorName.charAt(0).toUpperCase() : 'A'}
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center w-full">
                                        <h3 className="font-serif text-lg text-chocolate">{comment.authorName}</h3>
                                    </div>
                                    <div className="flex items-center gap-3 text-[10px] text-chocolate/40 font-bold uppercase tracking-widest">
                                        <span className="flex items-center gap-1"><Clock size={10} /> {comment.createdAt ? new Date(comment.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}</span>
                                        <span className="flex items-center gap-1"><FileText size={10} /> {comment.articleId}</span>
                                    </div>
                                    <p className="text-sm text-chocolate/70 leading-relaxed max-w-2xl mt-2 bg-chocolate/5 p-4 rounded-xl border border-chocolate/5">
                                        {comment.text}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleDelete(comment.id, comment.articleId)}
                                    className="p-3 text-chocolate/20 hover:text-red-500 hover:bg-red-50 transition-all rounded-full"
                                    title="Delete Comment"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                    {comments.length === 0 && <div className="text-center py-20 text-chocolate/20 font-serif">No comments found</div>}
                </div>
            )}
        </div>
    );
};
