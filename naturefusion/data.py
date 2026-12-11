import json

import numpy as np
from PIL import Image, ImageOps


def read_manifest(path):
    with path.open(encoding='utf-8') as stream:
        return [json.loads(line) for line in stream if line.strip()]


def folder_pairs(vi_dir, ir_dir):
    return [{'sample_id': path.stem, 'vi_path': path, 'ir_path': ir_dir / path.name}
            for path in sorted(vi_dir.iterdir())]


def rgb_image(path):
    with Image.open(path) as image:
        return ImageOps.exif_transpose(image).convert('RGB')


def infrared_image(path):
    with Image.open(path) as image:
        pixels = np.array(ImageOps.exif_transpose(image), dtype=np.float32)
    if pixels.ndim == 3:
        pixels = 0.2126 * pixels[..., 0] + 0.7152 * pixels[..., 1] + 0.0722 * pixels[..., 2]
    low, high = np.percentile(pixels, [1, 99]).tolist()
    if high <= low:
        raise ValueError(f'Infrared image has no usable dynamic range: {path.name}')
    levels = np.clip((pixels - low) / (high - low), 0, 1)
    return Image.fromarray(np.round(255 * levels).astype(np.uint8)).convert('RGB')


def read_pair(root, row):
    visible = rgb_image(root / row['vi_path'])
    infrared = infrared_image(root / row['ir_path'])
    if visible.size != infrared.size:
        raise ValueError(f"{row['sample_id']}: visible and infrared image sizes differ")
    return visible, infrared

