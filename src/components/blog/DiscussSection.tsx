import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/contexts/CartContext';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp, doc, updateDoc, increment, getDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { Send, User as UserIcon, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

interface Comment {
    id: string;
    text: string;
    authorName: string;
    authorId: string;
    createdAt: any;
}

interface DiscussSectionProps {
    articleId: string;
}

export const DiscussSection = ({ articleId }: DiscussSectionProps) => {
    const { user } = useCart();
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        if (!user) {
            setIsAdmin(false);
            return;
        }
        const checkAdmin = async () => {
            try {
                const docSnap = await getDoc(doc(db, 'users', user.uid));
                if (docSnap.exists() && docSnap.data().role === 'admin') {
                    setIsAdmin(true);
                }
            } catch (err) {
                console.error("Error checking admin status:", err);
            }
        };
        checkAdmin();
    }, [user]);

    useEffect(() => {
        if (!articleId) return;

        const commentsRef = collection(db, 'comments');
        const q = query(
            commentsRef,
            where('articleId', '==', articleId)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedComments = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Comment[];

            fetchedComments.sort((a, b) => {
                const timeA = a.createdAt?.toMillis() || 0;
                const timeB = b.createdAt?.toMillis() || 0;
                return timeB - timeA;
            });

            setComments(fetchedComments);
        });

        return () => unsubscribe();
    }, [articleId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || isSubmitting) return;

        const trimmedComment = newComment.trim();
        if (!trimmedComment) {
            toast.error("Perspective cannot be empty.");
            return;
        }

        if (trimmedComment.length > 500) {
            toast.error("Perspective is too long (max 500 characters).");
            return;
        }

        try {
            setIsSubmitting(true);
            await addDoc(collection(db, 'comments'), {
                articleId,
                text: trimmedComment,
                authorName: user.displayName || 'Anonymous Reader',
                authorId: user.uid,
                createdAt: serverTimestamp(),
            });

            await setDoc(doc(db, 'journal_posts', articleId), {
                commentCount: increment(1)
            }, { merge: true });

            setNewComment('');
        } catch (error) {
            console.error('Error posting comment:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (commentId: string) => {
        if (!confirm('Are you sure you want to delete this perspective?')) return;
        try {
            await deleteDoc(doc(db, 'comments', commentId));

            await updateDoc(doc(db, 'journal_posts', articleId), {
                commentCount: increment(-1)
            });
            toast.success("Perspective removed");
        } catch (error) {
            console.error('Error deleting comment:', error);
            toast.error("Failed to delete perspective");
        }
    };

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'Just now';
        const date = timestamp.toDate();
        return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
    };

    return (
        <div className="w-full max-w-3xl mx-auto text-left mt-8">
            <div className="mb-12">
                {user ? (
                    <form onSubmit={handleSubmit} className="relative">
                        <textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Add to the discussion..."
                            className="w-full bg-cream/5 border border-cream/10 rounded-2xl p-6 pb-16 text-cream placeholder:text-cream/30 focus:outline-none focus:border-denim/50 focus:ring-1 focus:ring-denim/50 transition-all resize-none font-serif text-lg"
                            rows={3}
                        />
                        <div className="absolute bottom-4 right-4 flex items-center justify-between pointer-events-none">
                            <button
                                type="submit"
                                disabled={!newComment.trim() || isSubmitting}
                                className="pointer-events-auto w-10 h-10 rounded-full bg-denim text-cream flex items-center justify-center hover:bg-denim-light hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100"
                            >
                                {isSubmitting ? (
                                    <div className="w-4 h-4 border-2 border-cream/20 border-t-cream rounded-full animate-spin" />
                                ) : (
                                    <Send size={16} className="-ml-1" />
                                )}
                            </button>
                        </div>
                        <div className="absolute bottom-6 left-6 flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-cream/10 flex items-center justify-center">
                                <UserIcon size={12} className="text-cream/70" />
                            </div>
                            <span className="text-[10px] uppercase tracking-widest font-bold text-cream/50">
                                Posting as <span className="text-cream">{user.displayName || 'You'}</span>
                            </span>
                        </div>
                    </form>
                ) : (
                    <div className="glass-card rounded-[2rem] p-8 text-center border border-cream/5">
                        <p className="font-serif italic text-xl text-cream/40 mb-6">
                            "Join the silence. Sign in to add your perspective."
                        </p>
                        <Link to="/login" className="inline-block px-8 py-4 bg-denim text-cream rounded-full font-bold uppercase tracking-[0.2em] text-[10px] hover:bg-denim-light transition-all shadow-2xl">
                            Sign In to Discuss
                        </Link>
                    </div>
                )}
            </div>

            <div className="space-y-6">
                <AnimatePresence mode="popLayout">
                    {comments.map((comment) => (
                        <motion.div
                            key={comment.id}
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                            className="group p-6 rounded-[2rem] bg-cream/5 border border-cream/5 hover:border-cream/10 transition-colors"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-cream/10 flex items-center justify-center text-cream">
                                        {comment.authorName.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-sm tracking-wide text-cream/90">{comment.authorName}</h4>
                                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cream/40">
                                            {formatDate(comment.createdAt)}
                                        </span>
                                    </div>
                                </div>
                                {((user && user.uid === comment.authorId) || isAdmin) && (
                                    <button
                                        onClick={() => handleDelete(comment.id)}
                                        className="text-cream/20 hover:text-red-400 hover:bg-red-400/10 p-2 rounded-full transition-all"
                                        title="Delete perspective"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </div>
                            <p className="font-serif text-lg leading-relaxed text-cream/80 pl-13">
                                {comment.text}
                            </p>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {comments.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-12"
                    >
                        <p className="text-cream/30 font-serif italic text-lg">No perspectives shared yet. Be the first.</p>
                    </motion.div>
                )}
            </div>
        </div>
    );
};
