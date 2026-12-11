// Mon Cycle — Worker externe pour Qwen2.5 0.5B
// Doit être publié à côté de index.html sur GitHub Pages.
const MODEL_ID = 'onnx-community/Qwen2.5-0.5B-Instruct';
const CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
let pipe = null;
let busy = false;

self.onmessage = async (event) => {
  const message = event.data || {};
  try {
    if (message.type === 'load') {
      if (pipe) { self.postMessage({ type: 'ready' }); return; }
      self.postMessage({ type: 'status', message: 'Démarrage du moteur Qwen2.5…' });
      const transformers = await import(CDN);
      if (!transformers || typeof transformers.pipeline !== 'function') {
        throw new Error('La bibliothèque IA ne répond pas. Vérifie l’accès au CDN jsDelivr.');
      }
      if (transformers.env) {
        transformers.env.allowRemoteModels = true;
        transformers.env.useBrowserCache = true;
        const wasm = transformers.env.backends?.onnx?.wasm;
        if (wasm) wasm.numThreads = 1;
      }
      self.postMessage({ type: 'status', message: 'Connexion au dépôt du modèle Qwen2.5…' });
      pipe = await transformers.pipeline('text-generation', MODEL_ID, {
        dtype: 'q4',
        device: 'wasm',
        progress_callback: (item) => {
          if (!item) return;
          if (item.status === 'progress') self.postMessage({ type: 'progress', file: item.file || 'fichier du modèle', progress: Number(item.progress) });
          else if (item.status === 'done') self.postMessage({ type: 'status', message: 'Téléchargement terminé pour un fichier. Chargement en mémoire…' });
          else if (item.status === 'initiate') self.postMessage({ type: 'status', message: 'Téléchargement : ' + (item.file || 'préparation des fichiers') });
        }
      });
      self.postMessage({ type: 'status', message: 'Modèle téléchargé. Test de génération…' });
      const test = await pipe('Réponds uniquement par OK.', { max_new_tokens: 5, do_sample: false });
      if (!Array.isArray(test) || !test.length || !test[0]) throw new Error('Le test du modèle Qwen2.5 a échoué après téléchargement.');
      self.postMessage({ type: 'ready' });
    } else if (message.type === 'generate') {
      if (!pipe) throw new Error('Le modèle avancé n’est pas encore chargé.');
      if (busy) throw new Error('Une réponse est déjà en cours.');
      busy = true;
      try {
        const result = await pipe(message.messages, { max_new_tokens: 112, do_sample: true, temperature: 0.65, top_p: 0.9, repetition_penalty: 1.08 });
        self.postMessage({ type: 'answer', id: message.id, result });
      } finally { busy = false; }
    }
  } catch (error) {
    self.postMessage({ type: 'error', id: message.id || 'load', message: error?.message || String(error) });
  }
};
