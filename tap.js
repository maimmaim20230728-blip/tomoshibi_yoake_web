

const Tap = (() => {
  const MOVE_LIMIT = 36;


  let ghost = null, downFocus = null;
  function isGhost(e){
    if(!ghost) return false;
    if(Date.now() > ghost.until){ ghost = null; return false; }
    return Math.hypot((e.clientX || 0) - ghost.x, (e.clientY || 0) - ghost.y) <= MOVE_LIMIT;
  }
  if(typeof document !== 'undefined' && document.addEventListener){
    document.addEventListener('pointerdown', () => { downFocus = document.activeElement; }, true);
    ['mousedown', 'mouseup', 'click'].forEach(type => document.addEventListener(type, e => {
      if(!isGhost(e)) return;
      e.preventDefault();
      e.stopPropagation();
      if(type === 'mousedown'){
        const a = document.activeElement;
        if(a && a === downFocus && a !== e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)){ try{ a.blur(); }catch(_){} }
      }
      if(type === 'click') ghost = null;
    }, true));
  }
  function bind(el, fn, opts){
    if(!el) return;
    const o = opts || {};
    el.style.touchAction = o.game ? 'none' : 'manipulation';
    let sx = 0, sy = 0, pid = null, lastFire = 0;
    function fire(e){
      lastFire = Date.now();
      el.classList.remove('pressing');
      fn(e);
      if(window.Sound && !o.silent) window.Sound.tap();
    }
    el.addEventListener('pointerdown', e => {
      if(!e.isPrimary) return;
      pid = e.pointerId; sx = e.clientX; sy = e.clientY;
      el.classList.add('pressing');
      if(!o.silent && window.Sound) window.Sound.press();
    });
    el.addEventListener('pointerup', e => {
      if(e.pointerId !== pid) return;
      pid = null;
      el.classList.remove('pressing');
      if(Math.hypot(e.clientX - sx, e.clientY - sy) <= MOVE_LIMIT){
        const g = ghost = { x:e.clientX, y:e.clientY, until:Date.now() + 700 }; 
        try{ fire(e); }
        finally{


          const now = Date.now();
          lastFire = now;
          if(ghost === g) g.until = now + 700;
        }
      }
    });
    el.addEventListener('pointercancel', () => { pid = null; el.classList.remove('pressing'); });
    el.addEventListener('click', e => {
      if(Date.now() - lastFire < 700) return; 
      fire(e);
    });
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  return { bind };
})();
window.Tap = Tap;
