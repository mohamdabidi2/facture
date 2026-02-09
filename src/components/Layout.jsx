import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { Menu, LogOut, User } from 'lucide-react';

const Layout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="flex bg-slate-50 min-h-screen">
            <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

            <div className="flex-1 flex flex-col min-w-0">
                <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-30 shadow-sm">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                        >
                            <Menu size={24} />
                        </button>
                        <div className="hidden sm:block">
                            <h2 className="text-sm font-black text-slate-800 uppercase tracking-widest">FactuGen Pro</h2>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Gestion de Facturation</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-full">
                            <div className="w-8 h-8 bg-slate-800 text-white rounded-full flex items-center justify-center">
                                <User size={16} />
                            </div>
                            <span className="hidden md:inline text-xs font-black text-slate-700 uppercase tracking-wider">Admin</span>
                        </div>
                    </div>
                </header>

                <main className="p-6 lg:p-10 flex-1">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
