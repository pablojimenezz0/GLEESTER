
'use strict';
const tracks=[
{id:1,title:"Don't Stop Believin'",original:'Journey',year:1981,glee:'Rachel Berry y Finn Hudson con New Directions',season:1,episode:1,epTitle:'Pilot',spotify:'6rjnRocdCULjLF61x2NR5e'},
{id:2,title:'Rehab',original:'Amy Winehouse',year:2006,glee:'Vocal Adrenaline',season:1,episode:1,epTitle:'Pilot',spotify:'4XmM3rdLRl4cu7OgWeNYqw'},
{id:3,title:'Gold Digger',original:'Kanye West feat. Jamie Foxx',year:2005,glee:'Will Schuester, Mercedes y Artie con New Directions',season:1,episode:2,epTitle:'Showmance',spotify:'7x1cPQLMzaKknLtdAU59dc'},
{id:4,title:'Somebody to Love',original:'Queen',year:1976,glee:'New Directions',season:1,episode:5,epTitle:'The Rhodes Not Taken',spotify:'43wOnyLJcwYfKVNxXZWPDz'},
{id:5,title:'Sweet Caroline',original:'Neil Diamond',year:1969,glee:'Noah Puckerman con New Directions',season:1,episode:8,epTitle:'Mash-Up',spotify:'00dhuugTq7XaBohK71vN48'},
{id:6,title:'Empire State of Mind',original:'Jay-Z feat. Alicia Keys',year:2009,glee:'Santana, Puck, Mercedes, Finn, Rachel y Artie con New Directions',season:2,episode:1,epTitle:'Audition',spotify:'7pYVIpuFrH2cDMseplG8Jn'},
{id:7,title:'River Deep – Mountain High',original:'Ike & Tina Turner',year:1966,glee:'Mercedes Jones y Santana Lopez',season:2,episode:4,epTitle:'Duets',spotify:'6w8tGzTSdZKkKG4IWh1n6h'},
{id:8,title:'Valerie',original:'The Zutons',year:2006,glee:'Santana Lopez y New Directions',season:2,episode:9,epTitle:'Special Education',spotify:'4hBW3h6FnQNh7NRmyxLLG7'},
{id:9,title:'Toxic',original:'Britney Spears',year:2003,glee:'Brittany, Santana, Will, Rachel y Tina con New Directions',season:2,episode:2,epTitle:'Britney/Brittany',spotify:'5oxioZhKHdASa1PZM65kYT'},
{id:10,title:'Bad Romance',original:'Lady Gaga',year:2009,glee:'Chicas de New Directions y Kurt Hummel',season:1,episode:20,epTitle:'Theatricality',spotify:'0AuocgRuJjXNWwBjN4mAuF'}
];
const $=x=>document.getElementById(x);let mode='original',id=1,visible=false;
const params=new URLSearchParams(location.search);const initial=Number(params.get('card'));if(Number.isInteger(initial)&&initial>=1&&initial<=10)id=initial;
function text(x,v){$(x).textContent=v}
function updateEmbed(track){
  const slot=$('embedSlot');
  if(slot.dataset.track===track.spotify)return; // No reiniciar el audio al revelar respuestas o cambiar de modo.
  slot.replaceChildren();
  const frame=document.createElement('iframe');
  frame.className='spotify-frame';
  frame.title='Reproductor oficial de Spotify para la carta '+String(track.id).padStart(2,'0');
  frame.src='https://open.spotify.com/embed/track/'+encodeURIComponent(track.spotify)+'?utm_source=generator';
  frame.setAttribute('allow','autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
  frame.setAttribute('loading','eager');
  frame.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
  slot.append(frame);slot.dataset.track=track.spotify;
}
function render(){const t=tracks[id-1];$('localAudioBox').classList.remove('hidden');text('audioLabel','CANCIÓN MISTERIOSA · CARTA '+String(id).padStart(2,'0')); text('num','CARTA '+String(id).padStart(2,'0'));$('orig').classList.toggle('active',mode==='original');$('glee').classList.toggle('active',mode==='glee');$('answer').classList.toggle('hidden',!visible);text('reveal',visible?'Ocultar respuesta':'Revelar respuesta'); text('answerTag',mode==='original'?'ORIGINAL HITS':'GLEE EXPERT'); text('answerYear',mode==='original'?String(t.year):'TEMPORADA '+t.season);text('answerArtist',mode==='original'?t.original:t.glee);text('answerTitle',t.title);text('answerExtra',mode==='original'?'Año de publicación original · Provisional':'EP '+String(t.episode).padStart(2,'0')+' · '+t.epTitle+' · Provisional');$('select').value=String(id);document.querySelectorAll('.mini').forEach(b=>{b.classList.toggle('selected',Number(b.dataset.id)===id);b.setAttribute('aria-pressed',String(Number(b.dataset.id)===id))});text('copyStatus','')}
function choose(n){if(n<1||n>10)return; $('localAudio').pause();id=n;visible=false;const u=new URL(location.href);u.searchParams.set('card',String(id));history.replaceState({},'',u.pathname+u.search+u.hash);render();loadRemoteAudio()}
$('orig').onclick=()=>{mode='original';visible=false;render()};$('glee').onclick=()=>{mode='glee';visible=false;render()};$('reveal').onclick=()=>{visible=!visible;render()};$('next').onclick=()=>{let n=id;while(n===id)n=1+Math.floor(Math.random()*10);choose(n)};$('select').onchange=e=>choose(Number(e.target.value));
$('copy').onclick=async()=>{const u=new URL(location.href);u.searchParams.set('card',String(id));try{await navigator.clipboard.writeText(u.href);text('copyStatus','Enlace copiado. Al abrirlo, la canción permanecerá oculta.')}catch(e){text('copyStatus','Copia este enlace desde la barra del navegador: '+u.href)}};
for(let i=1;i<=10;i++){const b=document.createElement('button');b.textContent=String(i).padStart(2,'0');b.className='mini';b.dataset.id=i;b.setAttribute('aria-label','Abrir carta '+i);b.onclick=()=>choose(i);$('cards').append(b);if(i>1){const o=document.createElement('option');o.value=i;o.textContent='Carta '+String(i).padStart(2,'0');$('select').append(o)}}render();


// Los audios se guardan en un bucket privado de Supabase Storage y se consultan por card_id.
// La clave pública (anon) no permite subir ni modificar archivos; solo los administradores autorizados.
const localAudio=$('localAudio');const sampleLimit=30;
let remoteGeneration=0,localAudioUrl=null;
function localClock(n){n=Math.floor(Number(n)||0);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function localUpdate(){const d=Math.min(sampleLimit,Number.isFinite(localAudio.duration)?localAudio.duration:sampleLimit);const pos=Math.min(localAudio.currentTime||0,d);$('localSeek').max=String(d);$('localSeek').value=String(pos);text('localTime',localClock(pos)+' / '+localClock(d));text('localPlay',localAudio.paused?'▶':'Ⅱ');if(!localAudio.paused&&pos>=d){localAudio.pause();localAudio.currentTime=0}}
async function loadRemoteAudio(){
 const requested=id,gen=++remoteGeneration;localAudio.pause();localAudio.removeAttribute('src');localAudio.load();localAudioUrl=null;
 $('localControls').classList.add('hidden');text('localStatus','Preparando audio…');
 if(!window.GLEESTER_CONFIG?.supabaseUrl||!window.GLEESTER_CONFIG?.supabaseAnonKey){text('localStatus','Los audios permanentes aún no están configurados.');return}
 try {
  const c=window.GLEESTER_CONFIG;const base=c.supabaseUrl.replace(/\/$/,'');
  const q=await fetch(base+'/rest/v1/card_audio?select=storage_path&card_id=eq.'+requested,{headers:{apikey:c.supabaseAnonKey,Authorization:'Bearer '+c.supabaseAnonKey}});
  if(!q.ok)throw Error('No se pudo consultar la biblioteca ('+q.status+').');
  const rows=await q.json();if(gen!==remoteGeneration)return;
  if(!rows.length){text('localStatus','Esta carta todavía no tiene un audio configurado.');return}
  // Crear enlace de acceso temporal para que los ficheros no tengan URLs públicas permanentes.
  const signing=await fetch(base+'/storage/v1/object/sign/gleester-audio/'+rows[0].storage_path,{method:'POST',headers:{apikey:c.supabaseAnonKey,Authorization:'Bearer '+c.supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify({expiresIn:3600})});
  if(!signing.ok)throw Error('No se pudo preparar la reproducción ('+signing.status+').');
  const info=await signing.json();if(gen!==remoteGeneration)return;
  localAudioUrl=info.signedURL.startsWith('http')?info.signedURL:base+'/storage/v1'+info.signedURL;
  localAudio.src=localAudioUrl;localAudio.load();$('localControls').classList.remove('hidden');text('localStatus','Audio preparado. Pulsa ▶ para escuchar hasta 30 segundos.');
 }catch(err){if(gen===remoteGeneration)text('localStatus','No se ha podido cargar el audio. Revisa la conexión o la configuración.');console.error(err)}
}
$('localPlay').addEventListener('click',async()=>{if(!localAudioUrl)return;if(localAudio.paused){try{if(localAudio.currentTime>=sampleLimit)localAudio.currentTime=0;await localAudio.play();text('localStatus','Reproduciendo canción misteriosa…')}catch(e){text('localStatus','No se pudo reproducir el archivo.')}}else localAudio.pause();localUpdate()});
$('localSeek').addEventListener('input',()=>{if(!localAudioUrl)return;localAudio.currentTime=Math.min(Number($('localSeek').value),sampleLimit);localUpdate()});
localAudio.addEventListener('timeupdate',localUpdate);localAudio.addEventListener('pause',localUpdate);localAudio.addEventListener('play',localUpdate);localAudio.addEventListener('loadedmetadata',localUpdate);
function showGame(){ $('intro').classList.add('hidden'); }
$('startGame').addEventListener('click',()=>{showGame();openScanner()});
$('backHome').addEventListener('click',()=>{$('localAudio').pause();$('intro').classList.remove('hidden')});
if(new URLSearchParams(location.search).has('card'))showGame();
loadRemoteAudio();

// Lector QR en la propia aplicación. No revela datos de la canción.
let cameraStream=null, cameraFrame=0, cameraActive=false, cameraDecoder=null, scannerBusy=false;
const captureCanvas=document.createElement('canvas'),captureContext=captureCanvas.getContext('2d',{willReadFrequently:true});
function scanMessage(message,error=false){text('scannerStatus',message);$('scannerError').classList.toggle('hidden',!error);if(error)text('scannerError',message)}
function cardFromQR(raw){
  const value=String(raw||'').trim();
  // Un código QR de GLEESTER apunta al dominio de esta aplicación con ?card=N.
  try {const url=new URL(value);if(!['http:','https:'].includes(url.protocol))return null;
    if(url.hostname!==location.hostname && url.hostname!=='gleester.vercel.app')return null;
    const n=Number(url.searchParams.get('card'));return Number.isInteger(n)&&n>=1&&n<=tracks.length?n:null;
  }catch{return null}
}
function stopCamera(){cameraActive=false; if(cameraFrame){cancelAnimationFrame(cameraFrame);cameraFrame=0}if(cameraStream){cameraStream.getTracks().forEach(t=>t.stop());cameraStream=null}$('cameraView').pause();$('cameraView').srcObject=null;scannerBusy=false}
function closeScanner(){stopCamera();$('scannerModal').classList.add('hidden');$('scanCard').focus()}
function acceptCode(raw){const n=cardFromQR(raw);if(!n){scanMessage('Código no reconocido. Escanea un QR de GLEESTER (cartas 1 a 10).',true);return false}stopCamera();$('scannerModal').classList.add('hidden');showGame();choose(n);window.scrollTo({top:0,behavior:'smooth'});return true}
async function scanFrame(){if(!cameraActive || scannerBusy)return;const video=$('cameraView');if(video.readyState<2){cameraFrame=requestAnimationFrame(scanFrame);return}
  scannerBusy=true;
  try{
    if(cameraDecoder){const result=await cameraDecoder.detect(video);for(const code of result){if(acceptCode(code.rawValue))return}}
    else if(typeof window.jsQR==='function' && captureContext){
      const w=video.videoWidth,h=video.videoHeight;
      if(w&&h){const scale=Math.min(1,720/Math.max(w,h));captureCanvas.width=Math.round(w*scale);captureCanvas.height=Math.round(h*scale);
        captureContext.drawImage(video,0,0,captureCanvas.width,captureCanvas.height);
        const pixels=captureContext.getImageData(0,0,captureCanvas.width,captureCanvas.height);
        const result=window.jsQR(pixels.data,pixels.width,pixels.height,{inversionAttempts:'attemptBoth'});
        if(result && acceptCode(result.data))return;
      }
    }
  }catch(e){/* Una imagen sin QR o un frame incompleto no detiene la cámara. */}
  finally{scannerBusy=false}
  if(cameraActive)cameraFrame=requestAnimationFrame(scanFrame);
}
async function openScanner(){
  $('scannerModal').classList.remove('hidden');$('scannerError').classList.add('hidden');
  scanMessage('Solicitando acceso a la cámara…');$('closeScanner').focus();
  if(!navigator.mediaDevices?.getUserMedia){scanMessage('Este navegador no permite utilizar la cámara desde esta página. Puedes introducir el número de carta debajo.',true);return}
  try{
    cameraStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:1280}}});
    if($('scannerModal').classList.contains('hidden')){stopCamera();return}
    const video=$('cameraView');video.srcObject=cameraStream;await video.play();cameraActive=true;
    if('BarcodeDetector' in window){try{const formats=await BarcodeDetector.getSupportedFormats();if(formats.includes('qr_code'))cameraDecoder=new BarcodeDetector({formats:['qr_code']})}catch(e){cameraDecoder=null}}
    if(!cameraDecoder && typeof window.jsQR!=='function'){
      scanMessage('Cámara abierta. Cargando el lector QR… Si no se activa, comprueba la conexión o utiliza la selección manual.');
      // El script externo se carga con defer y puede terminar de descargarse tras abrir la cámara.
    }else scanMessage('Apunta al código QR de la carta. No se mostrarán pistas de la canción.');
    cameraFrame=requestAnimationFrame(scanFrame)
  }catch(e){stopCamera();scanMessage(e.name==='NotAllowedError'?'No has dado permiso para usar la cámara. Actívalo en los ajustes de Safari y vuelve a intentarlo.': 'No se ha podido abrir la cámara ('+e.name+'). Prueba en Safari o utiliza la selección manual.',true)}
}
$('scanCard').addEventListener('click',openScanner);
$('closeScanner').addEventListener('click',closeScanner);
$('scannerModal').addEventListener('click',e=>{if(e.target===$('scannerModal'))closeScanner()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('scannerModal').classList.contains('hidden'))closeScanner()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!$('scannerModal').classList.contains('hidden'))closeScanner()});
$('manualOpen').addEventListener('click',()=>{const n=Number($('manualNumber').value);if(!Number.isInteger(n)||n<1||n>tracks.length){scanMessage('Introduce un número del 1 al 10.',true);return}stopCamera();$('scannerModal').classList.add('hidden');showGame();choose(n)});
$('manualNumber').addEventListener('keydown',e=>{if(e.key==='Enter')$('manualOpen').click()});
