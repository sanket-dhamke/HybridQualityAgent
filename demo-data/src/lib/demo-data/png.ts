import { deflateSync } from "node:zlib";

function crc32(data: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function demoPngBytes(index: number, size = 8): Buffer {
  const width = Math.max(1, size);
  const height = width;
  const red = 40 + (Math.trunc(index) * 17) % 200;
  const green = 80 + (Math.trunc(index) * 29) % 160;
  const blue = 160 + (Math.trunc(index) * 11) % 80;
  const rows = Buffer.alloc(height * (1 + width * 3));
  let offset = 0;
  for (let y = 0; y < height; y += 1) {
    rows[offset] = 0;
    offset += 1;
    for (let x = 0; x < width; x += 1) {
      rows[offset] = red;
      rows[offset + 1] = green;
      rows[offset + 2] = blue;
      offset += 3;
    }
  }
  const compressed = deflateSync(rows, { level: 9 });

  function chunk(tag: string, data: Buffer): Buffer {
    const tagBuf = Buffer.from(tag, "ascii");
    const header = Buffer.alloc(4);
    header.writeUInt32BE(data.length, 0);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([tagBuf, data])), 0);
    return Buffer.concat([header, tagBuf, data, crcBuf]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", compressed),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
