
import React, { useState, useEffect, useCallback } from 'react';
import { Role, User, Booking } from './types.ts';
import Login from './components/Login.tsx';
import ChatWindow from './components/ChatWindow.tsx';
import AdminDashboard from './components/AdminDashboard.tsx';
import PromotionsSidebar from './components/PromotionsSidebar.tsx';
import { ADMIN_PASSWORD } from './constants.ts';
import { gasService } from './services/gasService.ts';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [scriptUrl, setScriptUrl] = useState<string>(localStorage.getItem('gas_script_url') || '');
  const [lastSync, setLastSync] = useState<Date>(new Date());
  const [isConnected, setIsConnected] = useState<boolean>(false);

  const loadBookings = useCallback(async () => {
    if (!localStorage.getItem('gas_script_url')) return;
    try {
      const data = await gasService.fetchBookings();
      setBookings(data);
      setLastSync(new Date());
      setIsConnected(true);
    } catch (e) {
      console.error("Sync Failed:", e);
      setIsConnected(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadBookings();
      const interval = setInterval(loadBookings, user.role === Role.ADMIN ? 5000 : 30000);
      return () => clearInterval(interval);
    }
  }, [user, loadBookings]);

  const handleLogin = async (identifier: string, type: Role, customUrl?: string) => {
    if (customUrl) {
      localStorage.setItem('gas_script_url', customUrl);
      setScriptUrl(customUrl);
    }

    if (type === Role.ADMIN) {
      if (identifier === ADMIN_PASSWORD) {
        setUser({ role: Role.ADMIN });
        setIsConnected(true);
      } else {
        alert("รหัสผ่านไม่ถูกต้อง");
      }
    } else {
      setUser({ phone: identifier, role: Role.CUSTOMER });
      try {
        await gasService.syncCustomer(identifier);
        setIsConnected(true);
      } catch (e) {
        console.warn("เข้าสู่ระบบโหมดจำกัด (Offline)");
      }
    }
  };

  const handleLogout = () => {
    setUser(null);
    setIsConnected(false);
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await gasService.updateStatus(id, status);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: status as any } : b));
    } catch (e) {
      alert("ไม่สามารถอัปเดตสถานะได้");
    }
  };

  const handleFullUpdate = async (updatedBooking: Booking) => {
    try {
      await gasService.updateBooking(updatedBooking);
      setBookings(prev => prev.map(b => b.id === updatedBooking.id ? updatedBooking : b));
    } catch (e) {
      alert("ไม่สามารถแก้ไขข้อมูลได้");
      throw e;
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!confirm('ยืนยันการลบการจอง?')) return;
    try {
      await gasService.deleteBooking(id);
      setBookings(prev => prev.filter(b => b.id !== id));
    } catch (e) {
      alert("ลบไม่สำเร็จ");
    }
  };

  const addBooking = async (bookingData: Partial<Booking>): Promise<Booking> => {
    const newBooking: Omit<Booking, 'id'> = {
      phone: user?.phone || 'Guest',
      customerName: user?.phone || 'Guest',
      date: bookingData.date || '',
      time: bookingData.time || '',
      service: bookingData.service || 'ตัดผมธรรมดา',
      duration: bookingData.duration || 30,
      status: 'pending' as const,
    };
    
    try {
      const scriptUrl = localStorage.getItem('gas_script_url');
      const response = await fetch(scriptUrl!, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action: 'saveBooking', data: newBooking })
      });
      const result = await response.json();
      await loadBookings();
      return { ...newBooking, id: result.id || `BK-${Date.now()}` } as Booking;
    } catch (e) {
      return { ...newBooking, id: `LOCAL-${Date.now()}` } as Booking;
    }
  };

  if (!user) return <Login onLogin={handleLogin} initialUrl={scriptUrl} />;

  return (
    <div className="flex flex-col h-screen bg-slate-950 overflow-hidden text-slate-100 font-sans">
      <header className="flex justify-between items-center p-4 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 z-50 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-9 h-9 bg-amber-500 rounded-xl flex items-center justify-center text-slate-950 text-xl shadow-lg">
            💈
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-widest">Smart Barber</h1>
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]' : 'bg-red-500'}`}></div>
              <span className="text-[9px] text-slate-500 font-bold uppercase">{isConnected ? 'Live Streaming' : 'Offline'}</span>
            </div>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className="px-4 py-1.5 text-[10px] font-black uppercase bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-all"
        >
          Logout
        </button>
      </header>

      <main className="flex-1 overflow-hidden">
        {user.role === Role.ADMIN ? (
          <div className="h-full flex flex-col lg:flex-row p-4 gap-4">
            <div className="flex-1 overflow-y-auto">
              <AdminDashboard 
                bookings={bookings} 
                onDelete={handleDeleteBooking} 
                scriptUrl={scriptUrl}
                onRefresh={loadBookings}
                onUpdateStatus={handleUpdateStatus}
                onFullUpdate={handleFullUpdate}
                lastSync={lastSync}
              />
            </div>
            <div className="w-full lg:w-[400px] bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl shrink-0 overflow-hidden">
              <ChatWindow role={Role.ADMIN} bookings={bookings} onNewBooking={addBooking} />
            </div>
          </div>
        ) : (
          <div className="h-full max-w-7xl mx-auto flex flex-col lg:flex-row p-4 gap-6">
            <aside className="hidden lg:block w-72 shrink-0">
              <PromotionsSidebar />
            </aside>
            <div className="flex-1 bg-slate-900/60 backdrop-blur-xl rounded-[2.5rem] border border-slate-800 shadow-2xl overflow-hidden relative">
              <ChatWindow role={Role.CUSTOMER} bookings={bookings} onNewBooking={addBooking} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
