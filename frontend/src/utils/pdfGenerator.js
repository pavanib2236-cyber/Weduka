import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateQuotationPDF = async (booking) => {
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // --- Colors ---
    const primaryColor = [197, 168, 128]; // Gold-ish
    const secondaryColor = [30, 41, 59]; // Slate 800
    const lightBg = [250, 250, 249];

    // --- Background Watermark ---
    doc.setTextColor(245, 245, 245);
    doc.setFontSize(100);
    doc.setFont('helvetica', 'bold');
    doc.text('WEDUKA', pageWidth / 2, 160, { align: 'center', angle: 45 });
    
    // --- Header Banner ---
    doc.setFillColor(...secondaryColor);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    // Header Logo
    try {
      const response = await fetch('/logo.png');
      const blob = await response.blob();
      const base64data = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
      
      // Calculate aspect ratio
      const img = new Image();
      img.src = base64data;
      await new Promise((resolve) => {
        img.onload = resolve;
      });
      
      const imgHeight = 26;
      const imgWidth = (img.width / img.height) * imgHeight;
      
      // Add image to header (x: 14, y: 7)
      doc.addImage(base64data, 'PNG', 14, 7, imgWidth, imgHeight);
    } catch (err) {
      console.warn("Could not load logo for PDF", err);
      // Fallback
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('WEDPLAN', 14, 25);
    }

    doc.setFontSize(28);
    doc.text('INVOICE', pageWidth - 14, 28, { align: 'right' });

    // --- Invoice Details (Top Right below header) ---
    doc.setTextColor(...secondaryColor);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    const invoiceDate = new Date().toLocaleDateString();
    doc.text(`Invoice No: #INV-${booking.id.toString().padStart(6, '0')}`, pageWidth - 14, 50, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.text(`Date: ${invoiceDate}`, pageWidth - 14, 56, { align: 'right' });
    
    // --- Vendor & Customer Info (Two Columns) ---
    const vendorName = booking.vendorService?.vendor?.businessName || 'Unknown Vendor';
    const serviceName = booking.vendorService?.serviceName || 'Unknown Service';
    const vendorContact = booking.vendorService?.vendor?.contactEmail || '';
    
    const customerName = booking.wedding?.customer?.fullName || 'Customer';
    const eventDate = booking.wedding?.weddingDate ? new Date(booking.wedding.weddingDate).toLocaleDateString() : 'TBD';
    const customerEmail = booking.wedding?.customer?.email || '';

    // Bill From (Vendor)
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(150, 150, 150);
    doc.text('BILL FROM:', 14, 50);
    
    doc.setTextColor(...secondaryColor);
    doc.setFontSize(12);
    doc.text(vendorName, 14, 56);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(serviceName, 14, 62);
    if(vendorContact) doc.text(vendorContact, 14, 68);

    // Bill To (Customer)
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(150, 150, 150);
    doc.text('BILL TO:', 14, 85);
    
    doc.setTextColor(...secondaryColor);
    doc.setFontSize(12);
    doc.text(customerName, 14, 91);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Event Date: ${eventDate}`, 14, 97);
    if(customerEmail) doc.text(customerEmail, 14, 103);

    // --- Table ---
    const price = Number(booking.vendorService?.price || 0);
    const tableData = [
      [
        '1',
        serviceName,
        booking.status,
        `$${price.toFixed(2)}`
      ]
    ];

    autoTable(doc, {
      startY: 115,
      head: [['Qty', 'Description', 'Status', 'Amount']],
      body: tableData,
      theme: 'plain',
      headStyles: {
        fillColor: secondaryColor,
        textColor: 255,
        fontStyle: 'bold',
      },
      bodyStyles: {
        textColor: secondaryColor,
      },
      alternateRowStyles: {
        fillColor: lightBg,
      },
      columnStyles: {
        0: { cellWidth: 20 },
        3: { halign: 'right' },
      }
    });

    // --- Totals Section ---
    const finalY = doc.lastAutoTable.finalY || 115;
    
    doc.setDrawColor(200, 200, 200);
    doc.line(pageWidth / 2, finalY + 10, pageWidth - 14, finalY + 10);

    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal:', pageWidth - 45, finalY + 18, { align: 'right' });
    doc.text(`$${price.toFixed(2)}`, pageWidth - 14, finalY + 18, { align: 'right' });

    doc.text('Tax (0%):', pageWidth - 45, finalY + 24, { align: 'right' });
    doc.text('$0.00', pageWidth - 14, finalY + 24, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...primaryColor); // Gold total
    doc.text('Total Amount:', pageWidth - 45, finalY + 32, { align: 'right' });
    doc.text(`$${price.toFixed(2)}`, pageWidth - 14, finalY + 32, { align: 'right' });

    // Payment Status Badge
    doc.setFontSize(10);
    const isPaid = booking.status === 'PAID';
    doc.setFillColor(isPaid ? 34 : 220, isPaid ? 197 : 38, isPaid ? 94 : 38); 
    doc.rect(14, finalY + 25, 45, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.text(isPaid ? 'PAID IN FULL' : 'PAYMENT PENDING', 36.5, finalY + 31, { align: 'center' });

    // --- Footer ---
    doc.setTextColor(150, 150, 150);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Thank you for choosing WedPlan for your special day.', pageWidth / 2, 280, { align: 'center' });
    doc.text('If you have any questions about this invoice, please contact support@wedplan.com', pageWidth / 2, 285, { align: 'center' });

    // Save the PDF
    doc.save(`Invoice_Booking_${booking.id}.pdf`);
  } catch (error) {
    console.error("PDF Generation Error: ", error);
    alert("Error generating PDF: " + error.message);
  }
};
