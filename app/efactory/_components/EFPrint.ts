"use client";

export function printHtml(title: string, bodyHtml: string){
  const w = window.open("", "_blank", "noopener,noreferrer,width=1100,height=800");
  if (!w) return;

  const html = `
  <html>
    <head>
      <meta charset="utf-8"/>
      <title>${title}</title>
      <style>
        body{ font-family: Arial, sans-serif; padding: 24px; }
        h1{ margin:0 0 6px 0; }
        .muted{ color:#666; }
        .box{ border:1px solid #ddd; border-radius:12px; padding:14px; margin:12px 0; }
        ul{ margin:8px 0 0 18px; }
      </style>
    </head>
    <body>
      ${bodyHtml}
      <script>
        window.onload = function(){
          window.print();
        }
      </script>
    </body>
  </html>`;
  w.document.open();
  w.document.write(html);
  w.document.close();
}