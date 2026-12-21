const SHEET_NAME = "Orders";
const BASE_UNIT_PRICE_EGP = 399;
const TOTAL_PRICES_BY_QUANTITY = {
  1: 399,
  2: 749,
  3: 1099,
  4: 1399,
  5: 1599,
};
const ALLOWED_GOVERNORATES = [
  "Cairo", "Giza", "Alexandria", "Dakahlia", "Red Sea", "Beheira",
  "Fayoum", "Gharbia", "Ismailia", "Menofia", "Minya", "Qalyubia",
  "New Valley", "Suez", "Aswan", "Assiut", "Beni Suef", "Port Said",
  "Damietta", "Sharkia", "South Sinai", "Kafr El Sheikh", "Matrouh",
  "Luxor", "Qena", "North Sinai", "Sohag",
  "القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "البحر الأحمر", "البحيرة",
  "الفيوم", "الغربية", "الإسماعيلية", "المنوفية", "المنيا", "القليوبية",
  "الوادي الجديد", "السويس", "أسوان", "أسيوط", "بني سويف", "بورسعيد",
  "دمياط", "الشرقية", "جنوب سيناء", "كفر الشيخ", "مطروح", "الأقصر",
  "قنا", "شمال سيناء", "سوهاج",
];
const HEADERS = [
  "Order ID",
  "Order Date",
  "Customer Name",
  "Phone Number",
  "Alternative Phone",
  "Governorate",
  "City",
  "Full Address",
  "Quantity",
  "Original Price",
  "Discount Percentage",
  "Discount Amount",
  "Final Price",
  "Payment Method",
  "Order Status",
  "Customer Notes",
];

function doPost(event) {
  const lock = LockService.getScriptLock();
  try {
    const raw = event && event.postData && event.postData.contents;
    if (!raw || raw.length > 12000) {
      return jsonResponse({ success: false, error: "Invalid request." });
    }
    const order = JSON.parse(raw);
    const validation = validateOrder_(order);
    if (validation) {
      return jsonResponse({ success: false, error: validation });
    }

    lock.waitLock(10000);
    const sheet = getOrdersSheet_();
    const existingRow = findOrderRow_(sheet, order.orderId);
    if (existingRow) {
      return jsonResponse({ success: true, orderId: order.orderId, duplicate: true });
    }

    sheet.appendRow([
      safeCell_(order.orderId),
      new Date(),
      safeCell_(order.customerName.trim()),
      safeCell_(order.phone.trim()),
      safeCell_((order.alternativePhone || "").trim()),
      safeCell_(order.governorate.trim()),
      safeCell_(order.city.trim()),
      safeCell_(order.address.trim()),
      order.quantity,
      order.originalPrice,
      order.discountPercent,
      order.discountAmount,
      order.finalPrice,
      "Cash on Delivery",
      "Pending",
      safeCell_((order.notes || "").trim()),
    ]);

    return jsonResponse({ success: true, orderId: order.orderId });
  } catch (error) {
    console.error(error);
    return jsonResponse({
      success: false,
      error: "The order could not be recorded. Please try again.",
    });
  } finally {
    if (lock.hasLock()) {
      lock.releaseLock();
    }
  }
}

function validateOrder_(order) {
  if (!order || typeof order !== "object" || Array.isArray(order)) {
    return "Invalid order details.";
  }
  if ("website" in order && typeof order.website !== "string") {
    return "Invalid order details.";
  }
  if (typeof order.website === "string" && order.website.trim()) {
    return "Invalid order details.";
  }
  if (!isText_(order.orderId, 8, 80) || !/^[a-zA-Z0-9-]+$/.test(order.orderId)) {
    return "Invalid order reference.";
  }
  if (!isText_(order.customerName, 2, 120)) return "Enter a valid customer name.";
  if (!isEgyptianMobile_(order.phone)) return "Enter a valid Egyptian mobile number.";
  if (order.alternativePhone && !isEgyptianMobile_(order.alternativePhone)) {
    return "Enter a valid alternative mobile number.";
  }
  if (!isText_(order.governorate, 2, 80) ||
      ALLOWED_GOVERNORATES.indexOf(order.governorate.trim()) === -1) {
    return "Enter a valid governorate.";
  }
  if (!isText_(order.city, 2, 100)) return "Enter a valid city or district.";
  if (!isText_(order.address, 8, 500)) return "Enter a complete delivery address.";
  if (typeof order.notes !== "string" || order.notes.length > 500) {
    return "Additional notes are too long.";
  }
  if (order.paymentMethod !== "Cash on Delivery") return "Unsupported payment method.";

  const quantity = Number(order.quantity);
  const finalPrice = TOTAL_PRICES_BY_QUANTITY[quantity];
  if (finalPrice === undefined) return "Choose a valid quantity.";

  const originalPrice = BASE_UNIT_PRICE_EGP * quantity;
  const discountAmount = originalPrice - finalPrice;
  const discountPercent = Math.round((discountAmount / originalPrice) * 10000) / 100;
  if (
    Number(order.originalPrice) !== originalPrice ||
    Number(order.discountPercent) !== discountPercent ||
    Number(order.discountAmount) !== discountAmount ||
    Number(order.finalPrice) !== finalPrice
  ) {
    return "The selected offer is no longer valid. Refresh and try again.";
  }
  return "";
}

function isText_(value, minimum, maximum) {
  return typeof value === "string" &&
    value.trim().length >= minimum &&
    value.length <= maximum;
}

function isEgyptianMobile_(value) {
  if (typeof value !== "string") return false;
  const normalized = value.trim()
    .replace(/[٠-٩۰-۹]/g, function(digit) {
      const codePoint = digit.charCodeAt(0);
      const zero = codePoint >= 0x06f0 ? 0x06f0 : 0x0660;
      return String(codePoint - zero);
    })
    .replace(/[\s()-]/g, "");
  return /^(?:\+20|0020|0)?1[0125]\d{8}$/.test(normalized);
}

function safeCell_(value) {
  const text = String(value || "").trim();
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function getOrdersSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error("No spreadsheet is bound to this script.");
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  } else {
    const existingHeaders = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
    if (HEADERS.some((header, index) => existingHeaders[index] !== header)) {
      throw new Error("The Orders sheet headers do not match the expected columns.");
    }
  }
  return sheet;
}

function findOrderRow_(sheet, orderId) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  const match = sheet.getRange(2, 1, lastRow - 1, 1)
    .createTextFinder(orderId)
    .matchEntireCell(true)
    .findNext();
  return match ? match.getRow() : 0;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
