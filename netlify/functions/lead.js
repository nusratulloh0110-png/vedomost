exports.handler = async function (event, context) {
  // Разрешаем только POST-запросы
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { name, contact, note } = JSON.parse(event.body);

    // Твой токен и ID чатов
    const BOT_TOKEN = "8316305821:AAFMx2qn3cM30-pbv1ZKVnaWu7JXlcVZGH0";
    const CHAT_IDS = [1250243400, 1993397365];

    const text =
      "🔥 НОВЫЙ ЛИД\n" +
      "Имя: " + (name ? name.trim() : "-") + "\n" +
      "Контакт: " + (contact ? contact.trim() : "-") + "\n" +
      "Комментарий: " + (note ? note.trim() : "-");

    // Отправляем сообщения обоим пользователям параллельно
    const results = await Promise.all(
      CHAT_IDS.map(async (chat_id) => {
        const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id, text, disable_web_page_preview: true }),
        });
        return tgRes.ok;
      })
    );

    // Если хотя бы одному дошло — считаем успехом
    const delivered = results.some(r => r);

    if (!delivered) {
      return {
        statusCode: 502,
        body: JSON.stringify({ ok: false, error: "Ошибка отправки в Telegram" })
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ ok: false, error: "Внутренняя ошибка сервера" }),
    };
  }
};