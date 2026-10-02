import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Order } from "./definitions";
import { PRICING } from "./definitions";

interface AutoTableDoc extends jsPDF {
  lastAutoTable: { finalY: number };
}

export function generateLedgerPDF(orders: Order[], reportTitle: string) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // --- 1. PROFESSIONAL HEADER ---
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42); // Slate 900
  doc.text("RILL WATER STATION", 14, 22);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text("Executive Sales & Operations Summary", 14, 28);

  // Right-aligned Metadata
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105); // Slate 600
  doc.text("Period: " + reportTitle, pageWidth - 14, 22, { align: "right" });
  doc.text(
    "Generated: " +
      new Date().toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    pageWidth - 14,
    28,
    { align: "right" },
  );

  // Divider Line
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.setLineWidth(0.5);
  doc.line(14, 34, pageWidth - 14, 34);

  // --- 2. DATA AGGREGATION ---
  let totalOrders = 0;
  let grossRevenue = 0;
  let cashRevenue = 0;
  let onlineRevenue = 0;
  let cashOrdersCount = 0;
  let onlineOrdersCount = 0;
  let unpaidReceivables = 0;

  let roundRefills = 0;
  let slimRefills = 0;
  let newRound = 0;
  let newSlim = 0;

  let refillRevenue = 0;
  let containerRevenue = 0;

  orders.forEach((order) => {
    if (order.status === "cancelled") return;

    totalOrders++;
    const amount = Number(order.total_amount);
    const orderRoundRefills = Number(order.round_refill_qty);
    const orderSlimRefills = Number(order.slim_refill_qty);
    const orderNewRound = Number(order.new_round_qty);
    const orderNewSlim = Number(order.new_slim_qty);

    roundRefills += orderRoundRefills;
    slimRefills += orderSlimRefills;
    newRound += orderNewRound;
    newSlim += orderNewSlim;

    if (order.payment_status === "paid") {
      grossRevenue += amount;
      refillRevenue += (orderRoundRefills + orderSlimRefills) * PRICING.refill;
      containerRevenue +=
        orderNewRound * PRICING.containers.round +
        orderNewSlim * PRICING.containers.slim;

      if (order.payment_method === "cash") {
        cashRevenue += amount;
        cashOrdersCount++;
      } else {
        onlineRevenue += amount;
        onlineOrdersCount++;
      }
    } else {
      unpaidReceivables += amount;
    }
  });

  const totalRefills = roundRefills + slimRefills;
  const totalNewContainers = newRound + newSlim;
  const totalGallons = (totalRefills + totalNewContainers) * 5;

  const formatCurrency = (val: number) =>
    `P ${val.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;
  const formatNumber = (val: number) => val.toLocaleString("en-PH");

  // --- 3. AT A GLANCE (KPI Cards) ---
  autoTable(doc, {
    startY: 42,
    head: [["GROSS REVENUE", "TOTAL VOLUME", "TOTAL ORDERS"]],
    body: [
      [
        formatCurrency(grossRevenue),
        `${formatNumber(totalGallons)} Gal`,
        formatNumber(totalOrders),
      ],
    ],
    theme: "grid",
    headStyles: {
      fillColor: [248, 250, 252],
      textColor: [100, 116, 139],
      halign: "center",
      fontSize: 9,
      fontStyle: "bold",
    },
    bodyStyles: {
      halign: "center",
      fontSize: 14,
      fontStyle: "bold",
      textColor: [15, 23, 42],
      cellPadding: 8,
    },
  });

  // --- 4. FINANCIAL STATEMENT TABLE ---
  let currentY = (doc as AutoTableDoc).lastAutoTable.finalY + 15;

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text("Financial Breakdown", 14, currentY);

  autoTable(doc, {
    startY: currentY + 4,
    head: [["Category", "Description", "Amount"]],
    body: [
      [
        "Revenue",
        "Water Refills (Round & Slim)",
        formatCurrency(refillRevenue),
      ],
      ["", "New Containers", formatCurrency(containerRevenue)],
      ["Total Gross Revenue", "", formatCurrency(grossRevenue)],

      [
        "Payments Received",
        `Cash (${cashOrdersCount})`,
        formatCurrency(cashRevenue),
      ],
      ["", `Online (${onlineOrdersCount})`, formatCurrency(onlineRevenue)],

      [
        "Accounts Receivable",
        "Unpaid Orders",
        formatCurrency(unpaidReceivables),
      ],
    ],
    theme: "grid",
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    }, // Slate 900
    styles: { fontSize: 10, cellPadding: 5, textColor: [51, 65, 85] },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 50 },
      2: { halign: "right", fontStyle: "bold", cellWidth: 40 },
    },
    willDrawCell: (data) => {
      // Highlight the "Total Gross Revenue" row
      if (data.row.index === 2) {
        doc.setFillColor(226, 232, 240); // Slate 200
        doc.rect(
          data.cell.x,
          data.cell.y,
          data.cell.width,
          data.cell.height,
          "F",
        );
        doc.setTextColor(15, 23, 42);
      }
    },
  });

  // --- 5. OPERATIONS & INVENTORY MATRIX ---
  currentY = (doc as AutoTableDoc).lastAutoTable.finalY + 15;

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text("Volume Matrix", 14, currentY);

  autoTable(doc, {
    startY: currentY + 4,
    head: [
      ["Product Category", "Round (5 Gal)", "Slim (5 Gal)", "Total Units"],
    ],
    body: [
      [
        "Water Refills",
        formatNumber(roundRefills),
        formatNumber(slimRefills),
        formatNumber(totalRefills),
      ],
      [
        "New Containers Sold",
        formatNumber(newRound),
        formatNumber(newSlim),
        formatNumber(totalNewContainers),
      ],
    ],
    theme: "grid",
    headStyles: {
      fillColor: [15, 118, 110],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    }, // Teal 700
    styles: { fontSize: 10, cellPadding: 5, textColor: [51, 65, 85] },
    columnStyles: {
      0: { fontStyle: "bold" },
      1: { halign: "center" },
      2: { halign: "center" },
      3: { halign: "center", fontStyle: "bold", textColor: [15, 23, 42] },
    },
  });

  // 6. Download the file
  doc.save(`Rill_Summary_${reportTitle.replace(/\s+/g, "_")}.pdf`);
}
