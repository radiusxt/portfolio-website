import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  if (!process.env.EMAIL_ADDRESS || !process.env.RESEND_API_KEY || !process.env.EMAILABLE_API_KEY) {
    return NextResponse.json({ message: "Missing email address or API key(s)." }, { status: 500 });
  }

  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ message: "All fields are required" }, { status: 400 });
    }

    try {
      const result = await fetch(
        `https://api.emailable.com/v1/verify?email=${email}&api_key=${process.env.EMAILABLE_API_KEY}`,
      );

      const emailableData = await result.json();

      if (emailableData.state === "undeliverable") {
        return NextResponse.json(
          {
            message: "The email address provided does not exist.",
          },
          {
            status: 400,
          },
        );
      }
    } catch (error) {
      return NextResponse.json({ message: error }, { status: 400 });
    }

    const { error } = await resend.emails.send({
      from: "Hyperdrive Media <hello@hyperdrivemedia.co>",
      to: [process.env.EMAIL_ADDRESS],
      replyTo: email,
      subject: `New Message from ${name}`,
      text: `Name: ${name}\n\nEmail: ${email}\n\nMessage:\n\n${message}`,
    });

    if (error) {
      return NextResponse.json({ message: error }, { status: 400 });
    }

    return NextResponse.json({ message: "Email Successfully Sent" }, { status: 200 });
  } catch {
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
