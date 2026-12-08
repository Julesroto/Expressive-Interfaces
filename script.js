/* SPOTIFY: playlist embed, shown only on Track 2 */
function showSpotify(show){
 const wrap=$('#spotifyWrap'),frame=$('#spotifyEmbed');
 const src='https://open.spotify.com/embed/playlist/4TvVpoyxF9kmnu1GLikiQp?utm_source=generator';
 wrap.classList.toggle('hidden',!show);
 if(show){if(frame.getAttribute('src')!==src)frame.src=src}
 else if(frame.getAttribute('src'))frame.removeAttribute('src'); // unloading stops the music
}

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const scenes=$$('.scene');let cur=0,unlocked=0,start=Date.now();

/* DYNAMIC 1: time-of-day theme + live clock */
function tick(){const d=new Date(),h=d.getHours();
 document.body.classList.toggle('night',h>=19||h<6);
 $('#clock').textContent=d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})+(h>=19||h<6?' ☾':' ☀');}
tick();setInterval(tick,30000);

/* NAVIGATION: stage dots unlock as you complete each interaction */
const dots=$('#dots');
scenes.forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Stage '+(i+1));b.onclick=()=>go(i);dots.appendChild(b)});
function go(i){if(i>unlocked)return;cur=i;
 showSpotify(i===2&&$('#s2').dataset.track==='1');
 scenes.forEach((s,n)=>s.classList.toggle('on',n===i));
 $$('#dots button').forEach((b,n)=>{b.classList.toggle('cur',n===i);b.disabled=n>unlocked});}
function unlock(i){unlocked=Math.max(unlocked,i);go(i)}
go(0);
$$('.next').forEach(b=>b.onclick=()=>unlock(cur+1));

/* DYNAMIC 2: sparkle cursor trail */
let last=0;
function spark(x,y){const s=document.createElement('span');s.className='spark';
 s.textContent=['✦','♡','✧','★'][Math.random()*4|0];s.style.left=x+'px';s.style.top=y+'px';
 s.style.fontSize=(10+Math.random()*14)+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),800)}
addEventListener('pointermove',e=>{const n=Date.now();if(n-last>40){last=n;spark(e.clientX,e.clientY)}});

/* SCENE 1: hold to dial (press-and-hold reveal) */
let hold=null,prog=0;const fill=$('#meterFill'),msg=$('#dialMsg');
const lines=['dialing...','screeeeeech beep boop...','handshaking ♡','almost there...'];
function startHold(e){e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}clearInterval(hold);
 hold=setInterval(()=>{prog+=2;fill.style.width=prog+'%';msg.textContent=lines[Math.min(3,prog/26|0)];
  if(prog>=100){clearInterval(hold);msg.textContent='CONNECTED!! welcome to my room';setTimeout(()=>unlock(1),700)}},60)}
function endHold(){if(prog>=100)return;clearInterval(hold);
 hold=setInterval(()=>{prog=Math.max(0,prog-4);fill.style.width=prog+'%';if(!prog){clearInterval(hold);msg.textContent='connection dropped :( hold longer!'}},30)}
const db=$('#dialBtn');['pointerdown'].forEach(v=>db.addEventListener(v,startHold));
['pointerup','pointercancel','lostpointercapture'].forEach(v=>db.addEventListener(v,endHold));
db.addEventListener('contextmenu',e=>e.preventDefault());

/* SCENE 2: mood changes whole-site colour; idle -> away */
const away=$('#away'),prev=$('#preview'),buddy=$('.buddy'),status=$('#status');
prev.textContent=away.value;
$$('#moods button').forEach(b=>b.onclick=()=>{
 document.documentElement.style.setProperty('--h',b.dataset.h);
 away.value=b.dataset.t;prev.textContent=away.value});
away.oninput=()=>prev.textContent=away.value;
let idle;function resetIdle(){clearTimeout(idle);buddy.classList.remove('away');status.textContent='● Jules';
 idle=setTimeout(()=>{if(cur===1){buddy.classList.add('away');status.textContent='○ Jules (idle)';prev.textContent='brb... 💤 '+away.value}},8000)}
['pointermove','keydown','pointerdown'].forEach(v=>addEventListener(v,resetIdle));resetIdle();

