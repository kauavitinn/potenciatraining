document.documentElement.classList.add('access-pending');
const localPreview = (window.location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname))
  && new URLSearchParams(window.location.search).get('preview') === '1';

async function loadCourse() {
  let contents;
  if (localPreview) {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '../api/_lesson-data.cjs';
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
    contents = window.__potenciaPreviewLessons;
  } else {
    if (!window.supabase) throw new Error('Não foi possível verificar sua conta agora.');
    const client = window.supabase.createClient('https://qskikljnenmozeanygtw.supabase.co', 'sb_publishable_5ymf4X_2eJY0lL2qItjEgw_bNoyWEh-');
    const { data } = await client.auth.getSession();
    if (!data.session?.access_token) throw new Error('Entre na sua conta para acessar o curso.');
    const response = await fetch('/api/course-lessons', { headers: { Authorization: 'Bearer ' + data.session.access_token }, cache: 'no-store' });
    if (!response.ok) throw new Error('Não foi possível confirmar o acesso ao curso. Verifique seu pagamento e tente novamente.');
    contents = await response.json();
  }
  if (!contents?.LESSONS || !contents?.CASE_STUDIES) throw new Error('As aulas estão indisponíveis no momento.');
  const { LESSONS, CASE_STUDIES } = contents;
function list(items) { return items.map((item) => `<li>${item}</li>`).join(''); }
const lessonId = document.body.dataset.lesson in LESSONS ? document.body.dataset.lesson : 'fundamentos';
const lesson = LESSONS[lessonId];
const caseStudy = CASE_STUDIES[lessonId];
const lessonOrder = ['fundamentos', 'rotina', 'execucao', 'progressao', 'mobilidade', 'recuperacao'];
const lessonPosition = lessonOrder.indexOf(lessonId);

document.querySelector('#app').innerHTML = `
  <span class="tag">AULA COMPLETA · POTÊNCIA IA</span>
  <h1>${lesson.title}</h1>
  <p class="lead">${lesson.subtitle}</p>
  <aside class="notice">Conteúdo educacional. Use IA com responsabilidade: revise informações, proteja dados pessoais e tome decisões considerando o seu contexto.</aside>
  <section class="lesson-hero"><div class="lesson-orb"><span>IA</span><i></i><i></i></div><div><p class="eyebrow">APRENDIZADO APLICADO</p><h2>Ferramenta + critério + ação.</h2><p>O objetivo desta aula é ajudar você a transformar uma ideia em prática, mantendo sua própria análise em cada etapa.</p></div></section>
  <section class="objectives card"><span class="eyebrow">AO FINAL DESTA AULA</span><ul>${list(lesson.objectives)}</ul></section>
  <section class="content-grid">${lesson.sections.map(([heading, text], index) => `<article class="card lesson-section"><span class="section-number">0${index + 1}</span><h2>${heading}</h2><p>${text}</p></article>`).join('')}</section>
  <section class="deep-dive"><span class="tag">APROFUNDE O CONTEÚDO</span><h2>Aplicação e tomada de decisão</h2>${lesson.deepDive.map(([heading, text], index) => `<article class="card lesson-section"><span class="section-number">0${index + 4}</span><h2>${heading}</h2><p>${text}</p></article>`).join('')}</section>
  <section class="visual-explainer card"><div class="process-visual"><span>01</span><i></i><span>02</span><i></i><span>03</span></div><div><span class="eyebrow">PROCESSO ESSENCIAL</span><h2>Peça, revise e aplique.</h2><p>Use a IA para criar uma primeira versão. Depois confira se ela respeita seu objetivo, seu público, seus dados e o que você realmente pode entregar.</p></div></section>
  <section class="demo"><span class="tag">DEMONSTRAÇÃO GUIADA</span><h2>${lesson.demo[0]}</h2>${lesson.demo.slice(1).map((step, index) => `<div class="step"><b>${index + 1}</b><p>${step}</p></div>`).join('')}</section>
  <section class="card case-study"><span class="eyebrow">EXEMPLO FICTÍCIO · LOJA AURORA</span><h2>${caseStudy.title}</h2><h3>Situação</h3><p>${caseStudy.context}</p><h3>Exemplo de aplicação</h3><p>${caseStudy.output}</p><h3>Agora é sua vez</h3><ol>${list(caseStudy.action)}</ol></section>
  <section class="card prompt-card"><span class="eyebrow">MODELO PARA ADAPTAR</span><h2>Experimente este prompt</h2><p id="lessonPrompt">${lesson.prompt}</p><button type="button" class="quiz-button" id="copyPrompt">Copiar prompt</button><p id="copyMessage" role="status"></p><p>Substitua os trechos entre colchetes pelos dados do seu negócio e revise a resposta antes de usar.</p><a class="workbook-link" href="../caderno.html">Abrir caderno de atividades</a></section>
  <section class="two-columns"><article class="card mistakes"><h2>Erros comuns</h2><ul>${list(lesson.mistakes)}</ul></article><article class="card challenge"><span class="eyebrow">PRÁTICA DE ESTUDO</span><h2>Missão da aula</h2><p>${lesson.challenge}</p></article></section>
  <section class="quiz card" aria-labelledby="quizTitle"><span class="eyebrow">AVALIAÇÃO FINAL · 10 QUESTÕES</span><h2 id="quizTitle">Confira o que aprendeu</h2><p>Você precisa acertar as 10 questões para liberar a conclusão da aula.</p>${lesson.quiz.map((item, index) => `<fieldset data-question="${index}"><legend>${index + 1}. ${item.q}</legend>${item.a.map((answer, answerIndex) => `<label><input type="radio" name="question-${index}" value="${answerIndex}"> ${answer}</label>`).join('')}</fieldset>`).join('')}<button type="button" class="quiz-button" id="checkQuiz">Corrigir avaliação</button><p class="quiz-result" id="quizResult" aria-live="polite"></p></section>
  <section class="completion card"><span class="eyebrow">FINAL DA AULA</span><h2>Pronto para avançar?</h2><p>Conclua a avaliação com 10 acertos para liberar este botão e registrar seu progresso.</p><button type="button" class="complete-button" id="completeLesson">Concluir aula</button><p class="completion-message" id="completionMessage" aria-live="polite">Avaliação pendente: acerte todas as questões para concluir.</p><a href="/loja">Voltar para a área do aluno</a></section>`;

const lessonNav = document.createElement('nav');
lessonNav.className = 'lesson-navigation';
lessonNav.setAttribute('aria-label', 'Navegação das aulas');
for (const [offset, label] of [[-1, 'Aula anterior'], [1, 'Próxima aula']]) {
  const target = lessonOrder[lessonPosition + offset];
  if (!target) continue;
  const link = document.createElement('a');
  link.href = `${target}.html${(window.location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) && new URLSearchParams(window.location.search).get('preview') === '1' ? '?preview=1' : ''}`;
  link.textContent = `${label}: ${LESSONS[target].title}`;
  lessonNav.appendChild(link);
}
document.querySelector('#app').appendChild(lessonNav);

document.querySelector('#copyPrompt').addEventListener('click', async () => {
  const message = document.querySelector('#copyMessage');
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(lesson.prompt);
    message.textContent = 'Prompt copiado. Cole na ferramenta de IA e preencha os dados do seu negócio.';
  } catch {
    message.textContent = 'Não foi possível copiar automaticamente. Selecione o texto acima e copie manualmente.';
  }
});

