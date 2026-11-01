import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { Category } from '../../types';
import { Plus, Trash2, Edit, BookOpen, Check } from 'lucide-react';

export const AdminCategoriesTab: React.FC = () => {
  const { categories, addCategory, updateCategory, deleteCategory, articles } = useAdmin();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [iconName, setIconName] = useState('BookOpen');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const autoSlug = (name: string) =>
      name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const badgeColor = 'bg-blue-50 text-blue-700 border-blue-200';

    if (editingId) {
      updateCategory(editingId, {
        name: name.trim(),
        slug: slug.trim() || autoSlug(name),
        description: description.trim(),
        iconName,
        badgeColor,
      });
      showToast('Category updated!');
    } else {
      addCategory({
        name: name.trim(),
        slug: slug.trim() || autoSlug(name),
        description: description.trim(),
        iconName,
        badgeColor,
        articleCount: articles.filter((a) => a.category === name).length,
      });
      showToast('New category created!');
    }

    setName('');
    setSlug('');
    setDescription('');
    setEditingId(null);
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setIconName(cat.iconName);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this category?')) {
      deleteCategory(id);
      showToast('Category deleted.', 'info');
      if (editingId === id) setEditingId(null);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8">
      {/* Category Form (5 cols) */}
      <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm font-heading">
          {editingId ? 'Edit Category' : 'Add New Category'}
        </h3>

        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Postgraduate Admissions"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) {
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
                }
              }}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              URL Slug
            </label>
            <input
              type="text"
              required
              placeholder="postgraduate-admissions"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Brief description of articles in this topic..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
              Icon Type
            </label>
            <select
              value={iconName}
              onChange={(e) => setIconName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="BookOpen">BookOpen (JAMB / Guides)</option>
              <option value="GraduationCap">GraduationCap (University)</option>
              <option value="CheckCircle2">CheckCircle2 (Verification)</option>
              <option value="Award">Award (Scholarships)</option>
              <option value="FileText">FileText (Past Questions)</option>
              <option value="Globe">Globe (Study Abroad)</option>
            </select>
          </div>

          <div className="flex gap-2 pt-2">
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setName('');
                  setSlug('');
                  setDescription('');
                }}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition-colors"
            >
              {editingId ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </div>

      {/* Category List (7 cols) */}
      <div className="lg:col-span-7 space-y-3">
        {categories.map((cat) => {
          const count = articles.filter(
            (a) => a.category === cat.name || a.categorySlug === cat.slug
          ).length;

          return (
            <div
              key={cat.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-start justify-between gap-4 text-xs"
            >
              <div>
                <h4 className="font-bold text-slate-900 text-sm font-heading">{cat.name}</h4>
                <p className="text-slate-500 mt-0.5">{cat.description}</p>
                <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2 font-mono">
                  <span>slug: {cat.slug}</span>
                  <span>•</span>
                  <span>{count} articles</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleEdit(cat)}
                  className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(cat.id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
