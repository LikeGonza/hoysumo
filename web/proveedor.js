for(const el of document.querySelectorAll('[data-provider]')){
 el.textContent=globalThis.WM_PROVIDER;
 if(globalThis.WM_PROVIDER.startsWith('Anthropic')){
  const n=el.nextSibling;
  n.textContent=n.textContent.replace(/En el servicio gratuito de Google[^.]+\.|On Google’s free service[^.]+\./g,'');
 }
}
