// The email you receive from the contact form.
// Email apps ignore stylesheets and modern layout, so this uses tables and inline styles.
// The underscore in the file name stops Vercel from publishing this as a page.
const escape = text => text.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const FONT = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

module.exports = ({ name, email, message, date = new Date() }) => {
    const sent = new Intl.DateTimeFormat('en-GB', {
        dateStyle: 'full', timeStyle: 'short', timeZone: 'Asia/Colombo'
    }).format(date);
    const reply = `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${encodeURIComponent('Re: your message to Jayaru Manilka')}`;
    const preview = message.replace(/\s+/g, ' ').slice(0, 120);

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>Portfolio message</title>
</head>
<body style="margin:0;padding:0;background:#e9e8f7;">
<div style="display:none;max-height:0;overflow:hidden;">${escape(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#e9e8f7">
<tr><td align="center" style="padding:32px 12px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
    <tr><td bgcolor="#1a1650" style="padding:32px 32px 36px;border-radius:16px 16px 0 0;background:#1a1650;">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td width="40" height="40" align="center" bgcolor="#ffb48a" style="border-radius:10px;${FONT}font-size:22px;line-height:40px;font-weight:800;color:#0d0c3a;">J</td>
        <td style="padding-left:12px;${FONT}font-size:15px;color:#c9caf5;">Portfolio contact form</td>
      </tr></table>
      <h1 style="margin:28px 0 0;${FONT}font-size:30px;line-height:1.25;font-weight:700;color:#ffffff;word-break:break-word;">${escape(name)} sent you a message</h1>
    </td></tr>
    <tr><td bgcolor="#ffb48a" height="4" style="height:4px;line-height:4px;font-size:0;">&nbsp;</td></tr>
    <tr><td bgcolor="#ffffff" style="padding:32px;border-radius:0 0 16px 16px;background:#ffffff;">
      <p style="margin:0;${FONT}font-size:17px;line-height:1.65;color:#1d1b3a;word-break:break-word;">${escape(message).replace(/\r?\n/g, '<br>')}</p>
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:32px 0;"><tr>
        <td bgcolor="#3a2a8c" style="border-radius:8px;">
          <a href="${escape(reply)}" style="display:inline-block;padding:14px 26px;${FONT}font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;word-break:break-word;">Reply to ${escape(name)}</a>
        </td>
      </tr></table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #dcdaf0;">
        <tr>
          <td width="64" valign="top" style="padding:18px 0 0;${FONT}font-size:14px;line-height:1.5;color:#66638a;">Email</td>
          <td valign="top" style="padding:18px 0 0;${FONT}font-size:14px;line-height:1.5;word-break:break-word;"><a href="${escape(reply)}" style="color:#3a2a8c;">${escape(email)}</a></td>
        </tr>
        <tr>
          <td width="64" valign="top" style="padding:8px 0 0;${FONT}font-size:14px;line-height:1.5;color:#66638a;">Sent</td>
          <td valign="top" style="padding:8px 0 0;${FONT}font-size:14px;line-height:1.5;color:#1d1b3a;">${escape(sent)} (Sri Lanka time)</td>
        </tr>
      </table>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
};
