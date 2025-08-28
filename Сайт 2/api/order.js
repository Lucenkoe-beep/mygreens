export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).send('ok');
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');
  try {
    const { name, phone, items, total } = req.body || {};
    if (!name || !phone || !Array.isArray(items)) return res.status(400).send('Bad Request');
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) return res.status(500).send('Missing TELEGRAM env');
    const lines = [
      '🧺 *Новый заказ MyGreens*',
      `👤 Имя: ${name}`,
      `📞 Телефон: ${phone}`,
      '',
      'Товары:'
    ];
    items.forEach(i => lines.push(`• ${i.title} — ${i.qty} × ${i.price} ₽ = ${i.qty * i.price} ₽`));
    lines.push('');
    lines.push(`Итого: *${total} ₽*`);
    const resp = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ chat_id: chatId, text: lines.join('\n'), parse_mode: 'Markdown' })
    });
    const data = await resp.json();
    if (!data.ok) return res.status(500).send('Telegram error: ' + (data.description || 'unknown'));
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).send('Server error: ' + e.message);
  }
}