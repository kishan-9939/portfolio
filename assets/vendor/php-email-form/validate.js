/**
 * Contact Form Handler (supports Web3Forms JSON API for GitHub Pages)
 */
(function () {
  "use strict";

  let forms = document.querySelectorAll('.php-email-form');

  forms.forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      let thisForm = this;
      let action = thisForm.getAttribute('action');
      let submitBtn = thisForm.querySelector('button[type="submit"]');
      let loadingEl = thisForm.querySelector('.loading');
      let errorEl = thisForm.querySelector('.error-message');
      let sentEl = thisForm.querySelector('.sent-message');

      if (!action) {
        displayError(thisForm, 'The form action property is not set!');
        return;
      }

      let accessKeyInput = thisForm.querySelector('input[name="access_key"]');
      if (accessKeyInput && (!accessKeyInput.value || accessKeyInput.value === 'YOUR_WEB3FORMS_ACCESS_KEY')) {
        displayError(thisForm, 'Contact form setup incomplete: please add your free Web3Forms access_key in index.html (get one at web3forms.com).');
        return;
      }

      loadingEl.classList.add('d-block');
      errorEl.classList.remove('d-block');
      sentEl.classList.remove('d-block');
      if (submitBtn) submitBtn.disabled = true;

      let formData = new FormData(thisForm);

      fetch(action, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      })
        .then(async (response) => {
          const contentType = response.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const json = await response.json();
            if (response.ok && json.success) {
              return 'OK';
            }
            throw new Error(json.message || 'Unable to send message. Please try again.');
          }
          const text = await response.text();
          if (response.ok && text.trim() === 'OK') {
            return 'OK';
          }
          throw new Error(text || `${response.status} ${response.statusText}`);
        })
        .then(() => {
          loadingEl.classList.remove('d-block');
          sentEl.classList.add('d-block');
          thisForm.reset();
        })
        .catch((error) => {
          displayError(thisForm, error.message || 'Failed to send message. Please try again later.');
        })
        .finally(() => {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  });

  function displayError(thisForm, error) {
    thisForm.querySelector('.loading').classList.remove('d-block');
    thisForm.querySelector('.error-message').textContent = error;
    thisForm.querySelector('.error-message').classList.add('d-block');
  }
})();
