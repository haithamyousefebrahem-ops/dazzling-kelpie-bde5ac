import { useState, useRef } from 'react';
import { StoreData, Category, MenuItem, DeliveryZone } from '../types';
import { generateId, exportData, importData, saveStore } from '../store';
import {
  Settings, List, ShoppingBag, Truck, Clock, Palette,
  Save, Plus, Trash2, Edit3, Eye, EyeOff, ChevronUp, ChevronDown,
  Upload, RefreshCw, Lock, X, Menu, ToggleLeft,
  ToggleRight, Copy, Check, LogOut, Globe
} from 'lucide-react';

interface AdminPanelProps {
  data: StoreData;
  onSave: (data: StoreData) => void;
  onBack: () => void;
}

type AdminTab = 'menu' | 'categories' | 'settings' | 'appearance' | 'delivery' | 'hours' | 'sync';

export default function AdminPanel({ data: initialData, onSave, onBack }: AdminPanelProps) {
  const [data, setData] = useState<StoreData>(JSON.parse(JSON.stringify(initialData)));
  const [activeTab, setActiveTab] = useState<AdminTab>('menu');
  const [showSidebar, setShowSidebar] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const update = (newData: StoreData) => {
    setData(newData);
    setHasChanges(true);
  };

  const handleSave = () => {
    saveStore(data);
    onSave(data);
    setHasChanges(false);
    setSavedMsg('تم الحفظ بنجاح ✅');
    setTimeout(() => setSavedMsg(''), 2000);
  };

  const syncAndSave = () => {
    handleSave();
    const jsonData = exportData(data);
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cafe-soul-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSavedMsg('تم الحفظ وإنشاء نسخة احتياطية ✅');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      const imported = importData(result);
      if (imported) {
        setData(imported);
        setHasChanges(true);
        setSavedMsg('تم استيراد البيانات بنجاح ✅');
        setTimeout(() => setSavedMsg(''), 2000);
      } else {
        alert('ملف غير صالح!');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleGitHubSync = async () => {
    const { githubRepo, githubToken } = data.settings;
    if (!githubRepo || !githubToken) {
      alert('يرجى إدخال رابط المستودع والتوكن في إعدادات المزامنة');
      return;
    }
    
    try {
      const jsonData = exportData(data);
      const content = btoa(unescape(encodeURIComponent(jsonData)));
      
      const repoPath = githubRepo.replace('https://github.com/', '').replace(/\/$/, '');
      const apiUrl = `https://api.github.com/repos/${repoPath}/contents/data/menu-data.json`;
      
      // Check if file exists
      let sha = '';
      try {
        const checkRes = await fetch(apiUrl, {
          headers: { 'Authorization': `token ${githubToken}` }
        });
        if (checkRes.ok) {
          const existing = await checkRes.json();
          sha = existing.sha;
        }
      } catch {}
      
      const body: any = {
        message: `تحديث القائمة - ${new Date().toLocaleString('ar-LY')}`,
        content,
      };
      if (sha) body.sha = sha;
      
      const res = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `token ${githubToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      
      if (res.ok) {
        setSavedMsg('تم المزامنة مع GitHub بنجاح ✅');
      } else {
        const err = await res.json();
        alert('فشل في المزامنة: ' + (err.message || 'خطأ غير معروف'));
      }
    } catch (err) {
      alert('فشل في الاتصال بـ GitHub');
    }
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const imageToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  };

  const tabs: { id: AdminTab; label: string; icon: any }[] = [
    { id: 'menu', label: 'القائمة', icon: ShoppingBag },
    { id: 'categories', label: 'الأصناف', icon: List },
    { id: 'delivery', label: 'التوصيل', icon: Truck },
    { id: 'hours', label: 'المواعيد', icon: Clock },
    { id: 'appearance', label: 'المظهر', icon: Palette },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
    { id: 'sync', label: 'المزامنة', icon: RefreshCw },
  ];

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Top Bar */}
      <div className="bg-white shadow-sm sticky top-0 z-50 border-b">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowSidebar(!showSidebar)} className="md:hidden">
              <Menu size={22} />
            </button>
            <h1 className="font-bold text-lg">لوحة التحكم</h1>
          </div>
          <div className="flex items-center gap-2">
            {savedMsg && (
              <span className="text-sm text-green-600 font-medium fade-in">{savedMsg}</span>
            )}
            {hasChanges && (
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-green-600 text-white rounded-xl text-sm font-bold flex items-center gap-1.5 shadow-md"
              >
                <Save size={16} /> حفظ
              </button>
            )}
            <button onClick={onBack} className="px-3 py-2 bg-gray-100 rounded-xl text-sm font-medium flex items-center gap-1.5">
              <Eye size={16} /> معاينة
            </button>
            <button onClick={onBack} className="p-2 text-gray-400 hover:text-gray-600">
              <LogOut size={18} />
            </button>
          </div>
        </div>
        
        {/* Tabs - horizontal scroll on mobile */}
        <div className="flex overflow-x-auto border-t bg-gray-50/50" style={{ scrollbarWidth: 'none' }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setShowSidebar(false); }}
                className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-amber-700 text-amber-800 bg-amber-50/50'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        {/* Store Open/Close Toggle */}
        <div className="mb-4 bg-white rounded-2xl p-4 flex items-center justify-between shadow-sm border">
          <div>
            <h3 className="font-bold">حالة المحل</h3>
            <p className="text-sm text-gray-500">{data.settings.isOpen ? 'المحل مفتوح الآن ويستقبل الطلبات' : 'المحل مغلق حالياً'}</p>
          </div>
          <button
            onClick={() => {
              const newData = { ...data, settings: { ...data.settings, isOpen: !data.settings.isOpen } };
              update(newData);
            }}
            className={`p-1 rounded-full transition-colors ${data.settings.isOpen ? 'text-green-600' : 'text-gray-400'}`}
          >
            {data.settings.isOpen ? <ToggleRight size={40} /> : <ToggleLeft size={40} />}
          </button>
        </div>

        {/* MENU TAB */}
        {activeTab === 'menu' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">عناصر القائمة ({data.items.length})</h2>
              <button
                onClick={() => setEditingItem({
                  id: generateId(),
                  name: '',
                  description: '',
                  price: 0,
                  dineInPrice: 0,
                  image: '',
                  categoryId: data.categories[0]?.id || '',
                  available: true,
                  popular: false,
                })}
                className="px-4 py-2 bg-amber-700 text-white rounded-xl text-sm font-bold flex items-center gap-1.5"
              >
                <Plus size={16} /> إضافة عنصر
              </button>
            </div>

            {/* Items list */}
            <div className="space-y-2">
              {data.categories.filter(c => c.visible).sort((a, b) => a.order - b.order).map(cat => {
                const catItems = data.items.filter(i => i.categoryId === cat.id);
                if (catItems.length === 0) return null;
                return (
                  <div key={cat.id} className="mb-4">
                    <h3 className="text-sm font-bold text-gray-500 mb-2 flex items-center gap-1">
                      {cat.icon} {cat.name} ({catItems.length})
                    </h3>
                    {catItems.map(item => (
                      <div key={item.id} className="bg-white rounded-xl p-3 mb-2 flex items-center gap-3 shadow-sm border">
                        <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                          {item.image ? (
                            <img src={item.image} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xl">{cat.icon}</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm">{item.name}</h4>
                            {item.popular && <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">مميز</span>}
                            {!item.available && <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded">غير متوفر</span>}
                          </div>
                          <p className="text-xs text-gray-400 truncate">{item.description}</p>
                          <div className="flex gap-3 mt-1">
                            <span className="text-xs font-bold text-amber-700">{item.price} د.ل</span>
                            {item.dineInPrice !== item.price && (
                              <span className="text-xs text-gray-500">طاولة: {item.dineInPrice} د.ل</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setEditingItem({ ...item })}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('هل أنت متأكد من حذف هذا العنصر؟')) {
                                update({ ...data, items: data.items.filter(i => i.id !== item.id) });
                              }
                            }}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Edit Item Modal */}
            {editingItem && (
              <ItemEditor
                item={editingItem}
                categories={data.categories}
                onSave={(item) => {
                  const exists = data.items.find(i => i.id === item.id);
                  const newItems = exists
                    ? data.items.map(i => i.id === item.id ? item : i)
                    : [...data.items, item];
                  update({ ...data, items: newItems });
                  setEditingItem(null);
                }}
                onClose={() => setEditingItem(null)}
                imageToBase64={imageToBase64}
              />
            )}
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">الأصناف ({data.categories.length})</h2>
              <button
                onClick={() => setEditingCategory({
                  id: generateId(),
                  name: '',
                  icon: '🍽️',
                  order: data.categories.length + 1,
                  visible: true,
                })}
                className="px-4 py-2 bg-amber-700 text-white rounded-xl text-sm font-bold flex items-center gap-1.5"
              >
                <Plus size={16} /> إضافة صنف
              </button>
            </div>

            <div className="space-y-2">
              {data.categories.sort((a, b) => a.order - b.order).map((cat, idx) => (
                <div key={cat.id} className="bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm border">
                  <span className="text-2xl">{cat.icon}</span>
                  <div className="flex-1">
                    <h4 className="font-bold text-sm">{cat.name}</h4>
                    <span className="text-xs text-gray-400">{data.items.filter(i => i.categoryId === cat.id).length} عنصر</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        const newCats = [...data.categories];
                        if (idx > 0) {
                          const prev = newCats.find(c => c.order === cat.order - 1);
                          if (prev) { prev.order++; }
                          newCats.find(c => c.id === cat.id)!.order--;
                          update({ ...data, categories: newCats });
                        }
                      }}
                      className="p-1 text-gray-400 hover:text-gray-600"
                    >
                      <ChevronUp size={16} />
                    </button>
                    <button
                      onClick={() => {
                        const newCats = [...data.categories];
                        if (idx < newCats.length - 1) {
                          const next = newCats.find(c => c.order === cat.order + 1);
                          if (next) { next.order--; }
                          newCats.find(c => c.id === cat.id)!.order++;
                          update({ ...data, categories: newCats });
                        }
                      }}
                      className="p-1 text-gray-400 hover:text-gray-600"
                    >
                      <ChevronDown size={16} />
                    </button>
                    <button
                      onClick={() => {
                        const newData = { ...data, categories: data.categories.map(c => c.id === cat.id ? { ...c, visible: !c.visible } : c) };
                        update(newData);
                      }}
                      className={`p-1 ${cat.visible ? 'text-green-600' : 'text-gray-300'}`}
                    >
                      {cat.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    <button
                      onClick={() => setEditingCategory({ ...cat })}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('هل أنت متأكد؟ سيتم حذف الصنف مع الاحتفاظ بالعناصر.')) {
                          update({ ...data, categories: data.categories.filter(c => c.id !== cat.id) });
                        }
                      }}
                      className="p-1 text-red-500 hover:bg-red-50 rounded"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Edit Category Modal */}
            {editingCategory && (
              <CategoryEditor
                category={editingCategory}
                onSave={(cat) => {
                  const exists = data.categories.find(c => c.id === cat.id);
                  const newCats = exists
                    ? data.categories.map(c => c.id === cat.id ? cat : c)
                    : [...data.categories, cat];
                  update({ ...data, categories: newCats });
                  setEditingCategory(null);
                }}
                onClose={() => setEditingCategory(null)}
              />
            )}
          </div>
        )}

        {/* DELIVERY TAB */}
        {activeTab === 'delivery' && (
          <div>
            <h2 className="text-xl font-bold mb-4">مناطق وأسعار التوصيل</h2>
            
            <div className="bg-white rounded-2xl p-4 shadow-sm border mb-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold">خيارات الطلب</h3>
              </div>
              <div className="space-y-3">
                <label className="flex items-center justify-between">
                  <span className="text-sm">تفعيل التوصيل</span>
                  <button
                    onClick={() => update({ ...data, settings: { ...data.settings, enableDelivery: !data.settings.enableDelivery } })}
                    className={data.settings.enableDelivery ? 'text-green-600' : 'text-gray-400'}
                  >
                    {data.settings.enableDelivery ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                  </button>
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-sm">تفعيل الاستلام</span>
                  <button
                    onClick={() => update({ ...data, settings: { ...data.settings, enablePickup: !data.settings.enablePickup } })}
                    className={data.settings.enablePickup ? 'text-green-600' : 'text-gray-400'}
                  >
                    {data.settings.enablePickup ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                  </button>
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-sm">تفعيل الطلب على الطاولة</span>
                  <button
                    onClick={() => update({ ...data, settings: { ...data.settings, enableDineIn: !data.settings.enableDineIn } })}
                    className={data.settings.enableDineIn ? 'text-green-600' : 'text-gray-400'}
                  >
                    {data.settings.enableDineIn ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                  </button>
                </label>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold">مناطق التوصيل</h3>
                <button
                  onClick={() => {
                    const newZone: DeliveryZone = { id: generateId(), name: '', price: 0 };
                    update({ ...data, settings: { ...data.settings, deliveryZones: [...data.settings.deliveryZones, newZone] } });
                  }}
                  className="px-3 py-1.5 bg-amber-700 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                >
                  <Plus size={14} /> إضافة منطقة
                </button>
              </div>
              <div className="space-y-3">
                {data.settings.deliveryZones.map((zone, idx) => (
                  <div key={zone.id} className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
                    <input
                      type="text"
                      value={zone.name}
                      onChange={e => {
                        const newZones = [...data.settings.deliveryZones];
                        newZones[idx] = { ...newZones[idx], name: e.target.value };
                        update({ ...data, settings: { ...data.settings, deliveryZones: newZones } });
                      }}
                      placeholder="اسم المنطقة"
                      className="flex-1 p-2 border rounded-lg text-sm bg-white"
                    />
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={zone.price}
                        onChange={e => {
                          const newZones = [...data.settings.deliveryZones];
                          newZones[idx] = { ...newZones[idx], price: Number(e.target.value) };
                          update({ ...data, settings: { ...data.settings, deliveryZones: newZones } });
                        }}
                        className="w-20 p-2 border rounded-lg text-sm text-center bg-white"
                      />
                      <span className="text-xs text-gray-500">د.ل</span>
                    </div>
                    <button
                      onClick={() => {
                        update({ ...data, settings: { ...data.settings, deliveryZones: data.settings.deliveryZones.filter(z => z.id !== zone.id) } });
                      }}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* HOURS TAB */}
        {activeTab === 'hours' && (
          <div>
            <h2 className="text-xl font-bold mb-4">مواعيد العمل</h2>
            <div className="bg-white rounded-2xl p-4 shadow-sm border">
              <div className="space-y-3">
                {data.settings.workingHours.map((wh, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <span className="font-bold text-sm w-20">{wh.day}</span>
                    <button
                      onClick={() => {
                        const newHours = [...data.settings.workingHours];
                        newHours[idx] = { ...newHours[idx], isOpen: !newHours[idx].isOpen };
                        update({ ...data, settings: { ...data.settings, workingHours: newHours } });
                      }}
                      className={`text-xs px-2 py-1 rounded-lg font-bold ${wh.isOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}
                    >
                      {wh.isOpen ? 'مفتوح' : 'مغلق'}
                    </button>
                    {wh.isOpen && (
                      <>
                        <input
                          type="time"
                          value={wh.open}
                          onChange={e => {
                            const newHours = [...data.settings.workingHours];
                            newHours[idx] = { ...newHours[idx], open: e.target.value };
                            update({ ...data, settings: { ...data.settings, workingHours: newHours } });
                          }}
                          className="p-1.5 border rounded-lg text-sm bg-white"
                        />
                        <span className="text-gray-400">-</span>
                        <input
                          type="time"
                          value={wh.close}
                          onChange={e => {
                            const newHours = [...data.settings.workingHours];
                            newHours[idx] = { ...newHours[idx], close: e.target.value };
                            update({ ...data, settings: { ...data.settings, workingHours: newHours } });
                          }}
                          className="p-1.5 border rounded-lg text-sm bg-white"
                        />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* APPEARANCE TAB */}
        {activeTab === 'appearance' && (
          <div>
            <h2 className="text-xl font-bold mb-4">المظهر والألوان</h2>
            
            <div className="bg-white rounded-2xl p-4 shadow-sm border mb-4">
              <h3 className="font-bold mb-3">الألوان</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">اللون الرئيسي</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={data.settings.primaryColor}
                      onChange={e => update({ ...data, settings: { ...data.settings, primaryColor: e.target.value } })}
                      className="w-10 h-10 rounded-lg cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={data.settings.primaryColor}
                      onChange={e => update({ ...data, settings: { ...data.settings, primaryColor: e.target.value } })}
                      className="flex-1 p-2 border rounded-lg text-sm font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">اللون الثانوي</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={data.settings.secondaryColor}
                      onChange={e => update({ ...data, settings: { ...data.settings, secondaryColor: e.target.value } })}
                      className="w-10 h-10 rounded-lg cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={data.settings.secondaryColor}
                      onChange={e => update({ ...data, settings: { ...data.settings, secondaryColor: e.target.value } })}
                      className="flex-1 p-2 border rounded-lg text-sm font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">لون الخلفية</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={data.settings.backgroundColor}
                      onChange={e => update({ ...data, settings: { ...data.settings, backgroundColor: e.target.value } })}
                      className="w-10 h-10 rounded-lg cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={data.settings.backgroundColor}
                      onChange={e => update({ ...data, settings: { ...data.settings, backgroundColor: e.target.value } })}
                      className="flex-1 p-2 border rounded-lg text-sm font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">لون النص</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={data.settings.textColor}
                      onChange={e => update({ ...data, settings: { ...data.settings, textColor: e.target.value } })}
                      className="w-10 h-10 rounded-lg cursor-pointer border-0"
                    />
                    <input
                      type="text"
                      value={data.settings.textColor}
                      onChange={e => update({ ...data, settings: { ...data.settings, textColor: e.target.value } })}
                      className="flex-1 p-2 border rounded-lg text-sm font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border mb-4">
              <h3 className="font-bold mb-3">الشعار وصورة الغلاف</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-500 mb-2 block">شعار الكافي</label>
                  <div className="flex items-center gap-3">
                    {data.settings.logo ? (
                      <img src={data.settings.logo} alt="" className="w-16 h-16 rounded-full object-cover border" />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-2xl">☕</div>
                    )}
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const base64 = await imageToBase64(file);
                            update({ ...data, settings: { ...data.settings, logo: base64 } });
                          }
                        }}
                        className="text-sm"
                      />
                      {data.settings.logo && (
                        <button
                          onClick={() => update({ ...data, settings: { ...data.settings, logo: '' } })}
                          className="text-xs text-red-500 mt-1 block"
                        >
                          إزالة الشعار
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-2 block">صورة الغلاف</label>
                  <div>
                    {data.settings.coverImage && (
                      <img src={data.settings.coverImage} alt="" className="w-full h-32 rounded-xl object-cover mb-2 border" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const base64 = await imageToBase64(file);
                          update({ ...data, settings: { ...data.settings, coverImage: base64 } });
                        }
                      }}
                      className="text-sm"
                    />
                    {data.settings.coverImage && (
                      <button
                        onClick={() => update({ ...data, settings: { ...data.settings, coverImage: '' } })}
                        className="text-xs text-red-500 mt-1 block"
                      >
                        إزالة الغلاف
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border">
              <h3 className="font-bold mb-3">معاينة</h3>
              <div className="rounded-xl overflow-hidden" style={{ background: `linear-gradient(135deg, ${data.settings.primaryColor}, ${data.settings.secondaryColor})` }}>
                <div className="p-6 text-center text-white">
                  <div className="w-16 h-16 rounded-full mx-auto mb-2 bg-white/20 flex items-center justify-center text-2xl">☕</div>
                  <h3 className="text-lg font-bold">{data.settings.cafeName}</h3>
                  <p className="text-sm opacity-80">{data.settings.description}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div>
            <h2 className="text-xl font-bold mb-4">الإعدادات العامة</h2>

            <div className="bg-white rounded-2xl p-4 shadow-sm border mb-4">
              <h3 className="font-bold mb-3">معلومات الكافي</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">اسم الكافي (عربي)</label>
                  <input
                    type="text"
                    value={data.settings.cafeName}
                    onChange={e => update({ ...data, settings: { ...data.settings, cafeName: e.target.value } })}
                    className="w-full p-2.5 border rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">اسم الكافي (إنجليزي)</label>
                  <input
                    type="text"
                    value={data.settings.cafeNameEn}
                    onChange={e => update({ ...data, settings: { ...data.settings, cafeNameEn: e.target.value } })}
                    className="w-full p-2.5 border rounded-xl text-sm"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">الوصف</label>
                  <textarea
                    value={data.settings.description}
                    onChange={e => update({ ...data, settings: { ...data.settings, description: e.target.value } })}
                    className="w-full p-2.5 border rounded-xl text-sm resize-none"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">رقم الواتساب (مع رمز الدولة)</label>
                  <input
                    type="tel"
                    value={data.settings.whatsappNumber}
                    onChange={e => update({ ...data, settings: { ...data.settings, whatsappNumber: e.target.value } })}
                    className="w-full p-2.5 border rounded-xl text-sm"
                    dir="ltr"
                    placeholder="218XXXXXXXXX"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border mb-4">
              <h3 className="font-bold mb-3">وسائل التواصل</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">📷 إنستغرام</label>
                  <input
                    type="url"
                    value={data.settings.socialMedia.instagram}
                    onChange={e => update({ ...data, settings: { ...data.settings, socialMedia: { ...data.settings.socialMedia, instagram: e.target.value } } })}
                    className="w-full p-2.5 border rounded-xl text-sm"
                    dir="ltr"
                    placeholder="https://instagram.com/..."
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">📘 فيسبوك</label>
                  <input
                    type="url"
                    value={data.settings.socialMedia.facebook}
                    onChange={e => update({ ...data, settings: { ...data.settings, socialMedia: { ...data.settings.socialMedia, facebook: e.target.value } } })}
                    className="w-full p-2.5 border rounded-xl text-sm"
                    dir="ltr"
                    placeholder="https://facebook.com/..."
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border mb-4">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Lock size={18} />
                كلمة مرور لوحة التحكم
              </h3>
              <input
                type="text"
                value={data.settings.password}
                onChange={e => update({ ...data, settings: { ...data.settings, password: e.target.value } })}
                className="w-full p-2.5 border rounded-xl text-sm"
                dir="ltr"
              />
              <p className="text-xs text-gray-400 mt-1">كلمة المرور الحالية للدخول إلى لوحة التحكم</p>
            </div>
          </div>
        )}

        {/* SYNC TAB */}
        {activeTab === 'sync' && (
          <div>
            <h2 className="text-xl font-bold mb-4">المزامنة والنسخ الاحتياطي</h2>

            <div className="grid gap-4">
              {/* Quick Actions */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border">
                <h3 className="font-bold mb-3">إجراءات سريعة</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={syncAndSave}
                    className="p-4 bg-amber-50 border-2 border-amber-200 rounded-xl text-center hover:bg-amber-100 transition-colors"
                  >
                    <Save size={24} className="mx-auto mb-2 text-amber-700" />
                    <h4 className="font-bold text-sm text-amber-800">حفظ + نسخة احتياطية</h4>
                    <p className="text-xs text-amber-600 mt-1">حفظ التعديلات وتنزيل نسخة</p>
                  </button>
                  
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-4 bg-blue-50 border-2 border-blue-200 rounded-xl text-center hover:bg-blue-100 transition-colors"
                  >
                    <Upload size={24} className="mx-auto mb-2 text-blue-700" />
                    <h4 className="font-bold text-sm text-blue-800">استيراد بيانات</h4>
                    <p className="text-xs text-blue-600 mt-1">استيراد من ملف JSON</p>
                  </button>
                  <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
                  
                  <button
                    onClick={() => {
                      const jsonData = exportData(data);
                      navigator.clipboard.writeText(jsonData);
                      setSavedMsg('تم نسخ البيانات ✅');
                      setTimeout(() => setSavedMsg(''), 2000);
                    }}
                    className="p-4 bg-green-50 border-2 border-green-200 rounded-xl text-center hover:bg-green-100 transition-colors"
                  >
                    <Copy size={24} className="mx-auto mb-2 text-green-700" />
                    <h4 className="font-bold text-sm text-green-800">نسخ البيانات</h4>
                    <p className="text-xs text-green-600 mt-1">نسخ JSON إلى الحافظة</p>
                  </button>

                  <button
                    onClick={handleGitHubSync}
                    className="p-4 bg-purple-50 border-2 border-purple-200 rounded-xl text-center hover:bg-purple-100 transition-colors"
                  >
                    <Globe size={24} className="mx-auto mb-2 text-purple-700" />
                    <h4 className="font-bold text-sm text-purple-800">مزامنة GitHub</h4>
                    <p className="text-xs text-purple-600 mt-1">رفع إلى المستودع</p>
                  </button>
                </div>
              </div>

              {/* GitHub Settings */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Globe size={18} />
                  إعدادات GitHub
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm text-gray-500 mb-1 block">رابط المستودع</label>
                    <input
                      type="url"
                      value={data.settings.githubRepo}
                      onChange={e => update({ ...data, settings: { ...data.settings, githubRepo: e.target.value } })}
                      className="w-full p-2.5 border rounded-xl text-sm"
                      dir="ltr"
                      placeholder="https://github.com/username/repo"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-gray-500 mb-1 block">GitHub Token</label>
                    <input
                      type="password"
                      value={data.settings.githubToken}
                      onChange={e => update({ ...data, settings: { ...data.settings, githubToken: e.target.value } })}
                      className="w-full p-2.5 border rounded-xl text-sm"
                      dir="ltr"
                      placeholder="ghp_xxxxxxxxxxxx"
                    />
                    <p className="text-xs text-gray-400 mt-1">يمكنك إنشاء توكن من إعدادات GitHub → Developer Settings → Personal Access Tokens</p>
                  </div>
                </div>
              </div>

              {/* Last Sync Info */}
              <div className="bg-white rounded-2xl p-4 shadow-sm border">
                <h3 className="font-bold mb-2">معلومات المزامنة</h3>
                <div className="text-sm text-gray-500">
                  <p>آخر تحديث: {new Date(data.lastSync).toLocaleString('ar-LY')}</p>
                  <p>عدد الأصناف: {data.categories.length}</p>
                  <p>عدد العناصر: {data.items.length}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Item Editor Modal
function ItemEditor({ item, categories, onSave, onClose, imageToBase64 }: {
  item: MenuItem;
  categories: Category[];
  onSave: (item: MenuItem) => void;
  onClose: () => void;
  imageToBase64: (file: File) => Promise<string>;
}) {
  const [formData, setFormData] = useState<MenuItem>({ ...item });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white px-5 pt-5 pb-3 border-b flex items-center justify-between rounded-t-2xl z-10">
          <h3 className="font-bold text-lg">{item.name ? 'تعديل عنصر' : 'إضافة عنصر جديد'}</h3>
          <button onClick={onClose} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">اسم العنصر *</label>
            <input
              type="text"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-2.5 border rounded-xl text-sm"
              placeholder="مثال: كابتشينو"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">الوصف</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-2.5 border rounded-xl text-sm resize-none"
              rows={2}
              placeholder="وصف مختصر للعنصر"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">الصنف</label>
            <select
              value={formData.categoryId}
              onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
              className="w-full p-2.5 border rounded-xl text-sm bg-white"
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">السعر (استلام/توصيل)</label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={formData.price}
                  onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                  className="w-full p-2.5 border rounded-xl text-sm"
                  min="0"
                  step="0.5"
                />
                <span className="text-xs text-gray-500 whitespace-nowrap">د.ل</span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">سعر الطاولة</label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={formData.dineInPrice}
                  onChange={e => setFormData({ ...formData, dineInPrice: Number(e.target.value) })}
                  className="w-full p-2.5 border rounded-xl text-sm"
                  min="0"
                  step="0.5"
                />
                <span className="text-xs text-gray-500 whitespace-nowrap">د.ل</span>
              </div>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">صورة العنصر</label>
            {formData.image && (
              <img src={formData.image} alt="" className="w-full h-32 rounded-xl object-cover mb-2" />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const base64 = await imageToBase64(file);
                  setFormData({ ...formData, image: base64 });
                }
              }}
              className="text-sm"
            />
            {formData.image && (
              <button
                onClick={() => setFormData({ ...formData, image: '' })}
                className="text-xs text-red-500 mt-1 block"
              >
                إزالة الصورة
              </button>
            )}
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.available}
                onChange={e => setFormData({ ...formData, available: e.target.checked })}
                className="w-4 h-4 accent-amber-700"
              />
              <span className="text-sm">متوفر</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.popular}
                onChange={e => setFormData({ ...formData, popular: e.target.checked })}
                className="w-4 h-4 accent-yellow-500"
              />
              <span className="text-sm">⭐ مميز</span>
            </label>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              onClick={() => { if (formData.name.trim()) onSave(formData); }}
              disabled={!formData.name.trim()}
              className="flex-1 py-3 bg-amber-700 text-white rounded-xl font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Check size={18} /> حفظ
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-100 rounded-xl text-sm font-medium"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Category Editor Modal
function CategoryEditor({ category, onSave, onClose }: {
  category: Category;
  onSave: (cat: Category) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState<Category>({ ...category });
  const emojis = ['☕', '🧊', '🍹', '🍃', '🥤', '🍰', '🥐', '🍕', '🍔', '🥗', '🍣', '🧁', '🍩', '🥞', '🌮', '🍦', '🧃', '🍵', '🫖', '🥪', '🌯', '🍗', '🍟', '🥙'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl w-full max-w-sm shadow-2xl">
        <div className="px-5 pt-5 pb-3 border-b flex items-center justify-between">
          <h3 className="font-bold text-lg">{category.name ? 'تعديل الصنف' : 'إضافة صنف جديد'}</h3>
          <button onClick={onClose} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <X size={18} />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-sm font-medium mb-1 block">اسم الصنف</label>
            <input
              type="text"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-2.5 border rounded-xl text-sm"
              placeholder="مثال: القهوة الساخنة"
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">الأيقونة</label>
            <div className="flex flex-wrap gap-2">
              {emojis.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => setFormData({ ...formData, icon: emoji })}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                    formData.icon === emoji ? 'bg-amber-100 border-2 border-amber-500 scale-110' : 'bg-gray-50 border border-gray-200'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              onClick={() => { if (formData.name.trim()) onSave(formData); }}
              disabled={!formData.name.trim()}
              className="flex-1 py-3 bg-amber-700 text-white rounded-xl font-bold text-sm disabled:opacity-50"
            >
              حفظ
            </button>
            <button onClick={onClose} className="px-6 py-3 bg-gray-100 rounded-xl text-sm font-medium">
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
