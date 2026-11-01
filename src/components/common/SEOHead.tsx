import React, { useEffect } from 'react';

interface SEOHeadProps {
  title?: string;
  description?: string;
  category?: string;
  keywords?: string[];
  ogImage?: string;
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description = "Gifted Educational Consultants Blog - Nigeria's premier source for JAMB, Post-UTME, University Admissions, JAMB CAPS, Cut-Off marks, and verified Scholarships.",
  keywords = ['JAMB 2026', 'UNILORIN Post UTME', 'UNILAG admission', 'UI cut off', 'JAMB CAPS', 'Nigerian Scholarships', 'Past Questions'],
  ogImage = 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80',
}) => {
  const fullTitle = title
    ? `${title} | Gifted Educational Consultants`
    : 'Gifted Educational Consultants Blog | Admission Updates, JAMB & Scholarships';

  useEffect(() => {
    document.title = fullTitle;

    // Update meta tags
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords) {
      metaKeywords = document.createElement('meta');
      metaKeywords.setAttribute('name', 'keywords');
      document.head.appendChild(metaKeywords);
    }
    metaKeywords.setAttribute('content', keywords.join(', '));
  }, [fullTitle, description, keywords]);

  return null;
};
