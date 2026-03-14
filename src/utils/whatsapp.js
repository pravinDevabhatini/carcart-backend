const { IST } = require('./helpers');

// WhatsApp Business API - Cloud API (Meta)
const sendWhatsAppMessage = async (to, message) => {
  const phoneId = process.env.WA_PHONE_NUMBER_ID;
  const apiKey = process.env.WA_API_KEY;
  if (!phoneId || !apiKey || apiKey === 'your_whatsapp_business_api_key_here') {
    console.log(`[WA PREVIEW] To: ${to} | Message: ${message.substring(0, 60)}...`);
    return { success: true, preview: true, messageId: 'preview_' + Date.now() };
  }
  try {
    const fetch = require('node-fetch');
    const response = await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: to.replace(/\s/g, '').replace(/^\+/, ''),
        type: 'text',
        text: { body: message },
      }),
    });
    const data = await response.json();
    return { success: true, messageId: data.messages?.[0]?.id };
  } catch (err) {
    console.error('WhatsApp send error:', err.message);
    return { success: false, error: err.message };
  }
};

// Message templates
const TEMPLATES = {
  deposit: (name, amount, balance, date) =>
    `💰 *DEPOSIT UPDATE*\n\nDear ${name},\n\nYour deposit of ₹${Number(amount).toLocaleString('en-IN')} has been processed.\n\nWallet Balance: ₹${Number(balance).toLocaleString('en-IN')}\nDate: ${date}\n\n_Car Cart Partners Platform_`,

  profit: (name, carName, profit, date) =>
    `🎉 *PROFIT DISTRIBUTION*\n\nDear ${name},\n\n${carName} has been sold!\n\nYour profit share: ₹${Number(profit).toLocaleString('en-IN')}\nDate: ${date}\n\n_Car Cart Partners Platform_`,

  carAdded: (name, carName, group) =>
    `🚗 *NEW CAR ADDED*\n\nDear ${name},\n\n${carName} has been added to Group ${group}.\n\nLogin to Car Cart Partners to view investment details.\n\n_Car Cart Partners Platform_`,

  investmentAssigned: (name, carName, amount, date) =>
    `📋 *INVESTMENT ASSIGNED*\n\nDear ${name},\n\n₹${Number(amount).toLocaleString('en-IN')} has been assigned for ${carName}.\n\nDate: ${date}\n\nPlease confirm acceptance within 5 hours.\n\n_Car Cart Partners Platform_`,

  carSold: (name, carName, soldPrice, profit, date) =>
    `✅ *CAR SOLD*\n\nDear ${name},\n\n${carName} has been sold for ₹${Number(soldPrice).toLocaleString('en-IN')}.\n\nYour profit: ₹${Number(profit).toLocaleString('en-IN')}\nDate: ${date}\n\n_Car Cart Partners Platform_`,

  custom: (message) => message,
};

// Send bulk messages to list of users
const sendBulk = async (users, templateFn) => {
  const results = [];
  for (const user of users) {
    if (!user.whatsappOptIn || !user.whatsappNumber) continue;
    const message = templateFn(user);
    const result = await sendWhatsAppMessage(user.whatsappNumber, message);
    results.push({ userId: user._id, name: user.name, ...result });
  }
  return results;
};

module.exports = { sendWhatsAppMessage, sendBulk, TEMPLATES };
