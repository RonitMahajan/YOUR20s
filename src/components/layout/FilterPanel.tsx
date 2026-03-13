import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, ChevronDown, RotateCcw } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';

interface FilterPanelProps {
    isOpen: boolean;
    onClose: () => void;
    activeCategory: string;
    onCategoryChange: (category: string) => void;
    categories: string[];
    priceRange: [number, number];
    onPriceRangeChange: (range: [number, number]) => void;
    sortBy: string;
    onSortChange: (sort: string) => void;
    showInStockOnly: boolean;
    onInStockToggle: (value: boolean) => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
    isOpen,
    onClose,
    activeCategory,
    onCategoryChange,
    categories,
    priceRange,
    onPriceRangeChange,
    sortBy,
    onSortChange,
    showInStockOnly,
    onInStockToggle,
}) => {
    const sortOptions = [
        { label: 'Newest Arrivals', value: 'newest' },
        { label: 'Price: Low to High', value: 'price-asc' },
        { label: 'Price: High to Low', value: 'price-desc' },
    ];

    const handleReset = () => {
        onCategoryChange('All');
        onPriceRangeChange([0, 50000]);
        onSortChange('newest');
        onInStockToggle(false);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-chocolate/20 backdrop-blur-sm z-[100]"
                    />

                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed top-0 right-0 h-full w-full md:w-[450px] bg-cream z-[101] shadow-2xl flex flex-col"
                    >
                        <div className="p-8 border-b border-chocolate/5 flex items-center justify-between">
                            <div>
                                <h2 className="font-serif text-3xl text-chocolate uppercase tracking-tighter">Filters</h2>
                                <p className="text-[10px] text-chocolate/40 uppercase tracking-[0.3em] font-bold">Refine your selection</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-chocolate/5 rounded-full transition-colors"
                            >
                                <X size={24} className="text-chocolate" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 space-y-12 no-scrollbar">
                            <div className="space-y-6">
                                <span className="text-[10px] uppercase tracking-[0.4em] font-black text-denim-light">Sort By</span>
                                <div className="space-y-3">
                                    {sortOptions.map((option) => (
                                        <button
                                            key={option.value}
                                            onClick={() => onSortChange(option.value)}
                                            className={`w-full text-left py-3 px-4 text-xs uppercase tracking-widest font-bold transition-all ${sortBy === option.value
                                                ? 'bg-chocolate text-cream'
                                                : 'bg-white border border-chocolate/5 text-chocolate/60 hover:border-chocolate/20'
                                                }`}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-6">
                                <span className="text-[10px] uppercase tracking-[0.4em] font-black text-denim-light">Category</span>
                                <div className="grid grid-cols-2 gap-3">
                                    {categories.map((category) => (
                                        <button
                                            key={category}
                                            onClick={() => onCategoryChange(category)}
                                            className={`py-3 px-4 text-[10px] uppercase tracking-widest font-bold transition-all border ${activeCategory === category
                                                ? 'bg-chocolate border-chocolate text-cream'
                                                : 'bg-white border-chocolate/5 text-chocolate/60 hover:border-chocolate/20'
                                                }`}
                                        >
                                            {category}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] uppercase tracking-[0.4em] font-black text-denim-light">Price Range</span>
                                    <span className="text-xs font-serif text-chocolate">₹{priceRange[0].toLocaleString()} - ₹{priceRange[1].toLocaleString()}</span>
                                </div>
                                <div className="px-2">
                                    <Slider
                                        defaultValue={[0, 50000]}
                                        max={50000}
                                        step={1000}
                                        value={[priceRange[0], priceRange[1]]}
                                        onValueChange={(val) => onPriceRangeChange([val[0], val[1]])}
                                        className="py-4"
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] text-chocolate/40 font-bold tracking-widest">
                                    <span>₹0</span>
                                    <span>₹50,000+</span>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <span className="text-[10px] uppercase tracking-[0.4em] font-black text-denim-light">Availability</span>
                                <div className="flex items-center space-x-3 bg-white border border-chocolate/5 p-4 transition-all hover:border-chocolate/20">
                                    <Checkbox
                                        id="instock"
                                        checked={showInStockOnly}
                                        onCheckedChange={(checked) => onInStockToggle(!!checked)}
                                        className="border-chocolate/20 data-[state=checked]:bg-chocolate data-[state=checked]:text-cream"
                                    />
                                    <label
                                        htmlFor="instock"
                                        className="text-xs uppercase tracking-widest font-bold text-chocolate cursor-pointer select-none"
                                    >
                                        In Stock Only
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 bg-white border-t border-chocolate/5 grid grid-cols-2 gap-4">
                            <Button
                                variant="outline"
                                onClick={handleReset}
                                className="rounded-none border-chocolate/10 text-chocolate uppercase tracking-[0.2em] font-bold text-[10px] h-14 hover:bg-chocolate hover:text-white"
                            >
                                <RotateCcw size={14} className="mr-2" />
                                Reset All
                            </Button>
                            <Button
                                onClick={onClose}
                                className="rounded-none bg-chocolate text-cream uppercase tracking-[0.2em] font-bold text-[10px] h-14 hover:bg-denim-light"
                            >
                                Show Results
                            </Button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
