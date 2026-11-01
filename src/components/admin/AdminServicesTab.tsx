import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { useToast } from '../../context/ToastContext';
import { EducationalService } from '../../types';
import { 
  ShoppingBag, 
  Plus, 
  Edit2, 
  Trash2, 
  Sparkles, 
  Check, 
  X, 
  Save, 
  Tag, 
  Clock, 
  DollarSign, 
  ShieldCheck 
} from 'lucide-react';

export const AdminServicesTab: React.FC = () => {
  const { services, addService, updateService, deleteService } = useAdmin();
  const { showToast } = useToast();

  const [editingService, setEditingService] = useState<EducationalService | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [price, setPrice] = useState('3500');
  const [formattedPrice, setFormattedPrice] = useState('₦3,500');
  const [turnaround, setTurnaround] = useState('1 - 2 Hours');
  const [tag, setTag] = useState('');
  const [popular, setPopular] = useState(false);
  const [featuresText, setFeaturesText] = useState('Official JAMB Portal verification\nPDF Slip Confirmation\nImmediate Status Refresh');
  const [iconName, setIconName] = useState('ShieldCheck');

  const handleOpenAdd = () => {
    setEditingService(null);
    setTitle('');
    setShortDesc('');
    setPrice('3500');
    setFormattedPrice('₦3,500');
    setTurnaround('1 - 2 Hours');
    setTag('Fast Track');
    setPopular(false);
    setFeaturesText('Official Verification\nDirect Support\nInstant Delivery');
    setIconName('ShieldCheck');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (service: EducationalService) => {
    setEditingService(service);
    setTitle(service.title);
    setShortDesc(service.shortDesc);
    setPrice(String(service.price));
    setFormattedPrice(service.formattedPrice);
    setTurnaround(service.turnaround);
    setTag(service.tag || '');
    setPopular(!!service.popular);
    setFeaturesText(service.features.join('\n'));
    setIconName(service.iconName);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const featuresArray = featuresText
      .split('\n')
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    if (editingService) {
      updateService(editingService.id, {
        title,
        shortDesc,
        price: Number(price) || 0,
        formattedPrice,
        turnaround,
        tag: tag.trim() || undefined,
        popular,
        features: featuresArray,
        iconName,
      });
      showToast('Educational service updated successfully.');
    } else {
      const generatedSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      addService({
        title,
        slug: generatedSlug || `service-${Date.now()}`,
        shortDesc,
        fullDesc: shortDesc,
        price: Number(price) || 0,
        formattedPrice,
        turnaround,
        tag: tag.trim() || undefined,
        popular,
        features: featuresArray,
        iconName,
      });
      showToast('New service published to services catalogue.');
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      deleteService(id);
      showToast('Service removed.');
    }
  };

  return (
    <div id="admin-services-manager" className="space-y-6">
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-900 font-black text-lg font-heading">
            <ShoppingBag className="w-5 h-5 text-blue-600" />
            <span>Academic Services &amp; Portal Desk Management</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Create, price, and manage official services (e.g. JAMB Change of Course, O&apos;Level Re-upload, Post-UTME Registrations).
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <div
            key={service.id}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between relative"
          >
            {service.tag && (
              <span className="absolute -top-2.5 right-6 bg-blue-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                {service.tag}
              </span>
            )}

            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                </div>
                {service.popular && (
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    ★ Featured / Popular
                  </span>
                )}
              </div>

              <h3 className="font-bold text-slate-900 text-base font-heading">
                {service.title}
              </h3>
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                {service.shortDesc}
              </p>

              <div className="mt-3 pt-3 border-t border-slate-100 flex items-baseline gap-2">
                <span className="text-lg font-black text-slate-900 font-heading">
                  {service.formattedPrice}
                </span>
                <span className="text-xs text-slate-400">/ {service.turnaround}</span>
              </div>

              <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                {service.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span className="truncate">{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                onClick={() => handleOpenEdit(service)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleDelete(service.id, service.title)}
                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                title="Delete Service"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ADD / EDIT SERVICE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 relative my-8">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h2 className="text-lg font-black text-slate-900 font-heading">
                {editingService ? 'Edit Academic Service' : 'Add New Academic Service'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure details, turnaround period, and pricing for this service.
              </p>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Service Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. JAMB Change of Institution & Course"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  placeholder="Official processing with instant CAPS update..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Formatted Price *</label>
                  <input
                    type="text"
                    required
                    value={formattedPrice}
                    onChange={(e) => setFormattedPrice(e.target.value)}
                    placeholder="e.g. ₦3,500"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Turnaround Time</label>
                  <input
                    type="text"
                    value={turnaround}
                    onChange={(e) => setTurnaround(e.target.value)}
                    placeholder="e.g. 1 - 2 Hours"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tag / Badge (Optional)</label>
                  <input
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="e.g. Most Urgent, 100% Solved"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Icon Category</label>
                  <select
                    value={iconName}
                    onChange={(e) => setIconName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="RefreshCw">Refresh / Portal Change</option>
                    <option value="UploadCloud">Upload / CAPS Verification</option>
                    <option value="CheckSquare">Registration / Post-UTME</option>
                    <option value="FileText">Past Questions / PDF</option>
                    <option value="PhoneCall">Direct Phone Consultation</option>
                    <option value="ShieldCheck">General Verified Service</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Features Included (One per line)
                </label>
                <textarea
                  rows={3}
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  placeholder="Official verification&#10;Fast turnaround&#10;PDF proof"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="popular-service-check"
                  checked={popular}
                  onChange={(e) => setPopular(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                />
                <label htmlFor="popular-service-check" className="font-semibold text-slate-700">
                  Highlight as Popular / Recommended Service
                </label>
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingService ? 'Update Service' : 'Publish Service'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
