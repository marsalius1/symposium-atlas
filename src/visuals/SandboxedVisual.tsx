import React, { useMemo } from "react";

interface SandboxedVisualProps {
  html: string;
  title?: string;
}

/**
 * Strictly sandboxed renderer for AI-generated custom HTML5/SVG/Canvas animations.
 *
 * Security invariants:
 * 1. `sandbox="allow-scripts"` WITHOUT `allow-same-origin`, `allow-forms`, `allow-popups`,
 *    or `allow-top-navigation` -> runs in a unique null opaque origin with zero access
 *    to parent DOM, cookies, localStorage, or API tokens.
 * 2. Strict CSP `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline';`
 *    -> blocks ALL outbound fetch/XHR/WebSocket/image/script network exfiltration.
 */
export const SandboxedVisual: React.FC<SandboxedVisualProps> = ({ html, title }) => {
  const srcDoc = useMemo(() => {
    // Strip any meta tags or external resource tags defensively before injecting into CSP envelope
    const cleaned = html
      .replace(/<meta[^>]*>/gi, "")
      .replace(/<base[^>]*>/gi, "")
      .replace(/<link[^>]*>/gi, "")
      .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, "");

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: transparent;
      color: #f8fafc;
      font-family: Inter, system-ui, -apple-system, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    svg, canvas { max-width: 100%; max-height: 100%; }
  </style>
</head>
<body>
${cleaned}
</body>
</html>`;
  }, [html]);

  return (
    <iframe
      title={title || "Interactive Symposium Visualization"}
      srcDoc={srcDoc}
      sandbox="allow-scripts"
      referrerPolicy="no-referrer"
      className="w-full h-full border-0 bg-transparent block"
    />
  );
};
