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
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { is_success: false, error: 'Invalid JSON body' },
        { status: 400 }
      );
    }

    const { data, file_b64 } = body;

    if (!Array.isArray(data)) {
      return NextResponse.json(
        { is_success: false, error: '"data" must be an array' },
        { status: 400 }
      );
    }

    // Separate numbers and alphabets
    const numbers = [];
    const alphabets = [];

    for (const item of data) {
      const str = String(item);
      // Number: entire string is a valid integer or decimal
      if (/^-?\d+(\.\d+)?$/.test(str)) {
        numbers.push(str);
      }
      // Alphabet: exactly one letter (upper or lower)
      else if (/^[A-Za-z]$/.test(str)) {
        alphabets.push(str);
      }
    }

    // Highest lowercase alphabet (latest in a-z ordering)
    const lowercaseAlphabets = alphabets.filter(c => /^[a-z]$/.test(c));
    const highestLowercaseAlphabet =
      lowercaseAlphabets.length > 0
        ? [lowercaseAlphabets.sort().reverse()[0]]
        : [];

    // Prime detection — check all numeric strings
    const isPrimeFound = numbers.some(n => {
      const parsed = parseInt(n, 10);
      return !isNaN(parsed) && isPrime(parsed);
    });

    // File processing
    const { file_valid, file_mime_type, file_size_kb } = processFile(file_b64);

    return NextResponse.json({
      is_success: true,
      user_id: 'piyush_mishra_02032004',
      email: 'piyushmishra240613@acropolis.in',
      roll_number: '0827RL243D05',
      numbers,
      alphabets,
      highest_lowercase_alphabet: highestLowercaseAlphabet,
      is_prime_found: isPrimeFound,
      file_valid,
      file_mime_type,
      file_size_kb,
    });
  } catch (err) {
    return NextResponse.json(
      { is_success: false, error: 'Internal server error', details: err.message },
      { status: 500 }
    );
  }
}
