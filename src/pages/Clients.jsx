import React, { useState, useEffect } from 'react';
import { clientService } from '../services/api';
import { Plus, Edit2, Trash2, X, Mail, Phone, MapPin, FileText, Search, User, ChevronRight } from 'lucide-react';

const Clients = () => {
    const [clients, setClients] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        nom: '',
        adresse: '',
        telephone: '',
        email: '',
        MF: ''
    });

    useEffect(() => {
        fetchClients();
    }, []);

    const fetchClients = async () => {
        try {
            const response = await clientService.getAll();
            setClients(response.data);
        } catch (error) {
            console.error('Error fetching clients:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingClient) {
                await clientService.update(editingClient._id, formData);
            } else {
                await clientService.create(formData);
            }
            setIsModalOpen(false);
            setEditingClient(null);
            setFormData({ nom: '', adresse: '', telephone: '', email: '', MF: '' });
            fetchClients();
        } catch (error) {
            console.error('Error saving client:', error);
        }
    };

    const handleEdit = (client) => {
        setEditingClient(client);
        setFormData(client);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
            try {
                await clientService.delete(id);
                fetchClients();
            } catch (error) {
                console.error('Error deleting client:', error);
            }
        }
    };

    const filteredClients = clients.filter(c =>
        c.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.MF?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Gestion des Clients</h2>
                    <p className="text-slate-500 font-medium tracking-tight">Gérez votre base de données clients et leurs informations.</p>
                </div>
                <button
                    onClick={() => {
                        setEditingClient(null);
                        setFormData({ nom: '', adresse: '', telephone: '', email: '', MF: '' });
                        setIsModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white px-6 py-3 rounded-xl font-black transition-all shadow-lg active:scale-95 text-sm uppercase tracking-widest"
                >
                    <Plus size={18} />
                    Ajouter un Client
                </button>
            </header>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Rechercher par nom ou MF..."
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
                                <th className="px-6 py-5">Identité du Client</th>
                                <th className="px-6 py-5">Contact</th>
                                <th className="px-6 py-5">Localisation</th>
                                <th className="px-6 py-5">Matricule Fiscal</th>
                                <th className="px-6 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredClients.map((client) => (
                                <tr key={client._id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center font-black">
                                                {client.nom.charAt(0)}
                                            </div>
                                            <div className="text-sm font-black text-slate-800">{client.nom}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="text-sm font-bold text-slate-700">{client.email || 'Pas d\'email'}</div>
                                        <div className="text-xs text-slate-400 font-medium">{client.telephone || 'Pas de téléphone'}</div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="text-sm text-slate-500 max-w-[200px] truncate">{client.adresse || 'N/A'}</div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className="inline-block px-2 py-1 bg-slate-100 rounded text-xs font-black text-slate-600 tracking-wider">
                                            {client.MF || 'NON DÉFINI'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-right">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => handleEdit(client)} className="p-2 bg-slate-100 text-slate-600 hover:bg-slate-800 hover:text-white rounded-lg transition-all">
                                                <Edit2 size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(client._id)} className="p-2 bg-slate-50 text-slate-300 hover:bg-red-500 hover:text-white rounded-lg transition-all">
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
                    {filteredClients.map((client) => (
                        <div key={client._id} className="p-5 space-y-4 hover:bg-slate-50 transition-colors group">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black">
                                        {client.nom.charAt(0)}
                                    </div>
                                    <h3 className="text-lg font-black text-slate-900 tracking-tight">{client.nom}</h3>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleEdit(client)} className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                                        <Edit2 size={16} />
                                    </button>
                                    <button onClick={() => handleDelete(client._id)} className="p-2 bg-red-50 text-red-400 rounded-lg">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="flex items-center gap-3 text-slate-600">
                                    <Mail size={16} className="text-slate-400" />
                                    <span className="text-sm font-bold tracking-tight">{client.email || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-3 text-slate-600">
                                    <Phone size={16} className="text-slate-400" />
                                    <span className="text-sm font-bold tracking-tight">{client.telephone || 'N/A'}</span>
                                </div>
                                <div className="flex items-start gap-3 text-slate-600">
                                    <MapPin size={16} className="text-slate-400 mt-1" />
                                    <span className="text-sm font-bold tracking-tight leading-tight">{client.adresse || 'Aucune adresse'}</span>
                                </div>
                                {client.MF && (
                                    <div className="mt-2 pt-2 border-t border-slate-200 flex items-center gap-3 text-slate-900 font-black text-xs uppercase tracking-widest leading-none">
                                        <FileText size={16} className="text-slate-400" />
                                        MF: {client.MF}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {filteredClients.length === 0 && (
                        <div className="p-10 text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest">
                            Aucun client trouvé.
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
                                    {editingClient ? 'Modifier Client' : 'Nouveau Client'}
                                </h3>
                                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Dossier Client</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Nom / Raison Sociale</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                    <input
                                        type="text"
                                        required
                                        value={formData.nom}
                                        onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800"
                                        placeholder="Entreprise ou Particulier"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Email professionnel</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800"
                                        placeholder="contact@client.com"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Téléphone</label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                        <input
                                            type="text"
                                            value={formData.telephone}
                                            onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800"
                                            placeholder="+216 ..."
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Matricule Fiscal</label>
                                    <div className="relative">
                                        <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                        <input
                                            type="text"
                                            value={formData.MF}
                                            onChange={(e) => setFormData({ ...formData, MF: e.target.value })}
                                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800 uppercase tracking-widest text-xs"
                                            placeholder="XXXXXX/Y/A/M/000"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Adresse complète</label>
                                <div className="relative">
                                    <MapPin className="absolute left-4 top-4 text-slate-300" size={18} />
                                    <textarea
                                        value={formData.adresse}
                                        onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800 h-28"
                                        placeholder="Ville, Rue, Code Postal..."
                                    ></textarea>
                                </div>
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
                                    {editingClient ? 'Mettre à jour' : 'Créer le Client'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Clients;
