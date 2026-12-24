// Shakkil-Net in the browser: adds Arabic diacritics with a small Transformer.
//
//   import { load, diacritize } from "./shakkil.js";
//   await load("/models/shakkil/");              // folder with shakkil.json and shakkil.bin
//   diacritize("ذهب الطالب إلى المدرسة");        // returns a string, runs on the visitor's device
//
// No dependencies. The only requests are for those two files.

const STRIP = /[\u064b-\u0652\u0670]/g;
// Characters the model never sees but that stay in the text: digits, brackets, symbols, tatweel,
// invisible direction marks, Quranic signs. Keep in step with shakkil_net/text.py.
const SKIP = /[\p{Nd}\\/()\[\]|\-’÷×*+_<>«»@#$%^&:\u0640\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\u0610-\u061a\u0653-\u065f\u06d6-\u06ed]/u;
const SENTENCE_END = /[!?؟…\r\n]+|\.+(?![0-9A-Za-z])/g;
const WORD = /\S+/g;

let net = null;
let loading = null;

/** Download the model from a folder. Safe to call again: it only downloads once. */
export async function load(baseUrl = "./") {
  loading ??= readModel(String(baseUrl).replace(/\/*$/, "/"));
  try {
    net = await loading;
  } catch (error) {
    loading = null; // so the page can try again
    throw error;
  }
}

/** Return the text with diacritics. Everything that is not an Arabic letter stays as it was. */
export function diacritize(text) {
  if (!net) throw new Error("Shakkil-Net: wait for load() before calling diacritize()");
  const plain = String(text).replace(STRIP, "");
  let out = "";
  let done = 0;
  for (const { ids, places } of modelInputs(plain)) {
    const labels = predict(ids);
    for (let i = 0; i < ids.length; i++) {
      if (ids[i] === net.unknown) continue;
      out += plain.slice(done, places[i] + 1) + net.labels[labels[i]];
      done = places[i] + 1;
    }
  }
  return out + plain.slice(done);
}

// ---- loading

async function readModel(base) {
  const config = await (await get(base + "shakkil.json")).json();
  const buffer = await (await get(base + config.weights)).arrayBuffer();
  if (buffer.byteLength !== config.bytes) {
    throw new Error(`Shakkil-Net: ${config.weights} has ${buffer.byteLength} bytes, expected ${config.bytes}`);
  }
  const numbers = fromHalf(new Uint16Array(buffer));
  const weights = {};
  let start = 0;
  for (const [name, shape] of Object.entries(config.tensors)) {
    const size = shape.reduce((a, b) => a * b);
    weights[name] = numbers.subarray(start, start + size);
    start += size;
  }
  const letters = [...config.letters];
  return {
    weights,
    labels: config.labels,
    letterId: new Map(letters.map((letter, id) => [letter, id])),
    unknown: letters.length,
    maxLength: config.maxLength,
    width: config.width,
    heads: config.heads,
    layers: config.layers,
    positions: positionTable(config.maxLength, config.width),
  };
}

async function get(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Shakkil-Net: ${url} answered ${response.status}`);
  return response;
}

// 16-bit floats to 32-bit. Float16Array would do this, but not every browser in use has it.
function fromHalf(halves) {
  const powers = Array.from({ length: 32 }, (_, e) => 2 ** (e - 15));
  return Float32Array.from(halves, (h) => {
    const exponent = (h >> 10) & 31;
    const fraction = (h & 1023) / 1024;
    const size = exponent ? powers[exponent] * (1 + fraction) : powers[1] * fraction;
    return h & 0x8000 ? -size : size;
  });
}

function positionTable(length, width) {
  const table = new Float32Array(length * width);
  for (let p = 0; p < length; p++) {
    for (let j = 0; j < width; j += 2) {
      const angle = p * Math.exp((-j * Math.log(10000)) / width);
      table[p * width + j] = Math.sin(angle);
      table[p * width + j + 1] = Math.cos(angle);
    }
  }
  return table;
}

// ---- text to letter ids

// Sentences are cut the way the training data was, spaces are left out, and a long sentence is
// split between words into pieces of at most net.maxLength letters.
function modelInputs(text) {
  const chunks = [];
  let start = 0;
  for (const stop of text.matchAll(SENTENCE_END)) {
    addSentence(chunks, text, start, stop.index);
    start = stop.index + stop[0].length;
  }
  addSentence(chunks, text, start, text.length);
  return chunks;
}

function addSentence(chunks, text, start, end) {
  let chunk = null;
  for (const match of text.slice(start, end).matchAll(WORD)) {
    const word = [];
    let place = start + match.index;
    for (const character of match[0]) {
      if (!SKIP.test(character)) word.push([net.letterId.get(character) ?? net.unknown, place]);
      place += character.length;
    }
    if (word.every(([id]) => id === net.unknown)) continue;
    for (let i = 0; i < word.length; i += net.maxLength) {
      const piece = word.slice(i, i + net.maxLength);
      if (!chunk || chunk.ids.length + piece.length > net.maxLength) {
        chunk = { ids: [], places: [] };
        chunks.push(chunk);
      }
      for (const [id, at] of piece) {
        chunk.ids.push(id);
        chunk.places.push(at);
      }
    }
  }
}

// ---- the network. A table with one row per letter is stored row after row in a Float32Array.

function predict(ids) {
  const { weights, width, layers, labels, positions } = net;
  const rows = ids.length;
  const x = new Float32Array(rows * width);
  for (let t = 0; t < rows; t++) {
    for (let j = 0; j < width; j++) {
      x[t * width + j] = weights["embedding.weight"][ids[t] * width + j] + positions[t * width + j];
    }
  }
  for (let n = 0; n < layers; n++) {
    addAndNorm(x, attention(x, rows, `layers.${n}.self_attn.`), `layers.${n}.norm1.`);
    addAndNorm(x, feedForward(x, rows, `layers.${n}.ffn.`), `layers.${n}.norm2.`);
  }
  const scores = linear(x, rows, "classifier");
  const outputs = scores.length / rows;
  return ids.map((_, t) => {
    let best = 0;
    for (let k = 1; k < labels.length; k++) {
      if (scores[t * outputs + k] > scores[t * outputs + best]) best = k;
    }
    return best;
  });
}

function attention(x, rows, name) {
  const { width, heads } = net;
  const size = width / heads;
  const query = linear(x, rows, name + "W_q");
  const key = linear(x, rows, name + "W_k");
  const value = linear(x, rows, name + "W_v");
  const mixed = new Float32Array(rows * width);
  const columns = Math.max(rows, 4); // multiply() needs at least four outputs
  const q = new Float32Array(rows * size);
  const k = new Float32Array(columns * size);
  const v = new Float32Array(size * columns);
  for (let h = 0; h < heads; h++) {
    for (let t = 0; t < rows; t++) {
      for (let j = 0; j < size; j++) {
        const from = t * width + h * size + j;
        q[t * size + j] = query[from] / Math.sqrt(size);
        k[t * size + j] = key[from];
        v[j * columns + t] = value[from];
      }
    }
    const shares = multiply(q, rows, k, new Float32Array(columns));
    for (let t = 0; t < rows; t++) softmax(shares.subarray(t * columns, (t + 1) * columns), rows);
    const out = multiply(shares, rows, v, new Float32Array(size));
    for (let t = 0; t < rows; t++) mixed.set(out.subarray(t * size, (t + 1) * size), t * width + h * size);
  }
  return linear(mixed, rows, name + "out_proj");
}

// Softmax over the first `count` numbers. The rest is padding and gets zero.
function softmax(numbers, count) {
  let top = -Infinity;
  for (let i = 0; i < count; i++) top = Math.max(top, numbers[i]);
  let total = 0;
  for (let i = 0; i < count; i++) total += numbers[i] = Math.exp(numbers[i] - top);
  for (let i = 0; i < count; i++) numbers[i] /= total;
  numbers.fill(0, count);
}

function feedForward(x, rows, name) {
  const hidden = linear(x, rows, name + "linear1");
  for (let i = 0; i < hidden.length; i++) if (hidden[i] < 0) hidden[i] = 0;
  return linear(hidden, rows, name + "linear2");
}

// x = LayerNorm(x + change), in place
function addAndNorm(x, change, name) {
  const gamma = net.weights[name + "gamma"];
  const beta = net.weights[name + "beta"];
  const width = gamma.length;
  for (let row = 0; row < x.length; row += width) {
    let mean = 0;
    for (let j = 0; j < width; j++) {
      x[row + j] += change[row + j];
      mean += x[row + j];
    }
    mean /= width;
    let variance = 0;
    for (let j = 0; j < width; j++) variance += (x[row + j] - mean) ** 2;
    const scale = 1 / Math.sqrt(variance / width + 1e-12);
    for (let j = 0; j < width; j++) x[row + j] = gamma[j] * (x[row + j] - mean) * scale + beta[j];
  }
}

function linear(x, rows, name) {
  return multiply(x, rows, net.weights[name + ".weight"], net.weights[name + ".bias"]);
}

// y = x W^T + b. All the heavy work happens here, two rows and four outputs per pass, so that the
// sums stay in registers. At the edges a pass overlaps the one before and repeats a few values,
// which saves writing separate loops for the leftovers. Needs at least four outputs.
function multiply(x, rows, weight, bias) {
  const outputs = bias.length;
  const inputs = weight.length / outputs;
  const y = new Float32Array(rows * outputs);
  for (let t = 0; t < rows; t += 2) {
    const u = Math.min(t + 1, rows - 1);
    for (let i = 0; i < outputs; i += 4) {
      const o = Math.min(i, outputs - 4);
      const w0 = o * inputs;
      const w1 = w0 + inputs;
      const w2 = w1 + inputs;
      const w3 = w2 + inputs;
      let a0 = bias[o];
      let a1 = bias[o + 1];
      let a2 = bias[o + 2];
      let a3 = bias[o + 3];
      let b0 = a0;
      let b1 = a1;
      let b2 = a2;
      let b3 = a3;
      for (let j = 0; j < inputs; j++) {
        const a = x[t * inputs + j];
        const b = x[u * inputs + j];
        let w = weight[w0 + j];
        a0 += a * w;
        b0 += b * w;
        w = weight[w1 + j];
        a1 += a * w;
        b1 += b * w;
        w = weight[w2 + j];
        a2 += a * w;
        b2 += b * w;
        w = weight[w3 + j];
        a3 += a * w;
        b3 += b * w;
      }
      const toA = t * outputs + o;
      y[toA] = a0;
      y[toA + 1] = a1;
      y[toA + 2] = a2;
      y[toA + 3] = a3;
      const toB = u * outputs + o;
      y[toB] = b0;
      y[toB + 1] = b1;
      y[toB + 2] = b2;
      y[toB + 3] = b3;
    }
  }
  return y;
}
