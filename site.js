const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const compact = window.matchMedia('(max-width: 58rem)');

function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  navigation.hidden = compact.matches && !open;
}

function updateNavigation() {
  toggle.hidden = !compact.matches;
  showMenu(false);
}

toggle.addEventListener('click', () => showMenu(navigation.hidden));
navigation.addEventListener('click', (event) => {
  if (compact.matches && event.target.closest('a')) showMenu(false);
});
document.querySelector('.header').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    showMenu(false);
    toggle.focus();
  }
});
compact.addEventListener('change', updateNavigation);
updateNavigation();

function openLinkedGuide() {
  const guide = document.getElementById(window.location.hash.slice(1));
  if (guide instanceof HTMLDetailsElement) guide.open = true;
}

document.querySelectorAll('[data-guide]').forEach((link) => {
  link.addEventListener('click', () => {
    const guide = document.getElementById(link.hash.slice(1));
    guide.open = true;
    guide.querySelector('summary').focus({ preventScroll: true });
  });
});
window.addEventListener('hashchange', openLinkedGuide);
openLinkedGuide();

const interest = document.querySelector('#interest');
document.querySelectorAll('[data-interest]').forEach((link) => {
  link.addEventListener('click', () => {
    interest.value = link.dataset.interest;
  });
});

const practice = document.querySelector('#practice');
const quiz = practice.querySelector('#quiz-activity');
const textDemo = practice.querySelector('#text-activity');
const activityButtons = [...practice.querySelectorAll('[data-activity]')];

activityButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activityButtons.forEach((choice) => {
      choice.setAttribute('aria-pressed', String(choice === button));
    });
    quiz.hidden = button.dataset.activity !== 'quiz';
    textDemo.hidden = button.dataset.activity !== 'text';
  });
});

const scenarios = [
  {
    message: 'Your package is on hold. Pay $1.99 now to release it.',
    answer: 'check',
    tip: 'Open the carrier’s official website yourself and look up the tracking number from your order.'
  },
  {
    message: 'Carmen: Thanks for dinner! Let’s get together again soon.',
    answer: 'trust',
    tip: 'If you recognize Carmen and the conversation, there is no urgent demand, link, or request for private information.'
  },
  {
    message: 'Bank security: Reply with the six-digit code we just sent you to stop a transfer.',
    answer: 'check',
    tip: 'Keep the code private. If you’re concerned, call the number on the back of your bank card.'
  }
];

const quizStep = quiz.querySelector('#quiz-step');
const quizProgress = quiz.querySelector('#quiz-progress');
const quizQuestion = quiz.querySelector('#quiz-question');
const quizMessage = quiz.querySelector('#quiz-message');
const quizFeedback = quiz.querySelector('#quiz-feedback');
const nextMessage = quiz.querySelector('#quiz-next');
const answerButtons = [...quiz.querySelectorAll('[data-answer]')];
let scenarioIndex = 0;

function showScenario() {
  quizStep.textContent = `Message ${scenarioIndex + 1} of ${scenarios.length}`;
  quizProgress.value = scenarioIndex;
  quizMessage.textContent = scenarios[scenarioIndex].message;
  quizFeedback.textContent = '';
  answerButtons.forEach((button) => button.removeAttribute('aria-disabled'));
}

answerButtons.forEach((button) => {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;

    const scenario = scenarios[scenarioIndex];
    const correct = button.dataset.answer === scenario.answer;
    quizFeedback.textContent = `${correct ? 'Good call.' : 'Here’s what to look for.'} ${scenario.tip}`;
    quizProgress.value = scenarioIndex + 1;
    answerButtons.forEach((choice) => choice.setAttribute('aria-disabled', 'true'));
    nextMessage.textContent = scenarioIndex === scenarios.length - 1 ? 'Start over' : 'Next message';
    nextMessage.hidden = false;
  });
});

nextMessage.addEventListener('click', () => {
  scenarioIndex = (scenarioIndex + 1) % scenarios.length;
  showScenario();
  quizQuestion.focus({ preventScroll: true });
  nextMessage.hidden = true;
});

const sizeSlider = textDemo.querySelector('#sample-size');
const sizeLabel = textDemo.querySelector('#size-value');

