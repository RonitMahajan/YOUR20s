import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title?: string;
    description?: string;
    image?: string;
    url?: string;
    type?: 'website' | 'article';
    keywords?: string[];
}

export const SEO = ({
    title = 'your20s | For the Ones Building in Silence',
    description = 'Premium editorial fashion for Gen Z. Late nights, quiet ambition, and clothes that move with you. Shop the collection.',
    image = 'https://your20s.in/favicon.png',
    url = 'https://your20s.in',
    type = 'website',
    keywords = ['your20s', 'Gen Z fashion', 'editorial streetwear', 'premium hoodies', 'minimal clothing'],
}: SEOProps) => {
    return (
        <Helmet>
            <title>{title}</title>
            <meta name="description" content={description} />
            {keywords.length > 0 && <meta name="keywords" content={keywords.join(', ')} />}

            <meta property="og:type" content={type} />
            <meta property="og:url" content={url} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            {image && <meta property="og:image" content={image} />}

            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:url" content={url} />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            {image && <meta name="twitter:image" content={image} />}

            <link rel="canonical" href={url} />
        </Helmet>
    );
};
