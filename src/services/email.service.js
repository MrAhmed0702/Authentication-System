import nodemailer from "nodemailer";
import config from "../config/config.js";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        type: "OAuth2",
        user: config.GOOGLE_USER,
        clientId: config.GOOGLE_CLIENT_ID,
        clientSecret: config.GOOGLE_CLIENT_SECRET,
        refreshToken: config.GOOGLE_REFRESH_TOKEN,
    },
});

//verify the connection configuration
transporter.verify((error, success) => {
    if(error){
        console.error("Error connecting to email server:", error);
    } else {
        console.log("Email server is ready to take messages");
    }
});

export const sendEmail = async (to, subject, text, html) => {
    try{
        const info = await transporter.sendMail({
            from: `Ahmed Mochi <${config.GOOGLE_USER}>`,
            to,
            subject,
            text,
            html,
        });

        console.log("Email sent: %s", info.messageId);
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));

        return info;
    } catch (error) {
        console.error("Error sending email:", error);

        throw error;
    }
};