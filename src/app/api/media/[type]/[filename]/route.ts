import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { getPhotoFilePath, getVideoFilePath } from '@/lib/storage';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: {
    type: string;
    filename: string;
  };
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { type, filename } = params;
  const download = request.nextUrl.searchParams.get('download') === '1';
  const customName = request.nextUrl.searchParams.get('name') || filename;

  let filePath: string | null = null;
  let contentType = 'application/octet-stream';

  if (type === 'photos') {
    filePath = getPhotoFilePath(filename);
    const ext = path.extname(filename).toLowerCase();
    if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg';
    else if (ext === '.png') contentType = 'image/png';
    else if (ext === '.webp') contentType = 'image/webp';
  } else if (type === 'videos') {
    filePath = getVideoFilePath(filename);
    contentType = 'video/mp4';
  }

  if (!filePath || !fs.existsSync(filePath)) {
    return new NextResponse('File not found', { status: 404 });
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;

  // Video Streaming with Range request support
  const range = request.headers.get('range');
  if (range && type === 'videos') {
    const m = range.match(/^bytes=(\d*)-(\d*)$/);
    const suffix = m && !m[1] && m[2] ? Number(m[2]) : null;
    const start = suffix !== null ? Math.max(0, fileSize - suffix) : Number(m?.[1] || 0);
    // Players may ask past the end of the file; the standard says to clamp, not to refuse.
    const end = suffix === null && m?.[2] ? Math.min(Number(m[2]), fileSize - 1) : fileSize - 1;

    if (!m || start >= fileSize || start > end) {
      return new NextResponse('Requested range not satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${fileSize}` },
      });
    }

    const chunkSize = end - start + 1;
    const stream = fs.createReadStream(filePath, { start, end });
    const webStream = Readable.toWeb(stream) as ReadableStream;

    const headers: Record<string, string> = {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize.toString(),
      'Content-Type': contentType,
    };

    if (download) {
      headers['Content-Disposition'] = `attachment; filename="${encodeURIComponent(customName)}"`;
    }

    return new NextResponse(webStream, {
      status: 206,
      headers,
    });
  }

  // Full file read stream
  const nodeStream = fs.createReadStream(filePath);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream;

  const headers: Record<string, string> = {
    'Content-Length': fileSize.toString(),
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
  };

  if (download) {
    headers['Content-Disposition'] = `attachment; filename="${encodeURIComponent(customName)}"`;
  } else {
    headers['Content-Disposition'] = `inline; filename="${encodeURIComponent(customName)}"`;
  }

  return new NextResponse(webStream, {
    status: 200,
    headers,
  });
}

