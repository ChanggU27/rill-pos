import { describe, it, expect, vi } from "vitest";
import { generateLedgerPDF } from "../export-pdf";
import type { Order } from "../definitions";

// Mock jsPDF and jspdf-autotable
const mockSave = vi.fn();
const mockText = vi.fn();
const mockLine = vi.fn();
const mockSetFont = vi.fn();
const mockSetFontSize = vi.fn();
const mockSetTextColor = vi.fn();
const mockSetDrawColor = vi.fn();
const mockSetLineWidth = vi.fn();
const mockSetFillColor = vi.fn();
const mockRect = vi.fn();

vi.mock("jspdf", () => {
  return {
    default: class MockJsPDF {
      internal = { pageSize: { width: 210, height: 297 } };
      lastAutoTable = { finalY: 50 };
      setFont = mockSetFont;
      setFontSize = mockSetFontSize;
      setTextColor = mockSetTextColor;
      text = mockText;
      line = mockLine;
      setDrawColor = mockSetDrawColor;
      setLineWidth = mockSetLineWidth;
      setFillColor = mockSetFillColor;
      rect = mockRect;
      addImage = vi.fn();
      save = mockSave;
    },
  };
});

vi.mock("jspdf-autotable", () => {
  return {
    default: vi.fn(),
  };
});

describe("generateLedgerPDF Period Title Resolution", () => {
  it("should use explicit custom range title like Oct 1 - Oct 9", () => {
    mockSave.mockClear();
    mockText.mockClear();

    const orders: Order[] = [];
    const result = generateLedgerPDF(orders, "Oct 1 - Oct 9");

    expect(result.success).toBe(true);
    expect(mockSave).toHaveBeenCalledWith("Rill_Summary_Oct_1_-_Oct_9.pdf");
    expect(mockText).toHaveBeenCalledWith(
      "Period: Oct 1 - Oct 9",
      expect.any(Number),
      22,
      { align: "right" }
    );
  });

  it("should intercept fallback 'Custom Range' and resolve real dates from orders", () => {
    mockSave.mockClear();
    mockText.mockClear();

    const orders: Partial<Order>[] = [
      {
        id: "1",
        created_at: "2026-10-01T08:00:00Z",
        total_amount: 100,
        status: "delivered",
        payment_status: "paid",
        payment_method: "cash",
      },
      {
        id: "2",
        created_at: "2026-10-09T08:00:00Z",
        total_amount: 150,
        status: "delivered",
        payment_status: "paid",
        payment_method: "cash",
      },
    ];

    const result = generateLedgerPDF(orders as Order[], "Custom Range");

    expect(result.success).toBe(true);
    expect(mockText).toHaveBeenCalledWith(
      expect.stringMatching(/Period:\s+Oct\s+1\s+-\s+Oct\s+9/),
      expect.any(Number),
      22,
      { align: "right" }
    );
  });
});
