const nodemailer = require('nodemailer');
const path = require('path');

const sendEmail = async (options) => {
  const hbs = await import('nodemailer-express-handlebars'); // Use dynamic import

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_USERNAME,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  // check if env variables are properly loaded
  transporter.verify((error, success) => {
    if (error) {
      console.log('Error with transporter:', error);
    } else {
      console.log('Server is ready to take messages:', success);
    }
  });

  // configure handlebars options
  const handlebarsOptions = {
    viewEngine: {
      partialsDir: path.resolve('./templates/'), // Path to your template folder
      defaultLayout: false,
    },
    viewPath: path.resolve('./templates/'),
    extName: '.hbs',
  };

  // Attach the Handlebars plugin to the transporter
  transporter.use('compile', hbs.default(handlebarsOptions));
  // send mail with defined transport object
  const message = {
    from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    template: options.template,
    context: {
      name: options.name,
      message: options.message.text,
      link: options.message.resetUrl
    },
  };
  const info = await transporter.sendMail(message);
  console.log('Message sent: %s', info.messageId);
};

module.exports = sendEmail;
