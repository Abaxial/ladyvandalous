"""
Email service for sending order confirmations and notifications.
Basic implementation using SMTP. In production, use services like SendGrid or AWS SES.
"""
import logging
from typing import Dict, Any, Optional
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import smtplib

from app.core.config import settings

logger = logging.getLogger(__name__)


def send_order_confirmation_email(
    email: str,
    order_number: str,
    order_details: Dict[str, Any]
) -> bool:
    """
    Send order confirmation email to customer.
    
    Args:
        email: Customer email address
        order_number: Order number (e.g., "ORD-000001")
        order_details: Dictionary containing order items, total, and shipping address
        
    Returns:
        True if email sent successfully, False otherwise
    """
    try:
        # Create email content
        subject = f"Order Confirmation - {order_number}"
        
        # Build HTML email
        html_body = _build_order_confirmation_html(order_number, order_details)
        
        # Build plain text fallback
        text_body = _build_order_confirmation_text(order_number, order_details)
        
        # Send email
        success = _send_email(
            to_email=email,
            subject=subject,
            html_body=html_body,
            text_body=text_body
        )
        
        if success:
            logger.info(f"Order confirmation email sent to {email} for {order_number}")
        else:
            logger.error(f"Failed to send order confirmation email to {email}")
        
        return success
        
    except Exception as e:
        logger.error(f"Error sending order confirmation email: {str(e)}")
        return False


def _build_order_confirmation_html(order_number: str, order_details: Dict[str, Any]) -> str:
    """Build HTML email body for order confirmation"""
    items = order_details.get("items", [])
    total = order_details.get("total", 0)
    shipping = order_details.get("shipping_address", {})
    
    items_html = ""
    for item in items:
        items_html += f"""
        <tr>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
                {item.get('product_name', 'Unknown')} × {item.get('quantity', 0)}
            </td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">
                ${item.get('total', 0):.2f}
            </td>
        </tr>
        """
    
    shipping_html = f"""
    <p><strong>{shipping.get('full_name', '')}</strong></p>
    <p>{shipping.get('address_line1', '')}</p>
    {f"<p>{shipping.get('address_line2')}</p>" if shipping.get('address_line2') else ""}
    <p>{shipping.get('city', '')}, {shipping.get('state', '')} {shipping.get('postal_code', '')}</p>
    <p>{shipping.get('country', 'US')}</p>
    """
    
    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Order Confirmation</title>
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
            <h1 style="margin: 0; font-size: 28px;">You did it! 🎉</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Your order has been confirmed</p>
        </div>
        
        <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
            <div style="margin-bottom: 30px;">
                <h2 style="margin: 0 0 10px 0; font-size: 20px; color: #1f2937;">Order Number</h2>
                <p style="margin: 0; font-size: 24px; font-weight: bold; color: #667eea;">{order_number}</p>
            </div>
            
            <div style="margin-bottom: 30px;">
                <h2 style="margin: 0 0 15px 0; font-size: 20px; color: #1f2937;">Order Summary</h2>
                <table style="width: 100%; border-collapse: collapse;">
                    {items_html}
                    <tr>
                        <td style="padding: 12px; font-weight: bold; font-size: 18px;">Total</td>
                        <td style="padding: 12px; text-align: right; font-weight: bold; font-size: 18px; color: #667eea;">
                            ${total:.2f}
                        </td>
                    </tr>
                </table>
            </div>
            
            <div style="margin-bottom: 30px;">
                <h2 style="margin: 0 0 15px 0; font-size: 20px; color: #1f2937;">Shipping Address</h2>
                <div style="background: #f9fafb; padding: 15px; border-radius: 6px; color: #4b5563;">
                    {shipping_html}
                </div>
            </div>
            
            <div style="margin-top: 30px; padding-top: 30px; border-top: 2px solid #e5e7eb; text-align: center;">
                <p style="margin: 0 0 10px 0; color: #6b7280;">Estimated Delivery</p>
                <p style="margin: 0; font-size: 18px; font-weight: bold; color: #1f2937;">5-7 Business Days</p>
                <p style="margin: 20px 0 0 0; color: #6b7280; font-size: 14px;">
                    Your order is on an adventure! We'll send you a shipping notification when it's on its way.
                </p>
            </div>
            
            <div style="margin-top: 30px; text-align: center;">
                <a href="{settings.FRONTEND_URL}/orders" 
                   style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                    View Order Details
                </a>
            </div>
        </div>
        
        <div style="margin-top: 30px; text-align: center; color: #6b7280; font-size: 14px;">
            <p>Thanks for shopping with us!</p>
            <p>Questions? Contact us at support@storefront.com</p>
        </div>
    </body>
    </html>
    """
    return html


def _build_order_confirmation_text(order_number: str, order_details: Dict[str, Any]) -> str:
    """Build plain text email body for order confirmation"""
    items = order_details.get("items", [])
    total = order_details.get("total", 0)
    shipping = order_details.get("shipping_address", {})
    
    text = f"""
You did it! 🎉

Your order has been confirmed!

Order Number: {order_number}

ORDER SUMMARY
{'=' * 50}
"""
    
    for item in items:
        text += f"{item.get('product_name', 'Unknown')} × {item.get('quantity', 0)} - ${item.get('total', 0):.2f}\n"
    
    text += f"\nTotal: ${total:.2f}\n\n"
    
    text += f"""
SHIPPING ADDRESS
{'=' * 50}
{shipping.get('full_name', '')}
{shipping.get('address_line1', '')}
"""
    
    if shipping.get('address_line2'):
        text += f"{shipping.get('address_line2')}\n"
    
    text += f"""{shipping.get('city', '')}, {shipping.get('state', '')} {shipping.get('postal_code', '')}
{shipping.get('country', 'US')}

ESTIMATED DELIVERY
{'=' * 50}
5-7 Business Days

Your order is on an adventure! We'll send you a shipping notification when it's on its way.

View your order details: {settings.FRONTEND_URL}/orders

Thanks for shopping with us!

Questions? Contact us at support@storefront.com
"""
    
    return text


def _send_email(
    to_email: str,
    subject: str,
    html_body: str,
    text_body: str
) -> bool:
    """
    Send an email using SMTP.
    
    In development, this will log the email instead of sending.
    In production, configure proper SMTP settings or use a service like SendGrid.
    """
    # Development mode - just log the email
    if not settings.SMTP_HOST or settings.SMTP_HOST == "localhost":
        logger.info(f"""
{'=' * 80}
EMAIL (Development Mode - Not Actually Sent)
To: {to_email}
Subject: {subject}

{text_body}
{'=' * 80}
        """)
        return True
    
    # Production mode - send via SMTP
    try:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = settings.SMTP_FROM_EMAIL
        msg['To'] = to_email
        
        # Attach both plain text and HTML versions
        text_part = MIMEText(text_body, 'plain')
        html_part = MIMEText(html_body, 'html')
        
        msg.attach(text_part)
        msg.attach(html_part)
        
        # Connect to SMTP server and send
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            if settings.SMTP_TLS:
                server.starttls()
            if settings.SMTP_USER and settings.SMTP_PASSWORD:
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
        
        return True
        
    except Exception as e:
        logger.error(f"SMTP error sending email: {str(e)}")
        return False
