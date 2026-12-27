import { NextRequest, NextResponse } from 'next/server';
import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { allow, clientIp } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

const MAX_IMAGE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

const blocked = new net.BlockList();
for (const [ip, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 4], ['240.0.0.0', 4],
] as const) {
  blocked.addSubnet(ip, bits, 'ipv4');
}
for (const [ip, bits] of [['::', 127], ['64:ff9b::', 96], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]] as const) {
  blocked.addSubnet(ip, bits, 'ipv6');
}

function isPrivateIp(ip: string): boolean {
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  const address = mapped ? mapped[1] : ip;
  const family = net.isIP(address);
  if (family === 0) return true;
  if (family === 6 && /^::ffff:/i.test(address)) return true;
  return blocked.check(address, family === 6 ? 'ipv6' : 'ipv4');
}

class ImportError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

/**
 * Resolves the name while connecting and refuses private addresses, so a host cannot
 * pass a check and then point somewhere else (DNS rebinding).
 */
const guardedLookup: net.LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err, '', 4);
    if (!addresses.length || addresses.some((a) => isPrivateIp(a.address))) {
      return callback(new Error('BLOCKED_ADDRESS') as NodeJS.ErrnoException, '', 4);
    }
    if (options.all) (callback as unknown as (e: null, a: dns.LookupAddress[]) => void)(null, addresses);
    else callback(null, addresses[0].address, addresses[0].family);
  });
};

function download(url: URL, signal: AbortSignal, hops = 0): Promise<{ buffer: Buffer; type: string }> {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new ImportError('Only http and https links work.');
  if (url.username || url.password || (url.port && !['80', '443'].includes(url.port))) throw new ImportError('That link is not allowed.');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  // Literal addresses skip DNS lookup, so check them here.
  if (net.isIP(host) && isPrivateIp(host)) throw new ImportError('That link is not allowed.');
  return new Promise((resolve, reject) => {
    const request = (url.protocol === 'https:' ? https : http).get(
      url,
      { lookup: guardedLookup, signal, headers: { 'User-Agent': 'VideltoImageImport/1.0', Accept: 'image/webp,image/png,image/jpeg,image/*;q=0.8' } },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.destroy();
          if (hops >= 4) return reject(new ImportError('That link redirects too many times.'));
          try {
            download(new URL(res.headers.location, url), signal, hops + 1).then(resolve, reject);
          } catch (err) {
            reject(err);
          }
          return;
        }
        if (status !== 200) {
          res.destroy();
          return reject(new ImportError(`That site did not share the image (error ${status}).`));
        }
        const chunks: Buffer[] = [];
        let size = 0;
        res.on('data', (chunk: Buffer) => {
          size += chunk.length;
          if (size > MAX_IMAGE_SIZE_BYTES) {
            res.destroy();
            reject(new ImportError('That image is larger than 25 MB.'));
          } else chunks.push(chunk);
        });
        res.on('end', () => resolve({ buffer: Buffer.concat(chunks), type: String(res.headers['content-type'] ?? '') }));
        res.on('error', reject);
      }
    );
    request.on('error', reject);
  });
}

function detectImageMime(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;

  // JPEG / JFIF: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

export async function GET(request: NextRequest) {
  const target = request.nextUrl.searchParams.get('url')?.trim();
  if (!target) return NextResponse.json({ error: 'Paste an image link first.' }, { status: 400 });
  if (!allow(`img:${clientIp(request)}`, 40, 600_000)) {
    return NextResponse.json({ error: 'Too many links at once. Please wait a few minutes.' }, { status: 429 });
  }
  try {
    let url: URL;
    try {
      url = new URL(target);
    } catch {
      throw new ImportError('That does not look like a link. It should start with https://');
    }
    const { buffer } = await download(url, AbortSignal.timeout(10_000));
    const mime = detectImageMime(buffer);
    if (!mime) throw new ImportError('That link is not a JPG, PNG or WebP image. Right-click the picture and copy its image address.');
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': mime,
        'Content-Length': String(buffer.length),
        'Cache-Control': 'private, max-age=600',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    if (err instanceof ImportError) return NextResponse.json({ error: err.message }, { status: err.status });
    if ((err as Error).message === 'BLOCKED_ADDRESS') return NextResponse.json({ error: 'That link is not allowed.' }, { status: 400 });
    if ((err as Error).name === 'AbortError' || (err as Error).name === 'TimeoutError') {
      return NextResponse.json({ error: 'That site took too long to answer.' }, { status: 504 });
    }
    return NextResponse.json({ error: 'That site could not be reached.' }, { status: 502 });
  }
}
