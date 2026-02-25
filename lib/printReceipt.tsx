// src/lib/printReceipt.ts

export const printReceipt = async (
  cart: any[], 
  finalTotal: number, 
  isSenior: boolean, 
  subtotal: number, 
  discountAmount: number
) => {
  try {
    const device = await (navigator as any).bluetooth.requestDevice({
      filters: [
        { name: 'PT210_2C82' }, 
        { namePrefix: 'PT' }
      ],
      optionalServices: [
        '000018f0-0000-1000-8000-00805f9b34fb',
        '0000ff00-0000-1000-8000-00805f9b34fb'
      ]
    });

    const server = await device.gatt.connect();
    let service;
    try {
      service = await server.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
    } catch {
      service = await server.getPrimaryService('0000ff00-0000-1000-8000-00805f9b34fb');
    }

    const characteristics = await service.getCharacteristics();
    const characteristic = characteristics.find((c: any) => 
      c.properties.write || c.properties.writeWithoutResponse
    );

    if (!characteristic) throw new Error("No writable channel.");

    const encoder = new TextEncoder();
    const init = '\x1b\x40';       
    const center = '\x1b\x61\x01'; 
    const left = '\x1b\x61\x00';   
    const unbold = '\x1b\x45\x00'; 
    const feed = '\n\n\n\n';      

    // 1. Header
    let receiptText = init + center + unbold;
    receiptText += `[ YOUR STORE NAME / LOGO ]\n`; 
    receiptText += `Butuan City Partner Hub\n`;
    
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-PH');
    const timeStr = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
    const transId = Math.random().toString(36).toUpperCase().substring(2, 7);
    
    receiptText += `TXN: ${transId} | ${dateStr} ${timeStr}\n`;
    receiptText += `--------------------------------\n` + left;

    // 2. Items
    cart.forEach(item => {
      const itemName = `${item.quantity}x ${item.name}`;
      const itemPrice = `P${(item.price * item.quantity).toLocaleString()}`;
      const spaces = 32 - (itemName.length + itemPrice.length);
      receiptText += itemName + " ".repeat(Math.max(1, spaces)) + itemPrice + `\n`;
    });

    if (isSenior) {
      receiptText += `--------------------------------\n`;
      const subVal = `P${subtotal.toLocaleString()}`;
      receiptText += `SUBTOTAL:` + " ".repeat(32 - (9 + subVal.length)) + subVal + `\n`;
      const discVal = `-P${discountAmount.toLocaleString()}`;
      receiptText += `SENIOR DISC:` + " ".repeat(32 - (12 + discVal.length)) + discVal + `\n`;
    }

    // 3. Footer (Simplified for Pitch)
    receiptText += `================================\n`;
    const totVal = `P${finalTotal.toLocaleString()}`;
    receiptText += `TOTAL AMOUNT:` + " ".repeat(32 - (13 + totVal.length)) + totVal + `\n`;
    receiptText += `--------------------------------\n` + center;
    
    // Using standard font to ensure visibility, but unbolded for a clean look
    receiptText += `Powered by\neMVeOz Digital Solutions\n`;
    receiptText += feed;

    // --- 4. DATA CHUNKING (STAYING THE SAME) ---
    const data = encoder.encode(receiptText);
    const chunkSize = 20; 
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize);
      if (characteristic.properties.writeWithoutResponse) {
        await characteristic.writeValueWithoutResponse(chunk);
      } else {
        await (characteristic as any).writeValue(chunk);
      }
      await new Promise(r => setTimeout(r, 25));
    }

    return true;
  } catch (error) {
    console.error("PT210 Bluetooth Error:", error);
    throw error;
  }
};