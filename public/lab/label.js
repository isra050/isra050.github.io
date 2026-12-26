(()=>{
if(document.querySelector('.gs-back'))return;
const back=document.createElement('a');
back.href='/#lab';back.className='gs-back';back.textContent='← Galicia Lab · Demo';
back.setAttribute('aria-label','Demo de Galicia Studio. Volver al Lab');
document.body.prepend(back);
})();