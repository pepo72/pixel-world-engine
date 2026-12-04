const $=id=>document.getElementById(id);
const canvas=$('canvas'), ctx=canvas.getContext('2d');
const W=824,H=464;canvas.width=W;canvas.height=H;
const particles=Array.from({length:500},()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random(),phase:Math.random()*6.28}));
let paused=false,t=0,last=0;
const lamps=[[116,142,52],[239,208,29],[386,231,20],[432,242,14]];
function render(now){const dt=Math.min((now-last)/1000,.05);last=now;if(!paused)t+=dt;ctx.clearRect(0,0,W,H);
for(const [x,y,r] of lamps){const glow=ctx.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'rgba(255,190,85,'+(.10+.045*Math.sin(t*2+x)+.015*Math.sin(t*7+x))+')');glow.addColorStop(1,'rgba(255,170,60,0)');ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);}
for(let i=0;i<3;i++){const x=((t*5+i*340)%(W+400))-200;const y=H*.61+i*24;const fog=ctx.createRadialGradient(x,y,0,x,y,180);fog.addColorStop(0,'rgba(130,170,205,'+Number($('mist').value)/1000+')');fog.addColorStop(1,'rgba(130,170,205,0)');ctx.save();ctx.translate(x,y);ctx.scale(1,.18);ctx.translate(-x,-y);ctx.fillStyle=fog;ctx.fillRect(x-180,y-180,360,360);ctx.restore();}
for(const p of particles.slice(0,Number($('snow').value))){if(!paused){p.x+=(Number($('wind').value)*(p.z+.3)+Math.sin(t+p.phase)*9)*dt;p.y+=(12+p.z*48)*dt;p.x=(p.x+W)%W;p.y=(p.y+H)%H;}const s=p.z>.85?3:p.z>.45?2:1;ctx.fillStyle='rgba(215,235,255,'+(.22+p.z*.65)+')';ctx.fillRect(Math.floor(p.x),Math.floor(p.y),s,s);}
requestAnimationFrame(render);}
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Resume':'Pause';$('status').textContent=paused?'Paused':'Live renderer';};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if($('scene').requestFullscreen)await $('scene').requestFullscreen();else $('status').textContent='Fullscreen is unavailable in this browser.';}catch(e){$('status').textContent=e.message;}};
$('art').onerror=()=>$('status').textContent='Scene artwork missing. Weather renderer remains active.';
$('art').onload=()=>$('status').textContent='Live renderer';
$('status').textContent='Live renderer';requestAnimationFrame(render);