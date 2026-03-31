import { Resend } from "resend";

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, message } = body;

    if (!name || !email || !message) {
      console.error("Missing required fields:", { name, email, message });
      return Response.json(
        { success: false, error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    console.log("Sending inquiry email:", { name, email, message });

    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      console.log("No RESEND_API_KEY set - simulating email send");
      console.log("To: churchnewwelcome@gmail.com");
      console.log("Subject: New Church Inquiry");
      console.log("Name:", name);
      console.log("Email:", email);
      console.log("Message:", message);
      return Response.json({ 
        success: true, 
        data: { id: "demo_" + Date.now() },
        demo: true 
      });
    }

    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
      from: "Worship Match <onboarding@resend.dev>",
      to: "churchnewwelcome@gmail.com",
      subject: "New Church Inquiry",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2E2242;">New Church Inquiry</h2>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend Error:", error);
      return Response.json({ success: false, error: error.message }, { status: 400 });
    }

    console.log("Email sent successfully:", data);
    return Response.json({ success: true, data });
  } catch (error) {
    console.error("Email API error:", error);
    return Response.json({ success: false, error: error.message }, { status: 500 });
  }
}
