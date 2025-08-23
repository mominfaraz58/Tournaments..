import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {firebase} from '@genkit-ai/firebase/plugin';
import {gemini15Flash} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [
    googleAI(),
    firebase({
      firestore: {
        collection: 'genkit-flows',
      },
      flowStateStore: true,
      traceStore: true,
    }),
  ],
  model: 'googleai/gemini-1.5-flash',
  flowStateStore: 'firebase',
  traceStore: 'firebase',
});
