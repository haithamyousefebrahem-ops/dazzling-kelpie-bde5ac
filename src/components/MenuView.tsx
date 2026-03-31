import { useState, useMemo } from 'react';
import { StoreData, MenuItem, CartItem, OrderType } from '../types';
import {
  ShoppingCart, Plus, Minus, X, Send, Clock,
  Star, Search, Trash2, MessageCircle,
  Truck, ShoppingBag, UtensilsCrossed, AlertCircle
} from 'lucide-react';

interface MenuViewProps {
  data: StoreData;
  onAdminClick: () => void;
}

export default function MenuView({ data, onAdminClick }: MenuViewProps) {
  const { settings, categories, items } = data;
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [orderType, setOrderType] = useState<OrderType>('pickup');
  const [selectedZone, setSelectedZone] = useState(settings.deliveryZones[0]?.id || '');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [showItemDetail, setShowItemDetail] = useState<MenuItem | null>(null);

  const visibleCategories = categories.filter(c => c.visible).sort((a, b) => a.order - b.order);

  const filteredItems = useMemo(() => {
    let filtered = items.filter(i => i.available);
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(i => i.categoryId === selectedCategory);
    }
    if (searchQuery) {
      filtered = filtered.filter(i =>
        i.name.includes(searchQuery) || i.description.includes(searchQuery)
      );
    }
    return filtered;
  }, [items, selectedCategory, searchQuery]);

  const popularItems = items.filter(i => i.available && i.popular);

  const getPrice = (item: MenuItem) => {
    return orderType === 'dine-in' ? item.dineInPrice : item.price;
  };

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.item.id === item.id);
      if (existing) {
        return prev.map(c => c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { item, quantity: 1, notes: '' }];
    });
  };

  void 0; // removeFromCart available through updateQuantity

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => {
      return prev.map(c => {
        if (c.item.id === itemId) {
          const newQty = c.quantity + delta;
          if (newQty <= 0) return null as any;
          return { ...c, quantity: newQty };
        }
        return c;
      }).filter(Boolean);
    });
  };

  const cartTotal = cart.reduce((sum, c) => sum + getPrice(c.item) * c.quantity, 0);
  const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  const deliveryFee = orderType === 'delivery'
    ? (settings.deliveryZones.find(z => z.id === selectedZone)?.price || 0)
    : 0;

  const grandTotal = cartTotal + deliveryFee;

  const sendWhatsApp = () => {
    if (!customerName.trim()) return;
    
    const orderTypeLabels: Record<OrderType, string> = {
      'delivery': '🚗 توصيل',
      'pickup': '🏪 استلام من المحل',
      'dine-in': '🪑 على الطاولة'
    };

    let msg = `🔔 *طلب جديد - ${settings.cafeName}*\n\n`;
    msg += `👤 *الاسم:* ${customerName}\n`;
    msg += `📱 *الهاتف:* ${customerPhone}\n`;
    msg += `📋 *نوع الطلب:* ${orderTypeLabels[orderType]}\n`;
    
    if (orderType === 'delivery') {
      const zone = settings.deliveryZones.find(z => z.id === selectedZone);
      msg += `📍 *العنوان:* ${customerAddress}\n`;
      msg += `🚗 *منطقة التوصيل:* ${zone?.name || ''}\n`;
    }
    
    msg += `\n━━━━━━━━━━━━━━━\n`;
    msg += `🛒 *تفاصيل الطلب:*\n\n`;
    
    cart.forEach((c, i) => {
      const price = getPrice(c.item);
      msg += `${i + 1}. *${c.item.name}*\n`;
      msg += `   الكمية: ${c.quantity} × ${price} ${settings.currency}\n`;
      msg += `   المجموع: ${c.quantity * price} ${settings.currency}\n`;
      if (c.notes) msg += `   📝 ملاحظة: ${c.notes}\n`;
      msg += `\n`;
    });

    msg += `━━━━━━━━━━━━━━━\n`;
    msg += `💰 *المجموع الفرعي:* ${cartTotal} ${settings.currency}\n`;
    
    if (orderType === 'delivery') {
      msg += `🚗 *رسوم التوصيل:* ${deliveryFee} ${settings.currency}\n`;
    }
    
    msg += `✅ *الإجمالي:* ${grandTotal} ${settings.currency}\n`;
    
    if (customerNotes) {
      msg += `\n📝 *ملاحظات إضافية:* ${customerNotes}\n`;
    }

    const phone = settings.whatsappNumber.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
    
    setCart([]);
    setShowCart(false);
    setShowOrderForm(false);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setCustomerNotes('');
  };

  const isCurrentlyOpen = () => {
    if (!settings.isOpen) return false;
    const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const now = new Date();
    const dayName = days[now.getDay()];
    const todayHours = settings.workingHours.find(w => w.day === dayName);
    if (!todayHours || !todayHours.isOpen) return false;
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    if (todayHours.close < todayHours.open) {
      return currentTime >= todayHours.open || currentTime <= todayHours.close;
    }
    return currentTime >= todayHours.open && currentTime <= todayHours.close;
  };

  const storeOpen = isCurrentlyOpen();

  return (
    <div className="min-h-screen" style={{ backgroundColor: settings.backgroundColor, color: settings.textColor }}>
      {/* Header / Cover */}
      <div className="relative" style={{ background: `linear-gradient(135deg, ${settings.primaryColor}, ${settings.secondaryColor})` }}>
        {settings.coverImage && (
          <div className="absolute inset-0">
            <img src={settings.coverImage} alt="" className="w-full h-full object-cover opacity-30" />
          </div>
        )}
        <div className="relative px-4 pt-8 pb-6">
          <div className="max-w-lg mx-auto text-center">
            {settings.logo ? (
              <img src={settings.logo} alt={settings.cafeName} className="w-24 h-24 rounded-full mx-auto mb-3 object-cover border-4 border-white/30 shadow-lg" />
            ) : (
              <div className="w-24 h-24 rounded-full mx-auto mb-3 flex items-center justify-center text-4xl shadow-lg" style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderColor: 'rgba(255,255,255,0.3)' }}>
                ☕
              </div>
            )}
            <h1 className="text-3xl font-bold text-white mb-1">{settings.cafeName}</h1>
            {settings.cafeNameEn && <p className="text-white/70 text-sm mb-2">{settings.cafeNameEn}</p>}
            <p className="text-white/80 text-sm mb-3">{settings.description}</p>
            
            <div className="flex items-center justify-center gap-3">
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${storeOpen ? 'bg-green-500/20 text-green-100' : 'bg-red-500/20 text-red-100'}`}>
                <span className={`w-2 h-2 rounded-full ${storeOpen ? 'bg-green-400' : 'bg-red-400'}`}></span>
                {storeOpen ? 'مفتوح الآن' : 'مغلق'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Closed Banner */}
      {!storeOpen && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-3">
          <div className="max-w-lg mx-auto flex items-center gap-2 text-red-700 text-sm">
            <AlertCircle size={16} />
            <span>المحل مغلق حالياً. يمكنك تصفح القائمة لكن الطلب غير متاح.</span>
          </div>
        </div>
      )}

      {/* Order Type Selection */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm shadow-sm border-b">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex gap-2">
            {settings.enablePickup && (
              <button
                onClick={() => setOrderType('pickup')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-sm font-semibold transition-all ${
                  orderType === 'pickup' ? 'text-white shadow-md' : 'bg-gray-100 text-gray-600'
                }`}
                style={orderType === 'pickup' ? { backgroundColor: settings.primaryColor } : {}}
              >
                <ShoppingBag size={16} />
                استلام
              </button>
            )}
            {settings.enableDelivery && (
              <button
                onClick={() => setOrderType('delivery')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-sm font-semibold transition-all ${
                  orderType === 'delivery' ? 'text-white shadow-md' : 'bg-gray-100 text-gray-600'
                }`}
                style={orderType === 'delivery' ? { backgroundColor: settings.primaryColor } : {}}
              >
                <Truck size={16} />
                توصيل
              </button>
            )}
            {settings.enableDineIn && (
              <button
                onClick={() => setOrderType('dine-in')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-sm font-semibold transition-all ${
                  orderType === 'dine-in' ? 'text-white shadow-md' : 'bg-gray-100 text-gray-600'
                }`}
                style={orderType === 'dine-in' ? { backgroundColor: settings.primaryColor } : {}}
              >
                <UtensilsCrossed size={16} />
                طاولة
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pb-32">
        {/* Search */}
        <div className="mt-4 mb-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="ابحث في القائمة..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2"
              style={{ ['--tw-ring-color' as any]: settings.primaryColor }}
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
          <button
            onClick={() => setSelectedCategory('all')}
            className={`category-chip flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
              selectedCategory === 'all' ? 'text-white shadow-md active' : 'bg-white text-gray-600 border border-gray-200'
            }`}
            style={selectedCategory === 'all' ? { backgroundColor: settings.primaryColor } : {}}
          >
            🍽️ الكل
          </button>
          {selectedCategory === 'all' && popularItems.length > 0 && (
            <button
              onClick={() => setSelectedCategory('popular')}
              className="category-chip flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap bg-white text-gray-600 border border-gray-200"
            >
              ⭐ الأكثر طلباً
            </button>
          )}
          {visibleCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`category-chip flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id ? 'text-white shadow-md active' : 'bg-white text-gray-600 border border-gray-200'
              }`}
              style={selectedCategory === cat.id ? { backgroundColor: settings.primaryColor } : {}}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>

        {/* Popular Items */}
        {selectedCategory === 'all' && popularItems.length > 0 && !searchQuery && (
          <div className="mb-6">
            <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
              <Star size={20} className="text-yellow-500" fill="currentColor" />
              الأكثر طلباً
            </h2>
            <div className="flex gap-3 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
              {popularItems.slice(0, 6).map(item => (
                <div
                  key={item.id}
                  onClick={() => setShowItemDetail(item)}
                  className="flex-shrink-0 w-40 bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 cursor-pointer menu-item-card"
                >
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-28 object-cover" />
                  ) : (
                    <div className="w-full h-28 flex items-center justify-center text-4xl" style={{ backgroundColor: `${settings.secondaryColor}20` }}>
                      {categories.find(c => c.id === item.categoryId)?.icon || '🍽️'}
                    </div>
                  )}
                  <div className="p-2.5">
                    <h3 className="font-bold text-sm truncate">{item.name}</h3>
                    <p className="font-bold text-sm mt-1" style={{ color: settings.primaryColor }}>
                      {getPrice(item)} {settings.currency}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Menu Items by Category */}
        {selectedCategory === 'popular' ? (
          <div className="space-y-3">
            {popularItems.map(item => (
              <MenuItemCard
                key={item.id}
                item={item}
                settings={settings}
                categories={categories}
                cart={cart}
                orderType={orderType}
                onAdd={() => addToCart(item)}
                onUpdateQty={(d) => updateQuantity(item.id, d)}
                onClick={() => setShowItemDetail(item)}
              />
            ))}
          </div>
        ) : selectedCategory === 'all' ? (
          visibleCategories.map(cat => {
            const catItems = filteredItems.filter(i => i.categoryId === cat.id);
            if (catItems.length === 0) return null;
            return (
              <div key={cat.id} className="mb-6">
                <h2 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <span>{cat.icon}</span> {cat.name}
                </h2>
                <div className="space-y-3">
                  {catItems.map(item => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      settings={settings}
                      categories={categories}
                      cart={cart}
                      orderType={orderType}
                      onAdd={() => addToCart(item)}
                      onUpdateQty={(d) => updateQuantity(item.id, d)}
                      onClick={() => setShowItemDetail(item)}
                    />
                  ))}
                </div>
              </div>
            );
          })
        ) : (
          <div className="space-y-3">
            {filteredItems.map(item => (
              <MenuItemCard
                key={item.id}
                item={item}
                settings={settings}
                categories={categories}
                cart={cart}
                orderType={orderType}
                onAdd={() => addToCart(item)}
                onUpdateQty={(d) => updateQuantity(item.id, d)}
                onClick={() => setShowItemDetail(item)}
              />
            ))}
          </div>
        )}

        {filteredItems.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Search size={48} className="mx-auto mb-3 opacity-50" />
            <p className="text-lg">لا توجد عناصر</p>
          </div>
        )}

        {/* Working Hours */}
        <div className="mt-8 bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
            <Clock size={20} style={{ color: settings.primaryColor }} />
            مواعيد العمل
          </h3>
          <div className="space-y-2">
            {settings.workingHours.map((wh, i) => (
              <div key={i} className="flex justify-between items-center text-sm py-1.5 border-b border-gray-50 last:border-0">
                <span className="font-medium">{wh.day}</span>
                <span className={wh.isOpen ? 'text-green-600' : 'text-red-500'}>
                  {wh.isOpen ? `${wh.open} - ${wh.close}` : 'مغلق'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center py-6">
          <div className="flex items-center justify-center gap-4 mb-4">
            {settings.socialMedia.instagram && (
              <a href={settings.socialMedia.instagram} target="_blank" className="text-gray-400 hover:text-pink-500 transition-colors text-xl">
                📷
              </a>
            )}
            {settings.socialMedia.facebook && (
              <a href={settings.socialMedia.facebook} target="_blank" className="text-gray-400 hover:text-blue-500 transition-colors text-xl">
                📘
              </a>
            )}
            {settings.whatsappNumber && (
              <a href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`} target="_blank" className="text-gray-400 hover:text-green-500 transition-colors">
                <MessageCircle size={22} />
              </a>
            )}
          </div>
          <p className="text-xs text-gray-400">
            {settings.cafeName} © {new Date().getFullYear()}
          </p>
          <button
            onClick={onAdminClick}
            className="mt-2 text-xs text-gray-300 hover:text-gray-500 transition-colors"
          >
            لوحة التحكم
          </button>
        </div>
      </div>

      {/* Cart FAB */}
      {cartCount > 0 && storeOpen && (
        <div className="fixed bottom-4 left-4 right-4 z-40 max-w-lg mx-auto">
          <button
            onClick={() => setShowCart(true)}
            className="w-full py-3.5 px-6 rounded-2xl text-white font-bold text-base shadow-2xl flex items-center justify-between"
            style={{ backgroundColor: settings.primaryColor }}
          >
            <span className="flex items-center gap-2">
              <ShoppingCart size={22} />
              <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-sm">{cartCount}</span>
            </span>
            <span>عرض السلة</span>
            <span>{grandTotal} {settings.currency}</span>
          </button>
        </div>
      )}

      {/* Item Detail Modal */}
      {showItemDetail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={() => setShowItemDetail(null)}>
          <div className="absolute inset-0 bg-black/50 fade-in" />
          <div className="relative w-full max-w-lg bg-white rounded-t-3xl slide-up" onClick={e => e.stopPropagation()}>
            {showItemDetail.image ? (
              <img src={showItemDetail.image} alt={showItemDetail.name} className="w-full h-56 object-cover rounded-t-3xl" />
            ) : (
              <div className="w-full h-40 flex items-center justify-center text-6xl rounded-t-3xl" style={{ backgroundColor: `${settings.secondaryColor}20` }}>
                {categories.find(c => c.id === showItemDetail.categoryId)?.icon || '🍽️'}
              </div>
            )}
            <button onClick={() => setShowItemDetail(null)} className="absolute top-4 left-4 w-8 h-8 bg-black/40 text-white rounded-full flex items-center justify-center">
              <X size={18} />
            </button>
            <div className="p-5">
              <h2 className="text-xl font-bold mb-1">{showItemDetail.name}</h2>
              <p className="text-gray-500 text-sm mb-3">{showItemDetail.description}</p>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold" style={{ color: settings.primaryColor }}>
                    {getPrice(showItemDetail)} {settings.currency}
                  </span>
                  {orderType === 'dine-in' && showItemDetail.dineInPrice !== showItemDetail.price && (
                    <span className="text-xs text-gray-400 mr-2 line-through">{showItemDetail.price} {settings.currency}</span>
                  )}
                </div>
                {storeOpen && (
                  <button
                    onClick={() => { addToCart(showItemDetail); setShowItemDetail(null); }}
                    className="px-6 py-2.5 rounded-xl text-white font-bold flex items-center gap-2"
                    style={{ backgroundColor: settings.primaryColor }}
                  >
                    <Plus size={18} /> أضف للسلة
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/50 fade-in" onClick={() => { setShowCart(false); setShowOrderForm(false); }} />
          <div className="relative w-full max-w-lg bg-white rounded-t-3xl slide-up max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white z-10 px-5 pt-5 pb-3 border-b flex items-center justify-between rounded-t-3xl">
              <h2 className="text-xl font-bold">سلة الطلبات</h2>
              <button onClick={() => { setShowCart(false); setShowOrderForm(false); }} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <X size={18} />
              </button>
            </div>
            
            <div className="p-5">
              {/* Cart Items */}
              {cart.map(c => (
                <div key={c.item.id} className="flex items-center gap-3 py-3 border-b border-gray-100">
                  <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0">
                    {c.item.image ? (
                      <img src={c.item.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl" style={{ backgroundColor: `${settings.secondaryColor}20` }}>
                        {categories.find(cat => cat.id === c.item.categoryId)?.icon || '🍽️'}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm">{c.item.name}</h3>
                    <p className="text-sm font-bold" style={{ color: settings.primaryColor }}>
                      {getPrice(c.item)} {settings.currency}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(c.item.id, -1)}
                      className="w-8 h-8 rounded-full flex items-center justify-center border border-gray-200"
                    >
                      {c.quantity === 1 ? <Trash2 size={14} className="text-red-500" /> : <Minus size={14} />}
                    </button>
                    <span className="w-6 text-center font-bold text-sm">{c.quantity}</span>
                    <button
                      onClick={() => updateQuantity(c.item.id, 1)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: settings.primaryColor }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}

              {/* Delivery Zone */}
              {orderType === 'delivery' && settings.deliveryZones.length > 0 && (
                <div className="mt-4 p-3 bg-gray-50 rounded-xl">
                  <label className="text-sm font-bold mb-2 block">
                    <Truck size={16} className="inline ml-1" />
                    منطقة التوصيل
                  </label>
                  <select
                    value={selectedZone}
                    onChange={e => setSelectedZone(e.target.value)}
                    className="w-full p-2.5 border rounded-lg text-sm bg-white"
                  >
                    {settings.deliveryZones.map(z => (
                      <option key={z.id} value={z.id}>{z.name} - {z.price} {settings.currency}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Totals */}
              <div className="mt-4 space-y-2 bg-gray-50 p-4 rounded-xl">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">المجموع الفرعي</span>
                  <span className="font-bold">{cartTotal} {settings.currency}</span>
                </div>
                {orderType === 'delivery' && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">رسوم التوصيل</span>
                    <span className="font-bold">{deliveryFee} {settings.currency}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold pt-2 border-t border-gray-200">
                  <span>الإجمالي</span>
                  <span style={{ color: settings.primaryColor }}>{grandTotal} {settings.currency}</span>
                </div>
              </div>

              {/* Order Form */}
              {!showOrderForm ? (
                <button
                  onClick={() => setShowOrderForm(true)}
                  className="w-full mt-4 py-3.5 rounded-2xl text-white font-bold text-base flex items-center justify-center gap-2"
                  style={{ backgroundColor: settings.primaryColor }}
                >
                  <Send size={18} />
                  إكمال الطلب
                </button>
              ) : (
                <div className="mt-4 space-y-3 fade-in">
                  <h3 className="font-bold text-lg">بيانات الطلب</h3>
                  <input
                    type="text"
                    placeholder="الاسم *"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    className="w-full p-3 border rounded-xl text-sm focus:outline-none focus:ring-2"
                    style={{ ['--tw-ring-color' as any]: settings.primaryColor }}
                  />
                  <input
                    type="tel"
                    placeholder="رقم الهاتف"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    className="w-full p-3 border rounded-xl text-sm focus:outline-none focus:ring-2"
                    dir="ltr"
                  />
                  {orderType === 'delivery' && (
                    <input
                      type="text"
                      placeholder="العنوان بالتفصيل *"
                      value={customerAddress}
                      onChange={e => setCustomerAddress(e.target.value)}
                      className="w-full p-3 border rounded-xl text-sm focus:outline-none focus:ring-2"
                    />
                  )}
                  <textarea
                    placeholder="ملاحظات إضافية (اختياري)"
                    value={customerNotes}
                    onChange={e => setCustomerNotes(e.target.value)}
                    className="w-full p-3 border rounded-xl text-sm focus:outline-none focus:ring-2 resize-none"
                    rows={2}
                  />
                  <button
                    onClick={sendWhatsApp}
                    disabled={!customerName.trim() || (orderType === 'delivery' && !customerAddress.trim())}
                    className="w-full py-3.5 rounded-2xl text-white font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50"
                    style={{ backgroundColor: '#25D366' }}
                  >
                    <MessageCircle size={20} />
                    إرسال عبر واتساب
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Menu Item Card Component
function MenuItemCard({ item, settings, categories, cart, orderType, onAdd, onUpdateQty, onClick }: {
  item: MenuItem;
  settings: any;
  categories: any[];
  cart: CartItem[];
  orderType: OrderType;
  onAdd: () => void;
  onUpdateQty: (d: number) => void;
  onClick: () => void;
}) {
  const cartItem = cart.find(c => c.item.id === item.id);
  const price = orderType === 'dine-in' ? item.dineInPrice : item.price;

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 menu-item-card flex" onClick={onClick}>
      <div className="w-28 h-28 flex-shrink-0">
        {item.image ? (
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-3xl" style={{ backgroundColor: `${settings.secondaryColor}15` }}>
            {categories.find(c => c.id === item.categoryId)?.icon || '🍽️'}
          </div>
        )}
      </div>
      <div className="flex-1 p-3 flex flex-col justify-between min-w-0">
        <div>
          <div className="flex items-start justify-between">
            <h3 className="font-bold text-sm leading-tight">{item.name}</h3>
            {item.popular && <Star size={14} className="text-yellow-500 flex-shrink-0 mt-0.5" fill="currentColor" />}
          </div>
          <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{item.description}</p>
        </div>
        <div className="flex items-center justify-between mt-2">
          <span className="font-bold text-sm" style={{ color: settings.primaryColor }}>
            {price} {settings.currency}
          </span>
          <div onClick={e => e.stopPropagation()}>
            {cartItem ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onUpdateQty(-1)}
                  className="w-7 h-7 rounded-full flex items-center justify-center border border-gray-200"
                >
                  {cartItem.quantity === 1 ? <Trash2 size={12} className="text-red-500" /> : <Minus size={12} />}
                </button>
                <span className="w-5 text-center font-bold text-xs">{cartItem.quantity}</span>
                <button
                  onClick={() => onUpdateQty(1)}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: settings.primaryColor }}
                >
                  <Plus size={12} />
                </button>
              </div>
            ) : (
              <button
                onClick={onAdd}
                className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-md"
                style={{ backgroundColor: settings.primaryColor }}
              >
                <Plus size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
