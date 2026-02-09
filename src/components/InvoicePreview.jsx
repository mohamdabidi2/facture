import React, { useState, useEffect } from 'react';
import { X, Printer } from 'lucide-react';
import { companyService } from '../services/api';

const InvoicePreview = ({ invoice, onClose }) => {
    const [company, setCompany] = useState(null);

    useEffect(() => {
        fetchCompany();
    }, []);

    const fetchCompany = async () => {
        try {
            const response = await companyService.get();
            setCompany(response.data);
        } catch (error) {
            console.error('Error fetching company:', error);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (!invoice || !company) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-start justify-center z-50 p-2 sm:p-4 lg:p-8 overflow-y-auto pt-6 pb-20 sm:pt-10 sm:pb-10">
            <style>{`
                @page {
                    size: A4;
                    margin: 5mm;
                }
                @media print {
                    @page {
                        margin: 5mm;
                    }
                    body {
                        margin: 0;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-content {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 200mm !important; /* 210mm - 10mm margins */
                        min-height: 287mm !important; /* 297mm - 10mm margins */
                        padding: 0 !important;
                        margin: 0 !important;
                        background: white !important;
                        box-shadow: none !important;
                        border-radius: 0 !important;
                        border: none !important;
                        display: block !important;
                        visibility: visible !important;
                    }
                    .print-content * {
                        visibility: visible !important;
                    }
                    body * {
                        visibility: hidden;
                    }
                    /* Force Desktop Layout precisely for A4 */
                    .flex-col-print-row {
                        flex-direction: row !important;
                        display: flex !important;
                        justify-content: space-between !important;
                        align-items: flex-start !important;
                    }
                    .text-center-print-left {
                        text-align: left !important;
                    }
                    .text-right-print-right {
                        text-align: right !important;
                    }
                    .w-full-print-80 {
                        width: 90mm !important;
                    }
                    /* Improved Table for A4 */
                    table {
                        width: 100% !important;
                        border-collapse: collapse !important;
                    }
                    th, td {
                        border: 1px solid #e2e8f0 !important;
                    }
                    .bg-slate-800 { background-color: #1e293b !important; color: white !important; }
                    .bg-gray-50 { background-color: #f9fafb !important; }
                }
            `}</style>

            <div className="bg-white w-full max-w-4xl print-content relative shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
                {/* Modal Header Actions - No Print */}
                <div className="no-print bg-slate-50 p-4 flex justify-between items-center border-b">
                    <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">Aperçu Facture</h3>
                    <div className="flex gap-2 sm:gap-3">
                        <button
                            onClick={handlePrint}
                            className="bg-slate-900 text-white hover:bg-black px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg transition-all active:scale-95 text-xs font-black uppercase tracking-widest"
                        >
                            <Printer size={14} />
                            <span className="hidden sm:inline">Imprimer</span>
                        </button>
                        <button
                            onClick={onClose}
                            className="bg-white text-slate-400 hover:text-slate-900 border border-slate-200 p-2 rounded-xl transition-all active:scale-95"
                            title="Fermer"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Invoice Body */}
                <div className="p-6 sm:p-10 lg:p-14">
                    {/* Header Details */}
                    <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-12 flex-col-print-row">
                        <div className="w-full md:w-auto text-center md:text-left text-center-print-left">
                            {company.logo && (
                                <img src={company.logo} alt="Logo" className="h-16 sm:h-20 mb-6 object-contain border-b border-slate-50 pb-4 mx-auto md:mx-0" />
                            )}
                            <div className="text-slate-700 text-[11px] sm:text-xs font-bold space-y-1.5 uppercase tracking-wide">
                                <p className="font-black text-lg sm:text-xl text-slate-900 tracking-tight normal-case">{company.nomSociete}</p>
                                <p className="opacity-70">{company.adresse}</p>
                                <p className="opacity-70">Tél: <span className="font-black text-slate-900">{company.telephone}</span></p>
                                <p className="opacity-70">Email: <span className="font-black text-slate-900">{company.email}</span></p>
                            </div>
                        </div>

                        <div className="w-full md:w-72 lg:w-80 w-full-print-80">
                            <h2 className="text-3xl sm:text-4xl font-black text-slate-800 text-center md:text-right text-right-print-right mb-6 tracking-tight">FACTURE</h2>
                            <div className="overflow-hidden rounded-xl border border-slate-200">
                                <table className="w-full border-collapse">
                                    <thead>
                                        <tr className="bg-slate-800 text-white text-[9px] uppercase font-black tracking-widest border-t border-slate-700">
                                            <th className="py-2 px-3 text-center border-r border-slate-700 w-1/2 whitespace-nowrap">N° FACTURE</th>
                                            <th className="py-2 px-3 text-center w-1/2 whitespace-nowrap">DATE</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="text-center text-xs sm:text-sm bg-gray-50 h-10">
                                            <td className="border-r border-slate-200 font-black text-slate-900 whitespace-nowrap px-2 text-[11px] sm:text-sm">{invoice.invoiceNumber}</td>
                                            <td className="font-bold text-slate-600 whitespace-nowrap px-2 text-[11px] sm:text-sm">{new Date(invoice.date).toLocaleDateString('fr-FR')}</td>
                                        </tr>
                                    </tbody>
                                    <thead>
                                        <tr className="bg-slate-800 text-white text-[9px] uppercase font-black tracking-widest border-t border-slate-700">
                                            <th className="py-2 px-3 text-center border-r border-slate-700 whitespace-nowrap">ID CLIENT</th>
                                            <th className="py-2 px-3 text-center whitespace-nowrap">MODE PAIEMENT</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="text-center text-xs sm:text-sm bg-gray-50 h-10">
                                            <td className="border-r border-slate-200 font-bold text-slate-500 whitespace-nowrap px-2 text-[11px] sm:text-sm">{invoice.client?._id?.substring(0, 8).toUpperCase() || '---'}</td>
                                            <td className="font-black text-slate-900 whitespace-nowrap px-2 text-[11px] sm:text-sm">{invoice.paymentMethod || 'Espèces'}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Bill To Section */}
                    <div className="mb-12">
                        <div className="bg-slate-800 text-white px-3 py-1 font-black text-[10px] uppercase rounded tracking-widest mb-4 inline-block">
                            FACTURE POUR :
                        </div>
                        <div className="px-1 space-y-1.5 border-l-[6px] border-slate-100 pl-4 sm:pl-6">
                            <p className="font-black text-slate-900 text-lg sm:text-xl tracking-tight">{invoice.client?.nom || 'Client non spécifié'}</p>
                            {invoice.client?.MF && (
                                <p className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest leading-none">
                                    Matricule Fiscal: <span className="text-slate-900 ml-1">{invoice.client.MF}</span>
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Products Table */}
                    <div className="mb-10 overflow-hidden rounded-2xl border border-slate-100 shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-slate-800 text-white text-[10px] uppercase font-black tracking-widest">
                                        <th className="py-4 px-6 text-left">DESCRIPTION DES ARTICLES</th>
                                        <th className="py-4 px-4 text-center w-20 sm:w-24">QTÉ</th>
                                        <th className="py-4 px-4 text-right w-28 sm:w-36">PRIX U. (HT)</th>
                                        <th className="py-4 px-6 text-right w-32 sm:w-40">TOTAL HT</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {invoice.products.map((product, index) => (
                                        <tr key={index} className="text-sm transition-colors hover:bg-slate-50/50">
                                            <td className="px-6 py-4 text-slate-800 font-black tracking-tight">{product.nom}</td>
                                            <td className="text-center px-4 py-4 text-slate-500 font-bold">{product.quantity}</td>
                                            <td className="text-right px-4 py-4 text-slate-500 font-mono text-xs">
                                                {product.prix.toLocaleString('fr-FR', { minimumFractionDigits: 3 })}
                                            </td>
                                            <td className="text-right px-6 py-4 text-slate-900 font-black font-mono text-sm underline decoration-slate-200 underline-offset-4">
                                                {product.total.toLocaleString('fr-FR', { minimumFractionDigits: 3 })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Totals Area */}
                    <div className="flex flex-col items-end">
                        <div className="w-full sm:w-80 w-full-print-80 bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                            <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-widest">
                                <span>Sous-Total HT</span>
                                <span className="font-mono text-slate-900">
                                    {invoice.totalHT.toLocaleString('fr-FR', { minimumFractionDigits: 3 })}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-widest">
                                <span>Total TVA</span>
                                <span className="font-mono text-slate-900">
                                    {invoice.totalTVA.toLocaleString('fr-FR', { minimumFractionDigits: 3 })}
                                </span>
                            </div>
                            <div className="pt-4 border-t-2 border-slate-900 flex justify-between items-baseline">
                                <span className="text-[10px] sm:text-xs font-black text-slate-900 uppercase tracking-[0.2em]">Montant Net TTC</span>
                                <div className="text-right">
                                    <span className="text-xl sm:text-2xl font-black text-slate-950 font-mono tracking-tighter">
                                        {invoice.totalTTC.toLocaleString('fr-FR', { minimumFractionDigits: 3 })}
                                    </span>
                                    <span className="text-[10px] ml-1.5 font-black text-slate-400">DT</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Thank you message */}
                    <div className="mt-16 pt-10 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center sm:items-baseline gap-6">
                        <div className="text-slate-200 font-black italic text-3xl sm:text-4xl opacity-50 uppercase tracking-[0.4em] select-none">
                            MERCI
                        </div>
                        <div className="text-center sm:text-right text-[10px] text-slate-400 uppercase font-black tracking-[0.15em] space-y-1.5 leading-relaxed">
                            {company.RIB && (
                                <p className="bg-slate-50 px-3 py-1 rounded inline-block sm:block">RIB: <span className="text-slate-600 font-mono">{company.RIB}</span></p>
                            )}
                            <p className="max-w-[250px] mx-auto sm:mx-0">{company.footerMessage || "Merci pour votre confiance."}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InvoicePreview;
