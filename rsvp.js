exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return response(405, { error: 'Method Not Allowed' });
  }

  try {
    const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
      return response(500, { error: 'Missing Telegram env vars' });
    }

    const data = JSON.parse(event.body || '{}');

    const text = [
      '🎉 Новый RSVP',
      '',
      `Событие: ${data.event || 'Виктория'}`,
      `Статус: ${data.status || '-'}`,
      `Имя: ${data.name || '-'}`,
      `Контакт: ${data.phone || '-'}`,
      `Гостей: ${data.count || '-'}`,
      `Дата: ${data.eventDate || '-'}`,
      `Время: ${data.eventTime || '-'}`,
      `Место: ${data.venue || '-'}`,
      data.comment ? `Комментарий: ${data.comment}` : null
    ].filter(Boolean).join('\n');

    const tgResponse = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text
      })
    });

    if (!tgResponse.ok) {
      const body = await tgResponse.text();
      return response(502, { error: 'Telegram API error', details: body });
    }

    return response(200, { ok: true });
  } catch (error) {
    return response(500, { error: 'Server error', details: String(error) });
  }
};

function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type'
    },
    body: JSON.stringify(body)
  };
}