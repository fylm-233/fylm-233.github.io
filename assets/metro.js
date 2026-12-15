(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var routes = ['home','works','work','activity','about'];
var mobile = window.matchMedia('(max-width: 760px)');
var space = 'https://space.bilibili.com/11897608';
var bundled = window.BILI_DATA;
var data, source = '', current = null, returnFocus = '', request = 0;
var scrolls = Object.create(null);
var videoNodes = [];
var userSelected = '';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var handsetHub = document.querySelector('.hub');
  var hubPanels = Array.prototype.slice.call(handsetHub.querySelectorAll('.pane'));
  var hubButtons = Array.prototype.slice.call(document.querySelectorAll('.hub-picker button'));
  var activeHub = 0, hubRaf = 0, pendingHub = -1, programHubFrame = 0;
  var settleEase = 'cubic-bezier(.22,.48,.46,1)';
  var inFlight = [], desktopEntrance = null;
  var order = {home:0,works:1,activity:2,about:3};
  function stopIndicators(){
    Array.prototype.forEach.call(document.querySelectorAll('.metro-indicator'),function(el){
      if(typeof el.getAnimations==='function') el.getAnimations().forEach(function(a){a.cancel();});
    });
  }
  function cancelMotion() {
    var pending = inFlight.slice(); inFlight.length = 0;
    pending.forEach(function(a){ a.cancel(); });
  }
  function indicatorFor(container, vertical) {
    var marker=element('span','metro-indicator'), goal=null, running=null;
    marker.setAttribute('aria-hidden','true'); container.appendChild(marker);
    function tx(g){return 'translate('+g.x+'px,'+g.y+'px) scale('+g.w+','+g.h+')';}
    function sample(){
      var mr=marker.getBoundingClientRect(), cr=container.getBoundingClientRect();
      return {x:mr.left-cr.left,y:mr.top-cr.top,w:mr.width,h:mr.height};
    }
    return function(instant){
      var selected=container.querySelector('[aria-current]');
      if(!selected || !container.getClientRects().length)return;
      var label=selected.querySelector('.nav-text') || selected;
      var parent=container.getBoundingClientRect(), item=label.getBoundingClientRect();
      var v=vertical && !mobile.matches;
      var end=v ?
        {x:item.left-parent.left-9,y:item.top-parent.top,w:3,h:item.height,v:true} :
        {x:item.left-parent.left,y:item.bottom-parent.top+2,w:item.width,h:3,v:false};
      if(goal && tx(goal)===tx(end) && goal.v===v)return;
      var from=goal && sample(), sameAxis=goal && goal.v===v;
      if(running){running.cancel();running=null;}
      goal=end; marker.style.transform=tx(end);container.classList.add('indicator-ready');
      if(!from || !sameAxis || instant || reduced.matches || typeof marker.animate!=='function')return;
      var distance=Math.hypot(end.x-from.x,end.y-from.y);
      if(distance<1 && Math.abs(end.w-from.w)<1)return;
      running=marker.animate([
        {transform:tx(from)},
        {transform:tx(end)}
      ],{duration:Math.round(170+Math.min(90,distance*.30)),easing:settleEase});
      var active=running;
      active.onfinish=active.oncancel=function(){if(running===active)running=null;};
    };
  }
  var updateNavIndicator=indicatorFor(document.querySelector('.primary'),true);
  var updateHubIndicator=indicatorFor(document.querySelector('.hub-picker'),false);
  var resizeIndicatorFrame=0;
  window.addEventListener('resize',function(){
    if(resizeIndicatorFrame)return;
    resizeIndicatorFrame=window.requestAnimationFrame(function(){
      resizeIndicatorFrame=0;updateNavIndicator(true);updateHubIndicator(true);
    });
  });
  if(typeof ResizeObserver==='function'){
    var navResize=new ResizeObserver(function(){updateNavIndicator(true);updateHubIndicator(true);});
    Array.prototype.forEach.call(document.querySelectorAll('.nav-text'),function(label){navResize.observe(label);});
  }
  function nearestHub() {
    var pos=handsetHub.scrollLeft, best=Infinity, bestIndex=0;
    hubPanels.forEach(function(p,i) {
      var delta=Math.abs(p.offsetLeft-pos);
      if(delta<best){best=delta;bestIndex=i;}
    });
    return bestIndex;
  }
  function markHub(i) {
    activeHub=i;
    hubButtons.forEach(function(b,n){
      if(n===i)b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current');
    });
    updateHubIndicator();
  }
  function clearHubTarget(){
    pendingHub=-1;
    if(programHubFrame){window.cancelAnimationFrame(programHubFrame);programHubFrame=0;}
    handsetHub.classList.remove('hub-programmatic');
  }
  function highlightHub() {
    hubRaf=0;
    if(!mobile.matches || !current || current.section!=='home' || pendingHub!==-1)return;
    markHub(nearestHub());
  }
  function selectHub(i, immediate) {
    var from=handsetHub.scrollLeft;
    var left=Math.min(hubPanels[i].offsetLeft,handsetHub.scrollWidth-handsetHub.clientWidth),distance=left-from;
    clearHubTarget();
    if(immediate || reduced.matches || Math.abs(distance)<2){
      handsetHub.scrollLeft=left; return;
    }
    pendingHub=i;
    markHub(i);
    // Tap uses a single scroll curve with snapping suspended; gestures remain native.
    handsetHub.classList.add('hub-programmatic');
    var start=null, length=Math.round(220+Math.min(110,Math.abs(distance)*.15));
    function advance(now){
      if(start===null)start=now;
      var p=Math.min(1,(now-start)/length);
      handsetHub.scrollLeft=from+distance*(1-(1-p)*(1-p));
      if(p<1){programHubFrame=window.requestAnimationFrame(advance);return;}
      programHubFrame=0;clearHubTarget();highlightHub();
    }
    programHubFrame=window.requestAnimationFrame(advance);
  }
  handsetHub.addEventListener('scroll',function(){
    if(!hubRaf) hubRaf=window.requestAnimationFrame(highlightHub);
  },{passive:true});
  ['pointerdown','wheel','keydown'].forEach(function(type){
    handsetHub.addEventListener(type,clearHubTarget,{passive:true});
  });
  hubButtons.forEach(function(b,i){b.addEventListener('click',function(){selectHub(i,false);});});
  if(reduced.addEventListener) reduced.addEventListener('change',function(){if(reduced.matches){if(pendingHub!==-1)selectHub(pendingHub,true);cancelMotion();stopIndicators();}});
  else if(reduced.addListener) reduced.addListener(function(){if(reduced.matches){if(pendingHub!==-1)selectHub(pendingHub,true);cancelMotion();stopIndicators();}});
  function enterNode(node, tier, delay, direction, returning) {
    if(!node || typeof node.animate!=='function' || node.getClientRects().length===0) return;
    var phone=mobile.matches, title=tier==='title', hint=tier==='hint';
    // The edge is pinned by CSS. Rotate only around the vertical hinge.
    // Positive entry angles put the free edge farther into the screen.
    var degrees=returning ? (title?40:hint?22:46) : (title?51:hint?28:57);
    var angle=degrees*direction;
    var perspective=Math.round(Math.max(phone?680:850,node.offsetWidth*(returning?3.3:1.18)));
    function turn(deg){return 'perspective('+perspective+'px) rotateY('+deg+'deg)';}
    var frames=[
      {transform:turn(angle),opacity:title ? .76 : .61},
      {transform:turn(0),opacity:1}
    ];
    var a=node.animate(frames,{
      duration:(title?323:hint?245:288)-(phone?18:0)-(returning?26:0),
      delay:delay,fill:'backwards',easing:settleEase
    });
    inFlight.push(a);
    function remove(){var n=inFlight.indexOf(a);if(n>=0)inFlight.splice(n,1);}
    a.onfinish=remove;a.oncancel=remove;
  }

  function enterDesktopStage(stage) {
    if(!stage || typeof stage.animate!=='function')return;
    // One shared plane: the heading and all visible columns move together.
    // No mid-point keyframe or overshoot; settle in one continuous motion.
    var distance=Math.max(1150,Math.round(stage.offsetWidth*1.16));
    var lens='perspective('+distance+'px) ';
    var shift=Math.min(44,Math.round(stage.offsetWidth*.035));
    var origin='53% 33%';
    var a=stage.animate([
      {transform:lens+'translate3d('+shift+'px,18px,-205px) rotateY(-5deg)',transformOrigin:origin,opacity:.56},
      {transform:lens+'translate3d(0px,0px,0px) rotateY(0deg)',transformOrigin:origin,opacity:1}
    ],{duration:445,delay:0,easing:settleEase,fill:'backwards'});
    inFlight.push(a);desktopEntrance=a;
    function clear(){
      var n=inFlight.indexOf(a);if(n>=0)inFlight.splice(n,1);
      if(desktopEntrance===a)desktopEntrance=null;
    }
    a.onfinish=clear;a.oncancel=clear;
  }

  function choreography(prior,next,cause) {
    if(cause!=='nav' && cause!=='init')return;
    if(prior && prior.key===next.key && prior.section===next.section)return;
    cancelMotion();
    if(reduced.matches)return;
    if(!mobile.matches && cause==='init'){
      enterDesktopStage($(next.section));return;
    }
    var returning=Boolean(prior && (prior.section==='work' && next.section==='works' ||
      prior.route===next.route && prior.id && !next.id ||
      (order[next.route]||0)<(order[prior.route]||0)));
    if(prior && !mobile.matches && prior.section==='works' && next.section==='works'){
      enterNode($('desktop-preview'),'content',0,returning?-1:1,returning);
      return;
    }
    var root=$(next.section), dir=returning?-1:1;
    enterNode(root.querySelector('.eyebrow'),'hint',0,dir,returning);
    enterNode(root.querySelector('h1'),'title',18,dir,returning);
    if(next.section==='home') {
      enterNode($('profile-sign'),'hint',59,dir,returning);
      if(mobile.matches)enterNode(hubPanels[activeHub],'content',55,dir,returning);
      else hubPanels.forEach(function(p,i){enterNode(p,'content',54+i*22,dir,returning);});
    } else if(next.section==='work') enterNode($('work-detail'),'content',58,dir,returning);
    else if(next.section==='works') {
      videoNodes.slice(0,5).forEach(function(n,i){
        enterNode(n.a.parentElement,'content',42+i*15,dir,returning);
      });
      enterNode($('desktop-preview'),'content',66,dir,returning);
    } else if(next.section==='about') {
      Array.prototype.forEach.call(root.querySelectorAll('.about-layout > div'),function(el,i){
        enterNode(el,'content',52+i*24,dir,returning);
      });
    } else {
      Array.prototype.slice.call($('feed').children,0,5).forEach(function(el,i){
        enterNode(el,'content',42+i*15,dir,returning);
      });
    }
  }


try { if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'; } catch (_) {}
function element(tag, cls, content) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (content != null) e.textContent = String(content);
  return e;
}
function link(href, label, cls) {
  var e = element('a', cls, label); e.href = href; return e;
}
function wipe(container) {
  while (container.firstChild) container.removeChild(container.firstChild);
}
function array(obj) { return Array.isArray(obj) ? obj : []; }
function safe(value, group) {
  if (typeof value !== 'string') return '';
  try {
    var u = new URL(value);
    var h = u.hostname.toLowerCase();
    var allowed = group === 'image' ? (h === 'hdslb.com' || /\.hdslb\.com$/.test(h)) :
      (h === 'bilibili.com' || /\.bilibili\.com$/.test(h) || h === 'b23.tv');
    return (u.protocol === 'https:' && allowed && !u.username && !u.password && !u.port) ? u.href : '';
  } catch (_) { return ''; }
}
function videos() {
  return array(data && data.videos).filter(function (v) {
    return v && typeof v.title === 'string' && typeof v.bvid === 'string' && /^BV[0-9A-Za-z]+$/.test(v.bvid);
  }).slice(0,5);
}
function number(n) {
  return typeof n === 'number' && isFinite(n) ? n.toLocaleString('zh-CN') : '—';
}
function external(v) { return safe(v.url, 'link') || 'https://www.bilibili.com/video/' + v.bvid; }
function img(url) {
  var allowed = safe(url, 'image');
  if (!allowed) return null;
  var im = element('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
  im.setAttribute('referrerpolicy', 'no-referrer');
  im.addEventListener('error', function () { im.hidden = true; });
  im.src = allowed; return im;
}
function cover(v) {
  var b = element('div','cover');
  b.appendChild(element('span','cover-mark','FYLM / 视频投稿'));
  var im = img(v.cover);
  if (im) b.appendChild(im);
  return b;
}
function meta(v) {
  return [v.pubdate_text, v.duration, typeof v.play === 'number' ? '播放 '+number(v.play) : ''].filter(Boolean).join(' · ');
}
function stats(dest, pairs) {
  wipe(dest);
  pairs.forEach(function (pair) {
    var box = element('div','metric');
    box.appendChild(element('strong','',number(pair[1])));
    box.appendChild(element('small','',pair[0]));
    dest.appendChild(box);
  });
}
function renderData(payload, src) {
  var next = payload && typeof payload === 'object' && Array.isArray(payload.videos);
  if (!next) return false;
  data = payload; source = src;
  var list = videos(); var latest = list[0];
  var user = payload.user || {}; var stat = payload.stat || {};
  if (typeof user.sign === 'string' && user.sign.trim()) $('profile-sign').textContent = user.sign;
  if (data.ok !== false || user.fans != null || stat.play != null || stat.video_count != null) {
    stats($('home-stats'), [['关注者',user.fans],['投稿',stat.video_count],['播放',stat.play]]);
  } else { wipe($('home-stats')); }
  if (latest) {
    var a = link('#works/'+latest.bvid,'','cover-link');
    a.appendChild(cover(latest));
    a.appendChild(element('h2','',latest.title));
    a.appendChild(element('p','meta',meta(latest)));
    wipe($('feature')); $('feature').appendChild(a);
  } else {
    wipe($('feature'));
    $('feature').appendChild(link(space+'/video','暂无本地投稿，前往 B 站 ↗','action'));
  }
  wipe($('video-list')); videoNodes = [];
  list.forEach(function (v, i) {
    var li = element('li');
    var a = link('#works/'+v.bvid,'');
    a.appendChild(element('span','number',i<9 ? '0'+(i+1) : i+1));
    var body = element('span');
    body.appendChild(element('span','',v.title));
    var sub = element('span','meta',meta(v)); sub.style.display = 'block';
    body.appendChild(sub); a.appendChild(body); li.appendChild(a);
    $('video-list').appendChild(li);
    videoNodes.push({a:a, id:v.bvid});
  });
  $('works-empty').hidden = list.length > 0;
  var entries = array(payload.dynamics).filter(function(x){return x && typeof x.text === 'string';}).slice(0,16);
  wipe($('feed'));
  entries.forEach(function (entry) {
    var li = element('li'); var href = safe(entry.url, 'link');
    var row = href ? link(href,'','row-content') : element('div','row-content');
    row.appendChild(element('p','meta',[entry.kind,entry.time_text].filter(Boolean).join(' · ')));
    row.appendChild(element('p','',entry.text)); li.appendChild(row); $('feed').appendChild(li);
  });
  $('feed-empty').hidden = entries.length > 0;
  wipe($('teaser'));
  $('teaser').appendChild(entries.length ? link('#activity',entries[0].text) : element('p','no-data','暂无动态快照。'));
  wipe($('profile'));
  var profile = element('div','profile-line');
  profile.appendChild(element('span','meta',user.name ? user.name + ' / B 站 UID 11897608' : 'B 站 UID 11897608'));
  $('profile').appendChild(profile);
  var partition = array(payload.partitions).filter(function(p){return p && typeof p.name === 'string';});
  wipe($('partitions'));
  if (partition.length) {
    var txt = partition.map(function(p){return p.name+' '+number(p.count);}).join(' · ');
    $('partitions').appendChild(element('p','meta','投稿分区：'+txt));
  }
  showStatus();
  return true;
}
function showStatus(offline) {
  if (!data) { $('data-status').textContent = '暂无投稿快照，可前往 B 站查看。'; return; }
  if (data.ok === false && !videos().length) {
    $('data-status').textContent = '快照抓取失败，暂无可用投稿。';
    return;
  }
  var date = typeof data.generated_at === 'string' ? new Date(data.generated_at) : null;
  var valid = date && !isNaN(date.getTime());
  var old = valid && Date.now() - date.getTime() > 24 * 60 * 60 * 1000;
  var warning = Boolean(data.stale || old || data.ok === false);
  var time = valid ? date.toLocaleString('zh-CN',{hour12:false}) : '';
  var state = warning ? ' · 快照可能过期' : '';
  $('data-status').textContent = (source === 'bundled' ? '本地快照' : '站点快照') + (time?' · '+time:'') + state + (offline?' · 请求失败，保留现有数据':'');
}
function routeInfo() {
  var f = window.location.hash.slice(1);
  if (f === 'main') return current || {route:'home',section:'home',id:'',key:'home'};
  var m = /^(works|work)\/(BV[0-9A-Za-z]+)$/.exec(f);
  if (m) return { route:'works', section:mobile.matches ? 'work' : 'works', id:m[2], key:'works/'+m[2] };
  var route = /^(home|works|activity|about)$/.test(f) ? f : 'home';
  return {route:route, section:route, id:'',key:route};
}
function setLink(a, target, icon, name) {
  a.href = target; a.querySelector('span').textContent = icon; a.querySelector('b').textContent = name;
}
function makeDetail(dest, v, desktop, invalid) {
  wipe(dest);
  if (!v) {
    dest.appendChild(element('p','no-data',invalid?'这条投稿不在当前快照里。':'暂无投稿快照。'));
    dest.appendChild(link(space+'/video','去 B 站找投稿 ↗','action'));
    return;
  }
  if (desktop) dest.appendChild(element('p','eyebrow','投稿预览 / PREVIEW'));
  dest.appendChild(cover(v));
  if (desktop) dest.appendChild(element('h2','',v.title));
  var content = element('div','linked-detail');
  content.appendChild(element('p','meta',meta(v)));
  content.appendChild(link(external(v),'在 B 站观看 ↗','external'));
  dest.appendChild(content);
}
function focusQuiet(e) {
  if (!e) return;
  try { e.focus({preventScroll:true}); } catch (_) { e.focus(); }
}
function renderRoute(cause) {
  var prior = current; var next = routeInfo(); var list = videos();
  if (prior && cause === 'nav') {
    scrolls[prior.key] = window.pageYOffset;
    if(prior.section==='home' && mobile.matches){activeHub=nearestHub();clearHubTarget();}
    if (prior.route === 'works' && prior.section === 'works') scrolls.works = window.pageYOffset;
  }
  current = next;
  var match = list.filter(function(v){ return v.bvid === next.id; })[0];
  if (next.id && match) userSelected = match.bvid;
  var chosen = match || (!next.id && (list.filter(function(v){return v.bvid===userSelected;})[0] || list[0]));
  videoNodes.forEach(function(n) {
    if (chosen && n.id === chosen.bvid && next.section === 'works' && !mobile.matches) n.a.setAttribute('aria-current','true');
    else n.a.removeAttribute('aria-current');
  });
  if (next.section === 'works') makeDetail($('desktop-preview'), chosen, true, Boolean(next.id && !match));
  if (next.section === 'work') {
    $('work-title').textContent = match ? match.title : '作品详情';
    makeDetail($('work-detail'),match,false,Boolean(next.id && !match));
  }
  routes.forEach(function(r){$(r).hidden=r!==next.section;});
  if(next.section==='home' && mobile.matches && cause!=='data') {
    selectHub(activeHub,true);
    highlightHub();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.primary a'),function(a){
    if (a.hash === '#'+next.route) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  updateNavIndicator(cause==='resize');
  var bar = $('bar-primary');
  if (next.section === 'work') setLink(bar,'#works','←','返回作品');
  else if (next.section === 'works' || next.section === 'about' || next.section === 'activity') setLink(bar,'#home','⌂','回主页');
  else setLink(bar,'#works','→','看作品');
  if (cause === 'nav' && prior && (next.section !== prior.section || next.section === 'work')) {
    var restore = next.section === 'works' && prior.section === 'work';
    var row = restore && videoNodes.filter(function(n){return n.id===returnFocus || n.id===prior.id;})[0];
    focusQuiet(row ? row.a : $(next.section).querySelector('h1'));
    window.scrollTo(0, restore ? (scrolls.works || 0) : (scrolls[next.key] || 0));
  }
  choreography(prior,next,cause);
}
function fetchData(manual) {
  if (window.location.protocol === 'file:' || typeof window.fetch !== 'function') {
    if (manual) showStatus(); return;
  }
  var id = ++request;
  var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  var opts = {cache: manual ? 'reload' : 'default', credentials:'same-origin'};
  if (ctrl) opts.signal = ctrl.signal;
  $('refresh').disabled = true;
  if (manual) $('data-status').textContent = '正在读取站点快照…';
  var timeout;
  var network = fetch('./bili.json',opts).then(function(r){ if (!r.ok) throw Error('HTTP'); return r.json(); });
  var deadline = new Promise(function(_, reject){timeout=setTimeout(function(){if(ctrl)ctrl.abort();reject(Error('timeout'));},8000);});
  Promise.race([network,deadline]).then(function(p) {
    if (id !== request) return;
    if (p && p.ok === false && !array(p.videos).length && videos().length) throw Error('empty snapshot');
    if(data && p && JSON.stringify(data)===JSON.stringify(p)) {
      source='http';showStatus();return;
    }
    var old = document.activeElement;
    var row = videoNodes.filter(function(n){return n.a===old;})[0];
    if (!renderData(p,'http')) throw Error('invalid');
    renderRoute('data');
    if (row) {
      var replacement = videoNodes.filter(function(n){return n.id===row.id;})[0];
      if(replacement) focusQuiet(replacement.a);
    }
  }).catch(function(){if(id===request)showStatus(true);}).then(function(){
    clearTimeout(timeout);
    if(id===request)$('refresh').disabled=false;
  });
}
function handleReturn(e) {
  if (current && current.section === 'work' && returnFocus && window.history.state && window.history.state.metroFromWorks) {
    e.preventDefault(); window.history.back();
  }
}
$('work-back').addEventListener('click',handleReturn);
$('bar-primary').addEventListener('click',handleReturn);
document.addEventListener('click',function(e){
  var a = e.target.closest ? e.target.closest('a') : null;
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.classList.contains('skip')) {e.preventDefault();focusQuiet($('main'));return;}
  if (!current || !mobile.matches || current.section !== 'works' || !/^#works\/BV[0-9A-Za-z]+$/.test(a.hash) || !a.closest('#video-list')) return;
  e.preventDefault(); returnFocus = a.hash.split('/')[1];
  try { window.history.pushState({metroFromWorks:true},'',a.hash); renderRoute('nav'); }
  catch (_) { window.location.hash = a.hash; }
});
$('video-list').addEventListener('keydown',function(e){
  if (mobile.matches || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
  var i = videoNodes.findIndex(function(n){return n.a===e.target;});
  if (i < 0) return;
  var next = videoNodes[i + (e.key === 'ArrowDown' ? 1 : -1)];
  if (!next) return;
  e.preventDefault();
  next.a.focus();
});
window.addEventListener('hashchange',function(){renderRoute('nav');});
function onLayoutChange(){
  if(mobile.matches && desktopEntrance)desktopEntrance.cancel();
  renderRoute('resize');
}
if (mobile.addEventListener) mobile.addEventListener('change',onLayoutChange);
else if (mobile.addListener) mobile.addListener(onLayoutChange);
$('refresh').addEventListener('click',function(){fetchData(true);});
if (window.location.protocol === 'file:') $('refresh').hidden = true;
if (bundled) renderData(bundled,'bundled'); else showStatus();
document.documentElement.classList.add('js');
renderRoute('init');
fetchData(false);
}());

