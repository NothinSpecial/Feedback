// ─── EmailJS credentials ──────────────────────────────────────────────────────
// Replace these three values after completing EmailJS setup (see index.html for
// step-by-step instructions).
const EMAILJS_PUBLIC_KEY  = 'YOUR_PUBLIC_KEY';
const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';

// ─── Init ─────────────────────────────────────────────────────────────────────
emailjs.init(EMAILJS_PUBLIC_KEY);

// ─── Elements ─────────────────────────────────────────────────────────────────
const form         = document.getElementById('feedback-form');
const submitBtn    = document.getElementById('submit-btn');
const formStatus   = document.getElementById('form-status');
const thankYou     = document.getElementById('thank-you');
const recommendVal = document.getElementById('recommend-value');

// ─── Yes / No toggle ─────────────────────────────────────────────────────────
const recommendYes = document.getElementById('recommend-yes');
const recommendNo  = document.getElementById('recommend-no');

function setRecommend(btn) {
  recommendYes.classList.remove('active');
  recommendNo.classList.remove('active');
  btn.classList.add('active');
  recommendVal.value = btn.dataset.value;
  hideError('recommend-error');
}

recommendYes.addEventListener('click', () => setRecommend(recommendYes));
recommendNo.addEventListener('click',  () => setRecommend(recommendNo));

// ─── Star rating hover fix ────────────────────────────────────────────────────
// CSS handles most of the visual logic, but we need to clear hover state on
// mobile (no hover events), and also update aria feedback.
document.querySelectorAll('.star-group input[type="radio"]').forEach(input => {
  input.addEventListener('change', () => {
    const errorId = input.name === 'overall_rating' ? 'overall-error' : 'quality-error';
    hideError(errorId);
  });
});

// ─── Validation helpers ───────────────────────────────────────────────────────
function showError(id) {
  document.getElementById(id).classList.add('visible');
}

function hideError(id) {
  document.getElementById(id).classList.remove('visible');
}

function getRadioValue(name) {
  const checked = document.querySelector(`input[name="${name}"]:checked`);
  return checked ? checked.value : null;
}

function validate() {
  let ok = true;

  const overall = getRadioValue('overall_rating');
  if (!overall) { showError('overall-error'); ok = false; } else { hideError('overall-error'); }

  const quality = getRadioValue('quality_rating');
  if (!quality) { showError('quality-error'); ok = false; } else { hideError('quality-error'); }

  if (!recommendVal.value) { showError('recommend-error'); ok = false; } else { hideError('recommend-error'); }

  return ok;
}

// ─── Form submission ──────────────────────────────────────────────────────────
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!validate()) return;

  const name     = document.getElementById('customer-name').value.trim();
  const email    = document.getElementById('customer-email').value.trim();
  const overall  = getRadioValue('overall_rating');
  const quality  = getRadioValue('quality_rating');
  const comments = document.getElementById('comments').value.trim();

  const templateParams = {
    from_name:      name  || 'Anonymous',
    from_email:     email || 'Not provided',
    overall_rating: `${overall} / 5 stars`,
    quality_rating: `${quality} / 5 stars`,
    recommend:      recommendVal.value,
    comments:       comments || '—',
    submitted_at:   new Date().toLocaleString(),
  };

  submitBtn.disabled   = true;
  submitBtn.textContent = 'Sending…';
  formStatus.hidden    = true;
  formStatus.className = 'form-status';

  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
    form.hidden    = true;
    thankYou.hidden = false;
  } catch (err) {
    formStatus.textContent = 'Something went wrong — please try again in a moment.';
    formStatus.classList.add('error');
    formStatus.hidden = false;
    submitBtn.disabled    = false;
    submitBtn.textContent = 'Send Feedback';
  }
});
