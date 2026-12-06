import { readImage, validMediaPath } from "@/lib/uploads/images";

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (!validMediaPath(path)) return new Response(null, { status: 404 });
  const image = await readImage(path);
  if (!image) return new Response(null, { status: 404 });
  const etag = `"${path[0]}"`;
  const headers = {
    "Content-Type": "image/webp",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    ETag: etag,
  };
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  return new Response(new Uint8Array(image), { headers: { ...headers, "Content-Length": String(image.byteLength) } });
}
