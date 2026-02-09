import React, { useState, useEffect } from 'react';
import { clientService, productService, invoiceService } from '../services/api';
import { Plus, Trash2, Save, ShoppingCart, UserPlus, Calendar, CreditCard, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CreateInvoice = () => {
    const navigate = useNavigate();
    const [clients, setClients] = useState([]);
    const [availableProducts, setAvailableProducts] = useState([]);
    const [invoice, setInvoice] = useState({
        clientId: '',
        date: new Date().toISOString().split('T')[0],
        products: [{ nom: '', quantity: 1, prix: 0, tva: 19, total: 0, manualTvaEnabled: false }],
        paymentMethod: 'Espèces',
        notes: ''
    });

    const [totals, setTotals] = useState({ ht: 0, tva: 0, ttc: 0 });

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        calculateTotals();
    }, [invoice.products]);

    const fetchData = async () => {
        try {
            const [cRes, pRes] = await Promise.all([
                clientService.getAll(),
                productService.getAll()
            ]);
            setClients(cRes.data);
            setAvailableProducts(pRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const calculateTotals = () => {
        const ht = invoice.products.reduce((sum, p) => sum + (p.prix * p.quantity), 0);
        const tva = invoice.products.reduce((sum, p) => sum + (p.prix * p.quantity * (p.tva / 100)), 0);
        const ttc = ht + tva;
        setTotals({ ht, tva, ttc });
    };

    const handleAddLine = () => {
        setInvoice({
            ...invoice,
            products: [...invoice.products, { nom: '', quantity: 1, prix: 0, tva: 19, total: 0, manualTvaEnabled: false }]
        });
    };

    const handleRemoveLine = (index) => {
        if (invoice.products.length === 1) return;
        const newProducts = invoice.products.filter((_, i) => i !== index);
        setInvoice({ ...invoice, products: newProducts });
    };

    const handleProductSelect = (index, productId) => {
        const product = availableProducts.find(p => p._id === productId);
        if (!product) return;

        const newProducts = [...invoice.products];
        newProducts[index] = {
            ...newProducts[index],
            nom: product.nom,
            prix: product.prix,
            tva: product.tva,
            manualTvaEnabled: false,
            total: product.prix * newProducts[index].quantity
        };
        setInvoice({ ...invoice, products: newProducts });
    };

    const handleLineChange = (index, field, value) => {
        const newProducts = [...invoice.products];
        newProducts[index][field] = value;

        if (field === 'prix' || field === 'quantity') {
            newProducts[index].total = newProducts[index].prix * newProducts[index].quantity;
        }

        setInvoice({ ...invoice, products: newProducts });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!invoice.clientId) return alert('Veuillez sélectionner un client.');

        try {
            const payload = {
                client: invoice.clientId,
                date: invoice.date,
                products: invoice.products,
                totalHT: totals.ht,
                totalTVA: totals.tva,
                totalTTC: totals.ttc,
                paymentMethod: invoice.paymentMethod,
                notes: invoice.notes
            };
            await invoiceService.create(payload);
            navigate('/invoices');
        } catch (error) {
            alert('Erreur lors de la création de la facture');
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight">Nouvelle Facture</h2>
                    <p className="text-slate-500 mt-1">Créez et enregistrez une nouvelle transaction.</p>
                </div>
            </header>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Information de base */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
                        <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                            <UserPlus size={16} className="text-slate-400" /> Client
                        </label>
                        <select
                            required
                            value={invoice.clientId}
                            onChange={(e) => setInvoice({ ...invoice, clientId: e.target.value })}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white outline-none transition-all text-slate-800"
                        >
                            <option value="">Sélectionner un client</option>
                            {clients.map(c => <option key={c._id} value={c._id}>{c.nom}</option>)}
                        </select>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
                        <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                            <Calendar size={16} className="text-slate-400" /> Date
                        </label>
                        <input
                            type="date"
                            required
                            value={invoice.date}
                            onChange={(e) => setInvoice({ ...invoice, date: e.target.value })}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white outline-none transition-all text-slate-800"
                        />
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
                        <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                            <CreditCard size={16} className="text-slate-400" /> Paiement
                        </label>
                        <select
                            value={invoice.paymentMethod}
                            onChange={(e) => setInvoice({ ...invoice, paymentMethod: e.target.value })}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white outline-none transition-all text-slate-800"
                        >
                            <option value="Espèces">Espèces</option>
                            <option value="Chèque">Chèque</option>
                            <option value="Virement">Virement</option>
                            <option value="Traite">Traite</option>
                        </select>
                    </div>
                </section>

                {/* Liste des produits */}
                <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="px-6 py-5 bg-slate-50 border-b flex justify-between items-center">
                        <h3 className="font-black text-slate-800 flex items-center gap-2 uppercase text-sm tracking-widest">
                            <ShoppingCart size={18} className="text-slate-400" /> Produits & Services
                        </h3>
                        <button
                            type="button"
                            onClick={handleAddLine}
                            className="bg-slate-800 text-white hover:bg-slate-900 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-md active:scale-95"
                        >
                            <Plus size={14} /> Ajouter une ligne
                        </button>
                    </div>

                    {/* Table View - Desktop */}
                    <div className="hidden lg:block">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-slate-100 text-slate-500 text-[10px] font-black uppercase tracking-widest border-b border-slate-200">
                                    <th className="px-6 py-4 text-left">Désignation</th>
                                    <th className="px-6 py-4 text-center w-24">Qté</th>
                                    <th className="px-6 py-4 text-right w-40">Prix Unit. (HT)</th>
                                    <th className="px-6 py-4 text-center w-32">TVA (%)</th>
                                    <th className="px-6 py-4 text-right w-40">Total (HT)</th>
                                    <th className="px-6 py-4 w-16"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {invoice.products.map((line, index) => (
                                    <tr key={index} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="space-y-2">
                                                <select
                                                    onChange={(e) => handleProductSelect(index, e.target.value)}
                                                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-slate-500 outline-none"
                                                >
                                                    <option value="">Sélectionner un produit</option>
                                                    {availableProducts.map(p => <option key={p._id} value={p._id}>{p.nom}</option>)}
                                                </select>
                                                <input
                                                    type="text"
                                                    placeholder="Désignation personnalisée..."
                                                    value={line.nom}
                                                    onChange={(e) => handleLineChange(index, 'nom', e.target.value)}
                                                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-slate-500 outline-none"
                                                />
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <input
                                                type="number"
                                                min="1"
                                                value={line.quantity}
                                                onChange={(e) => handleLineChange(index, 'quantity', parseInt(e.target.value) || 0)}
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-center focus:ring-2 focus:ring-slate-500 outline-none font-bold"
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    step="0.001"
                                                    value={line.prix}
                                                    onChange={(e) => handleLineChange(index, 'prix', parseFloat(e.target.value) || 0)}
                                                    className="w-full pl-3 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-sm text-right focus:ring-2 focus:ring-slate-500 outline-none font-mono"
                                                />
                                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">DT</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-2">
                                                <select
                                                    value={line.manualTvaEnabled ? 'manual' : line.tva}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        if (val === 'manual') {
                                                            handleLineChange(index, 'manualTvaEnabled', true);
                                                        } else {
                                                            handleLineChange(index, 'manualTvaEnabled', false);
                                                            handleLineChange(index, 'tva', parseInt(val));
                                                        }
                                                    }}
                                                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-slate-500 outline-none"
                                                >
                                                    <option value="19">19% (Standard)</option>
                                                    <option value="13">13%</option>
                                                    <option value="7">7%</option>
                                                    <option value="0">0%</option>
                                                    <option value="manual">Saisie manuelle...</option>
                                                </select>
                                                {line.manualTvaEnabled && (
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        value={line.tva}
                                                        onChange={(e) => handleLineChange(index, 'tva', parseFloat(e.target.value) || 0)}
                                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-center focus:ring-2 focus:ring-slate-500 outline-none"
                                                        placeholder="%"
                                                    />
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right font-black text-slate-800 font-mono">
                                            {line.total.toLocaleString('fr-FR', { minimumFractionDigits: 3 })}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveLine(index)}
                                                className="text-slate-300 hover:text-red-500 transition-colors p-2"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Card View - Mobile/Tablet */}
                    <div className="lg:hidden divide-y divide-slate-100">
                        {invoice.products.map((line, index) => (
                            <div key={index} className="p-4 space-y-4 relative bg-white active:bg-slate-50 transition-colors">
                                <button
                                    type="button"
                                    onClick={() => handleRemoveLine(index)}
                                    className="absolute top-4 right-4 text-slate-300 hover:text-red-500 p-1"
                                >
                                    <Trash2 size={18} />
                                </button>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Désignation</label>
                                        <select
                                            onChange={(e) => handleProductSelect(index, e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-500 outline-none"
                                        >
                                            <option value="">Sélectionner un produit</option>
                                            {availableProducts.map(p => <option key={p._id} value={p._id}>{p.nom}</option>)}
                                        </select>
                                        <input
                                            type="text"
                                            placeholder="Ou saisir manuellement..."
                                            value={line.nom}
                                            onChange={(e) => handleLineChange(index, 'nom', e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-500 outline-none"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quantité</label>
                                            <input
                                                type="number"
                                                value={line.quantity}
                                                onChange={(e) => handleLineChange(index, 'quantity', parseInt(e.target.value) || 0)}
                                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-center font-bold focus:ring-2 focus:ring-slate-500 outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Prix U (HT)</label>
                                            <input
                                                type="number"
                                                step="0.001"
                                                value={line.prix}
                                                onChange={(e) => handleLineChange(index, 'prix', parseFloat(e.target.value) || 0)}
                                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm text-right font-mono focus:ring-2 focus:ring-slate-500 outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 items-end">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">TVA %</label>
                                            <select
                                                value={line.manualTvaEnabled ? 'manual' : line.tva}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    if (val === 'manual') {
                                                        handleLineChange(index, 'manualTvaEnabled', true);
                                                    } else {
                                                        handleLineChange(index, 'manualTvaEnabled', false);
                                                        handleLineChange(index, 'tva', parseInt(val));
                                                    }
                                                }}
                                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-slate-500 outline-none"
                                            >
                                                <option value="19">19%</option>
                                                <option value="13">13%</option>
                                                <option value="7">7%</option>
                                                <option value="0">0%</option>
                                                <option value="manual">Saisie...</option>
                                            </select>
                                        </div>
                                        <div className="text-right p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                            <span className="text-[10px] font-black text-slate-400 block mb-1">SOUS-TOTAL HT</span>
                                            <span className="text-lg font-black text-slate-800 font-mono">
                                                {line.total.toLocaleString('fr-FR', { minimumFractionDigits: 3 })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Notes & Récapitulatif */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
                        <label className="flex items-center gap-2 text-sm font-black text-slate-700 uppercase tracking-wider">
                            <FileText size={16} className="text-slate-400" /> Notes Client
                        </label>
                        <textarea
                            placeholder="Informations complémentaires à imprimer sur la facture..."
                            value={invoice.notes}
                            onChange={(e) => setInvoice({ ...invoice, notes: e.target.value })}
                            className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white outline-none transition-all text-sm min-h-[140px]"
                        ></textarea>
                    </div>

                    <div className="bg-slate-800 p-8 rounded-2xl shadow-xl text-white flex flex-col justify-between space-y-8">
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-slate-400 font-bold text-sm tracking-wider uppercase">
                                <span>Total HT</span>
                                <span className="text-slate-200 font-mono">{totals.ht.toLocaleString('fr-FR', { minimumFractionDigits: 3 })} DT</span>
                            </div>
                            <div className="flex justify-between items-center text-slate-400 font-bold text-sm tracking-wider uppercase">
                                <span>TAXE TVA</span>
                                <span className="text-slate-200 font-mono">{totals.tva.toLocaleString('fr-FR', { minimumFractionDigits: 3 })} DT</span>
                            </div>
                            <div className="pt-6 border-t border-slate-700 flex justify-between items-center">
                                <span className="text-lg font-black tracking-[0.2em]">TOTAL TTC</span>
                                <span className="text-3xl font-black font-mono">{totals.ttc.toLocaleString('fr-FR', { minimumFractionDigits: 3 })} <span className="text-sm border-l border-slate-600 pl-2 ml-1 opacity-50">DT</span></span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-white text-slate-900 hover:bg-slate-100 font-black py-4 rounded-xl flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] shadow-2xl uppercase tracking-[0.2em] text-sm"
                        >
                            <Save size={20} /> Valider la Facture
                        </button>
                    </div>
                </section>
            </form>
        </div>
    );
};

export default CreateInvoice;
