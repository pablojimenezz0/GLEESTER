
'use strict';const $=id=>document.getElementById(id);let db;
for(let n=1;n<=150;n++){const o=document.createElement('option');o.value=n;o.textContent='Carta '+String(n).padStart(2,'0');$('card').append(o)}
function status(s){$('status').textContent=s}
const c=window.GLEESTER_CONFIG;if(!c?.supabaseUrl||!c?.supabaseAnonKey){status('Falta configurar config.js para conectar la base de datos.');$('login').classList.add('hidden')}
else{db=window.supabase.createClient(c.supabaseUrl,c.supabaseAnonKey);db.auth.getUser().then(({data})=>setUser(data.user))}
function setUser(u){$('login').classList.toggle('hidden',!!u);$('panel').classList.toggle('hidden',!u);if(u)$('account').textContent=u.email}
$('login').onsubmit=async e=>{e.preventDefault();status('Accediendo…');const {data,error}=await db.auth.signInWithPassword({email:$('email').value,password:$('password').value});if(error)return status('Acceso denegado: '+error.message);setUser(data.user);status('Sesión iniciada.')};
$('logout').onclick=async()=>{await db.auth.signOut();setUser(null);status('Sesión cerrada.')};
$('upload').onsubmit=async e=>{e.preventDefault();const f=$('file').files[0];if(!f)return;const id=Number($('card').value);if(!Number.isInteger(id)||id<1||id>150)return;status('Subiendo archivo…');const extension=(f.name.toLowerCase().endsWith('.mp3')?'mp3':f.name.toLowerCase().endsWith('.m4a')?'m4a':'audio');const path='card-'+String(id).padStart(3,'0')+'.'+extension;
const up=await db.storage.from('gleester-audio').upload(path,f,{upsert:true,contentType:f.type||'audio/mpeg'});if(up.error)return status('Error al subir: '+up.error.message);
const saved=await db.from('card_audio').upsert({card_id:id,storage_path:path},{onConflict:'card_id'});if(saved.error)return status('El archivo se subió, pero no se pudo asociar a la carta: '+saved.error.message);
status('Carta '+String(id).padStart(2,'0')+' asociada correctamente. Permanecerá disponible mientras mantengas el almacenamiento y sus permisos.');$('file').value='';};
