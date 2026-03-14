const { IST } = require('../utils/helpers');
const { sendWhatsAppMessage, TEMPLATES } = require('../utils/whatsapp');
const { getUsersData } = require('./userController');

let NOTIFICATION_LOG = [];

// POST /api/whatsapp/send
const sendMessage = async (req, res) => {
  const { target, group, userIds, template, customMessage } = req.body;
  const users = getUsersData();
  let recipients = [];
  if (target === 'all')        recipients = users.filter(u => u.whatsappOptIn && u.status === 'active');
  else if (target === 'group') recipients = users.filter(u => u.group === group && u.whatsappOptIn && u.status === 'active');
  else if (target === 'individual') recipients = users.filter(u => userIds.includes(u.id) && u.whatsappOptIn);
  if (!recipients.length) return res.status(400).json({ error: 'No WhatsApp-enabled recipients found' });
  const now = IST();
  const results = [];
  for (const user of recipients) {
    const message = template === 'custom' ? customMessage : (TEMPLATES[template] ? TEMPLATES[template](user.name, '', '', now) : customMessage);
    const result = await sendWhatsAppMessage(user.whatsappNumber || '0000000000', message);
    results.push({ userId: user.id, name: user.name, ...result });
  }
  const log = {
    id: Date.now(),
    sentTo: target === 'all' ? `All Partners (${recipients.length})` : target === 'group' ? `Group ${group} (${recipients.length})` : recipients.map(u => u.name).join(', '),
    message: (template === 'custom' ? customMessage : template).substring(0, 100) + '...',
    template,
    recipientCount: recipients.length,
    results,
    sentAt: now,
    sentBy: req.user.name,
    status: results.every(r => r.success) ? 'delivered' : 'partial',
  };
  NOTIFICATION_LOG.unshift(log);
  res.json({ success: true, log, timestamp: now });
};

// GET /api/whatsapp/log
const getLog = (req, res) => {
  res.json({ success: true, logs: NOTIFICATION_LOG, timestamp: IST() });
};

module.exports = { sendMessage, getLog };
