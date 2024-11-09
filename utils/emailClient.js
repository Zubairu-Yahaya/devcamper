const nodemailer = require('nodemailer');
const path = require('path');
// const hbs = require('nodemailer-express-handlebars');

// import nodemailer from "nodemailer";
// import hbs from "nodemailer-express-handlebars";
// import path from "path";

// Set up your transporter and options as before


class EmailClient {
  constructor(options, hbs) {
    this.options = options;
    this.hbs = hbs
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      auth: {
        user: process.env.SMTP_USERNAME,
        pass: process.env.SMTP_PASSWORD,
      },
    });
    
    // Configure Handlebars only once
    const handlebarsOptions = {
      viewEngine: {
        partialsDir: path.resolve('./templates/'),
        defaultLayout: false,
      },
      viewPath: path.resolve('./templates/'),
      extName: '.hbs',
    };
    this.transporter.use('compile', hbs.default(handlebarsOptions));

    // Set default 'from' address
    this.fromAddress = `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`;
  }

  // Sends the email
  async sendEmail(message) {
    try {
      const info = await this.transporter.sendMail(message);
      console.log('Message sent: %s', info.messageId);
    } catch (error) {
      console.error('Error sending email:', error);
    }
  }

  // Method to send reset password link
  async sendResetPasswordLink() {
    const message = {
      from: this.fromAddress,
      to: this.options.email,
      subject: this.options.subject,
      template: 'resetPassword',
      context: {
        name: this.options.name,
        message: this.options.message.text,
        link: this.options.message.resetUrl,
      },
    };
    await this.sendEmail(message);
  }

  // Method to send a password reset alert
  async sendPasswordResetAlert() {
    const message = {
      from: this.fromAddress,
      to: this.options.email,
      subject: this.options.subject,
      template: 'passwordResetAlert',
      context: {
        name: this.options.name,
        message: this.options.message,
      },
    };
    await this.sendEmail(message);
  }
}

module.exports =  EmailClient;

// const nodemailer = require('nodemailer');
// const path = require('path');

// class EmailClient {
//   constructor(options) {
//     this.options = options;
//     this.transporter = nodemailer.createTransport({
//       host: process.env.SMTP_HOST,
//       port: process.env.SMTP_PORT,
//       auth: {
//         user: process.env.SMTP_USERNAME,
//         pass: process.env.SMTP_PASSWORD,
//       },
//     });
//     this.handlebarsOptions = {
//       viewEngine: {
//         partialsDir: path.resolve('./templates/'),
//         defaultLayout: false,
//       },
//       viewPath: path.resolve('./templates/'),
//       extName: '.hbs',
//     };
//   }
//   async sendEmail(message) {
//     const hbs = await import('nodemailer-express-handlebars');
//     this.transporter.verify((error, success) => {
//       if (error) {
//         console.log('Error with transporter:', error);
//       } else {
//         console.log('Server is ready to take messages:', success);
//       }
//     });
//     this.transporter.use('compile', hbs.default(this.handlebarsOptions));
//     const info = await this.transporter.sendMail(message);
//     console.log('Message sent: %s', info.messageId);
//   }
//   async sendResetPasswordLink() {
//     const message = {
//       from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
//       to: this.options.email,
//       subject: this.options.subject,
//       template: 'resetPassword',
//       context: {
//         name: this.options.name,
//         message: this.options.message.text,
//         link: this.options.message.resetUrl,
//       },
//     };
//     await this.sendEmail(message);
//   }
//   async sendPasswordResetAlert() {
//     const message = {
//       from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
//       to: this.options.email,
//       subject: this.options.subject,
//       template: 'passwordResetAlert',
//       context: {
//         name: this.options.name,
//         message: this.options.message,
//       },
//     };
//     await this.sendEmail(message);
//   }
// }

// module.exports = EmailClient;
