import { Article } from '../types';

// Curated Authentic Educational Source Imagery
import unilorinGateImg from '../assets/images/unilorin_campus_gate_1788599566051.jpg';
import unilorinSenateImg from '../assets/images/unilorin_senate_hall_1788599665402.jpg';
import jambCbtImg from '../assets/images/jamb_cbt_portal_1788599584284.jpg';
import nelfundImg from '../assets/images/nelfund_student_fund_1788599599844.jpg';
import waecExamImg from '../assets/images/waec_council_exam_1788599624932.jpg';
import scholarshipAwardImg from '../assets/images/scholarship_award_fund_1788599644593.jpg';

export interface CuratedImage {
  id: string;
  title: string;
  description: string;
  url: string;
  category: string;
  institutionOrTopic: string;
  tags: string[];
}

export const EDITORIAL_GRAPHIC_URL = 'editorial://auto';

export const CURATED_EDUCATIONAL_IMAGES: CuratedImage[] = [
  {
    id: 'img-unilorin-gate',
    title: 'UNILORIN Main Campus Gate & Signpost',
    description: 'Official entrance ceremonial gate of the University of Ilorin (Better By Far) with landmark signage.',
    url: unilorinGateImg,
    category: 'Post-UTME & Admissions',
    institutionOrTopic: 'UNILORIN',
    tags: ['unilorin', 'ilorin', 'gate', 'campus', 'better by far', 'university of ilorin', 'resumption', '100l', 'screening'],
  },
  {
    id: 'img-unilorin-senate',
    title: 'UNILORIN Senate Building & Administrative Complex',
    description: 'The iconic University of Ilorin Senate and central admissions administrative headquarters.',
    url: unilorinSenateImg,
    category: 'Post-UTME & Admissions',
    institutionOrTopic: 'UNILORIN',
    tags: ['unilorin', 'senate', 'portal', 'administration', 'cut off', 'aggregate', 'admission list', 'merit'],
  },
  {
    id: 'img-jamb-cbt',
    title: 'JAMB Official CBT & Central Admissions Processing System (CAPS)',
    description: 'Official Joint Admissions and Matriculation Board (JAMB) educational emblem and CBT screening portal.',
    url: jambCbtImg,
    category: 'JAMB CAPS & O\'Level',
    institutionOrTopic: 'JAMB',
    tags: ['jamb', 'caps', 'utme', 'cbt', 'olevel', 'upload', 'efacility', 'matriculation', 'results', 'transfer'],
  },
  {
    id: 'img-nelfund-fund',
    title: 'NELFUND — Nigerian Education Loan Fund & Upkeep Disbursement',
    description: 'Official Nigerian Education Loan Fund student support, monthly living upkeep stipend, and federal loan verification.',
    url: nelfundImg,
    category: 'Scholarships & Grants',
    institutionOrTopic: 'NELFUND',
    tags: ['nelfund', 'nans', 'upkeep', 'stipend', 'allowance', 'student loan', 'federal loan', 'disbursement', 'grant'],
  },
  {
    id: 'img-waec-exam',
    title: 'WAEC / WASSCE & NECO Examination Council',
    description: 'West African Examinations Council (WAEC) and NECO examination hall, question papers, and SSCE certificate verification.',
    url: waecExamImg,
    category: 'WAEC & NECO Guides',
    institutionOrTopic: 'WAEC & NECO',
    tags: ['waec', 'wassce', 'neco', 'nabteb', 'ssce', 'gce', 'exam', 'results', 'grades', 'sitting'],
  },
  {
    id: 'img-scholarship-award',
    title: 'Tertiary Scholarship Award & Educational Grant Ceremony',
    description: 'Prestigious undergraduate scholarship award, corporate bursary fund, and academic excellence honor.',
    url: scholarshipAwardImg,
    category: 'Scholarships & Grants',
    institutionOrTopic: 'Scholarships',
    tags: ['scholarship', 'grant', 'award', 'bursary', 'nnpc', 'chevron', 'mtn', 'total', 'funding', 'tuition'],
  },
];

/**
 * Intelligently analyzes post content, title, tags, and category
 * to return the most relevant images with a relevance score.
 */
