import { Product } from '@/contexts/CartContext';
import productHoodie from '@/assets/product-hoodie.jpg';
import productCrewneck from '@/assets/product-crewneck.jpg';

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount?: number;
  is_active: boolean;
  expires_at?: string;
}

export const products: Product[] = [
  {
    id: 'essential-hoodie-charcoal',
    name: 'Essential Hoodie',
    price: 12000,
    image: productHoodie,
    category: 'Hoodies',
    description: 'Heavyweight cotton fleece hoodie with minimal branding. Relaxed fit, ribbed cuffs, kangaroo pocket. Made for late nights and early mornings.',
    sizes: { 'S': 10, 'M': 15, 'L': 5, 'XL': 0 },
    stock_quantity: 30,
  },
  {
    id: 'midnight-crewneck',
    name: 'Midnight Crewneck',
    price: 9900,
    image: productCrewneck,
    category: 'Sweatshirts',
    description: 'Premium French terry crewneck in deep midnight. Dropped shoulders, embroidered logo at chest. The uniform for the ambitious.',
    sizes: { 'S': 8, 'M': 12, 'L': 10 },
    stock_quantity: 30,
  },
  {
    id: 'foundation-tee-cream',
    name: 'Foundation Tee',
    price: 5400,
    image: productHoodie,
    category: 'T-Shirts',
    description: 'Heavyweight cotton tee in cream. Boxy fit, reinforced collar. Simple. Considered. Essential.',
    sizes: { 'XS': 5, 'S': 20, 'M': 25, 'L': 15 },
    stock_quantity: 65,
  },
  {
    id: 'pursuit-cargo',
    name: 'Pursuit Cargo',
    price: 15300,
    image: productCrewneck,
    category: 'Bottoms',
    description: 'Relaxed cargo pants in washed olive. Multiple utility pockets, adjustable hem. Built for movement.',
    sizes: { '30': 5, '32': 8, '34': 4 },
    stock_quantity: 17,
  },
  {
    id: 'resolve-jacket',
    name: 'Resolve Jacket',
    price: 24500,
    image: productHoodie,
    category: 'Outerwear',
    description: 'Water-resistant shell jacket in chocolate brown. Concealed hood, minimal hardware. Protection for the path ahead.',
    sizes: { 'M': 5, 'L': 3 },
    stock_quantity: 8,
  },
  {
    id: 'ambition-cap',
    name: 'Ambition Cap',
    price: 3700,
    image: productCrewneck,
    category: 'Accessories',
    description: 'Unstructured cotton cap with embroidered logo. Adjustable strap. Low-key, always.',
    sizes: { 'OS': 50 },
    stock_quantity: 50,
  },
  {
    id: 'essential-hoodie-cream',
    name: 'Essential Hoodie - Cream',
    price: 12000,
    image: productHoodie,
    category: 'Hoodies',
    description: 'Heavyweight cotton fleece hoodie in soft cream. Relaxed fit, ribbed cuffs, kangaroo pocket.',
    sizes: { 'S': 10, 'M': 15, 'L': 5 },
  },
  {
    id: 'foundation-tee-charcoal',
    name: 'Foundation Tee - Charcoal',
    price: 5400,
    image: productCrewneck,
    category: 'T-Shirts',
    description: 'Heavyweight cotton tee in deep charcoal. Boxy fit, reinforced collar.',
    sizes: { 'S': 10, 'M': 15, 'L': 5 },
  },
  {
    id: 'minimalist-tote',
    name: 'Minimalist Tote',
    price: 4500,
    image: productHoodie,
    category: 'Accessories',
    description: 'Heavy-duty canvas tote with reinforced handles. Internal zip pocket. Your daily carry, elevated.',
    sizes: { 'OS': 30 },
  },
  {
    id: 'quiet-ambition-sock',
    name: 'Archival Socks',
    price: 1200,
    image: productCrewneck,
    category: 'Accessories',
    description: 'Ribbed cotton socks with subtle branding. Reinforced heel and toe. Comfort in the details.',
    sizes: { 'S/M': 20, 'L/XL': 20 },
  },
];

