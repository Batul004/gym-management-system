import jsPDF from "jspdf";

export const generateReceipt = (bill) => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("🏋️ Gym Payment Receipt", 20, 20);

  doc.setFontSize(12);
  doc.text("-----------------------------------", 20, 30);

  doc.text(`Member Email: ${bill.memberEmail}`, 20, 45);
  doc.text(`Amount Paid: ₹${bill.amount}`, 20, 55);
  doc.text(`Payment Date: ${new Date().toLocaleDateString()}`, 20, 65);

  doc.text(`Status: ${bill.status}`, 20, 75);

  doc.text("-----------------------------------", 20, 90);

  doc.text("Thank you for your payment!", 20, 105);

  doc.save("Gym_Receipt.pdf");
};
