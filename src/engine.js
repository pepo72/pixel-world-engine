const $=id=>document.getElementById(id);
const canvas=$('canvas'), ctx=canvas.getContext('2d');
const W=824,H=464;canvas.width=W;canvas.height=H;
const particles=Array.from({length:500},()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random(),phase:Math.random()*6.28}));
let paused=false,t=0,last=0;
const lamps=[[116,142,52],[239,208,29],[386,231,20],[432,242,14]];
// Small pixel sprite, animated independently of the weather.
// Side-profile cat with articulated legs and a curved tail.
const catBody=[
"..............#..#.",
"..............####.",
".............#####.",
".............######",
"......###########..",
"....############...",
"...#############...",
"...############....",
"....###.....###...."
];
function drawCat(){
 const cycle=t%42, walking=cycle<18||cycle>24;
 const progress=cycle<18?cycle/18:cycle<24?1:1-(cycle-24)/18;
 const x=Math.round(365+progress*150),y=Math.round(359-progress*26);
 const step=walking?Math.floor(t*6)%4:0;
 ctx.save();ctx.translate(x,y);if(cycle>=24)ctx.scale(-1,1);
 ctx.fillStyle='rgba(8,19,37,.25)';ctx.fillRect(-4,17,29,2);
 const pixel=(x,y,c)=>{ctx.fillStyle=c;ctx.fillRect(x*1.5,y*1.5,1.5,1.5)};
 const dark='#101a2b', edge='#25354b';
 catBody.forEach((row,j)=>[...row].forEach((p,i)=>{if(p==='#')pixel(i,j,pixelColor(i,j))}));
 function pixelColor(i,j){return j===4&&i<13||j===1?edge:dark;}
 // Opposite leg pairs alternate in a four-beat walking cycle.
 for(const [hip,phase] of [[5,0],[7,2],[12,2],[14,0]]){
 const shift=walking?[0,1,0,-1][(step+phase)%4]:0;
 const lift=walking&&(step+phase)%4===1?1:0;
 pixel(hip,8,dark);pixel(hip,9,dark);pixel(hip+shift,10-lift,dark);pixel(hip+shift,11-lift,dark);pixel(hip+shift+1,11-lift,dark);
 }
 // Raised tail curves back from the rump.
 const sway=Math.round(Math.sin(t*2)*1.5);
 for(const [a,b] of [[3,5],[2,5],[1,4],[0,3],[-1,2],[-1,1],[-1+sway,0],[-1+sway,-1]])pixel(a,b,dark);
 pixel(16,2,'#b3a477');
 ctx.restore();
}
function render(now){const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!paused)t+=dt;ctx.clearRect(0,0,W,H);
for(const [x,y,r] of lamps){const glow=ctx.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'rgba(255,190,85,'+(.10+.045*Math.sin(t*2+x)+.015*Math.sin(t*7+x))+')');glow.addColorStop(1,'rgba(255,170,60,0)');ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,r*2,r*2);}
for(let i=0;i<3;i++){const x=((t*5+i*340)%(W+400))-200;const y=H*.61+i*24;const fog=ctx.createRadialGradient(x,y,0,x,y,180);fog.addColorStop(0,'rgba(130,170,205,'+Number($('mist').value)/1000+')');fog.addColorStop(1,'rgba(130,170,205,0)');ctx.save();ctx.translate(x,y);ctx.scale(1,.18);ctx.translate(-x,-y);ctx.fillStyle=fog;ctx.fillRect(x-180,y-180,360,360);ctx.restore();}
// Warm reflected light follows the lantern flicker.
for(const [x,y,rx,ry] of [[116,405,78,19],[239,313,43,9],[386,287,26,5],[432,280,16,4]]){
 ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);
 const reflection=ctx.createRadialGradient(0,0,0,0,0,rx);
 reflection.addColorStop(0,'rgba(255,174,90,'+(.055+.025*Math.sin(t*1.7+x))+')');
 reflection.addColorStop(1,'rgba(255,174,90,0)');
 ctx.fillStyle=reflection;ctx.fillRect(-rx,-rx,rx*2,rx*2);ctx.restore();
}
drawCat();
const gust=9*Math.sin(t*.21)+4*Math.sin(t*.63);
for(const p of particles.slice(0,Number($('snow').value))){if(!paused){p.x+=((Number($('wind').value)+gust)*(p.z+.3)+Math.sin(t*(.5+p.z)+p.phase)*9)*dt;p.y+=(8+p.z*p.z*62)*dt;p.x=(p.x+W)%W;p.y=(p.y+H)%H;}const s=p.z>.85?3:p.z>.45?2:1;ctx.fillStyle='rgba(215,235,255,'+(.22+p.z*.65)+')';ctx.fillRect(Math.floor(p.x),Math.floor(p.y),s,s);}
requestAnimationFrame(render);}
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Resume':'Pause';$('status').textContent=paused?'Paused':'Live renderer';};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if($('scene').requestFullscreen)await $('scene').requestFullscreen();else $('status').textContent='Fullscreen is unavailable in this browser.';}catch(e){$('status').textContent=e.message;}};
$('art').onerror=()=>$('status').textContent='Scene artwork missing. Weather renderer remains active.';
$('art').onload=()=>$('status').textContent='Live renderer';
$('status').textContent='Live renderer';requestAnimationFrame(render);