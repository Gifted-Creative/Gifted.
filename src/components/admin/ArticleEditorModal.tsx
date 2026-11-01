import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { Article } from '../../types';
import { 
  X, 
  Save, 
  Sparkles, 
  Image as ImageIcon, 
  Tag, 
  BookOpen, 
  User, 
  Clock, 
  Flame, 
  FileText,
  Upload,
  CheckCircle2,
  Search,
  RefreshCw,
  Trash2,
  ShieldCheck,
  Check,
  Link as LinkIcon,
  Eye,
  Layers,
  Palette,
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote
} from 'lucide-react';
import { EditorialArticleImage } from '../common/EditorialArticleImage';
import { ArticleContentRenderer } from '../common/ArticleContentRenderer';
import { stripMarkdown } from '../../lib/editorialContent';
import { 
  getRelevantArticleImage, 
  suggestImagesForPost, 
  searchCuratedImages, 
  CURATED_EDUCATIONAL_IMAGES, 
  CuratedImage 
} from '../../lib/relevantImages';

interface ArticleEditorModalProps {
  article: Article | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ArticleEditorModal: React.FC<ArticleEditorModalProps> = ({
  article,
  isOpen,
  onClose,
}) => {
  const { categories, addArticle, updateArticle } = useAdmin();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [readTimeMinutes, setReadTimeMinutes] = useState(5);
  const [authorName, setAuthorName] = useState('Obanifemi Gifted');
  const [authorRole, setAuthorRole] = useState('Lead Admissions Strategist');
  const [authorAvatar, setAuthorAvatar] = useState(
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
  );
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [contentTab, setContentTab] = useState<'write' | 'preview'>('write');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [allowComments, setAllowComments] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [breaking, setBreaking] = useState(false);

  const handleInsertFormat = (prefix: string, suffix: string = '', defaultText: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = content.substring(start, end);
    const textToInsert = selected || defaultText;

    const before = content.substring(0, start);
    const after = content.substring(end);
    const newContent = `${before}${prefix}${textToInsert}${suffix}${after}`;

    setContent(newContent);

    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + prefix.length + textToInsert.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 50);
  };

