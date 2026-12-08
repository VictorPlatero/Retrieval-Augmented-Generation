import {index,messages} from './rag.mjs';
import {handbook} from './handbook.mjs';
const retrieve = index(handbook);
const form = document.querySelector('form');
const input = document.querySelector('#question');
const button = form.querySelector('button');
const answer = document.querySelector('#answer');
const status = document.querySelector('#status');
const evidence = document.querySelector('ol');
let worker;
const finish = (label, text = '') => {
  status.textContent = label;
  answer.textContent = text;
  button.disabled = false;
};
const unavailable = () => finish('The model could not answer. See the retrieved passages below.');
document.querySelector('#example').onclick = () => {
  input.value = 'How long do refunds take?';
  input.focus();
};
form.onsubmit = event => {
  event.preventDefault();
  if (button.disabled || !input.value.trim()) return;
  const question = input.value.trim();
  const sources = retrieve(question);
  evidence.replaceChildren();
  if (!sources.length) return finish('No matching passages.', 'I could not find the answer in the handbook.');
  for (const doc of sources) {
    const item = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = '[' + doc.id + '] ' + doc.title;
    const passage = document.createElement('p');
    passage.textContent = doc.text;
    item.append(title, passage);
    evidence.append(item);
  }
  status.textContent = 'Generating locally. The first request downloads the model.';
  answer.textContent = '';
  button.disabled = true;
  try {
    if (!worker) {
      worker = new Worker(new URL('./worker.mjs?v=2', import.meta.url), {type:'module'});
      worker.onerror = event => {
        console.error('Model worker failed:', event.message);
        worker.terminate();
        worker = undefined;
        unavailable();
      };
      worker.onmessage = ({data}) => {
        if (data.error) console.error('Model inference failed:', data.error);
        if (typeof data.answer === 'string' && data.answer.trim()) finish('Generated answer', data.answer.trim());
        else unavailable();
      };
    }
    worker.postMessage(messages(question,sources));
  } catch {
    unavailable();
  }
};
