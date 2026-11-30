import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyPrerenderedHtml } from './verify-prerender.mjs';

// Synthetic fixture verifies the build guard, not the Angular rendering itself.
const sections = ['inicio','sobre','servicos','para-quem','equipa','metodo','perguntas','contacto','privacidade'];
const services = ['contabilidade','irs-irc','salarios','empresas','consultoria','relatorios'];
const html = `<cs-root ngh="0"><h1>Os números contam.</h1>${sections.map(id=>`<div id="${id}"></div>`).join('')}${services.map(id=>`<div id="service-detail-${id}"></div>`).join('')}<button id="faq-question-0">Pergunta</button><div id="faq-answer-0">Resposta</div><form name="cruza-contactos"></form><footer></footer></cs-root>`;
test('accepts complete prerendered markup',()=>assert.doesNotThrow(()=>verifyPrerenderedHtml(html)));
test('rejects empty client shell',()=>assert.throws(()=>verifyPrerenderedHtml('<cs-root></cs-root>'),/hydration/));
test('rejects missing main section',()=>assert.throws(()=>verifyPrerenderedHtml(html.replace('id="equipa"','')),/Missing section: equipa/));
test('rejects missing form',()=>assert.throws(()=>verifyPrerenderedHtml(html.replace('<form name="cruza-contactos"></form>','')),/Missing contact form/));