  // Advanced Image Management States
  const [imageSourceTab, setImageSourceTab] = useState<'upload' | 'url' | 'approved' | 'editorial'>('upload');
  const [previewVariant, setPreviewVariant] = useState<'breaking' | 'standard'>('breaking');
  const [focalPosition, setFocalPosition] = useState<'center' | 'top' | 'bottom'>('center');
  const [fitMode, setFitMode] = useState<'auto' | 'cover' | 'contain'>('auto');
  const [searchLibraryQuery, setSearchLibraryQuery] = useState('');
  const [imageSourceLabel, setImageSourceLabel] = useState<string>('Original Real Image');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dynamic Relevant Image Suggestions based on title, content, category, or search query
  const suggestedImages = useMemo(() => {
    if (searchLibraryQuery.trim()) {
      return searchCuratedImages(searchLibraryQuery);
    }
    return suggestImagesForPost(title, content, category);
  }, [title, content, category, searchLibraryQuery]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WEBP).', 'error');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      showToast('Image size should be less than 8MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setCoverImage(dataUrl);
        setImageSourceLabel('Admin Uploaded (Priority)');
        showToast('Image uploaded successfully! Admin-approved image takes priority.', 'success');
      }
    };
    reader.onerror = () => {
      showToast('Failed to read image file.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSuggestedImage = (item: CuratedImage) => {
    setCoverImage(item.url);
    setImageSourceLabel(`Curated: ${item.institutionOrTopic}`);
    showToast(`Approved "${item.title}" for this post!`, 'success');
  };

  const handleResetImage = () => {
    const fallback = getRelevantArticleImage({ title, excerpt, category });
    setCoverImage(fallback);
    setImageSourceLabel('Auto-Relevant (Fallback)');
    showToast('Reset to authentic category/topic-relevant image.');
  };

  useEffect(() => {
    if (article) {
      setTitle(article.title);
      setSlug(article.slug);
      setExcerpt(article.excerpt);
      setCategory(article.category);
      const initialImg = getRelevantArticleImage(article);
      setCoverImage(article.coverImage || initialImg);
      setImageSourceLabel(article.coverImage ? 'Admin Approved' : 'Auto-Relevant');
      setReadTimeMinutes(article.readTimeMinutes);
      setAuthorName(article.author.name);
      setAuthorRole(article.author.role);
      setAuthorAvatar(article.author.avatar);
      setTagsInput(article.tags.join(', '));
      setContent(article.content);
      setAllowComments(article.allowComments ?? true);
      setFeatured(!!article.featured);
      setBreaking(!!article.breaking);
      setFocalPosition(article.focalPosition || 'center');
      setFitMode(article.fitMode || 'auto');
    } else {
      // Default new article with authentic relevant cover image
      setTitle('');
      setSlug('');
      setExcerpt('');
      setFocalPosition('center');
      setFitMode('auto');
      const defaultCategory = categories[0]?.name || 'Post-UTME & Admissions';
      setCategory(defaultCategory);
      const defaultImg = getRelevantArticleImage({ title: 'Admissions Guide', category: defaultCategory });
      setCoverImage(defaultImg);
      setImageSourceLabel('Auto-Relevant');
      setReadTimeMinutes(6);
      setAuthorName('Obanifemi Gifted');
      setAuthorRole('Lead Admissions Strategist');
      setAuthorAvatar('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80');
      setTagsInput('Admissions, JAMB 2026, UNILORIN');
      setContent(`## Overview & Key Requirements
Enter the comprehensive educational guide here. Body paragraphs are rendered in clean, normal-weight readable typography with proper spacing.

## Important Screening Advice
Make sure your O'Level grades are properly uploaded to your JAMB CAPS profile before the deadline.

- Assemble all mandatory original screening documents
- Monitor your CAPS admission status regularly
- Complete biometric clearance before the stated deadline

> 💡 **Official Notice:** Students requiring screening guidance can contact the Gifted admissions desk on WhatsApp.`);
      setAllowComments(true);
      setFeatured(false);
      setBreaking(false);
    }
  }, [article, categories, isOpen]);

  if (!isOpen) return null;

  const autoGenerateSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    if (!article) {
      setSlug(autoGenerateSlug(val));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      showToast('Title and content are required.', 'error');
      return;
    }

    const matchedCategory = categories.find((c) => c.name === category);
    const categorySlug = matchedCategory?.slug || autoGenerateSlug(category);

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const authorData = {
      name: authorName,
      role: authorRole,
      avatar: authorAvatar,
    };

    const cleanTitle = stripMarkdown(title).trim();
    let cleanExcerpt = stripMarkdown(excerpt).trim();
    if (!cleanExcerpt) {
      const plainBody = stripMarkdown(content);
      cleanExcerpt = plainBody.length > 160 ? `${plainBody.slice(0, 160)}...` : plainBody;
    }
    if (!cleanExcerpt) {
      cleanExcerpt = cleanTitle;
    }

    const finalCoverImage = coverImage.trim() || getRelevantArticleImage({ title: cleanTitle, excerpt: cleanExcerpt, category });

    if (article) {
      updateArticle(article.id, {
        title: cleanTitle,
        slug: slug.trim() || autoGenerateSlug(cleanTitle),
        excerpt: cleanExcerpt,
        category,
        categorySlug,
        coverImage: finalCoverImage,
        readTimeMinutes: Number(readTimeMinutes) || 5,
        featured,
        breaking,
        tags,
        allowComments,
        author: authorData,
        content: content.trim(),
        focalPosition,
        fitMode,
      });
      showToast('Article updated successfully!');
    } else {
      addArticle({
        title: cleanTitle,
        slug: slug.trim() || autoGenerateSlug(cleanTitle),
        excerpt: cleanExcerpt,
        category,
        categorySlug,
        coverImage: finalCoverImage,
        publishedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        readTimeMinutes: Number(readTimeMinutes) || 5,
        featured,
        breaking,
        tags,
        allowComments,
        author: authorData,
        content: content.trim(),
        focalPosition,
        fitMode,
      });
      showToast('New article published successfully!');
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-4xl border border-slate-200 shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-base font-heading">
              {article ? 'Edit Educational Article' : 'Publish New Guide'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-6 text-xs sm:text-sm">
          {/* Row 1: Title & Slug */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Article Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. UNILORIN 2026/2027 Post-UTME Screening Cut-Off & Aggregate Guide"
                value={title}
                onChange={handleTitleChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                URL Slug
              </label>
              <input
                type="text"
                required
                placeholder="unilorin-2026-post-utme-cutoff-guide"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-700 font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Row 2: Category, Read Time & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Read Time (Minutes)
              </label>
              <input
                type="number"
                min={1}
                max={60}
                value={readTimeMinutes}
                onChange={(e) => setReadTimeMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Student Comments
              </label>
              <select
                value={allowComments ? 'enabled' : 'disabled'}
                onChange={(e) => setAllowComments(e.target.value === 'enabled')}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
              >
                <option value="enabled">Allow Comments</option>
                <option value="disabled">Disable Comments</option>
              </select>
            </div>
          </div>

          {/* Row 3: Authentic Editorial Image Management System & Live Preview */}
          <div className="space-y-4 p-5 rounded-3xl bg-slate-50 border border-slate-200 shadow-xs">
            {/* Hidden native file input for Upload Image */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />

            {/* Header: Title and Active Badge */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-blue-600" />
                  <label className="text-xs font-black text-slate-900 uppercase tracking-wider font-heading">
                    IMAGE SOURCE &amp; EDITORIAL BRANDING
                  </label>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Only authentic photographs or official branded graphics. No AI-generated people or fake campuses.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200 shadow-2xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                  <span>{imageSourceLabel}</span>
                </span>
              </div>
            </div>

            {/* IMAGE SOURCE 4 Clear Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {/* Tab 1: Upload Original Image */}
              <button
                type="button"
                onClick={() => {
                  setImageSourceTab('upload');
                  fileInputRef.current?.click();
                }}
                className={`p-3 rounded-2xl border text-xs font-bold transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer touch-manipulation ${
                  imageSourceTab === 'upload'
                    ? 'bg-blue-600 text-white border-blue-700 shadow-md shadow-blue-600/20'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>Upload Original Image</span>
              </button>

              {/* Tab 2: Add Image URL */}
              <button
                type="button"
                onClick={() => setImageSourceTab('url')}
                className={`p-3 rounded-2xl border text-xs font-bold transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer touch-manipulation ${
                  imageSourceTab === 'url'
                    ? 'bg-blue-600 text-white border-blue-700 shadow-md shadow-blue-600/20'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <LinkIcon className="w-4 h-4" />
                <span>Add Image URL</span>
              </button>

              {/* Tab 3: Use Existing Approved Image */}
              <button
                type="button"
                onClick={() => setImageSourceTab('approved')}
                className={`p-3 rounded-2xl border text-xs font-bold transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer touch-manipulation ${
                  imageSourceTab === 'approved'
                    ? 'bg-blue-600 text-white border-blue-700 shadow-md shadow-blue-600/20'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Use Existing Approved Image</span>
              </button>

              {/* Tab 4: Branded Editorial Graphic */}
              <button
                type="button"
                onClick={() => {
                  setImageSourceTab('editorial');
                  setCoverImage('');
                  setImageSourceLabel('Branded Editorial Graphic');
                  showToast('Set to Official Branded Editorial Graphic (No photo needed).', 'info');
                }}
                className={`p-3 rounded-2xl border text-xs font-bold transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer touch-manipulation ${
                  imageSourceTab === 'editorial'
                    ? 'bg-indigo-600 text-white border-indigo-700 shadow-md shadow-indigo-600/20'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <Palette className="w-4 h-4" />
                <span>Branded Editorial Graphic</span>
              </button>
            </div>

            {/* TAB CONTENT PANELS */}
            {/* 1. Upload Panel */}
            {imageSourceTab === 'upload' && (
              <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-blue-300 hover:border-blue-500 rounded-2xl p-6 text-center cursor-pointer transition-all bg-blue-50/40 hover:bg-blue-50/70"
                >
                  <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2 animate-bounce" />
                  <p className="text-xs sm:text-sm font-bold text-slate-800">
                    Click here to select an authentic original photograph
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Supports high-resolution PNG, JPG, or WEBP (Max 8MB). Uploaded image always takes priority.
                  </p>
                </div>
              </div>
            )}

            {/* 2. URL Panel */}
            {imageSourceTab === 'url' && (
              <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  Enter Direct Image URL:
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://example.com/verified-photo.jpg"
                    value={coverImage}
                    onChange={(e) => {
                      setCoverImage(e.target.value);
                      setImageSourceLabel('Custom URL');
                    }}
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!coverImage.trim()) {
                        showToast('Please enter an image URL first.', 'error');
                        return;
                      }
                      setImageSourceLabel('Verified Image URL');
                      showToast('Image URL applied to live preview!');
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl"
                  >
                    Apply URL
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Paste direct link to official university gate, senate building, or institutional logo.
                </p>
              </div>
            )}

            {/* 3. Existing Approved Image Panel */}
            {imageSourceTab === 'approved' && (
              <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-bold text-slate-900">
                      Approved Authentic Nigerian Educational Imagery ({suggestedImages.length})
                    </span>
                  </div>

                  <div className="relative w-full sm:w-60">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Filter UNILORIN, JAMB, NELFUND..."
                      value={searchLibraryQuery}
                      onChange={(e) => setSearchLibraryQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-60 overflow-y-auto pr-1">
                  {suggestedImages.map((item) => {
                    const isCurrent = coverImage === item.url;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelectSuggestedImage(item)}
                        className={`group relative p-2.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isCurrent
                            ? 'bg-blue-50/80 border-blue-600 ring-2 ring-blue-500/30 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-xs'
                        }`}
                      >
                        <div className="relative w-full h-24 rounded-xl overflow-hidden bg-slate-900 mb-2">
                          <img
                            src={item.url}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-slate-950/80 text-white text-[9px] font-black uppercase tracking-wider backdrop-blur-xs">
                            {item.institutionOrTopic}
                          </span>
                          {isCurrent && (
                            <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-bold flex items-center gap-1 shadow-sm">
                              <Check className="w-3 h-3" />
                              <span>Selected</span>
                            </span>
                          )}
                        </div>

                        <div>
                          <h4 className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-blue-600">
                            {item.title}
                          </h4>
                          <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                            {item.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectSuggestedImage(item);
                          }}
                          className={`mt-2 w-full py-1.5 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 ${
                            isCurrent
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700'
                          }`}
                        >
                          {isCurrent ? <CheckCircle2 className="w-3.5 h-3.5" /> : null}
                          <span>{isCurrent ? 'Approved for Post' : 'Select Approved Image'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. Branded Editorial Graphic Panel */}
            {imageSourceTab === 'editorial' && (
              <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Branded Educational Newsroom Graphic Mode Active</span>
                </div>
                <p className="text-xs text-indigo-800 leading-relaxed">
                  When an authentic photograph is unavailable, Gifted automatically generates an official vector editorial graphic featuring the authentic institutional seal (UNILORIN, JAMB, NELFUND, WAEC, or Scholarships), official release typography, and Gifted verified watermark. No fake AI photos are ever used.
                </p>
              </div>
            )}

            {/* LIVE PREVIEW OF FINAL BRANDED EDITORIAL IMAGE */}
            <div className="pt-3 border-t border-slate-200 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-black text-slate-900 uppercase tracking-wider font-heading">
                    Live Editorial Image Preview (What Readers Will See)
                  </span>
                </div>

                {/* Preview Variant Switcher */}
                <div className="flex items-center gap-1 bg-slate-200/90 p-0.5 rounded-xl text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPreviewVariant('breaking')}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      previewVariant === 'breaking'
                        ? 'bg-white text-red-600 shadow-2xs font-extrabold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Breaking Spotlight
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewVariant('standard')}
                    className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                      previewVariant === 'standard'
                        ? 'bg-white text-blue-600 shadow-2xs font-extrabold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Updates Card
                  </button>
                </div>
              </div>

              {/* Exact Live Editorial Output Rendering */}
              <div className="rounded-2xl overflow-hidden border border-slate-300 bg-slate-950 shadow-xl aspect-[16/10] sm:aspect-[16/9] max-h-[250px] relative">
                <EditorialArticleImage
                  article={{
                    title: title || 'Educational Screening Update Title',
                    category,
                    breaking,
                    coverImage,
                    tags: tagsInput.split(',').map((t) => t.trim()),
                    isVerified: true,
                    focalPosition,
                    fitMode,
                  }}
                  variant={previewVariant}
                  className="w-full h-full"
                />
              </div>

              {/* Image Framing & Focal Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="text-[11px] font-bold text-slate-700 block mb-1">
                    Image Framing:
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {(['auto', 'cover', 'contain'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setFitMode(mode)}
                        className={`py-1 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                          fitMode === mode
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {mode === 'auto' ? 'Auto Fit' : mode === 'cover' ? 'Hero Fill' : 'Full Flyer'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-700 block mb-1">
                    Focal Alignment:
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {(['top', 'center', 'bottom'] as const).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => setFocalPosition(pos)}
                        className={`py-1 px-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                          focalPosition === pos
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {pos === 'top' ? 'Top' : pos === 'center' ? 'Center' : 'Bottom'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>✓ Atmospheric blurred background + foreground authentic crop + official Gifted branding</span>
                <button
                  type="button"
                  onClick={handleResetImage}
                  className="text-blue-600 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Auto-detect by topic</span>
                </button>
              </div>
            </div>

            {/* Short Excerpt (SEO Summary) */}
            <div className="pt-2 border-t border-slate-200/60">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Short Excerpt (SEO Summary)
              </label>
              <textarea
                rows={2}
                placeholder="Brief summary appearing on article preview cards..."
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
              />
            </div>
          </div>

          {/* Row 4: Author and Tags */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Author Name
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Tags (Comma-separated)
              </label>
              <input
                type="text"
                placeholder="UNILORIN, Post-UTME, Cutoff, JAMB"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Row 5: Flags (Featured & Breaking) */}
          <div className="flex items-center gap-6 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-800">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
              <span>Highlight as Featured Article</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer font-bold text-rose-800">
              <input
                type="checkbox"
                checked={breaking}
                onChange={(e) => setBreaking(e.target.checked)}
                className="rounded text-rose-600 focus:ring-rose-500 w-4 h-4"
              />
              <span>Flash in Breaking News Banner</span>
            </label>
          </div>

          {/* Row 6: Rich Editorial Content (Markdown & HTML with Live Preview) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Article Body Content *
                </label>
                <span className="text-[11px] text-slate-400">
                  Markdown & HTML supported. Standard body paragraphs are automatically rendered in regular/normal readable font weight.
                </span>
              </div>

              {/* Write vs Preview Tab Switcher */}
              <div className="flex items-center gap-1 bg-slate-200/90 p-0.5 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setContentTab('write')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    contentTab === 'write'
                      ? 'bg-white text-blue-600 shadow-2xs font-extrabold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Write / Edit
                </button>
                <button
                  type="button"
                  onClick={() => setContentTab('preview')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    contentTab === 'preview'
                      ? 'bg-white text-emerald-600 shadow-2xs font-extrabold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Student Reader Preview</span>
                </button>
              </div>
            </div>

            {/* Quick Formatting Toolbar (Available in Write Mode) */}
            {contentTab === 'write' && (
              <div className="flex flex-wrap items-center gap-1.5 p-2 bg-slate-100 border border-slate-200 rounded-xl text-xs">
                <button
                  type="button"
                  onClick={() => handleInsertFormat('**', '**', 'bold text')}
                  className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-800 rounded-lg border border-slate-200 font-bold flex items-center gap-1 shadow-2xs hover:text-blue-600 transition-colors"
                  title="Bold (**text**)"
                >
                  <Bold className="w-3.5 h-3.5" />
                  <span>Bold</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleInsertFormat('*', '*', 'italic text')}
                  className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-800 rounded-lg border border-slate-200 font-semibold italic flex items-center gap-1 shadow-2xs hover:text-blue-600 transition-colors"
                  title="Italic (*text*)"
                >
                  <Italic className="w-3.5 h-3.5" />
                  <span>Italic</span>
                </button>

                <div className="h-4 w-px bg-slate-300 mx-1" />

                <button
                  type="button"
                  onClick={() => handleInsertFormat('## ', '\n', 'Section Heading')}
                  className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-800 rounded-lg border border-slate-200 font-bold flex items-center gap-1 shadow-2xs hover:text-blue-600 transition-colors"
                  title="Heading 2 (## Title)"
                >
                  <Heading2 className="w-3.5 h-3.5" />
                  <span>H2</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleInsertFormat('### ', '\n', 'Subheading')}
                  className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-800 rounded-lg border border-slate-200 font-bold flex items-center gap-1 shadow-2xs hover:text-blue-600 transition-colors"
                  title="Heading 3 (### Subtitle)"
                >
                  <Heading3 className="w-3.5 h-3.5" />
                  <span>H3</span>
                </button>

                <div className="h-4 w-px bg-slate-300 mx-1" />

                <button
                  type="button"
                  onClick={() => handleInsertFormat('- ', '\n', 'Bullet point item')}
                  className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-800 rounded-lg border border-slate-200 font-semibold flex items-center gap-1 shadow-2xs hover:text-blue-600 transition-colors"
                  title="Bullet List (- item)"
                >
                  <List className="w-3.5 h-3.5" />
                  <span>Bullet List</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleInsertFormat('1. ', '\n', 'Numbered step item')}
                  className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-800 rounded-lg border border-slate-200 font-semibold flex items-center gap-1 shadow-2xs hover:text-blue-600 transition-colors"
                  title="Numbered List (1. item)"
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                  <span>Numbered List</span>
                </button>

                <div className="h-4 w-px bg-slate-300 mx-1" />

                <button
                  type="button"
                  onClick={() => handleInsertFormat('> 💡 **Official Notice:** ', '\n', 'Important screening advisory for candidates...')}
                  className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg border border-amber-200 font-semibold flex items-center gap-1 shadow-2xs transition-colors"
                  title="Advisory Callout Box"
                >
                  <Quote className="w-3.5 h-3.5 text-amber-600" />
                  <span>Notice Box</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleInsertFormat('[', '](https://example.com)', 'Link Description')}
                  className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-800 rounded-lg border border-slate-200 font-semibold flex items-center gap-1 shadow-2xs hover:text-blue-600 transition-colors"
                  title="Link ([Text](url))"
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Link</span>
                </button>
              </div>
            )}

            {/* Editor Textarea vs Live Preview Display */}
            {contentTab === 'write' ? (
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  rows={13}
                  required
                  placeholder="## Section Heading&#10;Write regular paragraph text here. Asterisks like **important detail** become bold, while standard text stays in normal readable weight."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full p-4 font-mono text-xs sm:text-sm bg-slate-900 text-slate-100 rounded-2xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1 px-1">
                  <span>💡 Tip: Click &quot;Student Reader Preview&quot; above at any time to verify normal font weight and typography.</span>
                  <span>{content.length} characters</span>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 sm:p-7 min-h-[300px] max-h-[460px] overflow-y-auto">
                <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
                  <div className="mb-4 pb-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Student Reader View
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      ✓ Normal Readable Body Weight Verified
                    </span>
                  </div>

                  <ArticleContentRenderer content={content} />
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl font-bold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md transition-colors flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{article ? 'Update Article' : 'Publish Article'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
