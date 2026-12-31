"""Render one lesson locally using the pinned Hugging Face Hub assets."""
from pathlib import Path
import sys

from huggingface_hub import hf_hub_download
from kokoro_onnx import Kokoro
import numpy as np

repo = 'onnx-community/Kokoro-82M-v1.0-ONNX'
revision = '1939ad2a8e416c0acfeecc08a694d14ef25f2231'


def asset(name):
    return hf_hub_download(repo, name, revision=revision, token=False)


cache = Path(sys.argv[1])
bank = cache / 'heart.npz'
weights = np.fromfile(asset('voices/af_heart.bin'), dtype='<f4')
np.savez(bank, af_heart=weights.reshape(-1, 1, 256))
model = Kokoro(asset('onnx/model_quantized.onnx'), str(bank))
for i, text in enumerate(sys.argv[2:]):
    samples, rate = model.create(text, voice='af_heart', speed=0.97)
    peak = np.max(np.abs(samples))
    if rate != 24000 or not np.isfinite(peak) or peak <= 0:
        raise ValueError(f'Invalid audio for {text}')
    print(f'{len(samples) / rate:.3f}s {text}')
    pcm = np.round(samples * (0.89 * 32767 / peak)).astype('<i2')
    pcm.tofile(cache / f'{i}.pcm')
