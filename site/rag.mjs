const stop = new Set('the a an is do does how what can i of to in for and are'.split(' '));
const tokens = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(t => !stop.has(t));
export function index(docs) {
  const entries = docs.map(doc => ({doc, words: tokens(doc.title + ' ' + doc.text)}));
  const avg = entries.reduce((sum, e) => sum + e.words.length, 0) / entries.length;
  return question => entries.map(({doc, words}) => {
    let score = 0;
    for (const term of new Set(tokens(question))) {
      const tf = words.filter(t => t === term).length;
      if (!tf) continue;
      const df = entries.filter(e => e.words.includes(term)).length;
      score += Math.log(1 + (entries.length - df + .5) / (df + .5)) * tf * 2.2 /
        (tf + 1.2 * (.25 + .75 * words.length / avg));
    }
    return {...doc, score};
  }).filter(d => d.score > 0).sort((a,b) => b.score-a.score).slice(0,3);
}
export function messages(question, sources) {
  const excerpts = sources.map(d => '[' + d.id + '] ' + d.title + ': ' + d.text).join('\n');
  return [
    {role:'system',content:'Responde en español con un máximo de tres oraciones y usa únicamente los fragmentos proporcionados. Si no contienen la respuesta, di que no la encontraste en la guía. No inventes políticas, fechas ni datos.'},
    {role:'user',content:'Fragmentos de la guía:\n' + excerpts + '\nPregunta: ' + question},
  ];
}
