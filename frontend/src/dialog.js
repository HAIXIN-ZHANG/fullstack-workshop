// Shared browser behavior only. Each form owns its submit handler.
for (const dialog of document.querySelectorAll('dialog')) {
  for (const button of dialog.querySelectorAll('[data-close]')) {
    button.onclick = () => dialog.close()
  }
  dialog.oncancel = event => {
    if (dialog.querySelector('form').inert) event.preventDefault()
  }
}

export function openDialog(form) {
  form.reset()
  form.querySelector('[role=alert]').textContent = ''
  form.closest('dialog').showModal()
}

export function showError(form, error) {
  form.inert = false
  form.querySelector('[role=alert]').textContent = error.message
  form.elements[error.field]?.focus()
}

export function setSaving(form, saving) {
  form.inert = saving
  const submit = form.querySelector('[type=submit]')
  if (saving) {
    form.querySelector('[role=alert]').textContent = ''
    submit.dataset.label = submit.textContent
    submit.textContent = 'Saving…'
  } else {
    submit.textContent = submit.dataset.label
  }
}
