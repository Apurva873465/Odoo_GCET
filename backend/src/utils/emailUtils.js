import nodemailer from 'nodemailer';

// Create transporter
const createTransporter = () => {
  if (process.env.NODE_ENV === 'development') {
    // For development, use ethereal email (fake SMTP)
    return nodemailer.createTransporter({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: 'ethereal.user@ethereal.email',
        pass: 'ethereal.pass'
      }
    });
  }

  // For production, use real SMTP
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

export const sendEmail = async (options) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `${process.env.FROM_NAME || 'DayFlow'} <${process.env.FROM_EMAIL || 'noreply@dayflow.com'}>`,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    
    if (process.env.NODE_ENV === 'development') {
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    }
    
    return info;
  } catch (error) {
    console.error('Email sending failed:', error);
    throw new Error('Email could not be sent');
  }
};

// Email templates
export const emailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to DayFlow!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #6366f1;">Welcome to DayFlow, ${name}!</h2>
        <p>We're excited to have you join our human-centered workforce intelligence platform.</p>
        <p>Get started by exploring your dashboard and setting up your profile.</p>
        <p>If you have any questions, feel free to reach out to our support team.</p>
        <p>Best regards,<br>The DayFlow Team</p>
      </div>
    `
  }),

  leaveApproval: (employeeName, leaveType, startDate, endDate) => ({
    subject: 'Leave Request Approved',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #10b981;">Leave Request Approved</h2>
        <p>Hi ${employeeName},</p>
        <p>Your ${leaveType} leave request has been approved.</p>
        <p><strong>Leave Details:</strong></p>
        <ul>
          <li>Type: ${leaveType}</li>
          <li>Start Date: ${startDate}</li>
          <li>End Date: ${endDate}</li>
        </ul>
        <p>Enjoy your time off!</p>
        <p>Best regards,<br>HR Team</p>
      </div>
    `
  }),

  leaveRejection: (employeeName, leaveType, reason) => ({
    subject: 'Leave Request Update',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ef4444;">Leave Request Update</h2>
        <p>Hi ${employeeName},</p>
        <p>Unfortunately, your ${leaveType} leave request could not be approved at this time.</p>
        <p><strong>Reason:</strong> ${reason}</p>
        <p>Please feel free to discuss this with your manager or HR team.</p>
        <p>Best regards,<br>HR Team</p>
      </div>
    `
  })
};