export const suggestImagesForPost = (
  title: string = '',
  content: string = '',
  category: string = ''
): CuratedImage[] => {
  const queryText = `${title} ${content.slice(0, 500)} ${category}`.toLowerCase();

  const scoredImages = CURATED_EDUCATIONAL_IMAGES.map((item) => {
    let score = 0;
    // Check direct institution/topic match
    if (queryText.includes(item.institutionOrTopic.toLowerCase())) {
      score += 10;
    }
    // Check tags match
    for (const tag of item.tags) {
      if (queryText.includes(tag)) {
        score += 3;
      }
    }
    // Check category match
    if (category && item.category.toLowerCase().includes(category.toLowerCase())) {
      score += 2;
    }
    return { item, score };
  });

  // Sort descending by score
  scoredImages.sort((a, b) => b.score - a.score);

  return scoredImages.map((s) => s.item);
};

/**
 * Searches the curated images library by keyword.
 */
export const searchCuratedImages = (searchTerm: string): CuratedImage[] => {
  if (!searchTerm.trim()) {
    return CURATED_EDUCATIONAL_IMAGES;
  }
  const term = searchTerm.toLowerCase().trim();
  return CURATED_EDUCATIONAL_IMAGES.filter((img) => {
    return (
      img.title.toLowerCase().includes(term) ||
      img.description.toLowerCase().includes(term) ||
      img.institutionOrTopic.toLowerCase().includes(term) ||
      img.category.toLowerCase().includes(term) ||
      img.tags.some((t) => t.includes(term))
    );
  });
};

// Cache for instant O(1) lookups
const articleImageCache = new Map<string, string>();

/**
 * Returns a strictly relevant image for an article.
 * Guarantees that:
 * 1. Admin-uploaded or approved images ALWAYS take top priority.
 * 2. Fake AI-generated photographs are never generated or injected.
 * 3. If no authentic photograph exists, returns an editorial graphic token.
 */
export const getRelevantArticleImage = (article: Partial<Article>): string => {
  const cacheKey = article.id || article.slug || '';

  // 1. If the article has an admin-uploaded/approved image or URL, use it strictly.
  if (article.coverImage && article.coverImage.trim()) {
    const img = article.coverImage.trim();
    // Detect legacy generic unsplash photos that were randomly assigned
    const isLegacyRandomPhoto =
      img.includes('photo-1523240795612') || // Old generic student group
      img.includes('photo-1434030216411') || // Old generic pen
      img.includes('photo-1541339907198') || // Old generic foreign campus
      img.includes('photo-1456513080510') || // Old generic books
      img.includes('photo-1523050854058'); // Old generic graduation cap

    if (!isLegacyRandomPhoto) {
      if (cacheKey) articleImageCache.set(cacheKey, img);
      return img;
    }
  }

  if (cacheKey && articleImageCache.has(cacheKey)) {
    return articleImageCache.get(cacheKey)!;
  }

  // 2. Otherwise, check if it matches an authentic approved institutional visual
  const text = `${article.title || ''} ${article.excerpt || ''} ${article.category || ''}`.toLowerCase();

  let resolved = EDITORIAL_GRAPHIC_URL;

  if (text.includes('unilorin') || text.includes('ilorin') || text.includes('better by far')) {
    if (text.includes('senate') || text.includes('portal') || text.includes('closing') || text.includes('editing')) {
      resolved = unilorinSenateImg;
    } else {
      resolved = unilorinGateImg;
    }
  } else if (text.includes('jamb') || text.includes('caps') || text.includes('cbt') || text.includes('utme')) {
    resolved = jambCbtImg;
  } else if (text.includes('nelfund') || text.includes('nans') || text.includes('upkeep') || text.includes('loan')) {
    resolved = nelfundImg;
  } else if (text.includes('waec') || text.includes('neco') || text.includes('wassce') || text.includes('ssce')) {
    resolved = waecExamImg;
  } else if (text.includes('scholarship') || text.includes('grant') || text.includes('bursary')) {
    resolved = scholarshipAwardImg;
  } else if (article.category === 'Scholarships & Grants' || article.categorySlug === 'scholarships') {
    resolved = scholarshipAwardImg;
  } else if (article.category === 'JAMB CAPS & O\'Level' || article.categorySlug === 'jamb-caps') {
    resolved = jambCbtImg;
  } else if (article.category === 'WAEC & NECO Guides' || article.categorySlug === 'waec-neco') {
    resolved = waecExamImg;
  } else {
    // Clean editorial graphic fallback
    resolved = EDITORIAL_GRAPHIC_URL;
  }

  if (cacheKey) {
    articleImageCache.set(cacheKey, resolved);
  }
  return resolved;
};