/* SCENE 3: rotate CD with circular drag -> switches tracks */
const tracks=[
 ['Track 1: Little Things ','Lip gloss, long lashes, perfume collections and getting ready just because. I have always loved the little details that make getting dressed up fun.'],
 ['Track 2: On Repeat','All the songs I have had on repeat lately, plus a few that remind me of different times in my life.'],
 ['Track 3: Endless Summer','Long summer days spent doing absolutely nothing and somehow everything. Going out with my friends every day, being dumb, laughing at nothing and randomly driving to little beach towns just to explore. I wish I could relive those days sometimes.'],
 ['Track 4: Making Things',"I have always loved graphic design and having little creative projects of my own. Whether it's designing something, putting together a moodboard or experimenting with different ideas, I love having somewhere to let my creativity go."]];
const cd=$('#cd');let ang=0,lastA=null,dragging=false,spun=0,tr=-1;
function setTrack(n){if(n===tr)return;tr=n;$('#trackName').textContent=tracks[n][0];$('#trackTxt').textContent=tracks[n][1];
 $('#s2').dataset.track=n;showSpotify(n===1)}
setTrack(0);
function a(e){const r=cd.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI}
cd.addEventListener('pointerdown',e=>{dragging=true;lastA=a(e);cd.setPointerCapture(e.pointerId)});
cd.addEventListener('pointermove',e=>{if(!dragging)return;const n=a(e);let d=n-lastA;if(d>180)d-=360;if(d<-180)d+=360;
 lastA=n;ang+=d;spun+=Math.abs(d);cd.style.transform=`rotate(${ang}deg)`;
 setTrack(((Math.floor(ang/90)%4)+4)%4);
 if(spun>540)$('#s2 .next').classList.remove('hidden')});
['pointerup','pointercancel'].forEach(v=>cd.addEventListener(v,()=>dragging=false));

/* SCENE 4: flip phone + T9 keypad reveals texts */
const texts={
 2:'Jordan ♡: why do u keep sending me reels when we are literally sitting beside each other 😭',
 3:'Taylor: i swear this shift is never ending. remind me why we have jobs',
 4:'Mom: are you coming home soon? we still have to decorate the christmas tree and you have school work to do',
 5:'Alessia ♡: MOM SAID BE HOME FOR DINNER OR SHE IS GONNA BE MAD. im not getting blamed for you again',
 6:'Anna: are we going shopping this weekend? i need to look around for some things',
 7:'Rodrigo: wanna go for a drive later? im bored',
 8:'Kyle: we should go get food later. im actually starving',
 9:'Danae: girl i have SO much to tell you 😭 are u free later?'};
const phone=$('#phone'),screen=$('#screen'),seen=new Set();
phone.addEventListener('click',e=>{if(!e.target.closest('.keys'))phone.classList.toggle('open')});
for(let k of [1,2,3,4,5,6,7,8,9,'*',0,'#']){const b=document.createElement('button');b.textContent=k;
 b.onclick=()=>{if(!phone.classList.contains('open'))return;
  if(texts[k]){screen.textContent='';let i=0;const t=texts[k];
   const iv=setInterval(()=>{screen.textContent=t.slice(0,++i);screen.scrollTop=screen.scrollHeight;if(i>=t.length)clearInterval(iv)},25);
   seen.add(k);b.classList.add('read');if(seen.size>=4)$('#s3 .next').classList.remove('hidden')}
  else screen.textContent='* nothing here, try 2-9 *'};
 $('#keys').appendChild(b)}

/* SCENE 5: sticker wall + sign off */
const wall=$('#wall'),stk=['💖','🦋','⭐','🌸','💿','🫧','🍒','🪩','💋','✨'];let count=0;
wall.addEventListener('pointerdown',e=>{const s=document.createElement('div');s.className='st';
 s.textContent=stk[Math.random()*stk.length|0];s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';
 s.style.setProperty('--r',(Math.random()*60-30)+'deg');wall.appendChild(s);count++;
 for(let i=0;i<6;i++)spark(e.clientX+Math.random()*60-30,e.clientY+Math.random()*60-30)});
$('#signoff').onclick=()=>{const m=Math.max(1,Math.round((Date.now()-start)/60000));
 $('#byeTxt').textContent=`you stayed ${m} min and left ${count} sticker${count===1?'':'s'} on my wall. thx 4 visiting ♡ ttyl!`;
 $('#bye').classList.remove('hidden')};
$('#again').onclick=()=>{$('#bye').classList.add('hidden');wall.innerHTML='';count=0;prog=0;fill.style.width='0';
 msg.textContent='press & hold the button to dial in ♡';start=Date.now();go(0)};