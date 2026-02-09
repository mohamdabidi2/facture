import React, { useState, useEffect } from 'react';
import { invoiceService } from '../services/api';
import { Plus, Trash2, Download, Calendar, User, DollarSign, Eye, Search, Filter, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import generatePDF from '../utils/generatePDF'; // Keep for background logic if needed, but we use window.print in InvoicePreview
import InvoicePreview from '../components/InvoicePreview';

const Invoices = () => {
    const [invoices, setInvoices] = useState([]);
    const [previewInvoice, setPreviewInvoice] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const response = await invoiceService.getAll();
            // Sort by date descending
            const sorted = response.data.sort((a, b) => new Date(b.date) - new Date(a.date));
            setInvoices(sorted);
        } catch (error) {
            console.error('Error fetching invoices:', error);
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            await invoiceService.update(id, { status: newStatus });
            fetchInvoices();
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cette facture ?')) {
            try {
                await invoiceService.delete(id);
                fetchInvoices();
            } catch (error) {
                console.error('Error deleting invoice:', error);
            }
        }
    };

    const filteredInvoices = invoices.filter(inv =>
        inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.client?.nom?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Historique des Factures</h2>
                    <p className="text-slate-500 font-medium">Consultez, gérez et imprimez vos factures.</p>
                </div>
                <Link
                    to="/invoices/new"
                    className="inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-black text-white px-6 py-3 rounded-xl font-black transition-all shadow-lg active:scale-95 text-sm uppercase tracking-widest"
                >
                    <Plus size={18} />
                    Nouvelle Facture
                </Link>
            </header>

            {/* Filter & Search Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Rechercher par N° ou client..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white outline-none transition-all text-sm font-medium"
                    />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
                        <Filter size={16} /> Filtres
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {/* Desktop Table View */}
                <div className="hidden lg:block">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-200">
                                <th className="px-6 py-5">N° Facture</th>
                                <th className="px-6 py-5">Date d'émission</th>
                                <th className="px-6 py-5">Client</th>
                                <th className="px-6 py-5 text-right">Montant TTC</th>
                                <th className="px-6 py-5 text-center">État</th>
                                <th className="px-6 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredInvoices.map((inv) => (
                                <tr key={inv._id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-5 font-black text-slate-800">{inv.invoiceNumber}</td>
                                    <td className="px-6 py-5 text-sm font-medium text-slate-500 tracking-tight">
                                        <div className="flex items-center gap-2">
                                            <Calendar size={14} className="text-slate-300" />
                                            {new Date(inv.date).toLocaleDateString('fr-FR')}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="text-sm font-black text-slate-800">{inv.client?.nom || 'Client N/A'}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{inv.client?.MF || 'Sans MF'}</div>
                                    </td>
                                    <td className="px-6 py-5 text-right font-black text-slate-900 font-mono tracking-tighter">
                                        {inv.totalTTC.toLocaleString('fr-FR', { minimumFractionDigits: 3 })} <span className="text-[10px] ml-1 text-slate-400">DT</span>
                                    </td>
                                    <td className="px-6 py-5 text-center">
                                        <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${inv.status === 'paid' ? 'bg-emerald-50 text-emerald-600' :
                                            inv.status === 'unpaid' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500'
                                            }`}>
                                            {inv.status === 'paid' ? 'Payée' : inv.status === 'unpaid' ? 'En attente' : 'Partielle'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {inv.status !== 'paid' && (
                                                <button
                                                    onClick={() => handleStatusChange(inv._id, 'paid')}
                                                    className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white rounded-lg transition-all"
                                                    title="Marquer comme payée"
                                                >
                                                    <CheckCircle size={16} />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => setPreviewInvoice(inv)}
                                                className="p-2 bg-slate-100 text-slate-600 hover:bg-slate-800 hover:text-white rounded-lg transition-all"
                                                title="Voir l'aperçu"
                                            >
                                                <Eye size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(inv._id)} className="p-2 bg-slate-50 text-slate-300 hover:bg-red-500 hover:text-white rounded-lg transition-all" title="Supprimer">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="lg:hidden divide-y divide-slate-100">
                    {filteredInvoices.map((inv) => (
                        <div key={inv._id} className="p-5 space-y-5 bg-white active:bg-slate-50 transition-colors">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Facture N°</div>
                                    <div className="text-lg font-black text-slate-900 tracking-tight">{inv.invoiceNumber}</div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${inv.status === 'paid' ? 'bg-emerald-50 text-emerald-600' :
                                    inv.status === 'unpaid' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500'
                                    }`}>
                                    {inv.status === 'paid' ? 'Payée' : 'Attente'}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Client</p>
                                    <p className="text-sm font-bold text-slate-700 truncate">{inv.client?.nom || 'N/A'}</p>
                                </div>
                                <div className="space-y-1 text-right">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Date</p>
                                    <p className="text-sm font-bold text-slate-700">{new Date(inv.date).toLocaleDateString('fr-FR')}</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-slate-900 rounded-2xl shadow-inner relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 rounded-full -mr-8 -mt-8"></div>
                                <div className="relative z-10">
                                    <p className="text-[10px] font-black text-white/40 uppercase tracking-widest leading-none mb-1">Montant TTC</p>
                                    <p className="text-xl font-black text-white font-mono tracking-tighter">
                                        {inv.totalTTC.toLocaleString('fr-FR', { minimumFractionDigits: 3 })} <span className="text-xs opacity-50 ml-1">DT</span>
                                    </p>
                                </div>
                                <div className="relative z-10 flex gap-2">
                                    {inv.status !== 'paid' && (
                                        <button
                                            onClick={() => handleStatusChange(inv._id, 'paid')}
                                            className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-transform"
                                        >
                                            <CheckCircle size={18} />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setPreviewInvoice(inv)}
                                        className="w-10 h-10 bg-white text-slate-900 rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-transform"
                                    >
                                        <Eye size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(inv._id)}
                                        className="w-10 h-10 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl flex items-center justify-center active:scale-90 transition-transform"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {filteredInvoices.length === 0 && (
                        <div className="p-10 text-center space-y-4">
                            <div className="w-16 h-16 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto">
                                <Search size={32} />
                            </div>
                            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Aucunate facture trouvée</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Preview Modal */}
            {previewInvoice && (
                <InvoicePreview
                    invoice={previewInvoice}
                    onClose={() => setPreviewInvoice(null)}
                />
            )}
        </div>
    );
};

export default Invoices;
