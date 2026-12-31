const slides = document.querySelectorAll('section');
function select() {
  const index = Number(location.hash.slice(1) || 1);
  slides.forEach((slide, i) => slide.hidden = i + 1 !== index);
  document.querySelector('progress').value = index;
}
window.onhashchange = select;
select();
