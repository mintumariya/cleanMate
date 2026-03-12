import nodemailer from 'nodemailer';

// Create a transporter using Ethereal Email (a fake SMTP service for testing)
// In production, replace these with real SMTP credentials (e.g., SendGrid, AWS SES)
const createTransporter = async () => {
    // If you have real credentials in .env, use them:
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    // Otherwise, generate a test account automatically for local development
    console.log('Generating Ethereal Email test account...');
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
            user: testAccount.user,
            pass: testAccount.pass,
        },
    });
};

interface SendEmailOptions {
    to: string;
    subject: string;
    text?: string;
    html: string;
}

export const sendEmail = async (options: SendEmailOptions): Promise<boolean> => {
    try {
        const transporter = await createTransporter();

        const info = await transporter.sendMail({
            from: '"CleanMate Admin" <noreply@cleanmate.com>', // sender address
            to: options.to, // list of receivers
            subject: options.subject, // Subject line
            text: options.text, // plain text body
            html: options.html, // html body
        });

        console.log("Message sent: %s", info.messageId);

        // Ethereal provides a URL to preview the sent email in the browser
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
            console.log(">> Preview email at: %s", previewUrl);
        }

        return true;
    } catch (error) {
        console.error("Error sending email:", error);
        return false;
    }
};

export const sendCompanyVerificationEmail = async (to: string, username: string, passwordRaw: string): Promise<boolean> => {
    return sendEmail({
        to,
        subject: "CleanMate - Company Admin Credentials",
        html: `
            <h1>Welcome to CleanMate!</h1>
            <p>Your company application has been approved.</p>
            <p>You can now log in to the admin dashboard using the following credentials:</p>
            <ul>
                <li><strong>Username:</strong> ${username}</li>
                <li><strong>Password:</strong> ${passwordRaw}</li>
            </ul>
            <p>Please change your password after logging in.</p>
        `
    });
};

export const sendCompanyRemovalEmail = async (to: string, companyName: string, reason: string): Promise<boolean> => {
    return sendEmail({
        to,
        subject: "CleanMate - Company Removal Notice",
        html: `
            <h1>Company Removal Notice</h1>
            <p>We regret to inform you that your company <strong>${companyName}</strong> has been removed from CleanMate.</p>
            <p><strong>Reason:</strong> ${reason}</p>
        `
    });
};

export const sendCompanyWarningEmail = async (to: string, companyName: string): Promise<boolean> => {
    return sendEmail({
        to,
        subject: "CleanMate - Official Warning",
        html: `
            <h1>Official Warning</h1>
            <p>This is an official warning for your company <strong>${companyName}</strong> on the CleanMate platform.</p>
            <p>Please ensure your services meet our quality standards to avoid further action.</p>
        `
    });
};

export const sendFeedbackReplyEmail = async (to: string, reply: string): Promise<boolean> => {
    return sendEmail({
        to,
        subject: "CleanMate - Reply to Your Feedback",
        html: `
            <h1>Feedback Reply</h1>
            <p>Thank you for your feedback! Here is the response from our team:</p>
            <blockquote style="border-left: 4px solid #ccc; padding-left: 10px; color: #555;">
                ${reply}
            </blockquote>
        `
    });
};
