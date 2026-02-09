import React, { useState, useEffect } from 'react';
import { clientService, productService, invoiceService } from '../services/api';
import { Users, Package, FileText, TrendingUp, Clock, CheckCircle, PlusCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [stats, setStats] = useState({
        clients: 0,
        products: 0,
        invoices: 0,
        totalRevenue: 0,
        unpaidCount: 0
    });
    const [recentInvoices, setRecentInvoices] = useState([]);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const [clientsRes, productsRes, invoicesRes] = await Promise.all([
                clientService.getAll(),
                productService.getAll(),
                invoiceService.getAll()
            ]);

            const invoices = invoicesRes.data;
            const unpaid = invoices.filter(inv => inv.status === 'unpaid').length;
            const total = invoices.reduce((sum, inv) => sum + inv.totalTTC, 0);

            setStats({
                clients: clientsRes.data.length,
                products: productsRes.data.length,
                invoices: invoices.length,
                totalRevenue: total,
                unpaidCount: unpaid
            });

            setRecentInvoices(invoices.slice(0, 5));
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        }
    };

    const statCards = [
        { title: 'Total Clients', value: stats.clients, icon: Users, color: 'from-slate-700 to-slate-900' },
        { title: 'Produits Actifs', value: stats.products, icon: Package, color: 'from-slate-800 to-slate-950' },
        { title: 'Factures Émises', value: stats.invoices, icon: FileText, color: 'from-slate-700 to-slate-800' },
        { title: 'Chiffre d\'Affaires', value: `${stats.totalRevenue.toLocaleString('fr-FR', { minimumFractionDigits: 3 })} DT`, icon: TrendingUp, color: 'from-slate-900 to-black' },
    ];

    return (
        <div className="space-y-10">
            {/* Header section with quick action */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Tableau de bord</h1>
                    <p className="text-slate-500 font-medium">Bon retour ! Voici un aperçu de votre activité.</p>
                </div>
                <Link
                    to="/invoices/new"
                    className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95 text-sm"
                >
                    <PlusCircle size={18} />
                    Nouvelle Facture
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <div key={index} className={`bg-gradient-to-br ${card.color} p-6 rounded-2xl shadow-xl text-white relative overflow-hidden group`}>
                            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                                <Icon size={120} />
                            </div>
                            <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                                <div className="p-2 bg-white/10 rounded-lg w-fit">
                                    <Icon size={20} />
                                </div>
                                <div>
                                    <p className="text-xs font-black uppercase tracking-[0.2em] text-white/60 mb-1">{card.title}</p>
                                    <p className="text-2xl font-black tracking-tight">{card.value}</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Invoices Table */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Factures Récentes</h3>
                        <Link to="/invoices" className="text-slate-500 hover:text-slate-900 text-xs font-black uppercase tracking-wider flex items-center gap-1 transition-colors">
                            Voir tout <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                <tr>
                                    <th className="px-6 py-4">Référence</th>
                                    <th className="px-6 py-4">Client</th>
                                    <th className="px-6 py-4 text-right">Montant TTC</th>
                                    <th className="px-6 py-4 text-center">Statut</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {recentInvoices.map((inv) => (
                                    <tr key={inv._id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4 text-sm font-bold text-slate-900">{inv.invoiceNumber}</td>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-600">{inv.client?.nom || 'N/A'}</td>
                                        <td className="px-6 py-4 text-sm font-black text-slate-900 text-right font-mono">
                                            {inv.totalTTC.toLocaleString('fr-FR', { minimumFractionDigits: 3 })}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${inv.status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                                                }`}>
                                                {inv.status === 'paid' ? 'Payée' : 'Impayée'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {recentInvoices.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-10 text-center text-slate-400 font-medium italic">
                                            Aucune facture récente.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Payments Overview */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 flex flex-col justify-between">
                    <div>
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-8 border-b border-slate-50 pb-4">Statut des Paiements</h3>
                        <div className="space-y-6">
                            <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:shadow-md">
                                <div className="flex items-center space-x-4">
                                    <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
                                        <Clock size={24} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Attente</p>
                                        <p className="text-sm font-black text-slate-800 tracking-tight">Factures Impayées</p>
                                    </div>
                                </div>
                                <span className="text-2xl font-black text-slate-900 font-mono">{stats.unpaidCount}</span>
                            </div>

                            <div className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:shadow-md">
                                <div className="flex items-center space-x-4">
                                    <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl">
                                        <CheckCircle size={24} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Validé</p>
                                        <p className="text-sm font-black text-slate-800 tracking-tight">Factures Payées</p>
                                    </div>
                                </div>
                                <span className="text-2xl font-black text-slate-900 font-mono">{stats.invoices - stats.unpaidCount}</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 pt-8 border-t border-slate-50">
                        <div className="p-6 bg-slate-900 rounded-2xl text-center shadow-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-700"></div>
                            <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.3em] mb-4">Besoin d'aide ?</p>
                            <p className="text-white text-xs font-bold mb-6 px-2">Consultez la documentation ou contactez le support.</p>
                            <button className="w-full bg-white text-slate-900 hover:bg-slate-100 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95">
                                Support Technique
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
