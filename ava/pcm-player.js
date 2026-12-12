// Toca o áudio da Ava (PCM16 24 kHz) num fluxo contínuo, sem um nó por pedaço.
// Evita o defeito do Chrome que deixa a voz picotada/robótica.
class PcmPlayer extends AudioWorkletProcessor {
  constructor() {
    super();
    this.tam = 24000 * 120;             // 120 s de folga (o Gemini manda rajadas)
    this.buf = new Float32Array(this.tam);
    this.ler = 0; this.escrever = 0; this.qtd = 0; this.tocando = false;
    this.port.onmessage = (e) => {
      if (e.data === 'flush') { this.ler = this.escrever = this.qtd = 0; this.avisar(false); return; }
      const s = new Int16Array(e.data);
      for (let i = 0; i < s.length; i++) {
        if (this.qtd >= this.tam) break;
        this.buf[this.escrever] = s[i] / 32768;
        this.escrever = (this.escrever + 1) % this.tam; this.qtd++;
      }
    };
  }
  avisar(v) { if (v !== this.tocando) { this.tocando = v; this.port.postMessage(v ? 'tocando' : 'parado'); } }
  process(_e, saidas) {
    const out = saidas[0][0];
    for (let i = 0; i < out.length; i++) {
      if (this.qtd > 0) { out[i] = this.buf[this.ler]; this.ler = (this.ler + 1) % this.tam; this.qtd--; }
      else out[i] = 0;
    }
    this.avisar(this.qtd > 0);
    return true;
  }
}
registerProcessor('pcm-player', PcmPlayer);
