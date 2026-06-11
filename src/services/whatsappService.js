// WhatsApp Service — Meta WhatsApp Cloud API Integration
// In production, API calls should go through a backend server for security.
// This service provides the integration layer and demo mode logging.

const MESSAGE_TEMPLATES = {
  tax: (data) =>
    `📋 Reminder: GST payment is due on ${data.dueDate}. Please complete the payment before the deadline.`,
  stock: (data) =>
    `📦 Reminder: Product stock is running low. Please reorder ${data.productName || data.title}.`,
  utility: (data) =>
    `💡 Reminder: ${data.utilityName || data.title} payment is due on ${data.dueDate}.`,
  general: (data) =>
    `🔔 Reminder: ${data.title}. Due Date: ${data.dueDate}.`,
};

// Get message from template
export const getMessageFromTemplate = (category, data) => {
  const templateFn = MESSAGE_TEMPLATES[category] || MESSAGE_TEMPLATES.general;
  return templateFn(data);
};

// Validate Meta WhatsApp Cloud API connection credentials
export const validateWhatsAppConnection = async (settings = {}) => {
  const { whatsappBusinessAccountId, permanentAccessToken } = settings;

  if (!whatsappBusinessAccountId || !permanentAccessToken) {
    return { success: false, error: 'Missing required credentials' };
  }

  try {
    const url = `https://graph.facebook.com/v20.0/${whatsappBusinessAccountId}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${permanentAccessToken}`,
      },
    });

    if (response.ok) {
      return { success: true };
    } else {
      const data = await response.json();
      return { success: false, error: data.error?.message || 'Failed to connect to Meta Graph API' };
    }
  } catch (error) {
    console.error('WhatsApp validation error:', error);
    return { success: false, error: error.message };
  }
};

// Send WhatsApp message via Meta WhatsApp Cloud API
// In demo mode (no credentials), logs the message instead
export const sendWhatsAppMessage = async (to, message, settings = {}) => {
  const { phoneNumberId, permanentAccessToken } = settings;

  // Demo mode — no real API credentials
  if (!phoneNumberId || !permanentAccessToken) {
    console.log('[WhatsApp Demo Mode] Message:', {
      to,
      message,
      timestamp: new Date().toISOString(),
    });
    return {
      success: true,
      demo: true,
      sid: `DEMO_${Date.now()}`,
      status: 'sent',
    };
  }

  // Production mode — Meta WhatsApp Cloud API call
  try {
    const url = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${permanentAccessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: to,
        type: 'text',
        text: {
          body: message
        }
      }),
    });

    const data = await response.json();

    if (response.ok) {
      // Return message ID under `sid` for compatibility with DB logging
      return { success: true, sid: data.messages?.[0]?.id || `META_${Date.now()}`, status: 'sent' };
    } else {
      return { success: false, error: data.error?.message || 'Failed to send WhatsApp message' };
    }
  } catch (error) {
    console.error('WhatsApp send error:', error);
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

// Format phone number for WhatsApp
export const formatPhoneNumber = (number) => {
  const cleaned = number.replace(/\D/g, '');
  if (cleaned.startsWith('91') && cleaned.length === 12) return `+${cleaned}`;
  if (cleaned.length === 10) return `+91${cleaned}`;
  return `+${cleaned}`;
};

