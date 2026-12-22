'use client';

import React, { useState, useEffect } from 'react';

export default function AdminCatalogCMS() {
  const [activeTab, setActiveTab] = useState('products');
  const [catalogData, setCatalogData] = useState({
    products: [],
    services: [],
    brands: [],
    categories: []
  });
  const [loading, setLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('CREATE');
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchCatalog();
  }, []);

  const showNotification = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const fetchCatalog = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/catalog');
      const json = await res.json();
      if (json.success && json.data) {
        setCatalogData(json.data);
      }
    } catch (err) {
      console.error('Failed to load catalog data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setModalMode('CREATE');
    setEditingItem(null);
    if (activeTab === 'products') {
      setFormData({
        title: '',
        category: catalogData.categories[0]?.name || 'CCTV & Surveillance',
        brand: catalogData.brands[0]?.name || 'Hikvision',
        model: '',
        price: '₹',
        image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80',
        specsText: '8 MP Resolution\nFull Color Imaging\nIP67 Weatherproof',
        inStock: true
      });
    } else if (activeTab === 'services') {
      setFormData({
        title: '',
        category: 'New Enquiry',
        suggestedTypesText: 'Standard Installation\nSystem Diagnostics\nPreventive Maintenance',
        basePrice: 'Starting ₹1,999',
        warrantyPeriod: '1 Year On-Site Warranty',
        iconUrl: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80',
        active: true
      });
    } else if (activeTab === 'brands') {
      setFormData({
        name: '',
        category: 'CCTV & Surveillance',
        logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80',
        tier: 'Authorized Partner'
      });
    } else if (activeTab === 'categories') {
      setFormData({
        name: '',
        slug: '',
        description: '',
        image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80'
      });
    }
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setModalMode('EDIT');
    setEditingItem(item);
    if (activeTab === 'products') {
      setFormData({
        ...item,
        specsText: Array.isArray(item.specs) ? item.specs.join('\n') : item.specs || ''
      });
    } else if (activeTab === 'services') {
      setFormData({
        ...item,
        suggestedTypesText: Array.isArray(item.suggestedTypes)
          ? item.suggestedTypes.join('\n')
          : item.suggestedTypes || ''
      });
    } else {
      setFormData({ ...item });
    }
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm(`Are you sure you want to delete this item (${id})? It will be removed from the live website immediately.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/catalog?collection=${activeTab}&id=${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showNotification('Item successfully deleted.');
        fetchCatalog();
      } else {
        alert(data.message || 'Delete operation failed.');
      }
    } catch (err) {
      alert('Network error while deleting item.');
    }
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payloadItem = { ...formData };

      if (activeTab === 'products' && payloadItem.specsText !== undefined) {
        payloadItem.specs = payloadItem.specsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
        delete payloadItem.specsText;
      }

      if (activeTab === 'services' && payloadItem.suggestedTypesText !== undefined) {
        payloadItem.suggestedTypes = payloadItem.suggestedTypesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
        delete payloadItem.suggestedTypesText;
      }

      const method = modalMode === 'CREATE' ? 'POST' : 'PUT';
      const res = await fetch('/api/catalog', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          collection: activeTab,
          item: payloadItem
        })
      });

      const result = await res.json();
      if (res.ok && result.success) {
        showNotification(
          modalMode === 'CREATE'
            ? `New item added to ${activeTab} and live on website!`
            : 'Updated item details successfully!'
        );
        setModalOpen(false);
        fetchCatalog();
      } else {
        alert(result.message || 'Failed to save item.');
      }
    } catch (err) {
      alert('Error communicating with catalog server.');
    } finally {
      setSaving(false);
    }
  };

  const currentList = (catalogData[activeTab] || []).filter((item) => {
    const textToMatch = JSON.stringify(item).toLowerCase();
    return textToMatch.includes(searchFilter.toLowerCase());
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-400">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
          <span className="text-sm font-semibold">{toast}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-white">Dynamic Website CMS Console</h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Sync Active
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Add, update, or remove hardware products, service types, OEM brands, and categories. Changes propagate immediately to all public pages.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all active:scale-95"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          <span>Add New {activeTab.slice(0, -1).toUpperCase()}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
          {[
            { key: 'products', label: 'Hardware Products', count: catalogData.products.length },
            { key: 'services', label: 'Service Types', count: catalogData.services.length },
            { key: 'brands', label: 'OEM Brands', count: catalogData.brands.length },
            { key: 'categories', label: 'Categories', count: catalogData.categories.length }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key);
                setSearchFilter('');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder={`Search ${activeTab}...`}
            className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-slate-500">
          <svg className="animate-spin h-7 w-7 mx-auto text-blue-500 mb-2" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span className="text-xs">Loading live catalog items...</span>
        </div>
      ) : currentList.length === 0 ? (
        <div className="bg-slate-950/60 border border-dashed border-slate-800 rounded-xl p-10 text-center text-slate-400">
          <p className="text-sm font-semibold">No entries found matching your query in {activeTab}.</p>
          <button
            onClick={handleOpenCreate}
            className="mt-3 text-xs text-blue-400 font-bold hover:underline"
          >
            + Create First Entry
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeTab === 'products' &&
            currentList.map((prod) => (
              <div
                key={prod.id}
                className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div className="relative h-44 bg-slate-900 overflow-hidden">
                  <img
                    src={prod.image}
                    alt={prod.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <span className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-mono text-blue-400 border border-slate-700">
                    {prod.brand}
                  </span>
                  <span className="absolute top-2 right-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-bold">
                    {prod.price}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                      {prod.category}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1 line-clamp-1">{prod.title}</h4>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">Model: {prod.model || 'Standard'}</p>

                    {prod.specs && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {(Array.isArray(prod.specs) ? prod.specs : [prod.specs]).slice(0, 3).map((sp, i) => (
                          <span
                            key={i}
                            className="text-[10px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-300"
                          >
                            {sp}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-mono">{prod.id}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEdit(prod)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(prod.id)}
                        className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-xs font-semibold text-red-400 rounded border border-red-500/20"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

          {activeTab === 'services' &&
            currentList.map((srv) => (
              <div
                key={srv.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {srv.category}
                    </span>
                    <span className="text-xs font-bold text-emerald-400">{srv.basePrice}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{srv.title}</h4>
                  <p className="text-xs text-slate-400 mt-1">Warranty: {srv.warrantyPeriod}</p>

                  {srv.suggestedTypes && (
                    <div className="mt-3 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800/80">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Suggested Sub-Service Types:
                      </span>
                      <ul className="text-xs text-slate-300 list-disc list-inside space-y-0.5">
                        {(Array.isArray(srv.suggestedTypes) ? srv.suggestedTypes : [srv.suggestedTypes]).map(
                          (st, idx) => (
                            <li key={idx} className="truncate">
                              {st}
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 font-mono">{srv.id}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(srv)}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(srv.id)}
                      className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-xs font-semibold text-red-400 rounded border border-red-500/20"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}

          {activeTab === 'brands' &&
            currentList.map((br) => (
              <div
                key={br.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3 hover:border-slate-700 transition-all"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={br.logo}
                    alt={br.name}
                    className="w-12 h-12 rounded-lg object-cover border border-slate-800 bg-slate-900"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80';
                    }}
                  />
                  <div>
                    <h4 className="text-sm font-bold text-white">{br.name}</h4>
                    <span className="text-[10px] text-slate-400 block">{br.category}</span>
                    <span className="text-[10px] font-semibold text-blue-400">{br.tier}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenEdit(br)}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(br.id)}
                    className="px-2 py-1 bg-red-500/10 hover:bg-red-500/20 text-xs text-red-400 rounded"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}

          {activeTab === 'categories' &&
            currentList.map((cat) => (
              <div
                key={cat.id}
                className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden hover:border-slate-700 transition-all"
              >
                <div className="h-28 bg-slate-900 relative">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <span className="absolute bottom-2 left-2 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 border border-slate-800">
                    Slug: /{cat.slug}
                  </span>
                </div>
                <div className="p-3.5">
                  <h4 className="text-sm font-bold text-white">{cat.name}</h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{cat.description}</p>
                  <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-mono">{cat.id}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEdit(cat)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id)}
                        className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-xs text-red-400 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
              <div>
                <h3 className="text-base font-bold text-white">
                  {modalMode === 'CREATE' ? 'Add New' : 'Edit'} {activeTab.slice(0, -1).toUpperCase()}
                </h3>
                <p className="text-xs text-slate-400">Updates will reflect live across the public customer interface.</p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-5 space-y-4">
              {activeTab === 'products' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Product Title / Equipment Name</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g., Hikvision 4K AcuSense ColorVu Bullet IP Camera"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                      <select
                        value={formData.category || ''}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                      >
                        {catalogData.categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">OEM Brand</label>
                      <select
                        value={formData.brand || ''}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                      >
                        {catalogData.brands.map((b) => (
                          <option key={b.id} value={b.name}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Model / Part No.</label>
                      <input
                        type="text"
                        value={formData.model || ''}
                        onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                        placeholder="e.g., DS-2CD2087G2-LU"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Display Price / Quotation</label>
                      <input
                        type="text"
                        value={formData.price || ''}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        placeholder="e.g., ₹7,850 or Quote on Request"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Product Image CDN / Web URL</label>
                    <input
                      type="url"
                      required
                      value={formData.image || ''}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Technical Specs (1 item per line)
                    </label>
                    <textarea
                      rows="3"
                      value={formData.specsText || ''}
                      onChange={(e) => setFormData({ ...formData, specsText: e.target.value })}
                      placeholder="8 MP 4K Resolution&#10;24/7 Color Imaging&#10;IP67 Weatherproof"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-blue-500"
                    ></textarea>
                  </div>
                </>
              )}

              {activeTab === 'services' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Service Title</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g., CCTV Setup & AI Video Analytics"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Service Category</label>
                      <select
                        value={formData.category || 'New Enquiry'}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                      >
                        <option value="New Enquiry">New Enquiry</option>
                        <option value="Service with Warranty">Service with Warranty</option>
                        <option value="Service without Warranty">Service without Warranty</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Base Price / Inspection</label>
                      <input
                        type="text"
                        value={formData.basePrice || ''}
                        onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                        placeholder="e.g., Starting ₹3,499"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Warranty Period / Assurance</label>
                    <input
                      type="text"
                      value={formData.warrantyPeriod || ''}
                      onChange={(e) => setFormData({ ...formData, warrantyPeriod: e.target.value })}
                      placeholder="e.g., 1 Year On-Site Warranty"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Suggested Service Sub-Types (1 per line)
                    </label>
                    <textarea
                      rows="3"
                      value={formData.suggestedTypesText || ''}
                      onChange={(e) => setFormData({ ...formData, suggestedTypesText: e.target.value })}
                      placeholder="8-Channel 4K NVR Installation&#10;Perimeter AI Tripwire Setup&#10;PTZ Optical Zoom Camera Wiring"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-blue-500"
                    ></textarea>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Service Icon / Photo URL</label>
                    <input
                      type="url"
                      value={formData.iconUrl || ''}
                      onChange={(e) => setFormData({ ...formData, iconUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </>
              )}

              {activeTab === 'brands' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Brand / OEM Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Hikvision, Dahua, Honeywell"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Category Specialization</label>
                      <input
                        type="text"
                        value={formData.category || ''}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        placeholder="e.g., CCTV & Surveillance"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Partnership Tier</label>
                      <input
                        type="text"
                        value={formData.tier || ''}
                        onChange={(e) => setFormData({ ...formData, tier: e.target.value })}
                        placeholder="e.g., Authorized OEM Partner"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Logo / Banner URL</label>
                    <input
                      type="url"
                      required
                      value={formData.logo || ''}
                      onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                      placeholder="https://..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </>
              )}

              {activeTab === 'categories' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Category Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., CCTV & Surveillance"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">URL Slug</label>
                    <input
                      type="text"
                      required
                      value={formData.slug || ''}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="e.g., cctv"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Short Description</label>
                    <textarea
                      rows="2"
                      value={formData.description || ''}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="AI IP cameras, 4K NVRs, and thermal optical sensors"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-blue-500"
                    ></textarea>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Cover Image URL</label>
                    <input
                      type="url"
                      required
                      value={formData.image || ''}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-blue-500"
                    />
                  </div>
                </>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-500/20 disabled:opacity-50"
                >
                  {saving ? 'Publishing...' : 'Save & Publish Live'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
