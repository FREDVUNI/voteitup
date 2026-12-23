import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private config: ConfigService) {
    const host = this.config.get<string>('SMTP_HOST');
    const port = this.config.get<string>('SMTP_PORT');
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');

    if (host && port && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(port),
        secure: Number(port) === 465,
        auth: { user, pass },
      });
    }
  }

  async sendPasswordReset(to: string, resetUrl: string) {
    const subject = 'Reset your VoteItUp password';
    const text = `We received a request to reset your VoteItUp password.\n\nReset it here: ${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, you can ignore this email.`;

    if (!this.transporter) {
      // No SMTP configured: this is expected in local development. Log the
      // link so the flow is still testable end to end without real email.
      this.logger.warn(
        `SMTP is not configured — password reset email not sent. Reset link for ${to}: ${resetUrl}`,
      );
      return;
    }

    const from =
      this.config.get<string>('SMTP_FROM') ??
      'VoteItUp <no-reply@voteitup.app>';
    await this.transporter.sendMail({ from, to, subject, text });
  }

  async sendEmailVerification(to: string, verifyUrl: string) {
    const subject = 'Verify your VoteItUp email';
    const text = `Welcome to VoteItUp! Confirm your email to finish creating your account.\n\nVerify it here: ${verifyUrl}\n\nThis link expires in 24 hours. If you didn't request this, you can ignore this email.`;

    if (!this.transporter) {
      // No SMTP configured: this is expected in local development. Log the
      // link so the flow is still testable end to end without real email.
      this.logger.warn(
        `SMTP is not configured — verification email not sent. Verify link for ${to}: ${verifyUrl}`,
      );
      return;
    }

    const from =
      this.config.get<string>('SMTP_FROM') ??
      'VoteItUp <no-reply@voteitup.app>';
    await this.transporter.sendMail({ from, to, subject, text });
  }

  async sendAccountSetup(to: string, setupUrl: string) {
    const subject = 'Set up your VoteItUp admin account';
    const text = `An account was created for you on VoteItUp. Set a password to finish activating it.\n\nSet your password here: ${setupUrl}\n\nThis link expires in 7 days. If you weren't expecting this, you can ignore this email.`;

    if (!this.transporter) {
      // No SMTP configured: this is expected in local development. Log the
      // link so the flow is still testable end to end without real email.
      this.logger.warn(
        `SMTP is not configured — account setup email not sent. Setup link for ${to}: ${setupUrl}`,
      );
      return;
    }

    const from =
      this.config.get<string>('SMTP_FROM') ??
      'VoteItUp <no-reply@voteitup.app>';
    await this.transporter.sendMail({ from, to, subject, text });
  }

  async sendContactNotification(
    to: string,
    message: { name: string; email: string; message: string },
  ) {
    const subject = `New contact message from ${message.name}`;
    const text = `A new message came in through the VoteItUp contact form.\n\nFrom: ${message.name} <${message.email}>\n\n${message.message}`;

    if (!this.transporter) {
      // No SMTP configured: this is expected in local development. Log the
      // message so the flow is still testable end to end without real email.
      this.logger.warn(
        `SMTP is not configured — contact notification not sent. Message from ${message.email} to ${to}: ${message.message}`,
      );
      return;
    }

    const from =
      this.config.get<string>('SMTP_FROM') ??
      'VoteItUp <no-reply@voteitup.app>';
    await this.transporter.sendMail({
      from,
      to,
      subject,
      text,
      replyTo: message.email,
    });
  }

  async sendSupportMessageNotification(
    to: string,
    schoolName: string,
    body: string | null,
  ) {
    const subject = `New support message from ${schoolName}`;
    const text = `${schoolName} sent a message in the VoteItUp support inbox.\n\n${body ?? '(no text — see attachment)'}`;

    if (!this.transporter) {
      // No SMTP configured: this is expected in local development. Log the
      // message so the flow is still testable end to end without real email.
      this.logger.warn(
        `SMTP is not configured — support notification not sent. Message from ${schoolName} to ${to}: ${body ?? '(no text — see attachment)'}`,
      );
      return;
    }

    const from =
      this.config.get<string>('SMTP_FROM') ??
      'VoteItUp <no-reply@voteitup.app>';
    await this.transporter.sendMail({ from, to, subject, text });
  }

  async sendSupportReplyNotification(to: string, body: string | null) {
    const subject = 'Reply from VoteItUp support';
    const text = `VoteItUp support replied to your conversation.\n\n${body ?? '(no text — see attachment)'}`;

    if (!this.transporter) {
      // No SMTP configured: this is expected in local development. Log the
      // message so the flow is still testable end to end without real email.
      this.logger.warn(
        `SMTP is not configured — support reply notification not sent. Reply to ${to}: ${body ?? '(no text — see attachment)'}`,
      );
      return;
    }

    const from =
      this.config.get<string>('SMTP_FROM') ??
      'VoteItUp <no-reply@voteitup.app>';
    await this.transporter.sendMail({ from, to, subject, text });
  }

  async sendTrialEndingSoon(to: string, planName: string, expiresAt: Date) {
    const formattedDate = expiresAt.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const subject = 'Your VoteItUp trial is ending soon';
    const text = `Your school's ${planName} trial on VoteItUp ends on ${formattedDate}. After that, your school will fall back to the Free plan's limits. Contact support if you'd like to keep your current plan.`;

    if (!this.transporter) {
      // No SMTP configured: this is expected in local development. Log the
      // message so the flow is still testable end to end without real email.
      this.logger.warn(
        `SMTP is not configured — trial-ending-soon email not sent to ${to}: ${text}`,
      );
      return;
    }

    const from =
      this.config.get<string>('SMTP_FROM') ??
      'VoteItUp <no-reply@voteitup.app>';
    await this.transporter.sendMail({ from, to, subject, text });
  }

  async sendTrialExpired(to: string) {
    const subject = 'Your VoteItUp trial has ended';
    const text = `Your school's trial period on VoteItUp has ended. Your school is now on the Free plan's limits. Contact support if you'd like to keep your previous plan's features.`;

    if (!this.transporter) {
      // No SMTP configured: this is expected in local development. Log the
      // message so the flow is still testable end to end without real email.
      this.logger.warn(
        `SMTP is not configured — trial-expired email not sent to ${to}: ${text}`,
      );
      return;
    }

    const from =
      this.config.get<string>('SMTP_FROM') ??
      'VoteItUp <no-reply@voteitup.app>';
    await this.transporter.sendMail({ from, to, subject, text });
  }
}
