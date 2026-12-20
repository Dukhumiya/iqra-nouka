/** Standalone callback: Workbox serializes it into its generated worker without imports. */
export async function audioRangeResponse({ request, response }: { request: Request; response: Response }): Promise<Response> {
  const range = request.headers.get("range");
  if (!range || response.status !== 200) return response;
  const bytes = await response.arrayBuffer();
  const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  const size = bytes.byteLength;
  if (!match || (!match[1] && !match[2]) || size === 0) {
    return new Response("", { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const suffix = !match[1];
  const start = suffix ? Math.max(0, size - Number(match[2])) : Number(match[1]);
  const end = suffix || !match[2] ? size - 1 : Math.min(size - 1, Number(match[2]));
  if (start >= size || start > end || (suffix && Number(match[2]) === 0)) {
    return new Response("", { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const headers = new Headers(response.headers);
  headers.delete("Content-Encoding");
  headers.set("Content-Type", "audio/mpeg");
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  headers.set("Accept-Ranges", "bytes");
  return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}