// src/utils/pdfGenerator.ts
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Bill, CurrentUser, Reservation } from '../context/HotelContext';

export const generateInvoicePDF = (bill: Bill, customer: CurrentUser, reservation: Reservation) => {
    const doc = new jsPDF();

    // Add header
    doc.setFontSize(20);
    doc.text('Invoice', 10, 20);
    doc.setFontSize(12);
    doc.text(`Invoice #${bill.id.substring(0,8)}...`, 10, 30);
    doc.text(`Date: ${new Date(bill.createdAt).toLocaleDateString()}`, 10, 35);

    // Add hotel and guest details
    doc.setFontSize(10);
    doc.text('SereneScape Hotel', 150, 20);
    doc.text('123 Luxury Avenue, Premium District', 150, 25);

    doc.setFontSize(12);
    doc.text('Bill To:', 10, 50);
    doc.setFontSize(10);
    doc.text(customer.name, 10, 55);
    doc.text(`Room: ${reservation.roomId}`, 10, 60);

    // Add bill items table
    const tableColumn = ["Description", "Amount"];
    const tableRows: (string | number)[][] = [];

    bill.items.forEach(item => {
        const itemData = [
            item.description,
            `₹${item.amount.toFixed(2)}`,
        ];
        tableRows.push(itemData);
    });

    autoTable(doc, {
        startY: 70,
        head: [tableColumn],
        body: tableRows,
    });

    // Add totals
    const finalY = (doc as any).lastAutoTable.finalY;
    doc.setFontSize(10);
    doc.text(`Subtotal: ₹${bill.subtotal.toFixed(2)}`, 150, finalY + 10);
    doc.text(`Tax: ₹${bill.tax.toFixed(2)}`, 150, finalY + 15);
    doc.text(`Discount: -₹${bill.discount.toFixed(2)}`, 150, finalY + 20);
    doc.text(`Advance Paid: -₹${bill.advance_payment.toFixed(2)}`, 150, finalY + 25);
    doc.setFontSize(12);
    doc.text(`Total Due: ₹${bill.total.toFixed(2)}`, 150, finalY + 35);

    // Save the PDF
    doc.save(`invoice-${bill.id}.pdf`);
};