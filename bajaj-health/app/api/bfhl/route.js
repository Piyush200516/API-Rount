import { NextResponse } from 'next/server';

// ── helpers ────────────────────────────────────────────────────────────────

function isPrime(n) {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i <= Math.sqrt(n); i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

function getMimeTypeFromBase64(b64) {
  try {
    const signatures = {
      '/9j/': 'image/jpeg',
      'iVBORw0KGgo': 'image/png',
      'R0lGOD': 'image/gif',
      'UklGRg': 'image/webp',
      'JVBER': 'application/pdf',
      'PK': 'application/zip',
    };
    for (const [sig, mime] of Object.entries(signatures)) {
      if (b64.startsWith(sig)) return mime;
    }
    return 'application/octet-stream';
  } catch {
    return 'application/octet-stream';
  }
}

function processFile(file_b64) {
  if (!file_b64 || file_b64.trim() === '') {
    return { file_valid: false, file_mime_type: '', file_size_kb: '' };
  }
  try {
    // Strip data URI prefix if present (e.g. "data:image/png;base64,...")
    const raw = file_b64.includes(',') ? file_b64.split(',')[1] : file_b64;
    const buffer = Buffer.from(raw, 'base64');
    const sizeKb = (buffer.length / 1024).toFixed(2);
    const mimeType = getMimeTypeFromBase64(raw);
    return { file_valid: true, file_mime_type: mimeType, file_size_kb: sizeKb };
  } catch {
    return { file_valid: false, file_mime_type: '', file_size_kb: '' };
  }
}

// ── GET ────────────────────────────────────────────────────────────────────

export async function GET() {
  return NextResponse.json({ operation_code: 1 });
}

// ── POST ───────────────────────────────────────────────────────────────────

export async function POST(request) {
  try {
    const body = await request.json();

    if (!body || !Array.isArray(body.data)) {
      return Response.json(
        { is_success: false, error: "data must be an array" },
        { status: 400 }
      );
    }

    const data = body.data;

    const numbers = data.filter((item) => /^-?\d+$/.test(String(item)));
    const alphabets = data.filter((item) => /^[A-Za-z]$/.test(String(item)));

    const lowercase = alphabets.filter((item) => /^[a-z]$/.test(item));
    const highest_lowercase_alphabet =
      lowercase.length > 0 ? [lowercase.sort().reverse()[0]] : [];

    const isPrime = (num) => {
      const n = Number(num);
      if (n < 2) return false;
      for (let i = 2; i <= Math.sqrt(n); i++) {
        if (n % i === 0) return false;
      }
      return true;
    };

    return Response.json({
      is_success: true,
      user_id: "piyush_mishra_02032004",
      email: "piyushmishra240613@acropolis.in",
      roll_number: "0827RL243D05",
      numbers,
      alphabets,
      highest_lowercase_alphabet,
      is_prime_found: numbers.some(isPrime),
      file_valid: false
    });
  } catch (error) {
    return Response.json(
      { is_success: false, error: "Invalid JSON body" },
      { status: 400 }
    );
  }
}
