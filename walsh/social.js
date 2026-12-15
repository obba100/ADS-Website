(function(){
 const cfg=window.WALSH_CONFIG||{},examplePosts=window.WALSH_EXAMPLE_POSTS||[];
 const grid=document.querySelector('#social-grid'), filterBar=document.querySelector('#feed-filters'), info=document.querySelector('#feed-status'), reviewGrid=document.querySelector('#review-grid'), summary=document.querySelector('#review-summary');
 const dlg=document.querySelector('#social-dialog'); let active="all", posts=examplePosts, lastTrigger=null, galleryIndex=0;
 const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
 const safeUrl=u=>{if(typeof u!=="string"||!u)return null;try{const p=new URL(u,location.href);return ['http:','https:','file:'].includes(p.protocol)?u:null}catch{return null}};
 function icon(p){const a=el('span','platform-icon '+p,p==='facebook'?'f':'');a.setAttribute('aria-hidden','true');return a}
 function platformLabel(p){return p==='facebook'?'Facebook':'Instagram'}
 function platforms(post){return (post.platforms||[]).filter(p=>['facebook','instagram'].includes(p))}
 function normalize(raw){return raw.filter(p=>p&&typeof p.id==='string'&&typeof p.title==='string'&&Array.isArray(p.media)&&p.media.some(m=>safeUrl(m?.src))).map(p=>({...p,media:p.media.filter(m=>safeUrl(m?.src)),platforms:platforms(p),example:false})).reduce((acc,p)=>{const match=acc.find(x=>x.id===p.id);if(match)match.platforms=[...new Set([...match.platforms,...p.platforms])];else acc.push(p);return acc},[])}
 function updateActive(){if(!filterBar)return;filterBar.querySelectorAll('button').forEach(b=>{const isActive=b.dataset.platform===active;b.classList.toggle('selected',isActive);b.setAttribute('aria-pressed',String(isActive))})}
 function makePost(p){
  const card=el('article','social-card'), thumb=el('button','social-image');thumb.type='button';thumb.setAttribute('aria-label','Open '+p.title);
  const media=p.media[p.cover||0]||p.media[0],img=el('img');img.src=media.src;img.alt=media.alt||p.title;img.loading='lazy';thumb.append(img);
  const kind=el('span','post-kind',p.kind||'Project update');thumb.append(kind);
  if(p.video){const play=el('span','reel-play');play.setAttribute('aria-hidden','true');thumb.append(play)}
  else if(p.media.length>1){const multi=el('span','media-count',p.media.length+' photos');thumb.append(multi)}
  const body=el('div','social-card-body'), metadata=el('div','post-meta'), faces=el('span','platform-pair');platforms(p).forEach(x=>faces.append(icon(x)));
  metadata.append(faces,el('span','',platforms(p).map(platformLabel).join(' + ')));
  body.append(metadata,el('h3','',p.title),el('p','',p.caption||''));const link=el('button','post-open',p.video?(p.example?'Watch example reel':'Watch video'):p.media.length>1?'View photos':'See post');link.type='button';
  thumb.addEventListener('click',()=>openPost(p,thumb));link.addEventListener('click',()=>openPost(p,link));body.append(link);card.append(thumb,body);return card
 }
 function render(){if(!grid)return;grid.replaceChildren();const filtered=posts.filter(p=>active==='all'||platforms(p).includes(active));if(filtered.length){const lead=el('div','social-lead');lead.append(makePost(filtered[0]));grid.append(lead);if(filtered.length>1){const list=el('div','social-list');for(const p of filtered.slice(1))list.append(makePost(p));grid.append(list)}}elsegrid.append(el('p','empty-feed','No posts to show for this selection yet.'));const hasExample=posts.some(p=>p.example);if(info)info.textContent=hasExample?'Live updates will replace these example posts when the business accounts are connected.':'Latest updates from Walsh & Company.';const demoLabel=document.querySelector('#feed-example-label');if(demoLabel)demoLabel.hidden=!hasExample;updateActive()}
 function openPost(p,trigger){
  if(!dlg)return;lastTrigger=trigger;galleryIndex=0;const title=dlg.querySelector('#social-dialog-title'), desc=dlg.querySelector('#social-dialog-caption'), mediaArea=dlg.querySelector('#social-dialog-media'), meta=dlg.querySelector('#social-dialog-platforms'), note=dlg.querySelector('#social-dialog-note'), external=dlg.querySelector('#social-dialog-link');
  title.textContent=p.title;desc.textContent=p.caption||'';meta.replaceChildren();platforms(p).forEach(x=>meta.append(icon(x),el('span','',platformLabel(x))));
  note.textContent=p.example?'Illustrative preview only — not an actual published social post.':'Posted by Walsh & Company.';
  external.hidden=!safeUrl(p.permalink);if(!external.hidden)external.href=p.permalink;
  const draw=()=>{
   mediaArea.replaceChildren();
   if(p.video&&safeUrl(p.video)){const v=el('video','post-video');v.controls=true;v.playsInline=true;v.preload='metadata';v.poster=p.media[0].src;v.src=p.video;v.setAttribute('aria-label',p.title);mediaArea.append(v);return}
   const m=p.media[galleryIndex], frame=el('div','post-dialog-frame'), img=el('img');img.src=m.src;img.alt=m.alt||p.title;frame.append(img);if(m.label)frame.append(el('span','photo-tag',m.label));mediaArea.append(frame);
   if(p.media.length>1){const controls=el('div','post-gallery-controls'), prev=el('button','mini-btn','Previous photo'), next=el('button','mini-btn','Next photo');prev.type=next.type='button';prev.disabled=galleryIndex===0;next.disabled=galleryIndex===p.media.length-1;prev.addEventListener('click',()=>{galleryIndex--;draw()});next.addEventListener('click',()=>{galleryIndex++;draw()});controls.append(prev,el('span','',String(galleryIndex+1)+' of '+p.media.length),next);mediaArea.append(controls)}
  };draw();dlg.showModal();dlg.querySelector('[data-social-close]').focus();
 }
 dlg?.querySelector('[data-social-close]')?.addEventListener('click',()=>dlg.close());dlg?.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});dlg?.addEventListener('close',()=>{dlg.querySelector('video')?.pause();lastTrigger?.focus()});
 filterBar?.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{active=b.dataset.platform;render()}));
 document.querySelectorAll('[data-platform-profile]').forEach(b=>{b.addEventListener('click',e=>{e.preventDefault();const platform=b.dataset.platformProfile,profileNotice=document.querySelector(platform==='google'?'#review-profile-notice':'#profile-notice'),url=platform==='instagram'?cfg.instagramProfileUrl:platform==='facebook'?cfg.facebookPageUrl:cfg.googleProfileUrl;if(safeUrl(url)){window.open(url,'_blank','noopener,noreferrer');return;}if(profileNotice){profileNotice.textContent=platformLabel(platform)+' profile will open here once the business account is connected.';if(platform==='google')profileNotice.textContent='The verified Google Business Profile will open here once connected.';profileNotice.hidden=false;profileNotice.scrollIntoView({block:'nearest',behavior:'smooth'});}else{location.href=(document.querySelector('a.brand')?.getAttribute('href')||'index.html')+(platform==='google'?'#reviews':'#latest');}})});
 function renderReviews(payload){
  if(!reviewGrid||!payload||!Array.isArray(payload.reviews))return;const reviews=payload.reviews.filter(r=>r&&typeof r.comment==='string').slice(0,3);
  if(!reviews.length){reviewGrid.replaceChildren(el('p','empty-feed','There are no Google reviews to display yet.'));document.querySelector('#review-example-note').hidden=true;return;}reviewGrid.replaceChildren();document.querySelector('#review-example-note').hidden=true;for(const r of reviews){
   const item=el('article','review-card');const value=Math.max(0,Math.min(5,Number(r.rating)||0));const stars=el('span','review-stars','★'.repeat(value)+'☆'.repeat(5-value));stars.setAttribute('aria-label',value+' out of 5 stars');
   item.append(stars,el('p','review-comment',r.comment),el('strong','review-name',r.author||'Google reviewer'),el('span','review-source','Google review'));reviewGrid.append(item)}
  const avg=Number(payload.averageRating),count=Number(payload.totalCount);if(Number.isFinite(avg)&&count>=0&&summary){summary.textContent=avg.toFixed(1)+' / 5 · '+count+' Google reviews'}
 }
 render();
 if(grid&&safeUrl(cfg.feedEndpoint)){posts=[];grid.replaceChildren(el('p','empty-feed','Loading project updates…'));if(info)info.textContent='';const demoLabel=document.querySelector('#feed-example-label');if(demoLabel)demoLabel.hidden=true;fetch(cfg.feedEndpoint,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Feed unavailable');return r.json()}).then(data=>{const incoming=Array.isArray(data)?data:data.posts;if(!Array.isArray(incoming))throw Error('Invalid feed');posts=normalize(incoming);render()}).catch(()=>{posts=[];render();if(info)info.textContent='Latest updates are temporarily unavailable.'})}
 if(reviewGrid&&safeUrl(cfg.reviewsEndpoint)){summary.textContent='Loading reviews';reviewGrid.replaceChildren(el('p','review-empty','Loading customer reviews…'));fetch(cfg.reviewsEndpoint,{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject()).then(payload=>{if(!payload||!Array.isArray(payload.reviews))throw Error('Invalid reviews');renderReviews(payload);if(!payload.reviews.length)summary.textContent='No reviews yet'}).catch(()=>{summary.textContent='Temporarily unavailable';reviewGrid.replaceChildren(el('p','review-empty','Reviews could not be loaded. You can visit the Google profile directly.'))})}
})();
