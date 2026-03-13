import { CartItem } from '@/contexts/CartContext';
import { convertToINR, formatPrice } from './currency';

interface CustomerDetails {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    pincode: string;
}

export const generateWhatsAppMessage = (
    items: CartItem[],
    customer: CustomerDetails,
    subtotal: number,
    shipping: number,
    total: number,
    discountAmount: number = 0,
    couponCode: string = '',
    orderId: string = ''
) => {
    const WHATSAPP_NUMBER = '917626826866';

    let message = `*NEW ORDER - YOUR20S*\n`;
    message += `--------------------------\n\n`;

    message += `*BILLING TO:*\n`;
    message += `Name: ${customer.fullName}\n`;
    message += `Email: ${customer.email}\n`;
    message += `WhatsApp: ${customer.phone}\n\n`;

    message += `*SHIPPING TO:*\n`;
    message += `Address: ${customer.address}\n`;
    message += `City: ${customer.city} - ${customer.pincode}\n\n`;

    message += `*ORDER ITEMS:*\n`;
    items.forEach((item, index) => {
        const itemPrice = (item.sale_price && item.sale_price < item.price) ? item.sale_price : item.price;
        message += `${index + 1}. ${item.name}\n`;
        message += `   Size: ${item.size || 'N/A'}\n`;
        message += `   Qty: ${item.quantity}\n`;
        message += `   Subtotal: ${formatPrice(convertToINR(itemPrice * item.quantity))}\n\n`;
    });

    message += `--------------------------\n`;
    message += `*ITEM TOTAL:* ${formatPrice(subtotal)}\n`;
    if (discountAmount > 0) {
        message += `*DISCOUNT (${couponCode}):* -${formatPrice(discountAmount)}\n`;
    }
    message += `*SHIPPING:* ${shipping === 0 ? 'FREE' : formatPrice(shipping)}\n`;
    message += `*GRAND TOTAL: ${formatPrice(total)}*\n\n`;

    message += `--------------------------\n`;
    if (orderId) {
        message += `_Order ID: #${orderId}_\n`;
    }
    message += `_This order was placed via your20s.in_`;

    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
};
