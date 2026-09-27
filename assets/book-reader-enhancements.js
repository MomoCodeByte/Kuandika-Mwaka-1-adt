/* Multi-panel figures already speak their full A/B descriptions through the
 * hidden image-description nodes. Remove the immediately repeated visible
 * (a)/(b) label from the audio queue while leaving it visible on the page. */
(()=>{document.addEventListener("DOMContentLoaded",()=>{const e=()=>{document.querySelectorAll(".image-audio-description[data-id]").forEach(t=>{let o=t.nextElementSibling;for(;o&&!o.hasAttribute("data-id");)o=o.querySelector("[data-id]")||o.nextElementSibling;o&&/^\s*\([a-z]\)\s+/i.test(o.textContent||"")&&o.removeAttribute("data-id")})};e(),new MutationObserver(e).observe(document.getElementById("content")||document.body,{subtree:!0,childList:!0})})})();

/* In the read-aloud order, introduce each illustration with its printed
 * caption, then play the hidden detailed image description. The visible page
 * layout is unchanged. Multi-panel descriptions retain their A-then-B order. */
(()=>{document.addEventListener("DOMContentLoaded",()=>{const e=()=>{const t=Array.from(document.querySelectorAll("#content [data-id]")),o=new Map;t.forEach((n,a)=>{if(!n.classList.contains("image-audio-description")||n.dataset.captionFirstOrdered)return;let r=null;for(let i=a+1;i<Math.min(t.length,a+24);i++){const s=(t[i].textContent||"").trim();if(/^Kielelezo\s+namba\s+\d+(?:\s*\([^)]+\))?/i.test(s)){r=t[i];break}if(t[i].classList.contains("image-audio-description")&&i>a+8)break}r&&(o.has(r)||o.set(r,[]),o.get(r).push(n))}),o.forEach((n,a)=>{let r=a;n.forEach(i=>{r.after(i),i.dataset.captionFirstOrdered="true",r=i})})};e(),new MutationObserver(e).observe(document.getElementById("content")||document.body,{subtree:!0,childList:!0})})})();

/* Keep only the figure-caption prefix bold after language resources replace
 * data-id element contents. The observer is idempotent and does not alter
 * narrative references to figures. */
(()=>{const e=/^(Kielelezo\s+namba\s+\d+(?:\s*\([^)]+\))?\s*:)/i,t=n=>{if(!(n instanceof Element)||n.querySelector(":scope > strong[data-figure-caption-prefix='true']"))return;const r=n.textContent||"",o=r.match(e);if(!o)return;const i=document.createElement("strong");i.dataset.figureCaptionPrefix="true",i.textContent=o[1],n.replaceChildren(i,document.createTextNode(r.slice(o[1].length)))};document.addEventListener("DOMContentLoaded",()=>{const n=document.getElementById("content")||document.body,a=()=>n.querySelectorAll("[data-id]").forEach(t);a(),new MutationObserver(a).observe(n,{subtree:!0,childList:!0,characterData:!0})})})();

/* ADT synchronized audio shadow v1 */
(()=>{
  const activeClass='adt-audio-reading-shadow';
  let active=null;
  const clear=()=>{ if(active){ active.classList.remove(activeClass); active=null; } };
  const idFromMedia=(media)=>{
    const source=media.currentSrc||media.src||media.querySelector?.('source')?.src||'';
    const match=decodeURIComponent(source).match(/(pg\d{3}_s\d{3}_n\d{4})\.mp3(?:$|[?#])/i);
    return match?.[1]||media.dataset?.audioId||media.getAttribute?.('data-audio-id')||'';
  };
  const activate=(media)=>{
    const id=idFromMedia(media); if(!id) return;
    const el=document.querySelector(`[data-id="${CSS.escape(id)}"]`); if(!el) return;
    if(active!==el) clear(); active=el; el.classList.add(activeClass);
    el.scrollIntoView?.({behavior:'smooth',block:'nearest'});
  };
  document.addEventListener('playing',e=>activate(e.target),true);
  document.addEventListener('pause',e=>clear(),true);
  document.addEventListener('ended',e=>clear(),true);
  document.addEventListener('emptied',e=>clear(),true);
  const style=document.createElement('style');
  style.id='adt-audio-reading-shadow-style';
  style.textContent=`[data-id].${activeClass}{background:rgba(14,165,233,.18)!important;box-shadow:0 0 0 .14em rgba(14,165,233,.20),0 .12em .32em rgba(14,165,233,.25)!important;border-radius:.18em;transition:background .15s ease,box-shadow .15s ease;}`;
  (document.head||document.documentElement).appendChild(style);
})();
/* ADT synchronized audio shadow playback hook v1 */
(()=>{
  const cls='adt-audio-reading-shadow'; let active=null;
  const clear=()=>{if(active){active.classList.remove(cls);active=null;}};
  const getId=m=>{const s=m.currentSrc||m.src||''; const hit=decodeURIComponent(s).match(/(pg\d{3}_s\d{3}_n\d{4})\.mp3(?:$|[?#])/i); return hit?.[1]||'';};
  const show=m=>{const id=getId(m); if(!id)return; const el=document.querySelector(`[data-id="${CSS.escape(id)}"]`); if(!el)return; if(active!==el)clear(); active=el; el.classList.add(cls); el.scrollIntoView?.({behavior:'smooth',block:'nearest'});};
  const proto=HTMLMediaElement.prototype; const play=proto.play; const pause=proto.pause;
  proto.play=function(...args){show(this); return play.apply(this,args);};
  proto.pause=function(...args){if(active&&this.currentSrc.includes(active.dataset.id||active.getAttribute('data-id')||'__none__'))clear(); return pause.apply(this,args);};
  document.addEventListener('ended',clear,true);
})();