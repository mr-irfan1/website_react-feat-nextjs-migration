import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, queryType, message } = body;

    if (!name || !email || !queryType || !message) {
      return NextResponse.json(
        { message: "All fields (name, email, queryType, message) are required." },
        { status: 400 }
      );
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    const mailOptions = {
      from: email,
      to: process.env.RECIPIENT_EMAIL || "research.society@study.iitm.ac.in",
      subject: `New Contact Us Query: ${queryType}`,
      text: `
      Name: ${name}
      Email: ${email}
      Query Type: ${queryType}
      Message: ${message}
      `,
    };

    await transporter.sendMail(mailOptions);
    return NextResponse.json(
      { message: "Email sent successfully!" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json(
      { message: "Failed to send email." },
      { status: 500 }
    );
  }
}