function updateSampleSize() {
  sizeLabel.value = `${sizeSlider.value}%`;
  sizeSlider.setAttribute('aria-valuetext', `${sizeSlider.value} percent`);
  textDemo.style.setProperty('--sample-size', `${sizeSlider.value / 100}rem`);
}

sizeSlider.addEventListener('input', updateSampleSize);
updateSampleSize();
showScenario();
practice.hidden = false;

const pointerMotion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const pointerSurfaces = document.querySelectorAll('.hero, .practice-motion, .topic');

pointerSurfaces.forEach((surface) => {
  const tilt = surface.classList.contains('practice-motion');
  function resetMotion() {
    ['--glow-x', '--glow-y', '--tilt-x', '--tilt-y'].forEach((property) => surface.style.removeProperty(property));
  }

  surface.addEventListener('pointermove', (event) => {
    if (!pointerMotion.matches || event.pointerType !== 'mouse') return;

    const bounds = surface.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    surface.style.setProperty('--glow-x', `${x * 100}%`);
    surface.style.setProperty('--glow-y', `${y * 100}%`);
    if (tilt) {
      surface.style.setProperty('--tilt-x', `${(0.5 - y) * 12}deg`);
      surface.style.setProperty('--tilt-y', `${(x - 0.5) * 12}deg`);
    }
  });

  surface.addEventListener('pointerleave', resetMotion);
  pointerMotion.addEventListener('change', resetMotion);
});

quiz.addEventListener('animationend', () => quiz.classList.remove('practice-pulse'));
nextMessage.addEventListener('click', () => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    quiz.classList.add('practice-pulse');
  }
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('motion-entered');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.program, .about').forEach((section) => observer.observe(section));
}

const familyDialog = document.querySelector('#family-dialog');
const familyTitle = familyDialog.querySelector('#family-title');
const familyText = familyDialog.querySelector('#family-text');
const familyCall = familyDialog.querySelector('#family-call');
const chatReply = familyText.querySelector('#chat-reply');
const replyChoices = familyText.querySelector('.family-choices');
const restartText = familyText.querySelector('#restart-text');
const callDisplay = familyCall.querySelector('.call-preview');
const callStatus = familyCall.querySelector('#call-status');
const callAction = familyCall.querySelector('#call-action');

function resetTextDemo() {
  chatReply.replaceChildren();
  replyChoices.hidden = false;
  restartText.hidden = true;
}

function setCallState(state) {
  const states = {
    ready: ['Select Call Alex to start a practice video call.', 'Call Alex'],
    connected: ['Alex answered. Say hello! Select End call when you’re ready.', 'End call'],
    ended: ['Call ended. You can practice again any time.', 'Call again']
  };
  callDisplay.dataset.callState = state;
  [callStatus.textContent, callAction.textContent] = states[state];
}

if (typeof familyDialog.showModal === 'function') {
  document.querySelectorAll('.family-launchers').forEach((launchers) => {
    launchers.hidden = false;
  });

  document.querySelectorAll('[data-family-demo]').forEach((launcher) => {
    launcher.addEventListener('click', () => {
      const texting = launcher.dataset.familyDemo === 'text';
      familyTitle.textContent = texting ? 'Text your grandchild' : 'Video call your grandchild';
      familyText.hidden = !texting;
      familyCall.hidden = texting;
      resetTextDemo();
      setCallState('ready');
      familyDialog.showModal();
    });
  });
}

replyChoices.querySelectorAll('[data-reply]').forEach((button) => {
  button.addEventListener('click', () => {
    const outgoing = document.createElement('p');
    outgoing.className = 'chat-bubble chat-outgoing';
    outgoing.textContent = 'You: ' + button.dataset.reply;
    const incoming = document.createElement('p');
    incoming.className = 'chat-bubble';
    incoming.textContent = 'Alex: I’ll send one after school. Love you!';
    chatReply.append(outgoing, incoming);
    restartText.hidden = false;
    restartText.focus();
    replyChoices.hidden = true;
  });
});

restartText.addEventListener('click', () => {
  replyChoices.hidden = false;
  replyChoices.querySelector('button').focus();
  resetTextDemo();
});

callAction.addEventListener('click', () => {
  setCallState(callDisplay.dataset.callState === 'connected' ? 'ended' : 'connected');
});
