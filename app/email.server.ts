import { existsSync } from "node:fs";

const name = "Lindile Moses Yabo";
const photoId = "lindile-whiteboard@portfolio";
const portfolio = "https://meet-me-now-2cdm.onrender.com";
const bio =
  "I’m Lindile Moses Yabo, a full-stack web developer. I build Shopify storefronts and develop custom and private apps that connect stores to the tools their teams use every day.";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type Content = {
  profile?: boolean;
  personal?: boolean;
  subject: string;
  label: string;
  heading: string;
  intro: string;
  detail: string;
  message: string;
  action: string;
  url: string;
  footer: string;
};

function render(c: Content) {
  const cv =
    c.profile && !c.personal && existsSync(process.env.CV_PATH || "cv.pdf");
  const text = [
    name,
    c.heading,
    c.intro,
    c.detail,
    c.message,
    ...(c.personal ? [] : [c.action + " \u2014 " + c.url]),
    ...(cv ? ["Download my CV — " + portfolio + "/cv"] : []),
    c.footer,
  ].join("\n\n");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(c.subject)}</title></head>
<body style="margin:0;background:#101619;color:#f4f3ee;font-family:'Century Gothic',Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(c.intro)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#101619"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#192327" style="max-width:600px;border:1px solid #354449;border-top:4px solid #eebf7a;border-radius:16px;color:#f4f3ee">
<tr><td style="padding:26px 7%;border-bottom:1px solid #354449">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td bgcolor="#eebf7a" align="center" width="50" height="50" style="border-radius:13px;font-size:16px;font-weight:bold;color:#192327">LMY</td>
<td style="padding-left:14px;font-size:17px;font-weight:bold;color:#ffffff">${name}<br><span style="font-size:12px;font-weight:normal;line-height:22px;color:#bdccd1">Full-stack web developer</span></td>
</tr></table></td></tr>
<tr><td style="padding:32px 7% 16px">
<div style="font-size:11px;letter-spacing:2px;font-weight:bold;color:#eebf7a">${c.label}</div>
<h1 style="margin:12px 0 14px;font-size:32px;line-height:1.16;letter-spacing:-1px;color:#fff">${c.heading}</h1>
<p style="font-size:16px;line-height:1.65;margin:0 0 24px;color:#d8e1e3">${escapeHtml(c.intro)}</p>
${c.profile ? `<img src="cid:${photoId}" width="510" alt="Lindile Moses Yabo sketching an interface at the whiteboard" style="display:block;width:100%;max-width:510px;height:auto;border-radius:10px 10px 0 0">` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed"><tr>
<td bgcolor="#10191d" style="border-left:3px solid #cd8a54;border-radius:6px;padding:20px;overflow-wrap:anywhere;word-break:break-word">
<div style="color:#eebf7a;font-size:13px;font-weight:bold;margin-bottom:10px">${escapeHtml(c.detail)}</div>
<div style="font-size:16px;line-height:1.65;color:#eef2f3">${escapeHtml(c.message).replace(/\r?\n/g, "<br>")}</div>
</td></tr></table>
${
  c.personal
    ? ""
    : `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px 0 14px"><tr><td bgcolor="#eebf7a" style="border-radius:8px">
<a href="${escapeHtml(c.url)}" style="display:inline-block;padding:15px 22px;color:#162024;font-size:15px;font-weight:bold;text-decoration:none">${c.action} &nbsp; &#8599;</a>
</td></tr></table>`
}
${cv ? `<p style="margin:0 0 14px"><a href="${portfolio}/cv" style="color:#eebf7a;font-size:15px">Download my CV (PDF)</a></p>` : ""}
</td></tr>
<tr><td style="padding:20px 7%;border-top:1px solid #354449;color:#bdccd1;font-size:13px;line-height:1.6">${c.footer}</td></tr>
</table></td></tr></table></body></html>`;
  return {
    subject: c.subject,
    html,
    text,
    ...(c.profile
      ? {
          attachments: [
            {
              filename: "lindile-moses-yabo.jpeg",
              path: "app/portraits/whiteboard.jpeg",
              cid: photoId,
              contentDisposition: "inline" as const,
            },
          ],
        }
      : {}),
  };
}

export function acknowledgement(recipient = "") {
  const [local, domain] = recipient.split("@");
  const username = local.split("+")[0];
  if (
    domain &&
    username
      .split(/[^a-z]+/i)
      .some((part) => /^(?:liema|liyema|liam|mniki)+$/i.test(part))
  ) {
    return render({
      profile: true,
      personal: true,
      subject: "Your message has been sent to Lindile Moses Yabo",
      label: "A PERSONAL NOTE",
      heading: "For Liyema Mniki",
      intro:
        "Thank you for reaching out. Your message has been sent to Lindile Moses Yabo.",
      detail: "Dear Liyema,",
      message:
        "I love you more than I know how to put into words. I miss our conversations. I miss telling you the little things about my day and hearing about yours.\n\nI wish we could have those conversations again. But I know I can't fix what we've lost. I'm grateful for the time we shared, and I'll always hold those memories close.\n\nWith love,\nLindile",
      action: "",
      url: "",
      footer:
        "This personal note was sent automatically in response to a portfolio chat message.",
    });
  }

  return render({
    profile: true,
    subject: "Your message has been sent to Lindile Moses Yabo",
    label: "MESSAGE RECEIVED",
    heading: "Thanks for reaching out.",
    intro:
      "Your message has been sent to Lindile Moses Yabo through the portfolio chat. You can keep the conversation going in the same chat window.",
    detail: "A little about me",
    message: bio,
    action: "Explore my projects",
    url: portfolio + "/#projects",
    footer:
      "This is an automatic confirmation. If you didn’t send a message, you can ignore this email.",
  });
}

export function chatEmail(
  staff: boolean,
  body: string,
  email: string | undefined,
  origin: string,
) {
  return render(
    staff
      ? {
          subject: "A reply from Lindile Moses Yabo",
          label: "PORTFOLIO CHAT",
          heading: "You have a new reply.",
          intro: "Lindile Moses Yabo replied to your message.",
          detail: name,
          message: body,
          action: "Return to chat",
          url: portfolio + "/#contact",
          footer:
            "Full-stack web development · Shopify storefronts · Custom and private apps",
        }
      : {
          subject: "New portfolio message | Lindile Moses Yabo",
          label: "PORTFOLIO INBOX",
          heading: "A new message for you.",
          intro: "Hi Lindile, someone reached out through your portfolio chat.",
          detail: email || "Visitor · No email supplied",
          message: body,
          action: "Open chat inbox",
          url: origin + "/admin",
          footer: email
            ? "Open your inbox to reply in chat or reply directly to this email."
            : "Use the chat inbox to respond to this visitor.",
        },
  );
}
