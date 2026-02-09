import React, { useState, useEffect } from 'react';
import { companyService } from '../services/api';
import { Save, Upload, Building, Mail, Phone, MapPin, FileText, Landmark, MessageSquare, CheckCircle, AlertCircle } from 'lucide-react';

const CompanySettings = () => {
    const [formData, setFormData] = useState({
        nomSociete: '',
        logo: '',
        adresse: '',
        telephone: '',
        email: '',
        MF: '',
        RIB: '',
        footerMessage: ''
    });
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchCompany();
    }, []);

    const fetchCompany = async () => {
        try {
            const response = await companyService.get();
            if (response.data?._id) {
                setFormData(response.data);
            }
        } catch (error) {
            console.error('Error fetching company:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, logo: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await companyService.update(formData);
            setMessage({ type: 'success', text: 'Paramètres enregistrés avec succès !' });
            setTimeout(() => setMessage({ type: '', text: '' }), 5000);
        } catch (error) {
            setMessage({ type: 'error', text: 'Une erreur est survenue lors de l\'enregistrement.' });
            setTimeout(() => setMessage({ type: '', text: '' }), 5000);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center p-20 space-y-4">
            <div className="w-12 h-12 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
            <p className="text-slate-400 font-black uppercase text-[10px] tracking-widest">Initialisation...</p>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-20">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Configuration Business</h2>
                    <p className="text-slate-500 font-medium tracking-tight">Éditez les coordonnées de votre entreprise pour vos documents légaux.</p>
                </div>
                {message.text && (
                    <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl border animate-in slide-in-from-top duration-300 ${message.type === 'success'
                            ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                            : 'bg-red-50 border-red-100 text-red-700'
                        }`}>
                        {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                        <span className="text-sm font-black tracking-tight">{message.text}</span>
                    </div>
                )}
            </header>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Vision & Identity */}
                    <div className="lg:col-span-4 space-y-8">
                        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Identité Visuelle</h3>
                            <div className="group relative aspect-square w-full max-w-[240px] mx-auto border-2 border-dashed border-slate-200 rounded-3xl overflow-hidden bg-slate-50 hover:bg-slate-100 hover:border-slate-400 transition-all flex flex-col items-center justify-center text-center p-4">
                                {formData.logo ? (
                                    <>
                                        <img src={formData.logo} alt="Business Logo" className="w-full h-full object-contain" />
                                        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <Upload className="text-white" size={32} />
                                        </div>
                                    </>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mx-auto">
                                            <Upload className="text-slate-400" size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-slate-800">Ajouter votre logo</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">PNG, JPG ou SVG</p>
                                        </div>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                />
                            </div>
                            <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                                Votre logo apparaîtra en haut à gauche de chacune de vos factures et devis. Une résolution de 512x512px est recommandée.
                            </p>
                        </section>

                        <section className="bg-slate-900 p-8 rounded-3xl shadow-xl text-white space-y-4">
                            <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center">
                                <MessageSquare size={24} className="text-slate-400" />
                            </div>
                            <h3 className="text-xl font-black tracking-tight">Message Personnalisé</h3>
                            <textarea
                                value={formData.footerMessage}
                                onChange={(e) => setFormData({ ...formData, footerMessage: e.target.value })}
                                className="w-full bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-slate-400 transition-all outline-none font-medium text-sm p-4 h-32 placeholder-slate-500"
                                placeholder="Ex: Merci pour votre confiance ! Conditions d'escompte : 0%..."
                            ></textarea>
                            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Affiché en bas de facture</p>
                        </section>
                    </div>

                    {/* Right Column: Information Details */}
                    <div className="lg:col-span-8 space-y-8">
                        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-slate-100">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-8">Informations de Contact & Légales</h3>

                            <div className="space-y-8">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Raison Sociale</label>
                                    <div className="relative">
                                        <Building className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                        <input
                                            type="text"
                                            required
                                            value={formData.nomSociete}
                                            onChange={(e) => setFormData({ ...formData, nomSociete: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-black text-slate-800 text-lg"
                                            placeholder="Nom de votre entreprise"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email professionnel</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                            <input
                                                type="email"
                                                required
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800"
                                                placeholder="finance@entreprise.com"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Téléphone</label>
                                        <div className="relative">
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                            <input
                                                type="text"
                                                required
                                                value={formData.telephone}
                                                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800"
                                                placeholder="+216 -- --- ---"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Siège Social (Adresse complète)</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                        <input
                                            type="text"
                                            required
                                            value={formData.adresse}
                                            onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800"
                                            placeholder="Ex: 42 Ave de la Liberté, 1002 Tunis"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Matricule Fiscal (MF)</label>
                                        <div className="relative">
                                            <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                            <input
                                                type="text"
                                                value={formData.MF}
                                                onChange={(e) => setFormData({ ...formData, MF: e.target.value })}
                                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-black text-slate-800 tracking-widest uppercase text-sm"
                                                placeholder="1234567/A/M/000"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Compte RIB / Bancaire</label>
                                        <div className="relative">
                                            <Landmark className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                                            <input
                                                type="text"
                                                value={formData.RIB}
                                                onChange={(e) => setFormData({ ...formData, RIB: e.target.value })}
                                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-slate-500 focus:bg-white transition-all outline-none font-bold text-slate-800 font-mono tracking-tighter"
                                                placeholder="00 000 0000000000000 00"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-12 flex justify-end">
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-3 bg-slate-900 hover:bg-black text-white px-10 py-5 rounded-2xl font-black transition-all shadow-2xl active:scale-95 text-sm uppercase tracking-widest"
                                >
                                    <Save size={20} />
                                    Enregistrer le profil
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CompanySettings;
