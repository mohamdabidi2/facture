import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    Package,
    FileText,
    Settings,
    PlusCircle,
    X,
    ChevronRight
} from 'lucide-react';

const Sidebar = ({ isOpen, setIsOpen }) => {
    const location = useLocation();

    const menuItems = [
        { name: 'Tableau de bord', path: '/', icon: LayoutDashboard },
        { name: 'Factures', path: '/invoices', icon: FileText },
        { name: 'Nouvelle Facture', path: '/invoices/new', icon: PlusCircle },
        { name: 'Clients', path: '/clients', icon: Users },
        { name: 'Produits', path: '/products', icon: Package },
        { name: 'Paramètres', path: '/settings', icon: Settings },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 text-slate-300 shadow-2xl transform transition-transform duration-300 ease-in-out border-r border-slate-800
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0
      `}>
                <div className="p-8 border-b border-slate-800 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                            <FileText size={20} className="text-slate-900" />
                        </div>
                        <h1 className="text-xl font-black text-white uppercase tracking-widest">FactuGen</h1>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="lg:hidden text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="px-4 py-8 space-y-2 overflow-y-auto h-[calc(100vh-100px)] flex flex-col justify-between">
                    <div>
                        <p className="px-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Menu Principal</p>
                        <nav className="space-y-1">
                            {menuItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link
                                        key={item.name}
                                        to={item.path}
                                        onClick={() => setIsOpen(false)}
                                        className={`group flex items-center justify-between p-4 rounded-xl transition-all duration-200 ${isActive
                                            ? 'bg-slate-800 text-white shadow-lg'
                                            : 'hover:bg-slate-800/50 hover:text-white'
                                            }`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <Icon size={20} className={isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'} />
                                            <span className="font-bold text-sm tracking-wide">{item.name}</span>
                                        </div>
                                        {isActive && <ChevronRight size={14} className="text-slate-500" />}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="mt-auto px-4 pt-8">
                        <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-800 space-y-4">
                            <div>
                                <h4 className="text-white font-black text-sm tracking-tight text-center">Support Technique</h4>
                                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1 text-center">Assistance 24/7</p>
                            </div>
                            <a
                                href="https://wa.me/21694343077"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 w-full py-3 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-xl transition-all font-black text-xs uppercase tracking-widest active:scale-95 shadow-lg shadow-[#25D366]/20"
                            >
                                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                </svg>
                                WhatsApp
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
