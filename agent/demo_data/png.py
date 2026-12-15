"""Tiny deterministic PNG bytes — no image library, no LLM."""

from __future__ import annotations

import struct
import zlib


def demo_png_bytes(index: int, *, size: int = 8) -> bytes:
    """8×8 RGB PNG whose color is a function of the case index."""
    width = height = max(1, int(size))
    red = 40 + (int(index) * 17) % 200
    green = 80 + (int(index) * 29) % 160
    blue = 160 + (int(index) * 11) % 80
    rows = bytearray()
    for _y in range(height):
        rows.append(0)
        for _x in range(width):
            rows.extend((red, green, blue))
    compressed = zlib.compress(bytes(rows), 9)

    def chunk(tag: bytes, data: bytes) -> bytes:
        header = struct.pack(">I", len(data)) + tag + data
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return header + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", compressed) + chunk(b"IEND", b"")