const STUDENT_PROGRESS_KEY = 'potenciaAiLessonProgress';
const lessonKey = document.body.dataset.lesson;
const completeButton = document.querySelector('#completeLesson');
const completionMessage = document.querySelector('#completionMessage');
const checkQuiz = document.querySelector('#checkQuiz');
const quizResult = document.querySelector('#quizResult');
let studentId = null;
let quizPassed = false;
completeButton.disabled = true;

function showCompleteState() { completeButton.textContent = '✓ Aula concluída'; completeButton.classList.add('is-complete'); completeButton.disabled = true; completionMessage.textContent = 'Aula concluída e progresso atualizado na Área do Aluno.'; }
function readProgress() { try { return JSON.parse(localStorage.getItem(STUDENT_PROGRESS_KEY) || '{}'); } catch { return {}; } }
function saveCompletion() { if (!studentId) return false; const progress = readProgress(); const completed = Array.isArray(progress[studentId]) ? progress[studentId] : []; if (!completed.includes(lessonKey)) completed.push(lessonKey); progress[studentId] = completed; localStorage.setItem(STUDENT_PROGRESS_KEY, JSON.stringify(progress)); return true; }
async function connectProgress() {
  if (!window.supabase) { showLocked('Não foi possível verificar sua conta agora. Tente novamente em instantes.'); return; }
  const client = window.supabase.createClient('https://qskikljnenmozeanygtw.supabase.co', 'sb_publishable_5ymf4X_2eJY0lL2qItjEgw_bNoyWEh-');
  const { data } = await client.auth.getSession(); studentId = data.session?.user?.id || null;
  if (!studentId) { showLocked('Entre na sua conta e tenha uma compra aprovada para acessar as aulas.'); return; }
  const access = await client.rpc('has_course_access', { requested_course: 'potencia-ia-pequenos-negocios' });
  if (access.error || access.data !== true) { showLocked('Sua conta ainda não possui acesso a este curso. Após a confirmação do pagamento, o acesso será liberado automaticamente.'); return; }
  const completed = readProgress()[studentId] || []; if (completed.includes(lessonKey)) showCompleteState(); document.documentElement.classList.remove('access-pending');
}
function showLocked(message) { document.querySelector('#app').innerHTML = `<section class="locked-course card"><span class="eyebrow">ACESSO BLOQUEADO</span><h1>Este conteúdo é exclusivo para alunos.</h1><p>${message}</p><a href="/loja#loja">Ver curso disponível</a><a class="locked-login" href="/loja">Fazer login</a></section>`; document.documentElement.classList.remove('access-pending'); }
completeButton.addEventListener('click', () => { if (!quizPassed) { completionMessage.textContent = 'A conclusão será liberada após 10 acertos na avaliação final.'; return; } if (localPreview) { completionMessage.textContent = 'Avaliação concluída na prévia. O progresso não é salvo neste modo.'; return; } if (saveCompletion()) showCompleteState(); else completionMessage.textContent = 'Entre na sua conta para registrar a conclusão.'; });
checkQuiz.addEventListener('click', () => { let correct = 0; let answered = 0; lesson.quiz.forEach((item, index) => { const selected = document.querySelector(`input[name="question-${index}"]:checked`); const fieldset = document.querySelector(`fieldset[data-question="${index}"]`); fieldset.classList.remove('is-correct', 'is-wrong'); if (!selected) return; answered += 1; if (Number(selected.value) === item.c) { correct += 1; fieldset.classList.add('is-correct'); } else fieldset.classList.add('is-wrong'); }); if (answered < lesson.quiz.length) { quizPassed = false; completeButton.disabled = true; quizResult.className = 'quiz-result is-pending'; quizResult.innerHTML = `<strong>QUASE LÁ</strong><span>Responda às ${lesson.quiz.length} perguntas para liberar uma correção completa.</span>`; return; } if (correct === lesson.quiz.length) { quizPassed = true; completeButton.disabled = false; quizResult.className = 'quiz-result is-success'; quizResult.innerHTML = `<strong>DOMÍNIO CONFIRMADO · ${correct}/${lesson.quiz.length}</strong><span>Você acertou toda a avaliação; o botão de conclusão foi liberado.</span>`; return; } quizPassed = false; completeButton.disabled = true; quizResult.className = 'quiz-result is-review'; quizResult.innerHTML = `<strong>REVISÃO NECESSÁRIA · ${correct}/${lesson.quiz.length}</strong><span>Revise os pontos sinalizados e tente novamente.</span>`; });
// The local review mode lets the course owner inspect the draft without
// changing accounts or purchase records. It is never enabled on the live site.

if (localPreview) {
  document.documentElement.classList.remove('access-pending');
  completionMessage.textContent = 'Modo de prévia: o progresso não será salvo.';
  document.querySelectorAll('a[href="/loja"]').forEach((link) => {
    link.href = '../previa.html';
    link.textContent = '← Voltar à prévia';
  });
} else {
  connectProgress();
}

}
loadCourse().catch((error) => {
  const app = document.querySelector('#app');
  app.textContent = '';
  const message = document.createElement('p');
  message.textContent = error.message || 'Não foi possível carregar as aulas.';
  const link = document.createElement('a');
  link.href = '/loja'; link.textContent = 'Voltar à área do aluno';
  app.append(message, link);
  document.documentElement.classList.remove('access-pending');
});
