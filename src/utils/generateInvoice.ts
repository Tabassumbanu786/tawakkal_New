import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Order } from "@/hooks/useOrders";

// Helper function for proper Indian currency formatting without decimals
const formatCurrency = (amount: number): string => {
  return `${Math.round(amount).toLocaleString("en-IN")}`;
};

export const generateInvoicePDF = (order: Order) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Set default font to helvetica for better rendering
  doc.setFont("helvetica", "normal");

  // Add Logo
  const logoImg = new Image();
  logoImg.src = "/FinalPNG-FullSize.png";

  try {
    doc.addImage(logoImg, "PNG", 14, 10, 40, 40);
  } catch (error) {
    console.log("Logo could not be added to invoice");
  }

  // Company Header with Logo
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("Tawakkal Watches", pageWidth / 2, 20, { align: "center" });

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Vintage Watch Collection", pageWidth / 2, 28, { align: "center" });

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text("www.tawakkalwatches.com", pageWidth / 2, 34, { align: "center" });
  doc.setTextColor(0, 0, 0);

  // Invoice Title with background
  doc.setFillColor(240, 240, 240);
  doc.rect(0, 40, pageWidth, 12, "F");
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", pageWidth / 2, 48, { align: "center" });

  // Order Details
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const orderDate = new Date(order.created_at).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  doc.setFont("helvetica", "bold");
  doc.text(`Bill No: ${order.order_number}`, 14, 58);
  doc.setFont("helvetica", "normal");
  doc.text(`Date: ${orderDate}`, 14, 65);

  // Shipping Address with better styling
  if (order.shipping_address) {
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Shipping Address:", 14, 75);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const addr = order.shipping_address;
    let yPos = 82;
    doc.text(addr.full_name, 14, yPos);
    yPos += 5;
    doc.text(addr.address_line1, 14, yPos);
    if (addr.address_line2) {
      yPos += 5;
      doc.text(addr.address_line2, 14, yPos);
    }
    yPos += 5;
    doc.text(`${addr.city}, ${addr.state} - ${addr.postal_code}`, 14, yPos);
    yPos += 5;
    doc.text(addr.country, 14, yPos);
    if (addr.phone) {
      yPos += 5;
      doc.text(`Phone: ${addr.phone}`, 14, yPos);
    }
  }

  // Items Table
  const tableStartY = order.shipping_address ? 115 : 80;

  const tableData = (order.order_items || []).map((item, index) => {
    // Priority: Use product_snapshot first (stored at order creation time)
    const productSnapshot = item.product_snapshot as any;
    const brandName = productSnapshot?.brand_name || item.product?.brand?.name || "";

    let productName = "Product";
    if (productSnapshot?.name) {
      productName = brandName ? `${brandName} ${productSnapshot.name}` : productSnapshot.name;
    } else if (item.product) {
      productName = brandName ? `${brandName} ${item.product.name}` : item.product.name;
    }

    const mrp = item.price * item.quantity;
    const rate = item.price;

    return [
      index + 1,
      productName,
      item.quantity,
      formatCurrency(mrp),
      formatCurrency(rate),
      formatCurrency(item.total),
    ];
  });

  autoTable(doc, {
    startY: tableStartY,
    head: [["Sr.", "Description", "Qty", "MRP", "Rate", "Amount"]],
    body: tableData,
    theme: "striped",
    headStyles: {
      fillColor: [0, 51, 82],
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: "bold",
      halign: "center",
    },
    bodyStyles: {
      fontSize: 9,
      cellPadding: 4,
    },
    columnStyles: {
      0: { cellWidth: 15, halign: "center" },
      1: { cellWidth: 70 },
      2: { cellWidth: 20, halign: "center" },
      3: { cellWidth: 30, halign: "right" },
      4: { cellWidth: 30, halign: "right" },
      5: { cellWidth: 30, halign: "right" },
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },
  });

  // Get the final Y position after the table
  const finalY = (doc as any).lastAutoTable.finalY + 10;

  // Total MRP
  const totalMRP = (order.order_items || []).reduce((sum, item) => sum + item.price * item.quantity, 0);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(`MRP TOTAL: ${formatCurrency(totalMRP)}`, 14, finalY);

  // Payment Summary
  let yPos = finalY + 10;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");

  // Show different text based on payment method
  if (order.payment_method === "advance_cod" && order.advance_amount && order.advance_amount > 0) {
    doc.text(`Advance Paid: ${formatCurrency(order.advance_amount)}`, 14, yPos);
    yPos += 7;
    doc.text(`COD Amount: ${formatCurrency(order.cod_amount || 0)}`, 14, yPos);
    yPos += 7;
    doc.setFontSize(14);
    doc.text(`TOTAL: ${formatCurrency(order.total)}`, 14, yPos);
    doc.setFontSize(12);
  } else {
    doc.setFontSize(14);
    doc.text(`NET PAY: ${formatCurrency(order.total)}`, 14, yPos);
    doc.setFontSize(12);
  }

  yPos += 7;
  doc.setFontSize(10);
  const paymentMethodText =
    order.payment_method === "advance_cod"
      ? "Advance + COD"
      : order.payment_method === "online"
        ? "ONLINE PAYMENT"
        : "CASH ON DELIVERY";
  doc.text(paymentMethodText, 14, yPos);

  // Savings Calculation
  const totalDiscount = (order.discount_amount || 0) + (order.coupon_discount || 0);
  const savings = totalMRP - order.subtotal + totalDiscount;

  if (savings > 0) {
    yPos += 10;
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(39, 174, 96); // Green color for savings
    doc.text(`YOU SAVED ${formatCurrency(savings)}!`, 14, yPos);
    doc.setTextColor(0, 0, 0); // Reset to black
    doc.setFont("helvetica", "normal");
  }

  // Footer
  yPos += 15;
  doc.setFillColor(245, 245, 245);
  doc.rect(0, yPos - 5, pageWidth, 15, "F");
  doc.setFontSize(9);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(100, 100, 100);
  doc.text("**** Rates are Inclusive of all Taxes ****", pageWidth / 2, yPos, { align: "center" });
  yPos += 6;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 51, 82);
  doc.text("THANK YOU - VISIT AGAIN", pageWidth / 2, yPos, { align: "center" });
  doc.setTextColor(0, 0, 0);

  // Save the PDF
  doc.save(`Invoice-${order.order_number}.pdf`);
};
