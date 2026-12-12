// Converte o microfone para PCM 16-bit 16 kHz (formato do Gemini Live).
class Pcm16 extends AudioWorkletProcessor {
  constructor() { super(); this.razao = sampleRate / 16000; this.pos = 0; this.saida = []; }
  process(entradas) {
    const c = entradas[0] && entradas[0][0];
    if (c) {
      while (this.pos < c.length) {
        const i = Math.floor(this.pos);
        const s = Math.max(-1, Math.min(1, c[i]));
        this.saida.push(s < 0 ? s * 0x8000 : s * 0x7fff);
        this.pos += this.razao;
      }
      this.pos -= c.length;
      if (this.saida.length >= 1600) {
        const b = Int16Array.from(this.saida);
        this.saida = [];
        this.port.postMessage(b.buffer, [b.buffer]);
      }
    }
    return true;
  }
}
registerProcessor('pcm16', Pcm16);
