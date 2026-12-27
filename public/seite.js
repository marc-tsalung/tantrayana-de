/* tantrayana.de – Menü auf dem Handy: schließt mit Esc und sobald der Fokus es verlässt,
   damit es keine fokussierten Links verdeckt. Ohne JavaScript bleibt das Menü bedienbar. */
{
  const menue = document.querySelector('.menue');
  if (menue) {
    menue.addEventListener('focusout', e => {
      if (e.relatedTarget && !menue.contains(e.relatedTarget)) menue.open = false;
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menue.open) {
        menue.open = false;
        menue.querySelector('summary').focus();
      }
    });
  }
}
