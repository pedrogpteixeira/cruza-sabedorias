import assert from 'node:assert/strict';
import { readFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Fail the build rather than publishing an empty CSR shell or incomplete homepage.
export function verifyPrerenderedHtml(html) {
  const root = html.match(/<cs-root\b[^>]*>([\s\S]*?)<\/cs-root>/i);
  assert.ok(root, 'Missing Angular root.');
  assert.match(root[0], /<cs-root\b[^>]*\bngh(?:\s*=|\s|>)/i, 'Missing hydration marker.');
  const content = root[1];
  assert.match(content, /<h1\b[^>]*>[\s\S]*?Os números[\s\S]*?<\/h1>/i, 'Missing hero content.');
  for (const id of ['inicio','sobre','servicos','para-quem','equipa','metodo','perguntas','contacto','privacidade']) {
    assert.match(content, new RegExp(`\\bid=["']${id}["']`), `Missing section: ${id}`);
  }
  for (const id of ['contabilidade','irs-irc','salarios','empresas','consultoria','relatorios']) {
    assert.match(content, new RegExp(`\\bid=["']service-detail-${id}["']`), `Missing service: ${id}`);
  }
  assert.match(content, /<form\b[^>]*\bname=["']cruza-contactos["']/i, 'Missing contact form.');
  assert.match(content, /\bid=["']faq-question-0["']/, 'Missing FAQ content.');
  assert.match(content, /\bid=["']faq-answer-0["']/, 'Missing FAQ answer.');
  assert.match(content, /<footer\b[^>]*>/i, 'Missing footer.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const directory = resolve('dist/cruza-sabedorias/browser');
  verifyPrerenderedHtml(readFileSync(resolve(directory, 'index.html'), 'utf8'));
  rmSync(resolve(directory, 'index.csr.html'), {force:true});
  console.log('Cruza Sabedorias: homepage prerendered, hydration marker and sections verified.');
}
