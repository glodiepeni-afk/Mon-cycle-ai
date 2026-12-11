
// MON CYCLE — WORKER QWEN2.5
// Version avec diagnostic détaillé des erreurs réseau.

const MODEL_ID = 'onnx-community/Qwen2.5-0.5B-Instruct';
const CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';

let pipe = null;
let busy = false;

function send(type, data = {}) {
  self.postMessage({ type, ...data });
}

// Surveillance des requêtes réseau
const nativeFetch = globalThis.fetch.bind(globalThis);

globalThis.fetch = async (input, init) => {
  const url = typeof input === 'string'
    ? input
    : (input && input.url ? input.url : String(input));

  try {
    const response = await nativeFetch(input, init);

    if (!response.ok) {
      const detail = `HTTP ${response.status} ${response.statusText || ''}`;
      send('network-warning', { message: detail, url });
      throw new Error(`${detail} sur ${url}`);
    }

    return response;

  } catch (error) {
    const detail = error?.message || String(error);
    send('network-failure', { message: detail, url });
    throw new Error(`Échec réseau sur ${url} — ${detail}`);
  }
};

self.onmessage = async (event) => {
  const message = event.data || {};

  try {
    if (message.type === 'load') {

      if (pipe) {
        send('ready');
        return;
      }

      send('status', {
        message: 'Démarrage du moteur Qwen2.5…'
      });

      // Chargement de Transformers.js
      let transformers;

      try {
        transformers = await import(CDN);
      } catch (error) {
        throw new Error(
          `Impossible de charger Transformers.js depuis jsDelivr (${CDN}). ` +
          `${error?.message || String(error)}`
        );
      }

      if (!transformers ||
          typeof transformers.pipeline !== 'function') {
        throw new Error(
          'Transformers.js est chargé, mais la fonction pipeline est absente.'
        );
      }

      // Configuration du moteur
      if (transformers.env) {
        transformers.env.allowRemoteModels = true;
        transformers.env.allowLocalModels = true;
        transformers.env.useBrowserCache = true;

        const wasm = transformers.env.backends?.onnx?.wasm;

        if (wasm) {
          wasm.numThreads = 1;
        }
      }

      send('status', {
        message: 'Bibliothèque prête. Vérification de l’accès au dépôt Hugging Face…'
      });

      // Vérification du dépôt du modèle
      const configUrl =
        'https://huggingface.co/' +
        MODEL_ID +
        '/resolve/main/config.json';

      let configResponse;

      try {
        configResponse = await nativeFetch(configUrl, {
          method: 'GET',
          cache: 'no-store'
        });
      } catch (error) {
        throw new Error(
          `Hugging Face est inaccessible depuis le Worker. URL testée : ${configUrl}. ` +
          `${error?.message || String(error)}`
        );
      }

      if (!configResponse.ok) {
        throw new Error(
          `Hugging Face répond HTTP ${configResponse.status} pour ${configUrl}`
        );
      }

      let config;

      try {
        config = await configResponse.json();
      } catch (error) {
        throw new Error(
          `Le fichier config.json reçu n’est pas un JSON valide : ${error?.message || error}`
        );
      }

      if (!config || config.model_type !== 'qwen2') {
        throw new Error(
          'Le dépôt répond, mais config.json ne correspond pas au modèle Qwen2 attendu.'
        );
      }

      send('status', {
        message: 'Hugging Face répond correctement. Initialisation du téléchargement Qwen2.5…'
      });

      // Chargement du modèle
      pipe = await transformers.pipeline(
        'text-generation',
        MODEL_ID,
        {
          dtype: 'q4',
          device: 'wasm',

          progress_callback: (item) => {
            if (!item) return;

            if (item.status === 'progress') {
              send('progress', {
                file: item.file || 'fichier du modèle',
                progress: Number(item.progress)
              });
            }

            else if (item.status === 'done') {
              send('status', {
                message: 'Un fichier du modèle est téléchargé. Chargement en mémoire…'
              });
            }

            else if (item.status === 'initiate') {
              send('status', {
                message: 'Téléchargement : ' +
                  (item.file || 'préparation des fichiers')
              });
            }
          }
        }
      );

      // Test du modèle
      send('status', {
        message: 'Modèle chargé. Test de génération…'
      });

      const test = await pipe(
        'Réponds uniquement par OK.',
        {
          max_new_tokens: 5,
          do_sample: false
        }
      );

      if (!Array.isArray(test) || !test.length || !test[0]) {
        throw new Error(
          'Le test de génération Qwen2.5 a échoué après le chargement.'
        );
      }

      send('ready');
    }

    // Génération d'une réponse
    else if (message.type === 'generate') {

      if (!pipe) {
        throw new Error(
          'Le modèle avancé n’est pas encore chargé.'
        );
      }

      if (busy) {
        throw new Error(
          'Une réponse est déjà en cours.'
        );
      }

      busy = true;

      try {
        const result = await pipe(
          message.messages,
          {
            max_new_tokens: 112,
            do_sample: true,
            temperature: 0.65,
            top_p: 0.9,
            repetition_penalty: 1.08
          }
        );

        send('answer', {
          id: message.id,
          result
        });

      } finally {
        busy = false;
      }
    }

  } catch (error) {

    send('error', {
      id: message.id || 'load',
      message: error?.message || String(error)
    });

  }
};
          
