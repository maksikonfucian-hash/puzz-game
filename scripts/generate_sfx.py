"""Generate Arrow Puzzle's original, sample-free production sound effects."""

from __future__ import annotations

import math
import random
import struct
import wave
from pathlib import Path

SAMPLE_RATE = 22_050
OUTPUT = Path(__file__).resolve().parents[1] / "src" / "assets" / "production" / "audio"
ARCADE_OUTPUT = Path(__file__).resolve().parents[1] / "src" / "arcade" / "assets" / "audio"


def envelope(index: int, count: int, attack: float = 0.04, release: float = 0.4) -> float:
    phase = index / max(1, count - 1)
    attack_gain = min(1.0, phase / max(attack, 0.001))
    release_gain = max(0.0, (1.0 - phase) / max(release, 0.001))
    return min(attack_gain, release_gain, 1.0)


def chirp(
    duration: float,
    start_hz: float,
    end_hz: float,
    *,
    amplitude: float = 0.42,
    noise: float = 0.0,
    overtone: float = 0.08,
    seed: int = 0,
) -> list[float]:
    count = int(duration * SAMPLE_RATE)
    rng = random.Random(seed)
    phase = 0.0
    samples: list[float] = []
    for index in range(count):
        progress = index / max(1, count - 1)
        frequency = start_hz + (end_hz - start_hz) * progress
        phase += math.tau * frequency / SAMPLE_RATE
        body = math.sin(phase) + overtone * math.sin(phase * 2.01)
        dust = rng.uniform(-1.0, 1.0) * noise * (1.0 - progress)
        samples.append((body + dust) * envelope(index, count) * amplitude)
    return samples


def silence(duration: float) -> list[float]:
    return [0.0] * int(duration * SAMPLE_RATE)


def mix(layers: list[tuple[list[float], float]]) -> list[float]:
    length = max((len(layer) + int(offset * SAMPLE_RATE) for layer, offset in layers), default=0)
    result = [0.0] * length
    for layer, offset in layers:
        start = int(offset * SAMPLE_RATE)
        for index, sample in enumerate(layer):
            result[start + index] += sample
    peak = max((abs(sample) for sample in result), default=1.0)
    gain = min(1.0, 0.62 / max(peak, 0.001))
    return [sample * gain for sample in result]


def sequence(parts: list[list[float]]) -> list[float]:
    output: list[float] = []
    for part in parts:
        output.extend(part)
    return output


def write_wav(name: str, samples: list[float], directory: Path = OUTPUT) -> None:
    directory.mkdir(parents=True, exist_ok=True)
    with wave.open(str(directory / name), "wb") as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(SAMPLE_RATE)
        frames = b"".join(
            struct.pack("<h", round(max(-1.0, min(1.0, sample)) * 32767))
            for sample in samples
        )
        output.writeframes(frames)


def main() -> None:
    cues = {
        "button-tap.wav": chirp(0.065, 210, 165, amplitude=0.38, noise=0.025, seed=1),
        "token-press.wav": chirp(0.085, 175, 125, amplitude=0.48, noise=0.018, seed=2),
        "blocked.wav": mix(
            [
                (chirp(0.17, 135, 82, amplitude=0.54, noise=0.08, seed=3), 0.0),
                (chirp(0.09, 92, 72, amplitude=0.26, noise=0.03, seed=4), 0.055),
            ]
        ),
        "launch.wav": mix(
            [
                (chirp(0.22, 150, 285, amplitude=0.34, noise=0.16, seed=5), 0.0),
                (chirp(0.14, 205, 315, amplitude=0.18, overtone=0.02, seed=6), 0.05),
            ]
        ),
        "exit.wav": chirp(0.12, 295, 215, amplitude=0.42, noise=0.015, seed=7),
        "rotation.wav": sequence(
            [
                chirp(0.065, 205, 165, amplitude=0.34, seed=8),
                silence(0.018),
                chirp(0.065, 230, 190, amplitude=0.3, seed=9),
            ]
        ),
        "hint.wav": mix(
            [
                (chirp(0.22, 245, 320, amplitude=0.28, overtone=0.12, seed=10), 0.0),
                (chirp(0.17, 325, 285, amplitude=0.13, seed=11), 0.08),
            ]
        ),
        "win.wav": sequence(
            [
                chirp(0.13, 220, 225, amplitude=0.34, seed=12),
                chirp(0.13, 275, 280, amplitude=0.36, seed=13),
                chirp(0.24, 330, 336, amplitude=0.4, overtone=0.1, seed=14),
            ]
        ),
    }
    for name, samples in cues.items():
        write_wav(name, samples)
        print(f"{name}: {len(samples) / SAMPLE_RATE:.3f}s")

    arcade_cues = {
        "toy-launch.wav": mix(
            [
                (chirp(0.18, 125, 410, amplitude=0.5, noise=0.09, seed=31), 0.0),
                (chirp(0.1, 230, 520, amplitude=0.24, overtone=0.14, seed=32), 0.06),
            ]
        ),
        "toy-blocked.wav": mix(
            [
                (chirp(0.13, 115, 64, amplitude=0.58, noise=0.16, seed=33), 0.0),
                (chirp(0.09, 82, 55, amplitude=0.32, noise=0.1, seed=34), 0.06),
            ]
        ),
        "toy-match.wav": sequence(
            [
                chirp(0.07, 360, 470, amplitude=0.4, overtone=0.16, seed=35),
                chirp(0.09, 510, 680, amplitude=0.44, overtone=0.12, seed=36),
            ]
        ),
        "toy-combo.wav": mix(
            [
                (chirp(0.24, 410, 820, amplitude=0.45, overtone=0.18, seed=37), 0.0),
                (chirp(0.18, 620, 980, amplitude=0.28, overtone=0.1, seed=38), 0.08),
            ]
        ),
    }
    for name, samples in arcade_cues.items():
        write_wav(name, samples, ARCADE_OUTPUT)
        print(f"{name}: {len(samples) / SAMPLE_RATE:.3f}s")


if __name__ == "__main__":
    main()
