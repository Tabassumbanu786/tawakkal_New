import { Resend } from "https://esm.sh/resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ContactConfirmationRequest {
  email: string;
  name: string;
  subject: string;
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, subject }: ContactConfirmationRequest = await req.json();

    console.log("Sending confirmation email to:", email);

    const emailResponse = await resend.emails.send({
      from: "Luxury Watches <onboarding@resend.dev>",
      to: [email],
      subject: "We received your message!",
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: 'Georgia', serif; background-color: #1a1a1a; color: #f5f5dc; padding: 20px; }
              .container { max-width: 600px; margin: 0 auto; background-color: #2d2d2d; border: 1px solid #d4af37; border-radius: 8px; padding: 40px; }
              h1 { color: #d4af37; font-size: 28px; margin-bottom: 20px; }
              p { line-height: 1.6; margin-bottom: 15px; }
              .highlight { color: #d4af37; font-weight: bold; }
              .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #d4af37; font-size: 14px; color: #999; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>Thank You for Contacting Us, ${name}!</h1>
              <p>We have received your message regarding: <span class="highlight">${subject}</span></p>
              <p>Our team will review your inquiry and get back to you within <span class="highlight">24 hours</span>.</p>
              <p>If you have any urgent concerns, please don't hesitate to call us directly.</p>
              <div class="footer">
                <p>Best regards,<br>The Luxury Watches Team</p>
                <p>This is an automated confirmation email. Please do not reply to this message.</p>
              </div>
            </div>
          </body>
        </html>
      `,
    });

    console.log("Confirmation email sent successfully:", emailResponse);

    // Send notification to admin
    const adminEmail = Deno.env.get("ADMIN_EMAIL") || "admin@luxurywatches.com";
    
    await resend.emails.send({
      from: "Luxury Watches <onboarding@resend.dev>",
      to: [adminEmail],
      subject: `New Contact Message: ${subject}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 20px; }
              .container { max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
              h2 { color: #d4af37; margin-bottom: 20px; }
              .info-row { margin: 10px 0; padding: 10px; background-color: #f9f9f9; border-left: 3px solid #d4af37; }
              .label { font-weight: bold; color: #333; }
              .value { color: #666; }
            </style>
          </head>
          <body>
            <div class="container">
              <h2>🔔 New Contact Message Received</h2>
              <div class="info-row">
                <span class="label">From:</span> <span class="value">${name} (${email})</span>
              </div>
              <div class="info-row">
                <span class="label">Subject:</span> <span class="value">${subject}</span>
              </div>
              <p style="margin-top: 20px;">Please log in to the admin panel to view the complete message and respond.</p>
            </div>
          </body>
        </html>
      `,
    });

    console.log("Admin notification sent successfully");

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-contact-confirmation function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
