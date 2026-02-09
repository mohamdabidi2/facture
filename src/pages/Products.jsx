import React, { useState, useEffect } from 'react';
import { productService } from '../services/api';
import { Plus, Edit2, Trash2, X, Tag, DollarSign, Percent, Search, Package, ChevronRight } from 'lucide-react';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        nom: '',
        description: '',
        prix: '',
        tva: 19,
        category: '',
        manualTvaEnabled: false
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await productService.getAll();
            setProducts(response.data);
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingProduct) {
                await productService.update(editingProduct._id, formData);
            } else {
                await productService.create(formData);
            }
            setIsModalOpen(false);
            setEditingProduct(null);
            setFormData({ nom: '', description: '', prix: '', tva: 19, category: '', manualTvaEnabled: false });
            fetchProducts();
        } catch (error) {
            console.error('Error saving product:', error);
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData(product);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
            try {
                await productService.delete(id);
                fetchProducts();
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
    };

    const filteredProducts = products.filter(p =>
        p.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Catalogue Produits</h2>
                    <p className="text-slate-500 font-medium tracking-tight">Gérez vos articles, services et tarifs.</p>
                </div>
                <button
                    onClick={() => {
                        setEditingProduct(null);
                        setFormData({ nom: '', description: '', prix: '', tva: 19, category: '', manualTvaEnabled: false });
                        setIsModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white px-6 py-3 rounded-xl font-black transition-all shadow-lg active:scale-95 text-sm uppercase tracking-widest"
                >
                    <Plus size={18} />
                    Ajouter un Produit
                </button>
            </header>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Rechercher par désignation ou catégorie..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white outline-none transition-all text-sm font-medium"
                    />
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-200">
                                <th className="px-6 py-5">Désignation</th>
                                <th className="px-6 py-5">Catégorie</th>
                                <th className="px-6 py-5 text-center">TVA (%)</th>
                                <th className="px-6 py-5 text-right">Prix Unitaire (HT)</th>
                                <th className="px-6 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredProducts.map((product) => (
                                <tr key={product._id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center">
                                                <Package size={20} />
                                            </div>
                                            <div>
                                                <div className="text-sm font-black text-slate-800">{product.nom}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight max-w-xs truncate">
                                                    {product.description || 'Pas de description'}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                                            {product.category || 'Standard'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-center text-sm font-bold text-slate-500">{product.tva}%</td>
                                    <td className="px-6 py-5 text-right">
                                        <span className="text-sm font-black text-slate-900 font-mono">
                                            {parseFloat(product.prix).toLocaleString('fr-FR', { minimumFractionDigits: 3 })}
                                        </span>
                                        <span className="text-[10px] ml-1 text-slate-400 uppercase font-black tracking-widest">DT</span>
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => handleEdit(product)} className="p-2 bg-slate-100 text-slate-600 hover:bg-slate-800 hover:text-white rounded-lg transition-all">
                                                <Edit2 size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(product._id)} className="p-2 bg-slate-50 text-slate-300 hover:bg-red-500 hover:text-white rounded-lg transition-all">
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
                    {filteredProducts.map((product) => (
                        <div key={product._id} className="p-5 space-y-4 hover:bg-slate-50 transition-colors">
                            <div className="flex justify-between items-start">
                                <div className="flex gap-3">
                                    <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center shrink-0">
                                        <Package size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-black text-slate-900 tracking-tight">{product.nom}</h3>
                                        {product.category && (
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{product.category}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleEdit(product)} className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                                        <Edit2 size={16} />
                                    </button>
                                    <button onClick={() => handleDelete(product._id)} className="p-2 bg-red-50 text-red-400 rounded-lg">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            {product.description && (
                                <p className="text-sm font-medium text-slate-500 px-1 italic">"{product.description}"</p>
                            )}

                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="flex items-center gap-2">
                                    <div className="px-2 py-1 bg-white border border-slate-200 rounded text-[10px] font-black text-slate-500 uppercase">
                                        TVA {product.tva}%
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="text-xl font-black text-slate-900 font-mono tracking-tighter">
                                        {parseFloat(product.prix).toLocaleString('fr-FR', { minimumFractionDigits: 3 })}
                                    </span>
                                    <span className="text-[10px] ml-1 font-black text-slate-400 tracking-widest">DT</span>
                                </div>
                            </div>
                        </div>
                    ))}
                    {filteredProducts.length === 0 && (
                        <div className="p-10 text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest">
                            Aucun produit trouvé.
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Redesign */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="text-xl font-black text-slate-900 tracking-tight">
                                    {editingProduct ? 'Modifier Produit' : 'Ajouter Produit'}
                                </h3>
                                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Catalogue Articles</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Désignation</label>
                                <div className="relative">
                                    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                    <input
                                        type="text"
                                        required
                                        value={formData.nom}
                                        onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800"
                                        placeholder="Nom du produit ou service"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Prix Unitaire (HT)</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                        <input
                                            type="number"
                                            step="0.001"
                                            required
                                            value={formData.prix}
                                            onChange={(e) => setFormData({ ...formData, prix: e.target.value })}
                                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800 font-mono"
                                            placeholder="0.000"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Taux TVA</label>
                                    <div className="relative group">
                                        <Percent className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                        {formData.manualTvaEnabled ? (
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                max="100"
                                                value={formData.tva}
                                                onChange={(e) => setFormData({ ...formData, tva: parseFloat(e.target.value) || 0 })}
                                                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800"
                                                placeholder="TVA %"
                                            />
                                        ) : (
                                            <select
                                                value={formData.tva}
                                                onChange={(e) => setFormData({ ...formData, tva: e.target.value })}
                                                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800 appearance-none cursor-pointer"
                                            >
                                                <option value="0">0%</option>
                                                <option value="7">7%</option>
                                                <option value="13">13%</option>
                                                <option value="19">19%</option>
                                            </select>
                                        )}
                                        <label className="absolute right-3 top-[-10px] flex items-center gap-1 bg-white px-2 rounded-full border border-slate-100 shadow-sm cursor-pointer select-none">
                                            <input
                                                type="checkbox"
                                                checked={formData.manualTvaEnabled}
                                                onChange={(e) => setFormData({ ...formData, manualTvaEnabled: e.target.checked })}
                                                className="w-3 h-3 rounded text-slate-900 border-slate-300 transition-all cursor-pointer"
                                            />
                                            <span className="text-[9px] font-black text-slate-400 uppercase">Manuel</span>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Catégorie</label>
                                <div className="relative">
                                    <Package className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                    <input
                                        type="text"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800"
                                        placeholder="Ex: Matériel, Services..."
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Description courte</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800 h-24"
                                    placeholder="Détails supplémentaires sur le produit..."
                                ></textarea>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="flex-[2] bg-slate-900 hover:bg-black text-white px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl active:scale-95"
                                >
                                    {editingProduct ? 'Enregistrer' : 'Créer Produit'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Products;
