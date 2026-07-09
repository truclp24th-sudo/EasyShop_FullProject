import React, { useState } from 'react';
import { X, Sparkles, Phone, User, MapPin, Award, CheckCircle, ShieldCheck, Clock, Truck, ShoppingBag, Eye, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppUser, Order } from '../types';

interface UserAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: AppUser[];
  currentUser: AppUser | null;
  orders?: Order[];
  onLogin: (phone: string) => boolean;
  onRegister: (name: string, phone: string, address: string, isMember: boolean) => AppUser;
  onLogout: () => void;
  message?: string;
}

export default function UserAuthModal({
  isOpen,
  onClose,
  users,
  currentUser,
  orders = [],
  onLogin,
  onRegister,
  onLogout,
  message
}: UserAuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [profileTab, setProfileTab] = useState<'membership' | 'orders'>('membership');
  
  // Login form
  const [loginPhone, setLoginPhone] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);

  // Register form
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regIsMember, setRegIsMember] = useState(true);
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState(false);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!loginPhone.trim()) return;

    const success = onLogin(loginPhone.trim());
    if (success) {
      setLoginSuccess(true);
      setTimeout(() => {
        setLoginSuccess(false);
        setLoginPhone('');
        onClose();
      }, 1500);
    } else {
      setLoginError('Số điện thoại chưa được đăng ký thành viên Esy Club. Vui lòng chuyển sang tab Đăng Ký để tạo tài khoản nhé!');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    if (!regName.trim() || !regPhone.trim() || !regAddress.trim()) {
      setRegError('Vui lòng nhập đầy đủ các trường thông tin bắt buộc.');
      return;
    }

    // Check if phone already registered
    const exists = users.some(u => u.phone === regPhone.trim());
    if (exists) {
      setRegError('Số điện thoại này đã được sử dụng. Vui lòng chuyển sang tab Đăng Nhập.');
      return;
    }

    onRegister(regName.trim(), regPhone.trim(), regAddress.trim(), regIsMember);
    setRegSuccess(true);
    setTimeout(() => {
      setRegSuccess(false);
      setRegName('');
      setRegPhone('');
      setRegAddress('');
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="auth-modal-title" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-gray-950/60 backdrop-blur-xs transition-opacity" 
          aria-hidden="true"
          onClick={onClose}
        />

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          className="inline-block align-bottom bg-white rounded-3xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full w-full p-6 sm:p-8 relative"
        >
          {/* Close Icon */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Account Details View (if already logged in) */}
          {currentUser ? (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-800 text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-gray-250">
                  Trang Quản Trị Người Dùng (Cá Nhân)
                </span>
                <div className="h-12 w-12 rounded-full bg-gray-150 text-gray-900 border border-gray-250 flex items-center justify-center font-bold text-lg mx-auto">
                  {currentUser.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-serif font-black text-gray-950 tracking-tight">{currentUser.name}</h3>
                  <p className="text-xs text-gray-400 font-semibold mt-0.5">Thành viên Esy Club VIP</p>
                </div>
              </div>

              {/* Profile Sub-tabs */}
              <div className="flex border-b border-gray-150 gap-2">
                <button
                  onClick={() => setProfileTab('membership')}
                  className={`flex-1 pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer text-center ${
                    profileTab === 'membership'
                      ? 'border-gray-950 text-gray-950'
                      : 'border-transparent text-gray-400 hover:text-gray-600'
                  }`}
                >
                  Thẻ Thành Viên
                </button>
                <button
                  onClick={() => setProfileTab('orders')}
                  className={`flex-1 pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer text-center flex items-center justify-center gap-1.5 ${
                    profileTab === 'orders'
                      ? 'border-gray-950 text-gray-950'
                      : 'border-transparent text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Đơn Hàng ({orders.filter(o => o.customerPhone === currentUser.phone).length})
                </button>
              </div>

              <div className="space-y-4">
                {profileTab === 'membership' ? (
                  <div className="space-y-5">
                    {/* Membership Card representation */}
                    {currentUser.isMember ? (
                      <div className="relative overflow-hidden rounded-2xl p-5 text-white shadow-xl bg-gradient-to-tr from-gray-900 via-gray-950 to-neutral-800 border border-gray-800 flex flex-col justify-between h-44">
                        {/* Decorative silk waves inside the card */}
                        <div className="absolute inset-0 bg-radial from-white/10 to-transparent pointer-events-none" />
                        <div className="absolute top-[-20%] right-[-10%] w-32 h-32 rounded-full bg-slate-100/10 blur-xl pointer-events-none" />
                        
                        <div className="flex justify-between items-start relative z-10">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 block">ESY CLUB MEMBERSHIP</span>
                            <span className="inline-flex items-center gap-1 bg-yellow-500/10 text-yellow-500 font-extrabold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-yellow-500/20 mt-1">
                              ✨ Hạng Gold Member
                            </span>
                          </div>
                          <span className="text-lg font-serif tracking-[0.2em] text-white">ESY</span>
                        </div>

                        <div className="space-y-1 relative z-10">
                          <span className="text-[9px] font-medium text-gray-500 block uppercase tracking-wider">Mã số thẻ</span>
                          <p className="text-sm font-mono font-bold tracking-widest text-gray-200">
                            {currentUser.memberCardNo?.replace('AURA', 'ESY') || 'ESY-XXXX-XXXX'}
                          </p>
                        </div>

                        <div className="flex justify-between items-end border-t border-white/10 pt-2.5 relative z-10">
                          <div>
                            <span className="text-[9px] text-gray-500 block uppercase">Họ & Tên</span>
                            <p className="text-xs font-bold text-white tracking-wide">{currentUser.name}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] text-gray-500 block uppercase">Điểm tích lũy</span>
                            <p className="text-xs font-black text-yellow-400 font-mono">{currentUser.memberPoints} điểm</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-center space-y-3">
                        <p className="text-xs text-gray-500 font-semibold">Bạn hiện là khách hàng thường và chưa đăng ký Thẻ thành viên VIP.</p>
                        <button
                          onClick={() => {
                            onRegister(currentUser.name, currentUser.phone, currentUser.address, true);
                          }}
                          className="w-full py-2.5 rounded-xl bg-gray-950 text-white font-bold text-xs uppercase tracking-wider hover:bg-black transition-colors cursor-pointer"
                        >
                          Kích Hoạt Thẻ Thành Viên Miễn Phí
                        </button>
                      </div>
                    )}

                    {/* User Address & Phone */}
                    <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs space-y-3 font-semibold text-gray-600">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-500" />
                        <span>Số điện thoại: <span className="text-gray-900">{currentUser.phone}</span></span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-gray-500 shrink-0 mt-0.5" />
                        <span>Địa chỉ giao hàng mặc định: <br />
                        <span className="text-gray-900 block mt-0.5">{currentUser.address}</span>
                        </span>
                      </div>
                    </div>

                    {/* Member privileges list */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">Đặc quyền thẻ Esy Club</span>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-600 font-bold">
                        <div className="flex items-center gap-1.5 bg-gray-50 p-2 rounded-lg border border-gray-150">
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>Tích điểm 5% đơn hàng</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-gray-50 p-2 rounded-lg border border-gray-150">
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>Miễn phí giao hàng &gt;150k</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-gray-50 p-2 rounded-lg border border-gray-150">
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>Ưu đãi sinh nhật VIP</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-gray-50 p-2 rounded-lg border border-gray-150">
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>Hỗ trợ kỹ thuật 24/7</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">Trạng thái xử lý & Giao hàng</span>
                    <div className="max-h-[340px] overflow-y-auto pr-1 space-y-3 scrollbar-thin">
                      {orders.filter(o => o.customerPhone === currentUser.phone).length === 0 ? (
                        <div className="text-center py-10 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 text-gray-400 space-y-2">
                          <ShoppingBag className="h-8 w-8 mx-auto opacity-35" />
                          <p className="text-xs font-bold">Bạn chưa có đơn đặt hàng nào!</p>
                          <p className="text-[10px] text-gray-400">Đơn hàng của bạn sau khi thanh toán sẽ hiển thị đầy đủ quy trình ở đây.</p>
                        </div>
                      ) : (
                        orders.filter(o => o.customerPhone === currentUser.phone).map((order) => (
                          <div key={order.id} className="p-3.5 bg-gray-50/60 rounded-2xl border border-gray-150 hover:bg-gray-50 transition-colors space-y-3.5">
                            <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                              <span>Mã đơn: <span className="text-gray-950 font-mono font-black">{order.id}</span></span>
                              <span>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</span>
                            </div>

                            {/* Product List summary */}
                            <div className="pt-1.5 border-t border-gray-200/50 text-[11px] font-bold text-gray-800 space-y-1">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center">
                                  <span className="truncate max-w-[200px] font-medium text-gray-600">{item.productName}</span>
                                  <span className="text-gray-500">x{item.quantity}</span>
                                </div>
                              ))}
                            </div>

                            {/* Total Price */}
                            <div className="flex justify-between items-center pt-1.5 border-t border-gray-200/50 text-xs">
                              <span className="font-bold text-gray-400">Tổng thanh toán:</span>
                              <span className="font-black text-gray-950 font-mono">{order.total.toLocaleString('vi-VN')}đ</span>
                            </div>

                            {/* Tracker Stepper */}
                            <div className="pt-2 border-t border-gray-200/50 space-y-3">
                              {order.orderStatus === 'CANCELLED' ? (
                                <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-red-600 bg-red-50/50 py-1.5 px-2.5 rounded-lg border border-red-100">
                                  <span>❌ Đơn hàng đã bị hủy</span>
                                </div>
                              ) : (
                                <div className="space-y-3">
                                  {/* Visual 4-step progress bar */}
                                  <div className="grid grid-cols-4 gap-1 relative text-[8px] text-center font-bold text-gray-400">
                                    {/* Line backgrounds */}
                                    <div className="absolute top-2.5 left-[12%] right-[12%] h-[2px] bg-gray-200 -z-0" />
                                    <div className="absolute top-2.5 left-[12%] h-[2px] bg-gray-950 -z-0 transition-all duration-500" style={{
                                      width: order.orderStatus === 'RECEIVED' ? '0%' :
                                             order.orderStatus === 'PREPARING' ? '33%' :
                                             order.orderStatus === 'DELIVERING' ? '66%' :
                                             order.orderStatus === 'COMPLETED' ? '100%' : '0%'
                                    }} />

                                    {/* Step 1: Chờ xác nhận */}
                                    <div className="space-y-1 relative z-10 flex flex-col items-center">
                                      <div className={`h-5 w-5 rounded-full flex items-center justify-center border text-[9px] ${
                                        ['RECEIVED', 'PREPARING', 'DELIVERING', 'COMPLETED'].includes(order.orderStatus)
                                          ? 'bg-gray-950 border-gray-950 text-white shadow-xs'
                                          : 'bg-white border-gray-250 text-gray-400'
                                      }`}>
                                        1
                                      </div>
                                      <span className={['RECEIVED', 'PREPARING', 'DELIVERING', 'COMPLETED'].includes(order.orderStatus) ? 'text-gray-950 font-extrabold' : ''}>
                                        Chờ xác nhận
                                      </span>
                                    </div>

                                    {/* Step 2: Chờ lấy hàng */}
                                    <div className="space-y-1 relative z-10 flex flex-col items-center">
                                      <div className={`h-5 w-5 rounded-full flex items-center justify-center border text-[9px] ${
                                        ['PREPARING', 'DELIVERING', 'COMPLETED'].includes(order.orderStatus)
                                          ? 'bg-gray-950 border-gray-950 text-white shadow-xs'
                                          : 'bg-white border-gray-250 text-gray-400'
                                      }`}>
                                        2
                                      </div>
                                      <span className={['PREPARING', 'DELIVERING', 'COMPLETED'].includes(order.orderStatus) ? 'text-gray-950 font-extrabold' : ''}>
                                        Chờ lấy hàng
                                      </span>
                                    </div>

                                    {/* Step 3: Chờ giao hàng */}
                                    <div className="space-y-1 relative z-10 flex flex-col items-center">
                                      <div className={`h-5 w-5 rounded-full flex items-center justify-center border text-[9px] ${
                                        ['DELIVERING', 'COMPLETED'].includes(order.orderStatus)
                                          ? 'bg-gray-950 border-gray-950 text-white shadow-xs'
                                          : 'bg-white border-gray-250 text-gray-400'
                                      }`}>
                                        3
                                      </div>
                                      <span className={['DELIVERING', 'COMPLETED'].includes(order.orderStatus) ? 'text-gray-950 font-extrabold' : ''}>
                                        Chờ giao hàng
                                      </span>
                                    </div>

                                    {/* Step 4: Đánh giá */}
                                    <div className="space-y-1 relative z-10 flex flex-col items-center">
                                      <div className={`h-5 w-5 rounded-full flex items-center justify-center border text-[9px] ${
                                        order.orderStatus === 'COMPLETED'
                                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs animate-pulse'
                                          : 'bg-white border-gray-250 text-gray-400'
                                      }`}>
                                        {order.orderStatus === 'COMPLETED' ? '✓' : '4'}
                                      </div>
                                      <span className={order.orderStatus === 'COMPLETED' ? 'text-emerald-600 font-extrabold' : ''}>
                                        Đánh giá
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Logout CTA */}
              <button
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="w-full py-3 rounded-xl border border-red-250 text-red-600 bg-red-50/50 hover:bg-red-50 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Đăng Xuất Khỏi Tài Khoản
              </button>
            </div>
          ) : (
            /* Login / Register tabs view */
            <div className="space-y-6">
              
              {/* Header Info */}
              <div className="space-y-2">
                <h2 className="text-xl font-serif font-black text-gray-950 tracking-tight flex items-center gap-2">
                  <Sparkles className="h-5.5 w-5.5 text-gray-700 animate-pulse" />
                  Trang Quản Trị Người Dùng
                </h2>
                <p className="text-xs text-gray-400">Vui lòng đăng nhập hoặc đăng ký tài khoản thành viên để tiếp tục mua hàng và quản lý tài khoản.</p>
              </div>

              {message && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold leading-relaxed flex items-start gap-2">
                  <span className="text-amber-500 shrink-0">⚠️</span>
                  <span>{message}</span>
                </div>
              )}

              {/* Tabs button header */}
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => { setActiveTab('login'); setLoginError(''); }}
                  className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'login'
                      ? 'border-gray-950 text-gray-950'
                      : 'border-transparent text-gray-400 hover:text-gray-700'
                  }`}
                >
                  Đăng Nhập
                </button>
                <button
                  onClick={() => { setActiveTab('register'); setRegError(''); }}
                  className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'register'
                      ? 'border-gray-950 text-gray-950'
                      : 'border-transparent text-gray-400 hover:text-gray-700'
                  }`}
                >
                  Đăng Ký Thành Viên
                </button>
              </div>

              {/* Tab Contents */}
              <AnimatePresence mode="wait">
                {activeTab === 'login' ? (
                  <motion.form
                    key="login-form-tab"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    onSubmit={handleLoginSubmit}
                    className="space-y-4"
                  >
                    {loginSuccess && (
                      <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-150 flex items-center gap-1.5">
                        <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>Đăng nhập thành công! Đang đồng bộ hóa...</span>
                      </div>
                    )}

                    {loginError && (
                      <div className="p-3.5 rounded-2xl bg-red-50 text-red-600 text-xs font-bold border border-red-150 leading-relaxed">
                        ⚠️ {loginError}
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Số điện thoại thành viên *</label>
                      <div className="relative flex items-center">
                        <Phone className="h-4 w-4 text-gray-400 absolute left-3" />
                        <input
                          type="tel"
                          required
                          placeholder="Nhập số điện thoại đã đăng ký (Ví dụ: 0912345678)"
                          value={loginPhone}
                          onChange={(e) => setLoginPhone(e.target.value)}
                          className="w-full text-xs font-semibold p-3.5 pl-10 rounded-xl border border-gray-200 focus:outline-hidden focus:border-gray-400 bg-white"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-gray-950 text-white font-extrabold text-xs uppercase tracking-widest hover:bg-black transition-colors cursor-pointer"
                    >
                      Xác Nhận Đăng Nhập
                    </button>

                    <div className="p-4 rounded-2xl bg-gray-50 border border-gray-150 text-[10px] text-gray-400 leading-relaxed font-semibold">
                      💡 <span className="text-gray-600 font-bold">Mẹo thành viên:</span> Bạn có thể đăng ký tài khoản mới cực nhanh bằng tab **Đăng Ký** bên cạnh, hoặc tích hợp tạo tài khoản ngay trong lúc thanh toán đơn hàng.
                    </div>
                  </motion.form>
                ) : (
                  <motion.form
                    key="register-form-tab"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    onSubmit={handleRegisterSubmit}
                    className="space-y-4"
                  >
                    {regSuccess && (
                      <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-150 flex items-center gap-1.5">
                        <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>Đăng ký thành viên Esy Club thành công!</span>
                      </div>
                    )}

                    {regError && (
                      <div className="p-3.5 rounded-2xl bg-red-50 text-red-600 text-xs font-bold border border-red-150">
                        ⚠️ {regError}
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Họ và tên *</label>
                      <div className="relative flex items-center">
                        <User className="h-4 w-4 text-gray-400 absolute left-3" />
                        <input
                          type="text"
                          required
                          placeholder="Ví dụ: Nguyễn Khánh Linh"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          className="w-full text-xs font-semibold p-3.5 pl-10 rounded-xl border border-gray-200 focus:outline-hidden focus:border-gray-400 bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Số điện thoại *</label>
                      <div className="relative flex items-center">
                        <Phone className="h-4 w-4 text-gray-400 absolute left-3" />
                        <input
                          type="tel"
                          required
                          placeholder="Ví dụ: 0987654321"
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          className="w-full text-xs font-semibold p-3.5 pl-10 rounded-xl border border-gray-200 focus:outline-hidden focus:border-gray-400 bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">Địa chỉ nhận hàng mặc định *</label>
                      <div className="relative flex items-center">
                        <MapPin className="h-4 w-4 text-gray-400 absolute left-3 shrink-0" />
                        <input
                          type="text"
                          required
                          placeholder="Ví dụ: 25 Lê Duẩn, Quận 1, TP.HCM"
                          value={regAddress}
                          onChange={(e) => setRegAddress(e.target.value)}
                          className="w-full text-xs font-semibold p-3.5 pl-10 rounded-xl border border-gray-200 focus:outline-hidden focus:border-gray-400 bg-white"
                        />
                      </div>
                    </div>

                    {/* Member registration options */}
                    <div className="p-3.5 rounded-2xl border-2 border-gray-150 bg-gray-50/50 flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        id="regIsMember"
                        checked={regIsMember}
                        onChange={(e) => setRegIsMember(e.target.checked)}
                        className="mt-1 h-4 w-4 rounded-sm border-gray-300 text-gray-900 focus:ring-gray-900 cursor-pointer"
                      />
                      <label htmlFor="regIsMember" className="text-xs font-semibold text-gray-700 leading-relaxed cursor-pointer select-none">
                        <span className="text-gray-950 font-black block">Kích hoạt Thẻ Thành Viên Esy Club VIP</span>
                        Tặng ngay 100 điểm thưởng chào mừng, tích điểm 5% giá trị mỗi đơn hàng tiếp theo để quy đổi quà và free-shipping.
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-gray-950 text-white font-extrabold text-xs uppercase tracking-widest hover:bg-black transition-colors cursor-pointer"
                    >
                      Đăng Ký Tài Khoản
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>

            </div>
          )}

        </motion.div>
      </div>
    </div>
  );
}
