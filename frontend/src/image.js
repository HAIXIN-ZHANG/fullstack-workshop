// The post form can remove an image. The profile form only replaces it.
export function imagePicker(form) {
  const input = form.elements.file
  const preview = form.querySelector('.preview')
  const pick = form.querySelector('.pick')
  const remove = form.querySelector('.remove')
  const error = form.querySelector('[role=alert]')
  let selected

  function show(source) {
    if (preview.src.startsWith('blob:')) URL.revokeObjectURL(preview.src)
    preview.hidden = !source
    if (source) preview.src = source
    else preview.removeAttribute('src')
    if (remove) {
      remove.hidden = !source
      pick.querySelector('span').textContent = source ? 'Replace image' : 'Add image'
    }
  }

  function reset(source) {
    selected = undefined
    show(source)
  }

  pick.onclick = () => input.click()
  input.onchange = () => {
    const file = input.files[0]
    input.value = ''
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 1024 * 1024) {
      error.textContent = 'Choose a PNG, JPEG or WebP image up to 1 MB.'
      return
    }
    error.textContent = ''
    selected = file
    show(URL.createObjectURL(file))
  }

  if (remove) {
    remove.onclick = () => {
      selected = null
      show(null)
    }
  }

  // undefined is omitted from JSON (keep existing). null explicitly removes it.
  function read() {
    if (!selected) return selected
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(new Error('Could not read this image. Try another file.'))
      reader.readAsDataURL(selected)
    })
  }

  const dialog = form.closest('dialog')
  dialog.onclose = () => { if (!dialog.open) reset() }
  return { reset, read }
}
