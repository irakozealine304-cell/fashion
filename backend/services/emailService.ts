import nodemailer from 'nodemailer';

let transporter: nodemailer.Transporter | null = null;

export async function getEmailTransporter(): Promise<nodemailer.Transporter> {
  if (transporter) {
    return transporter;
  }

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    // Production / Configured SMTP
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass
      }
    });
  } else {
    // Development / Test fallback with ethereal or json transport
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      console.log('Nodemailer initialized with Ethereal test inbox:', testAccount.user);
    } catch {
      // Fallback in-memory stream if offline
      transporter = nodemailer.createTransport({
        jsonTransport: true
      });
      console.log('Nodemailer initialized in fallback JSON stream mode');
    }
  }

  return transporter;
}

export interface SendSubscriptionEmailParams {
  email: string;
  source?: string;
}

export async function sendSubscriptionConfirmationEmail({
  email,
  source = 'VIP Newsletter'
}: SendSubscriptionEmailParams) {
  try {
    const mailer = await getEmailTransporter();
    const fromAddress = process.env.SMTP_FROM || '"SANI FASHION" <concierge@sanifashion.rw>';

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to SANI VIP</title>
  <style>
    body { margin: 0; padding: 0; background-color: #f7f7f7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #171717; }
    .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border: 1px solid #e5e5e5; }
    .header { background-color: #0a0a0a; color: #ffffff; padding: 40px 30px; text-align: center; }
    .header h1 { font-family: 'Playfair Display', Georgia, serif; font-size: 28px; font-weight: normal; margin: 0 0 8px 0; letter-spacing: 4px; }
    .header p { font-size: 11px; text-transform: uppercase; letter-spacing: 3px; color: #d4af37; margin: 0; }
    .content { padding: 40px 35px; }
    .headline { font-family: 'Playfair Display', Georgia, serif; font-size: 22px; margin-top: 0; margin-bottom: 20px; line-height: 1.4; color: #0a0a0a; }
    .body-text { font-size: 15px; line-height: 1.7; color: #404040; margin-bottom: 24px; }
    .code-box { background-color: #f9f8f6; border: 1px dashed #0a0a0a; padding: 20px; text-align: center; margin: 30px 0; }
    .code-box .label { font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #737373; margin-bottom: 6px; }
    .code-box .code { font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #0a0a0a; font-family: monospace; }
    .code-box .benefit { font-size: 13px; color: #16a34a; font-weight: 600; margin-top: 6px; }
    .perks-list { margin: 25px 0; padding-left: 0; list-style: none; }
    .perks-list li { padding: 8px 0; font-size: 14px; color: #404040; border-bottom: 1px solid #f0f0f0; }
    .perks-list li strong { color: #0a0a0a; }
    .footer { background-color: #f7f7f7; padding: 30px; text-align: center; border-top: 1px solid #e5e5e5; font-size: 12px; color: #737373; line-height: 1.6; }
    .footer a { color: #0a0a0a; text-decoration: underline; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>SANI FASHION</h1>
      <p>Luxury & Ready-to-Wear • VIP Club</p>
    </div>

    <div class="content">
      <h2 class="headline">Modern Sensuality, Tailored Precision.</h2>
      <p class="body-text">
        Welcome to our inner circle. You are now officially subscribed to the SANI FASHION VIP Club. You will be the very first to access limited dress drops, private trunk shows, and editorial seasonal releases.
      </p>

      <div class="code-box">
        <div class="label">Your Exclusive Welcome Gift</div>
        <div class="code">SANI-VIP-15</div>
        <div class="benefit">Enjoy 15% OFF your next order</div>
      </div>

      <p class="body-text">
        As a VIP member, you unlock distinct privileges:
      </p>

      <ul class="perks-list">
        <li><strong>✦ Priority Drops:</strong> 24-hour advance access to new limited silhouettes before public release.</li>
        <li><strong>✦ Express Dispatch:</strong> Rapid priority packing and same-day delivery options.</li>
        <li><strong>✦ Private Styling:</strong> Direct consultation with our dedicated fashion concierges.</li>
      </ul>

      <p class="body-text" style="margin-top: 30px;">
        Explore our latest collection today and elevate your wardrobe with flawless craftsmanship.
      </p>
    </div>

    <div class="footer">
      <p>Sent with care from <strong>SANI FASHION Seller</strong></p>
      <p>Kigali Heights, Level 2, Seller Suite 204, KG 7 Ave, Kigali, Rwanda</p>
      <p>Need assistance? Reach us at <a href="mailto:contact@sanifashion.rw">contact@sanifashion.rw</a> or WhatsApp +250 789 270 167 (SANDRINE NIKUZE)</p>
    </div>
  </div>
</body>
</html>
    `;

    const info = await mailer.sendMail({
      from: fromAddress,
      to: email,
      subject: 'Welcome to SANI VIP Club — 15% Off Your Next Order ✦',
      text: `Welcome to SANI VIP Club!\n\nUse promo code SANI-VIP-15 at checkout to enjoy 15% OFF your next order.\n\nThank you for subscribing.\nSANI FASHION Seller`,
      html: htmlContent
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log(`[Nodemailer] Subscription email dispatched to ${email}: ${info.messageId}`);
    if (previewUrl) {
      console.log(`[Nodemailer] Preview URL: ${previewUrl}`);
    }

    return {
      success: true,
      messageId: info.messageId,
      previewUrl: previewUrl || undefined
    };
  } catch (error) {
    console.error('[Nodemailer] Error sending subscription email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown mail error'
    };
  }
}
