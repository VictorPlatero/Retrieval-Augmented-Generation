import {env,pipeline} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';
env.allowLocalModels = false;
// The static host does not enable cross-origin isolation.
env.backends.onnx.wasm.numThreads = 1;
let model;
self.onmessage = async ({data}) => {
  try {
    model ??= pipeline('text-generation','onnx-community/Qwen2.5-Coder-0.5B-Instruct',{device:'wasm',dtype:'q4'});
    const generate = await model;
    const [result] = await generate(data,{max_new_tokens:90,do_sample:false,return_full_text:false});
    const output = result.generated_text;
    const answer = typeof output === 'string' ? output : output.at(-1)?.content;
    self.postMessage({answer});
  } catch (error) {
    model = undefined;
    self.postMessage({error:error.message});
  }
};
