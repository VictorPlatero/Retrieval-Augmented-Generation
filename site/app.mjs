import {index,messages} from './rag.mjs';
import {handbook} from './handbook.mjs';
const retrieve = index(handbook);
const form = document.querySelector('form');
const input = document.querySelector('#question');
const button = form.querySelector('button');
const answer = document.querySelector('#answer');
const status = document.querySelector('#status');
const evidence = document.querySelector('ol');
const sourcesWrap = document.querySelector('.sources-wrap');
const sourceCount = document.querySelector('.source-count');
let worker;
const finish = (label, text = '', state = '') => {
  status.textContent = label;
  status.dataset.state = state;
  answer.textContent = text;
  button.disabled = false;
};
const unavailable = () => finish('No pudimos generar una respuesta. Revisa la información consultada.', '', 'error');
document.querySelectorAll('.chip').forEach(chip => chip.addEventListener('click', () => {
  input.value = chip.dataset.question;
  input.focus();
}));
form.onsubmit = event => {
  event.preventDefault();
  if (button.disabled || !input.value.trim()) return;
  const question = input.value.trim();
  const sources = retrieve(question);
  evidence.replaceChildren();
  sourcesWrap.classList.toggle('has-sources', sources.length > 0);
  sourceCount.textContent = sources.length ? `${sources.length} ${sources.length === 1 ? 'fragmento' : 'fragmentos'}` : '';
  if (!sources.length) return finish('No encontramos información relacionada.', 'Prueba con otra pregunta sobre pedidos, envíos, devoluciones, garantía o cuidado del equipo.', 'error');
  for (const doc of sources) {
    const item = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = '[' + doc.id + '] ' + doc.title;
    const passage = document.createElement('p');
    passage.textContent = doc.text;
    item.append(title, passage);
    evidence.append(item);
  }
  finish('Preparando una respuesta en tu navegador. La primera consulta descarga el modelo.', '', 'loading');
  answer.textContent = '';
  try {
    if (!worker) {
      worker = new Worker(new URL('./worker.mjs?v=3', import.meta.url), {type:'module'});
      worker.onerror = event => {
        console.error('Model worker failed:', event.message);
        worker.terminate();
        worker = undefined;
        unavailable();
      };
      worker.onmessage = ({data}) => {
        if (data.error) console.error('Model inference failed:', data.error);
        if (typeof data.answer === 'string' && data.answer.trim()) finish('Respuesta lista', data.answer.trim(), 'ready');
        else unavailable();
      };
    }
    worker.postMessage(messages(question,sources));
  } catch {
    unavailable();
  }
};
