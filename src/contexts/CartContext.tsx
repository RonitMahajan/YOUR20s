import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  image_url?: string;
  category: string;
  sku?: string;
  is_featured?: boolean;
  description?: string;
  stock_quantity?: number;
  sale_price?: number;
  discount_label?: string;
  sizes?: Record<string, number>;
}

export interface CartItem extends Product {
  quantity: number;
  size?: string;
}

interface CartContextType {
  user: User | null;
  authLoading: boolean;
  cartItems: CartItem[];
  wishlistItems: Product[];
  bookmarks: string[];
  likedArticles: string[];
  addToCart: (product: Product, size?: string) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  toggleBookmark: (articlePath: string) => void;
  isBookmarked: (articlePath: string) => boolean;
  toggleLikeArticle: (articlePath: string) => void;
  isArticleLiked: (articlePath: string) => boolean;
  cartTotal: number;
  cartCount: number;
  appliedCoupon: any;
  applyCoupon: (coupon: any) => void;
  removeCoupon: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    const saved = localStorage.getItem('bookmarks');
    return saved ? JSON.parse(saved) : [];
  });
  const [likedArticles, setLikedArticles] = useState<string[]>(() => {
    const saved = localStorage.getItem('liked_articles');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);

      if (currentUser) {
        const wishlistRef = doc(db, 'wishlists', currentUser.uid);
        const unsubWishlist = onSnapshot(wishlistRef, (docSnap) => {
          if (docSnap.exists()) {
            setWishlistItems(docSnap.data().items || []);
          }
        });
        return () => unsubWishlist();
      } else {
        const savedWishlist = localStorage.getItem('guest_wishlist');
        if (savedWishlist) setWishlistItems(JSON.parse(savedWishlist));
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('guest_wishlist', JSON.stringify(wishlistItems));
    } else {
      const syncWishlist = async () => {
        const wishlistRef = doc(db, 'wishlists', user.uid);
        await setDoc(wishlistRef, { items: wishlistItems }, { merge: true });
      };
      syncWishlist();
    }
  }, [wishlistItems, user]);

  const addToCart = (product: Product, size?: string) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id && item.size === size);
      if (existing) {
        return prev.map(item =>
          item.id === product.id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1, size }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const addToWishlist = (product: Product) => {
    setWishlistItems(prev => {
      if (prev.find(item => item.id === product.id)) {
        return prev;
      }
      return [...prev, product];
    });
  };

  const removeFromWishlist = (productId: string) => {
    setWishlistItems(prev => prev.filter(item => item.id !== productId));
  };

  const isInWishlist = (productId: string) => {
    return wishlistItems.some(item => item.id === productId);
  };

  const toggleBookmark = (articlePath: string) => {
    setBookmarks(prev => {
      const isBookmarked = prev.includes(articlePath);
      const next = isBookmarked
        ? prev.filter(path => path !== articlePath)
        : [...prev, articlePath];
      localStorage.setItem('bookmarks', JSON.stringify(next));
      return next;
    });
  };

  const isBookmarked = (articlePath: string) => bookmarks.includes(articlePath);

  const toggleLikeArticle = (articlePath: string) => {
    setLikedArticles(prev => {
      const isLiked = prev.includes(articlePath);
      const next = isLiked
        ? prev.filter(path => path !== articlePath)
        : [...prev, articlePath];
      localStorage.setItem('liked_articles', JSON.stringify(next));
      return next;
    });
  };

  const isArticleLiked = (articlePath: string) => likedArticles.includes(articlePath);

  const cartTotal = cartItems.reduce(
    (total, item) => total + (item.sale_price && item.sale_price < item.price ? item.sale_price : item.price) * item.quantity,
    0
  );

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);

  const applyCoupon = (coupon: any) => setAppliedCoupon(coupon);
  const removeCoupon = () => setAppliedCoupon(null);
  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  return (
    <CartContext.Provider
      value={{
        user,
        authLoading,
        cartItems,
        wishlistItems,
        bookmarks,
        likedArticles,
        addToCart,
        removeFromCart,
        updateQuantity,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        toggleBookmark,
        isBookmarked,
        toggleLikeArticle,
        isArticleLiked,
        cartTotal,
        cartCount,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
