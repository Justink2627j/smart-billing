// Telegram Bot Notification Service
// In production, Telegram Bot Token should be stored server-side (Firebase Cloud Functions).
// This service provides the integration layer and demo mode logging.

// Send a Telegram message via Bot API
// In demo mode (no credentials), logs the message instead
export const sendTelegramMessage = async (message, settings = {}) => {
  const { telegramBotToken, telegramChatId } = settings;

  // Demo mode — no real credentials configured
  if (!telegramBotToken || !telegramChatId) {
    console.log('[Telegram Demo Mode] Message:', {
      chatId: telegramChatId || 'NOT_SET',
      message,
      timestamp: new Date().toISOString(),
    });
    return {
      success: true,
      demo: true,
      messageId: `DEMO_${Date.now()}`,
      status: 'sent',
    };
  }

  // Production mode — Telegram Bot API call
  try {
    const url = `https://api.telegram.org/bot${telegramBotToken}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: telegramChatId,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    const data = await response.json();

    if (response.ok && data.ok) {
      return {
        success: true,
        messageId: String(data.result?.message_id || Date.now()),
        status: 'sent',
      };
    } else {
      return {
        success: false,
        error: data.description || 'Failed to send Telegram message',
      };
    }
  } catch (error) {
    console.error('Telegram send error:', error);
    return { success: false, error: error.message };
  }
};

// Validate Telegram Bot credentials using getMe endpoint
export const validateTelegramConnection = async (settings = {}) => {
  const { telegramBotToken, telegramChatId } = settings;

  if (!telegramBotToken || !telegramChatId) {
    return { success: false, error: 'Bot Token and Chat ID are required' };
  }

  try {
    const url = `https://api.telegram.org/bot${telegramBotToken}/getMe`;
    const response = await fetch(url, { method: 'GET' });
    const data = await response.json();

    if (response.ok && data.ok) {
      return { success: true, botName: data.result?.username };
    } else {
      return {
        success: false,
        error: data.description || 'Failed to connect to Telegram Bot API',
      };
    }
  } catch (error) {
    console.error('Telegram validation error:', error);
    return { success: false, error: error.message };
  }
};

// Check if a reminder needs notification based on timing preference
export const shouldSendNotification = (dueDate, timing) => {
  const now = new Date();
  const due = new Date(dueDate);
  const diffMs = due.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  switch (timing) {
    case 'immediately':
      return true;
    case '1day':
      return diffDays <= 1 && diffDays >= 0;
    case '3days':
      return diffDays <= 3 && diffDays >= 0;
    case '7days':
      return diffDays <= 7 && diffDays >= 0;
    default:
      return diffDays <= 1 && diffDays >= 0;
  }
};
