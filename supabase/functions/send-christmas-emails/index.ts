// Supabase Edge Function: sends Everpine's Dec 25 keepsake email via Resend
// Deploy with: supabase functions deploy send-christmas-emails
// Required secrets: RESEND_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, FROM_EMAIL (e.g. "Everpine <hello@cstacks.app>")

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface GiftRow {
  sender_name: string;
  message: string;
  created_at: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildKeepsakeEmailHtml(params: {
  ownerName: string;
  treeId: string;
  gifts: GiftRow[];
}): string {
  const { ownerName, treeId, gifts } = params;
  const dotColors = ["#244727", "#B91C2E", "#B89146"];
  const noteRows = gifts
    .map((g, idx) => {
      const color = dotColors[idx % dotColors.length];
      const dateStr = new Date(g.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      return `
        <tr>
          <td style="padding:18px 2px;border-bottom:1px solid #EFE9DE;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-style:italic;font-weight:600;color:#1D241F;">
                  <span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${color};margin-right:8px;vertical-align:middle;"></span>
                  From ${escapeHtml(g.sender_name)}
                </td>
                <td align="right" style="font-family:Arial,sans-serif;font-size:11px;color:#8B948C;white-space:nowrap;">
                  ${escapeHtml(dateStr)}
                </td>
              </tr>
            </table>
            <p style="margin:8px 0 0 15px;font-family:Arial,sans-serif;font-size:14px;line-height:1.65;color:#343D36;white-space:pre-wrap;">${escapeHtml(g.message)}</p>
          </td>
        </tr>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>Merry Christmas, ${escapeHtml(ownerName)}</title>
</head>
<body style="margin:0;padding:32px 14px;background:#FFFFFF;font-family:Arial,sans-serif;color:#1D241F;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #E8E1D4;border-radius:20px;overflow:hidden;">
    <tr>
      <td style="height:5px;background:linear-gradient(90deg,#244727 0%,#B89146 52%,#B91C2E 100%);"></td>
    </tr>
    <tr>
      <td align="center" style="padding:40px 32px 26px;border-bottom:1px solid #F0EAE0;background:#FFFFFF;">
        <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#B89146;margin-bottom:10px;">
          &#10052;&nbsp;&nbsp;December 25 &middot; Everpine&nbsp;&nbsp;&#10052;
        </div>
        <h1 style="margin:0 0 10px;font-family:Georgia,'Times New Roman',serif;font-size:36px;font-style:italic;font-weight:500;color:#1D241F;line-height:1.1;">
          Merry Christmas, ${escapeHtml(ownerName)}
        </h1>
        <p style="margin:0;max-width:390px;font-size:13.5px;line-height:1.6;color:#5C665F;">
          Every sealed note left under your tree is now unwrapped. Here is your quiet keepsake to read and keep.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:26px 32px 20px;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#EEF3EE;border-radius:999px;margin-bottom:20px;">
          <tr>
            <td style="padding:9px 16px;font-size:11.5px;font-weight:600;color:#244727;">
              ${gifts.length} holiday note${gifts.length === 1 ? "" : "s"} unwrapped
            </td>
            <td align="right" style="padding:9px 16px;font-size:11.5px;font-weight:600;color:#244727;">
              Dec 25, 2026
            </td>
          </tr>
        </table>
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          ${noteRows}
        </table>
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td align="center" style="padding:28px 0 8px;">
              <a href="https://cstacks.app/tree?t=${encodeURIComponent(treeId)}" style="display:inline-block;padding:12px 28px;border-radius:999px;background:#244727;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:500;">
                Revisit your 3D tree
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding:20px 28px 24px;background:#FDFCF9;border-top:1px solid #F0EAE0;font-size:11px;color:#5C665F;">
        <strong style="color:#244727;">Everpine</strong> by C-Stacks &middot; cstacks.app/tree
      </td>
    </tr>
  </table>
</body>
</html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const resendKey = Deno.env.get("RESEND_API_KEY") ?? "";
    const fromEmail = Deno.env.get("FROM_EMAIL") ?? "Everpine <hello@cstacks.app>";

    if (!supabaseUrl || !serviceKey || !resendKey) {
      throw new Error("Missing required environment secrets.");
    }

    const body = await req.json().catch(() => ({}));
    const treeId = typeof body.treeId === "string" ? body.treeId.trim().toLowerCase() : "";
    const ownerEmail = typeof body.ownerEmail === "string" ? body.ownerEmail.trim() : "";

    if (!treeId || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ownerEmail)) {
      return new Response(
        JSON.stringify({ error: "Please provide a valid treeId and email." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    const { data: tree, error: treeErr } = await supabase
      .from("christmas_trees")
      .select("id, owner_name")
      .eq("id", treeId)
      .single();

    if (treeErr || !tree) {
      return new Response(
        JSON.stringify({ error: "Tree not found." }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    await supabase
      .from("christmas_trees")
      .update({ owner_email: ownerEmail })
      .eq("id", treeId);

    const { data: gifts } = await supabase
      .from("christmas_gifts")
      .select("sender_name, message, created_at")
      .eq("tree_id", treeId)
      .order("created_at", { ascending: true });

    const html = buildKeepsakeEmailHtml({
      ownerName: tree.owner_name,
      treeId: tree.id,
      gifts: gifts ?? [],
    });

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [ownerEmail],
        subject: `Merry Christmas, ${tree.owner_name} — your Everpine gifts are ready`,
        html,
      }),
    });

    if (!resendRes.ok) {
      const text = await resendRes.text();
      return new Response(
        JSON.stringify({ error: `Email send failed: ${text}` }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ ok: true, count: (gifts ?? []).length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Server error." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
