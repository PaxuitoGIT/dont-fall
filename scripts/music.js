// Original two-bar motifs, rendered offline into local mono PCM loops during the build.
import { writeFile } from 'node:fs/promises'
const rate = 22050
export function renderLoop(bpm, notes, sharp) {
  const step = Math.round((rate * 30) / bpm)
  const size = step * notes.length * 2
  const output = Buffer.alloc(44 + size)
  output.write('RIFF', 0)
  output.writeUInt32LE(36 + size, 4)
  output.write('WAVEfmt ', 8)
  output.writeUInt32LE(16, 16)
  output.writeUInt16LE(1, 20)
  output.writeUInt16LE(1, 22)
  output.writeUInt32LE(rate, 24)
  output.writeUInt32LE(rate * 2, 28)
  output.writeUInt16LE(2, 32)
  output.writeUInt16LE(16, 34)
  output.write('data', 36)
  output.writeUInt32LE(size, 40)
  const wave = (note, time) => Math.sin(Math.PI * 2 * 440 * 2 ** ((note - 69) / 12) * time)
  for (let i = 0; i < notes.length; i++) {
    const root = notes[i - (i % 4)] - 24
    for (let n = 0; n < step; n++) {
      const t = n / rate
      const attack = Math.min(1, n / 90, (step - n - 1) / 140)
      const melody = notes[i]
        ? (wave(notes[i], t) + 0.24 * wave(notes[i] + 12, t)) * Math.exp(-t * (sharp ? 17 : 10))
        : 0
      const bass = wave(root + (i % 4 === 2 ? 7 : 0), t) * Math.exp(-t * 9)
      const beat =
        i % 2 === 0
          ? Math.sin(2 * Math.PI * (105 * t - 130 * t * t)) * Math.exp(-t * 27)
          : wave(96, t) * Math.exp(-t * 90) * 0.22
      const value = (0.33 * melody + 0.38 * bass + 0.18 * beat) * attack
      output.writeInt16LE(Math.round(28000 * value), 44 + (i * step + n) * 2)
    }
  }
  return output
}
export async function buildMusic(dir) {
  const songs = [
    [
      'mercado',
      124,
      [
        62, 66, 69, 0, 67, 0, 71, 74, 64, 67, 71, 0, 69, 73, 71, 69, 62, 0, 66, 69, 67, 71, 74, 0, 64,
        67, 0, 71, 69, 0, 66, 64,
      ],
    ],
    [
      'neon',
      138,
      [
        60, 72, 0, 67, 63, 75, 70, 0, 68, 72, 0, 75, 67, 79, 77, 74, 60, 67, 72, 0, 63, 70, 75, 0, 68,
        75, 72, 68, 67, 0, 71, 74,
      ],
    ],
    [
      'paquetes',
      132,
      [
        65, 69, 72, 0, 74, 0, 72, 69, 67, 70, 74, 0, 72, 76, 74, 70, 65, 0, 69, 72, 77, 76, 74, 0, 67,
        70, 0, 74, 72, 0, 69, 67,
      ],
    ],
    ['prorroga', 158, [62, 74, 62, 0, 63, 75, 63, 0, 62, 74, 62, 69, 69, 72, 76, 73]],
  ]
  for (const [name, bpm, notes] of songs)
    await writeFile(dir + '/' + name + '.wav', renderLoop(bpm, notes, name !== 'mercado'))
  return songs.map(([name]) => name + '.wav')
}
