/** Source-pinned display windows. Originals stay private and byte-identical.
 * Coordinates select existing pixels only; they do not reconstruct medical content.
 * Any different source must be reviewed before applying these windows.
 */
export const HARRISON22E_FIGURE_VIEWPORTS: Record<string, {
  sha256: string; width: number; height: number;
  x: number; y: number; cropWidth: number; cropHeight: number;
}> = {
  "02/fig_65-2_p481.png": {
    sha256: "acfa45960648fbe9ff4a588a51be40a3448bf8f53ca4a49cef2c5c73092c8bcc",
    width: 648, height: 1001, x: 45, y: 599, cropWidth: 599, cropHeight: 402,
  },
  "02/fig_65-26_p485.png": {
    sha256: "94e8cdb36a9153987c53696966afdb8c5428d1efe31fb3b143623b089eaa1805",
    width: 648, height: 990, x: 45, y: 596, cropWidth: 599, cropHeight: 394,
  },
  "05/fig_198-3_p1549.png": {
    sha256: "36a5ad8b18a91d8e3335b469895141a1fd720449059f6b1a5451ae390efdb178",
    width: 1177, height: 570, x: 766, y: 2, cropWidth: 411, cropHeight: 568,
  },
};

export async function verifyFigureViewport(blob: Blob, expectedSHA256: string) {
  const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  const actual = Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, "0")).join("");
  if (actual !== expectedSHA256) throw new Error("Figure source differs from reviewed original");
}
