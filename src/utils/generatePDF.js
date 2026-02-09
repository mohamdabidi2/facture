import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { companyService } from '../services/api';

const generatePDF = async (invoice) => {
    const doc = new jsPDF();
    let company = {};

    try {
        const res = await companyService.get();
        company = res.data;
    } catch (err) {
        console.error("Failed to fetch company info for PDF");
    }

    // Colors
    const primaryColor = [2, 132, 199]; // Sky 600
    const grayColor = [107, 114, 128];

    // Header - Company Info
    if (company.logo) {
        try {
            doc.addImage(company.logo, 'PNG', 14, 10, 40, 40);
        } catch (e) { }
    }

    doc.setFontSize(22);
    doc.setTextColor(...primaryColor);
    doc.text(company.nomSociete || "MA SOCIETE", 60, 20);

    doc.setFontSize(10);
    doc.setTextColor(...grayColor);
    doc.text(company.adresse || "", 60, 30);
    doc.text(`Tél: ${company.telephone || ""}`, 60, 35);
    doc.text(`Email: ${company.email || ""}`, 60, 40);
    doc.text(`MF: ${company.MF || ""}`, 60, 45);

    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.5);
    doc.line(14, 55, 196, 55);

    // Invoice Details
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text(`FACTURE N°: ${invoice.invoiceNumber}`, 14, 70);
    doc.setFontSize(10);
    doc.text(`Date: ${new Date(invoice.date).toLocaleDateString()}`, 14, 78);
    doc.text(`Mode de paiement: ${invoice.paymentMethod}`, 14, 84);

    // Client Details Box
    doc.setDrawColor(200, 200, 200);
    doc.rect(120, 65, 76, 35);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text("CLIENT:", 125, 72);
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
    doc.text(invoice.client?.nom || "N/A", 125, 80);
    doc.text(invoice.client?.adresse || "", 125, 87);
    doc.text(`Tél: ${invoice.client?.telephone || ""}`, 125, 94);

    // Table
    const tableRows = invoice.products.map(p => [
        p.nom,
        p.quantity,
        `${p.prix.toFixed(3)} DT`,
        `${p.tva}%`,
        `${p.total.toFixed(3)} DT`
    ]);

    doc.autoTable({
        startY: 110,
        head: [['Désignation', 'Qté', 'P.U (HT)', 'TVA', 'Total (HT)']],
        body: tableRows,
        headStyles: { fillColor: primaryColor },
        styles: { fontSize: 9 },
        columnStyles: {
            2: { halign: 'right' },
            3: { halign: 'center' },
            4: { halign: 'right' }
        }
    });

    const finalY = doc.lastAutoTable.finalY + 10;

    // Totals
    doc.setFontSize(10);
    doc.text("Total HT:", 140, finalY);
    doc.text(`${invoice.totalHT.toFixed(3)} DT`, 196, finalY, { align: 'right' });

    doc.text("Total TVA:", 140, finalY + 7);
    doc.text(`${invoice.totalTVA.toFixed(3)} DT`, 196, finalY + 7, { align: 'right' });

    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(...primaryColor);
    doc.text("TOTAL TTC:", 140, finalY + 16);
    doc.text(`${invoice.totalTTC.toFixed(3)} DT`, 196, finalY + 16, { align: 'right' });

    // Footer
    const pageHeight = doc.internal.pageSize.height;
    doc.line(14, pageHeight - 30, 196, pageHeight - 30);
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...grayColor);
    doc.text(company.footerMessage || "Merci de votre règlement.", 105, pageHeight - 20, { align: 'center' });
    doc.text(`RIB: ${company.RIB || ""}`, 105, pageHeight - 15, { align: 'center' });

    doc.save(`Facture_${invoice.invoiceNumber}.pdf`);
};

export default generatePDF;
