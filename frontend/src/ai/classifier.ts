import * as tf from "@tensorflow/tfjs";

async function loadModel() {
  const base = import.meta.env.BASE_URL + "model/";
  const response = await fetch(base + "metadata.json");
  if (!response.ok) throw Error("Missing metadata");
  const { labels } = await response.json();
  if (!Array.isArray(labels) || !labels.length || !labels.every(x => typeof x === "string"))
    throw Error("Invalid labels");
  const model = await tf.loadLayersModel(base + "model.json");
  return { model, labels: labels as string[] };
}

let cache: ReturnType<typeof loadModel> | undefined;

export async function classify(image: HTMLImageElement) {
  await image.decode();
  cache ??= loadModel().catch(error => {
    cache = undefined;
    throw error;
  });
  const { model, labels } = await cache;
  const output = tf.tidy(() => {
    const pixels = tf.browser.fromPixels(image);
    const [h, w] = pixels.shape;
    const size = Math.min(h, w);
    const square = pixels.slice([Math.floor((h-size)/2), Math.floor((w-size)/2), 0], [size,size,3]);
    const input = tf.image.resizeBilinear(square, [224,224]).toFloat().div(127.5).sub(1).expandDims();
    const scores = model.predict(input);
    if (Array.isArray(scores)) throw Error("Expected one output");
    return scores;
  });
  try {
    const scores = await output.data();
    if (scores.length !== labels.length || !Array.from(scores as Float32Array).every(x => x >= 0 && x <= 1))
      throw Error("Invalid predictions");
    return labels.map((label,i) => ({label, probability: scores[i]}))
      .sort((a,b) => b.probability - a.probability);
  } finally {
    output.dispose();
  }
}
