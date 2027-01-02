import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Order, StationPricing } from "./definitions";
import { PRICING } from "./definitions";
import { RILL_LOGO_BASE64 } from "./logo-base64";

interface AutoTableDoc extends jsPDF {
  lastAutoTable: { finalY: number };
}

export function generateLedgerPDF(
  orders: Order[],
  reportTitle: string,
  pricing?: StationPricing
): { success: boolean; error?: string } {
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // --- 0. RESOLVE REPORT PERIOD ---
    let displayPeriod = reportTitle?.trim() || "";
    if (
      !displayPeriod ||
      displayPeriod.toLowerCase() === "custom range" ||
      displayPeriod.toLowerCase() === "custom"
    ) {
      const validTimestamps = orders
        .filter((o) => o.status !== "cancelled")
        .map((o) => new Date(o.created_at).getTime())
        .filter((t) => !isNaN(t));

      if (validTimestamps.length > 0) {
        const minD = new Date(Math.min(...validTimestamps));
        const maxD = new Date(Math.max(...validTimestamps));
        const formatOpts: Intl.DateTimeFormatOptions = {
          month: "short",
          day: "numeric",
        };
        const fromStr = minD.toLocaleDateString("en-US", formatOpts);
        const toStr = maxD.toLocaleDateString("en-US", formatOpts);
        const currentYear = new Date().getFullYear();

        if (minD.toDateString() !== maxD.toDateString()) {
          const fromYear = minD.getFullYear();
          const toYear = maxD.getFullYear();
          if (fromYear === toYear) {
            displayPeriod =
              fromYear === currentYear
                ? `${fromStr} - ${toStr}`
                : `${fromStr} - ${toStr}, ${toYear}`;
          } else {
            displayPeriod = `${fromStr} ${fromYear} - ${toStr} ${toYear}`;
          }
        } else {
          displayPeriod =
            minD.getFullYear() === currentYear
              ? fromStr
              : `${fromStr}, ${minD.getFullYear()}`;
        }
      } else {
        displayPeriod = new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
      }
    }

    // --- 1. PROFESSIONAL HEADER ---
    const logoHeight = 19;
    const logoWidth = logoHeight * (600 / 334);

    try {
      if (typeof doc.addImage === "function") {
        doc.addImage(RILL_LOGO_BASE64, "PNG", 14, 7, logoWidth, logoHeight);
      } else {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(22);
        doc.setTextColor(15, 23, 42); // Slate 900
        doc.text("RILL POS", 14, 22);
      }
    } catch {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(15, 23, 42); // Slate 900
      doc.text("RILL POS", 14, 22);
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139); // Slate 500
    doc.text("Executive Sales & Operations Summary", 14, 27);

    // Right-aligned Metadata
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105); // Slate 600
    doc.text("Period: " + displayPeriod, pageWidth - 14, 22, { align: "right" });
    doc.text(
      "Generated: " +
      new Date().toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      pageWidth - 14,
      28,
      { align: "right" }
    );

    // Divider Line
    doc.setDrawColor(226, 232, 240); // Slate 200
    doc.setLineWidth(0.5);
    doc.line(14, 34, pageWidth - 14, 34);

    // --- 2. DATA AGGREGATION ---
    const rates: StationPricing = pricing ?? {
      refill_delivery: PRICING.refillDelivery,
      refill_walk_in: PRICING.refillWalkIn,
      round_container: PRICING.containers.round,
      slim_container: PRICING.containers.slim,
      bottled_500ml: PRICING.bottledWater.size500ml,
      bottled_1l: PRICING.bottledWater.size1L,
    };

    let totalOrders = 0;
    let grossRevenue = 0;
    let refillRevenue = 0;

    let cashRevenue = 0;
    let onlineRevenue = 0;
    let cashOrdersCount = 0;
    let onlineOrdersCount = 0;
    let unpaidReceivables = 0;

    let roundRefills = 0;
    let slimRefills = 0;
    let newRound = 0;
    let newSlim = 0;
    let bottled500 = 0;
    let bottled1L = 0;

    orders.forEach((order) => {
      if (order.status === "cancelled") return;

      totalOrders++;
      const amount = Number(order.total_amount) || 0;
      const orderRoundRefills = Number(order.round_refill_qty) || 0;
      const orderSlimRefills = Number(order.slim_refill_qty) || 0;
      const orderNewRound = Number(order.new_round_qty) || 0;
      const orderNewSlim = Number(order.new_slim_qty) || 0;
      const orderBottled500 = Number(order.bottled_500ml_qty) || 0;
      const orderBottled1L = Number(order.bottled_1L_qty) || 0;

      roundRefills += orderRoundRefills;
      slimRefills += orderSlimRefills;
      newRound += orderNewRound;
      newSlim += orderNewSlim;
      bottled500 += orderBottled500;
      bottled1L += orderBottled1L;

      if (order.payment_status === "paid") {
        grossRevenue += amount;
        const refillRate = order.order_type === "walk_in" ? rates.refill_walk_in : rates.refill_delivery;
        refillRevenue += (orderRoundRefills + orderSlimRefills) * refillRate;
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

    const containerRevenue =
      newRound * rates.round_container + newSlim * rates.slim_container;
    const bottledRevenue =
      bottled500 * rates.bottled_500ml + bottled1L * rates.bottled_1l;

    const totalRefills = roundRefills + slimRefills;
    const totalNewContainers = newRound + newSlim;
    const totalBottled = bottled500 + bottled1L;
    const bottleGallons = (bottled500 * 0.5 + bottled1L * 1.0) / 3.78541;
    const totalGallons =
      Math.round(((totalRefills + totalNewContainers) * 5 + bottleGallons) * 10) /
      10;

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
        ["", "New Containers Sold", formatCurrency(containerRevenue)],
        ["", "Bottled Water (500ml & 1L)", formatCurrency(bottledRevenue)],
        ["Total Gross Revenue", "All Completed Sales", formatCurrency(grossRevenue)],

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
        if (data.row.index === 3) {
          doc.setFillColor(226, 232, 240); // Slate 200
          doc.rect(
            data.cell.x,
            data.cell.y,
            data.cell.width,
            data.cell.height,
            "F"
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
        ["Product Category", "Round / 500ml", "Slim / 1L", "Total Units"],
      ],
      body: [
        [
          "Water Refills (5 Gal)",
          formatNumber(roundRefills),
          formatNumber(slimRefills),
          formatNumber(totalRefills),
        ],
        [
          "New Containers (5 Gal)",
          formatNumber(newRound),
          formatNumber(newSlim),
          formatNumber(totalNewContainers),
        ],
        [
          "Bottled Water",
          `${formatNumber(bottled500)} (500ml)`,
          `${formatNumber(bottled1L)} (1L)`,
          formatNumber(totalBottled),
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
    const safeTitle = displayPeriod
      .trim()
      .replace(/[\s/\\:]+/g, "_")
      .replace(/[^a-zA-Z0-9_\-]/g, "")
      .replace(/_+/g, "_");
    doc.save(`Rill_Summary_${safeTitle}.pdf`);
    return { success: true };
  } catch (err: unknown) {
    console.error("PDF Export Error:", err);
    return { success: false, error: "Failed to generate report PDF." };
  }
}