export const seedCategories = [
  {
    name: 'Hoodies',
    slug: 'hoodies',
    description: 'Heavyweight comfort for the quiet hours. Crafted from premium cotton fleece.',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Sweatshirts',
    slug: 'sweatshirts',
    description: 'Refined essentials for focus. French terry perfection in every stitch.',
    image: 'https://images.unsplash.com/photo-1554568218-0f1715e72254?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'T-Shirts',
    slug: 'tshirts',
    description: 'The foundation of the daily uniform. Boxy fits, reinforced collars.',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Bottoms',
    slug: 'bottoms',
    description: 'Engineered for movement. Technical fabrics meet archival silhouettes.',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Outerwear',
    slug: 'outerwear',
    description: 'Protection for the path ahead. Minimal hardware, maximum utility.',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&q=80&w=800'
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'The final details. Low-key accents for the ambitious mind.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800'
  },
];

export const journalPosts = [
  {
    id: 'the-quiet-hours',
    title: 'The Quiet Hours',
    excerpt: 'On finding clarity in the space between midnight and dawn. A meditation on the moments that shape us.',
    content: `
# The Quiet Hours

There is a specific kind of clarity that only exists between 2 AM and 5 AM. The world is at its most silent, and yet, the internal voice is at its loudest. In these hours, the noise of external expectations fades away, leaving only the raw essence of our ambitions.

### The Power of Stillness
When we talk about "The Quiet Hours," we aren't just talking about a time of day. We are talking about a state of mind. It's the space where we can reflect on where we've been and consciously decide where we are going.

> "In the silence, we find the answers we didn't know we were looking for."

### Finding Your Rhythm
For many of us in our twenties, we are told to always be "on." But growth requires periods of "off." The quiet hours are not for productivity—at least, not in the traditional sense. They are for alignment.

1. **Reflect**: Look back at the decisions made during the day.
2. **Review**: Are your actions matching your long-term vision?
3. **Reset**: Prepare the mental landscape for the day ahead.

Next time you find yourself awake while the world sleeps, don't rush to fill the silence. Listen to it.
    `,
    date: '2026-01-28',
    category: 'Perspectives',
    image: '/journal/quiet-hours.jpg',
    readTime: '5 min read',
  },
  {
    id: 'building-in-silence',
    title: 'Building in Silence',
    excerpt: 'The case for keeping your ambitions private. Why the best work happens away from the noise.',
    content: `
# Building in Silence

The modern era demands transparency. We are encouraged to "build in public," to share every milestone, and to seek validation for every step of the journey. But there is an immense power in silence.

### The Distraction of Approval
When we share our goals too early, we receive a dopamine hit from the praise of others. This "fake progress" can often trick our brains into thinking we've already achieved the goal, reducing the drive actually required to reach it.

### The Integrity of the Work
Work done in silence has a different weight. It is work done for the sake of the craft, not for the sake of the audience. When you build in silence, you are forced to confront the flaws in your work without the cushioning of public encouragement.

- **Focus**: Zero distractions from external opinions.
- **Speed**: Move faster when you don't have to document every step.
- **Impact**: Surprise the world with the finished product.

The best things are built in the dark, only to be revealed when they are ready to handle the light.
    `,
    date: '2026-01-15',
    category: 'Mindset',
    image: '/journal/building-silence.jpg',
    readTime: '7 min read',
  },
  {
    id: 'uniform-of-focus',
    title: 'The Uniform of Focus',
    excerpt: 'How intentional dressing removes decision fatigue and signals commitment to yourself.',
    content: `
# The Uniform of Focus

Decision fatigue is real. Every minor choice we make throughout the day chips away at our cognitive load. What we wear should not be a source of stress; it should be a tool for focus.

### The Concept of the Uniform
Successful individuals throughout history have often adopted a "uniform"—a consistent style that removes the need for daily decision-making. This isn't about being boring; it's about being intentional.

### Our Philosophy
At YOUR20s, we believe in pieces that work together seamlessly. A curated wardrobe of high-quality essentials allows you to step into your day with confidence, knowing your aesthetic is handled.

1. **Simplicity**: Neutral tones that never clash.
2. **Quality**: Materials that feel as good as they look.
3. **Consistency**: A reliable silhouette every time.

Dress for the focus you want to achieve.
    `,
    date: '2026-01-05',
    category: 'Style',
    image: '/journal/uniform-focus.jpg',
    readTime: '4 min read',
  },
  {
    id: 'the-art-of-essentialism',
    title: 'The Art of Essentialism',
    excerpt: 'Why doing less is actually the key to achieving more in life and business.',
    content: `
# The Art of Essentialism

In a world where we are constantly urged to do more, be more, and accumulate more, the counter-intuitive truth is often exactly the opposite. True progress comes not from multiplying our efforts, but from fiercely narrowing our focus.

### The Paradox of Choice
Abundance is paralyzing. The more options we have—the more projects, hobbies, and social obligations—the less likely we are to execute any of them with depth or mastery. We spread ourselves incredibly thin, achieving a millimeter of progress in a million directions.

### The Essentialist Mindset
Essentialism is not about getting more things done; it's about getting the *right* things done. It involves constantly asking yourself, "Is this the highest possible contribution I can make right now?"

1. **Eliminate the Trivial Many:** Say no to 90% of requests and opportunities.
2. **Commit to the Vital Few:** Pour all your energy into the 10% that actually moves the needle.
3. **Design the System:** Build routines that make doing the vital few things effortless.

When you master the art of essentialism, you stop managing your schedule and start managing your impact.
    `,
    date: '2026-02-10',
    category: 'Mindset',
    image: '/journal/uniform-focus.jpg',
    readTime: '6 min read',
  },
  {
    id: 'curating-your-inputs',
    title: 'Curating Your Inputs',
    excerpt: 'Your mind is a reflection of what you consume. How to audit your information diet for maximum clarity.',
    content: `
# Curating Your Inputs

We spend hours curating our physical spaces—arranging our desks, investing in comfortable furniture, maintaining our wardrobes. But how much time do we spend curating our mental space? 

### The Information Diet
Just as junk food lethargizes the body, junk information lethargizes the mind. Constant doom-scrolling, superficial entertainment, and outrage-driven news create a state of high anxiety and low cognitive focus.

### The Audit
Take a hard look at the content you consume daily:
- **Audio:** Music, podcasts, audiobooks.
- **Visual:** Social media feeds, television, YouTube.
- **Social:** The 5 people you spend the most time texting or speaking to.

Do these inputs energize you or drain you? Do they align with the person you are trying to become?

### Strategic Consumption
Unfollow aggressively. Curate your feeds so that logging on feels like stepping into a library of inspiration rather than a chaotic town square. Protect your attention—it is the most valuable asset you own in the digital age.
    `,
    date: '2026-02-25',
    category: 'Process',
    image: '/journal/quiet-hours.jpg',
    readTime: '4 min read',
  },
  {
    id: 'momentum-and-friction',
    title: 'Momentum and Friction',
    excerpt: 'Understanding the physics of daily habits and how to engineer your environment for inevitable success.',
    content: `
# Momentum and Friction

Building good habits and breaking bad ones is rarely a matter of willpower. It is a matter of environmental design. 

### The Law of Friction
Human behavior is governed by the path of least resistance. If something is difficult to do, you won't do it on the days you feel tired or unmotivated. Conversely, if something is incredibly easy, you will do it almost automatically.

- **To build a habit:** Reduce friction. Decrease the number of steps required to execute the good behavior. Want to read more? Leave a book on your pillow every morning. 
- **To break a habit:** Increase friction. Add steps between you and the bad behavior. Spend too much time on your phone? Put it in another room to charge overnight.

### The Flywheel Effect
Once you design an environment that reduces friction for your goals, momentum takes over. The first week of early mornings is agonizing. The 100th week is effortless. The key is surviving the initial push until the flywheel of momentum starts spinning on its own.
    `,
    date: '2026-03-02',
    category: 'Process',
    image: '/journal/building-silence.jpg',
    readTime: '5 min read',
  },
  {
    id: 'myth-of-overnight-success',
    title: 'The Myth of Overnight Success',
    excerpt: 'Behind every meteoric rise is a decade of unseen, unglamorous persistence.',
    content: `
# The Myth of Overnight Success

The media loves a prodigy. We are obsessed with narratives of 22-year-old billionaires and viral sensations. But these stories are almost always illusions, carefully edited to remove the years of struggle that preceded the breakthrough.

### The Iceberg
What you see is the tip of the iceberg: the launch, the funding round, the award. What you don't see is the massive structure beneath the water: the failed prototypes, the sleepless nights, the relentless doubt, the hundreds of iterations.

### Embrace the Boring
True excellence is usually quite boring. It looks like sitting at a desk every single day at the same time. It looks like writing the 500th line of code, editing the 10th draft, or making the 50th cold call.

Stop optimizing for the breakthrough and start optimizing for the process. If you fall in love with the unglamorous daily work, the "overnight success" will eventually handle itself.
    `,
    date: '2026-03-05',
    category: 'Perspectives',
    image: '/journal/quiet-hours.jpg',
    readTime: '6 min read',
  },
  {
    id: 'defining-your-own-metric',
    title: 'Defining Your Own Metric',
    excerpt: 'Why adopting society\'s definition of success is a guaranteed path to subtle misery.',
    content: `
# Defining Your Own Metric

From a young age, we are handed a scorecard by society. Get the grades. Get the degree. Get the high-paying job. Buy the house. It's a comfortable metric to follow because it requires no original thought. 

### The Trap of the Default Path
The problem with the default scorecard is that you can "win" the game and still feel completely empty. You optimized for a metric that someone else defined. 

### Establishing Internal Metrics
What actually matters to you? Is it creative autonomy? Geographic freedom? Maximizing time with family? Impacting a specific community?

When you clearly define your own metric for success, the actions of others lose their power to make you feel inadequate. You are no longer competing in their game; you are playing a game of one.
    `,
    date: '2026-03-08',
    category: 'Mindset',
    image: '/journal/uniform-focus.jpg',
    readTime: '4 min read',
  },
  {
    id: 'digital-minimalism',
    title: 'Minimalism in the Digital Age',
    excerpt: 'Taking back control of your attention in an economy designed to steal it.',
    content: `
# Minimalism in the Digital Age

Minimalism is often associated with physical possessions—decluttering closets and embracing stark white walls. But the most crucial frontier for minimalism today is digital.

### The Attention Economy
Every app on your phone represents billions of dollars in research and engineering dedicated entirely to maximizing the time you spend looking at their screen. Your attention is the commodity being traded.

### The Digital Declutter
To reclaim your mind, you must be ruthless.
- Turn off all non-human notifications (no news alerts, no app updates).
- Delete social media apps off your phone and force yourself to log in on a desktop browser.
- Have a "no screens" rule for the first and last hour of your day.

When you clear the digital noise, you will be shocked by how much time and mental bandwidth you suddenly have available for deep work.
    `,
    date: '2026-03-10',
    category: 'Style',
    image: '/journal/building-silence.jpg',
    readTime: '5 min read',
  },
  {
    id: 'the-aesthetic-of-function',
    title: 'The Aesthetic of Function',
    excerpt: 'Why the most beautiful tools and items are those born out of pure utility rather than decoration.',
    content: `
# The Aesthetic of Function

We live in a world obsessed with decoration. Brands layer logos, meaningless straps, and superficial design elements onto products to justify their price tags. But true luxury—true aesthetic value—is found in uncompromised utility.

### Form Follows Function
The Bauhaus movement championed the idea that the shape of a building or object should primarily relate to its intended function or purpose. Consider a classic diver's watch or a military-issued field jacket. They hold timeless appeal not because they were designed to be "fashionable," but because every single element was designed to solve a problem.

### The Problem with "Trends"
When you buy something because it's trendy, you are buying into planned obsolescence. It will look dated the moment the trend cycle moves on. 

When you buy something because it perfectly solves a problem (a high-quality notebook, a perfectly weighted pen, a heavyweight cotton tee), it transcends the trend cycle. 

Elevate your standards. Stop buying decorations and start investing in tools.
    `,
    date: '2026-03-12',
    category: 'Style',
    image: '/journal/uniform-focus.jpg',
    readTime: '3 min read',
  },
  {
    id: 'engineering-serendipity',
    title: 'Engineering Serendipity',
    excerpt: 'Luck is not entirely random. How to increase your "surface area for luck" by exposing yourself to new ideas.',
    content: `
# Engineering Serendipity

We often attribute the success of others to "being in the right place at the right time." But what if you could engineer the exact coordinates of that place and time? You cannot control when a lucky break happens, but you can absolutely control your exposure to it.

### Your Luck Surface Area
Imagine luck as rain falling randomly across a field. Your goal is to build the widest possible catchment area to capture as much of it as possible. You do this by:
- **Learning relentlessly:** Combining unrelated fields of knowledge (e.g., coding and psychology).
- **Publishing ideas:** Putting your thoughts online where others can find them.
- **Networking horizontally:** Connecting with peers who are just as hungry, rather than only chasing mentors.

### The Power of the "Tinkerer"
If you are constantly tinkering with new projects, reading outside your comfort zone, and engaging in deep conversations, a "lucky" breakthrough isn't a miracle; it's a mathematical inevitability.
    `,
    date: '2026-03-15',
    category: 'Process',
    image: '/journal/building-silence.jpg',
    readTime: '4 min read',
  },
  {
    id: 'the-cost-of-comfort',
    title: 'The Cost of Comfort',
    excerpt: 'Why seeking a frictionless life leads to fragility, and how to intentionally introduce productive struggle.',
    content: `
# The Cost of Comfort

Our entire modern economy is built on a single promise: we will make your life easier. Food is delivered in minutes, entertainment is endless and algorithmic, and manual labor has been largely automated out of our suburban lives. 

### The Atrophy of the Comfort Zone
While the elimination of hardship seems like a utopia, it comes at a steep physiological and psychological cost. When we remove all friction from our environment, our resilience atrophies. A minor inconvenience (a delayed flight, a slow internet connection) suddenly feels like a catastrophic crisis.

### Embracing Voluntary Hardship
To build an unbreakable mind and body, you must occasionally seek out productive struggle. 
- Lift heavy things.
- Take freezing cold showers.
- Fast for 24 hours.
- Learn a frustratingly difficult new skill.

When you consistently choose the difficult path, the unavoidable tragedies and stresses of normal life lose their power to break you. You become anti-fragile.
    `,
    date: '2026-03-18',
    category: 'Mindset',
    image: '/journal/quiet-hours.jpg',
    readTime: '5 min read',
  },
  {
    id: 'mastering-the-pivot',
    title: 'Mastering the Pivot',
    excerpt: 'Knowing when to double down and when to walk away is the hardest skill in business and life.',
    content: `
# Mastering the Pivot

There is a fine line between admirable persistence and foolish stubbornness. "Never give up" makes for a great motivational poster, but it's terrible practical advice. Sometimes, giving up is the smartest thing you can do.

### The Sunk Cost Fallacy
We are biologically wired to hate losing. If you have invested three years and $50,000 into a failing project, your brain will scream at you to keep going just to justify the prior investment. The money and time are gone. You cannot get them back. The only question that matters is whether you should invest *tomorrow's* time and money.

### Strategic Quitting
Quitting is not a sign of weakness; it is a strategic reallocation of resources. If the market is telling you "no," if the joy has faded, or if the math simply doesn't work, have the courage to pivot. 

The most successful people in the world are exceptional quitters. They quit the wrong things incredibly fast so they have the energy to double down on the right things.
    `,
    date: '2026-03-21',
    category: 'Perspectives',
    image: '/journal/building-silence.jpg',
    readTime: '6 min read',
  },
  {
    id: 'the-myth-of-balance',
    title: 'The Myth of Balance',
    excerpt: 'Why trying to divide your life equally across all categories will only result in mediocrity across the board.',
    content: `
# The Myth of Balance

"Work-life balance" is a modern corporate buzzword designed to sell productivity software and HR policies. But if you look closely at anyone who has achieved extreme mastery in any field, their lives are not "balanced" at all.

### The Seasonality of Effort
Balance assumes you must give exactly 20% of your energy to five different categories every single day. This guarantees you will never be exceptional in any of them. Achievement requires obsession. 

Instead of balancing days, balance *seasons*.
- Spend three months intensely focused on scaling your business, letting your social life temporarily slide.
- Spend the next month fiercely prioritizing your health and family, putting the business on maintenance mode.

### Obsession as a Feature
Don't let people shame you for being obsessed with your work or your art. Passion is rarely symmetrical. Lean into the imbalance when the inspiration strikes, and trust that you can course-correct later.
    `,
    date: '2026-03-25',
    category: 'Mindset',
    image: '/journal/quiet-hours.jpg',
    readTime: '4 min read',
  },
  {
    id: 'aesthetic-of-the-archive',
    title: 'The Aesthetic of the Archive',
    excerpt: 'Why the concept of "vintage" and archival dressing is dominating modern Gen Z street culture.',
    content: `
# The Aesthetic of the Archive

Walk down the street in Soho or Shibuya, and you won't see head-to-toe new designer drops. You will see 90s Carhartt workwear mixed with faded band tees and heavily worn luxury sneakers. 

### The Hunger for Authenticity
In an era of hyper-commercialized fast fashion where a garment can go from a TikTok trend to a landfill in three weeks, the "Archive" represents the ultimate rebellion. It is a search for authenticity. 

When you wear a perfectly distressed jacket from 1998, you aren't just wearing clothes; you are wearing history. It cannot be replicated by a fast-fashion factory. It has lived a life.

### Curation over Consumption
The archival mindset shifts the focus from mindless consumption to intentional curation. It's about hunting for that one perfect piece rather than buying ten mediocre ones. It is sustainable, it is deeply personal, and it is the defining aesthetic philosophy of the current generation.
    `,
    date: '2026-03-28',
    category: 'Style',
    image: '/journal/uniform-focus.jpg',
    readTime: '5 min read',
  }
];

export const seedCoupons: Coupon[] = [
  {
    id: 'welcome-10',
    code: 'WELCOME10',
    discount_type: 'percentage',
    discount_value: 10,
    is_active: true,
  },
  {
    id: 'early-access',
    code: 'LEGACY20',
    discount_type: 'percentage',
    discount_value: 20,
    min_order_amount: 10000,
    is_active: true,
  },
  {
    id: 'fixed-500',
    code: 'ARCHIVE500',
    discount_type: 'fixed',
    discount_value: 500,
    min_order_amount: 5000,
    is_active: true,
  },
];

export const featuredProducts = [
  products.find(p => p.id === 'essential-hoodie-charcoal'),
  products.find(p => p.id === 'resolve-jacket'),
  products.find(p => p.id === 'pursuit-cargo'),
  products.find(p => p.id === 'midnight-crewneck'),
].filter(Boolean) as Product[];
