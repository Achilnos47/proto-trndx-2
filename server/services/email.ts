import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface PasswordResetEmailData {
  email: string;
  resetToken: string;
  username: string;
}

export class EmailService {
  private getResetUrl(token: string): string {
    const baseUrl = process.env.NODE_ENV === 'production' 
      ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`
      : 'http://localhost:5000';
    
    return `${baseUrl}/reset-password?token=${token}`;
  }

  async sendPasswordResetEmail(data: PasswordResetEmailData): Promise<void> {
    const resetUrl = this.getResetUrl(data.resetToken);

    try {
      await resend.emails.send({
        from: 'TrndX <onboarding@resend.dev>',
        to: data.email,
        subject: 'Reset Your TrndX Password',
        html: this.getPasswordResetTemplate(data.username, resetUrl),
      });
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }

  private getPasswordResetTemplate(username: string, resetUrl: string): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9f9f6;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9f9f6; padding: 40px 0;">
          <tr>
            <td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #1a1e3f 0%, #2a2e4f 100%); padding: 40px 30px; text-align: center;">
                    <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">TrndX</h1>
                    <p style="margin: 10px 0 0 0; color: #d1f4e0; font-size: 14px;">Trend Analysis Platform</p>
                  </td>
                </tr>
                
                <!-- Body -->
                <tr>
                  <td style="padding: 40px 30px;">
                    <h2 style="margin: 0 0 20px 0; color: #1a1e3f; font-size: 24px; font-weight: 600;">Reset Your Password</h2>
                    <p style="margin: 0 0 20px 0; color: #4a5568; font-size: 16px; line-height: 1.6;">
                      Hi ${username},
                    </p>
                    <p style="margin: 0 0 30px 0; color: #4a5568; font-size: 16px; line-height: 1.6;">
                      We received a request to reset your password for your TrndX account. Click the button below to create a new password:
                    </p>
                    
                    <!-- CTA Button -->
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="center" style="padding: 10px 0 30px 0;">
                          <a href="${resetUrl}" style="display: inline-block; padding: 16px 40px; background-color: #ff5a5f; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: 600; transition: background-color 0.3s;">
                            Reset Password
                          </a>
                        </td>
                      </tr>
                    </table>
                    
                    <p style="margin: 0 0 20px 0; color: #4a5568; font-size: 14px; line-height: 1.6;">
                      This link will expire in 1 hour for security reasons.
                    </p>
                    
                    <p style="margin: 0 0 20px 0; color: #4a5568; font-size: 14px; line-height: 1.6;">
                      If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
                    </p>
                    
                    <!-- Alternative Link -->
                    <div style="margin-top: 30px; padding-top: 30px; border-top: 1px solid #e2e8f0;">
                      <p style="margin: 0 0 10px 0; color: #718096; font-size: 12px; line-height: 1.5;">
                        If the button doesn't work, copy and paste this link into your browser:
                      </p>
                      <p style="margin: 0; color: #3182ce; font-size: 12px; word-break: break-all;">
                        ${resetUrl}
                      </p>
                    </div>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="background-color: #f7fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                    <p style="margin: 0; color: #718096; font-size: 12px;">
                      © ${new Date().getFullYear()} TrndX. All rights reserved.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
  }
}

export const emailService = new EmailService();
