for(const el of document.querySelectorAll('[data-provider]'))el.textContent=globalThis.WM_PROVIDER
if(globalThis.WM_PROVIDER.startsWith('Anthropic'))for(const el of document.querySelectorAll('[data-google]'))el.remove()
