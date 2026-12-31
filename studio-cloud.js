(async()=>{
const by=id=>document.getElementById(id)
const login=by('login'),logout=by('logout'),status=by('cloudStatus'),reload=by('reloadCloud'),label=by('connectionLabel'),uid=by('cloudUid')
const api=window.cloudCards={authorized:false}
function report(s){status.textContent=s}
const config=window.NEW_YEAR_FIREBASE
if(!config?.projectId||!config.apiKey||!config.authDomain){
 report('Google login and editable live links need your Firebase project connection. Local drafts, card previews, QR tags and exports work now.')
}else if(!/^https?:$/.test(location.protocol)){
 report('Open studio.html through HTTPS (or a local HTTP development server) to sign in.')
}else{
 try{
  const version='https://www.gstatic.com/firebasejs/13.5.1/'
  const [app,authApi,dbApi]=await Promise.all(['app','auth','firestore'].map(n=>import(version+'firebase-'+n+'.js')))
  const auth=authApi.getAuth(app.initializeApp(config)),db=dbApi.getFirestore(auth.app)
  const ref=id=>dbApi.doc(db,'greetings',id)
  login.disabled=false
  const fail=e=>report(e.code==='permission-denied'?'Access denied. Add your verified Google UID to the deployed owner rules.':e.message)
  const dataFor=(d,host)=>{const v={name:d.name.trim().split(/\s+/)[0],host,message:d.message.trim(),published:true}
   for(const k of ['photoUrl','songUrl'])if(d[k]){const u=new URL(d[k]);if(u.protocol!=='https:'||u.username||u.password)throw Error('Use HTTPS media URLs.');v[k]=u.href}
   return v}
  authApi.onAuthStateChanged(auth,async user=>{
   api.authorized=false;reload.disabled=true;window.refreshCardLinks()
   login.hidden=!!user;logout.hidden=!user;uid.hidden=!user;label.textContent=user?'Google signed in':'Local mode'
   if(!user){report('Sign in to load or edit sent cards.');return}
   uid.textContent='Signed in: '+(user.email||'Google account')+' | UID: '+user.uid
   try{await dbApi.getDocs(dbApi.query(dbApi.collection(db,'greetings'),dbApi.limit(1)));api.authorized=true;reload.disabled=false;label.textContent='Owner connected';report('Connected. Publish a card once, then edit it using the same link.');window.refreshCardLinks()}
   catch(e){fail(e)}
  })
  login.onclick=async()=>{try{await authApi.signInWithPopup(auth,new authApi.GoogleAuthProvider())}catch(e){fail(e)}}
  logout.onclick=()=>authApi.signOut(auth).catch(fail)
  api.publish=async(d,host,base)=>{
   if(!api.authorized)throw Error('Sign in as the authorized owner first.')
   const u=new URL(base);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error('Enter the published HTTPS folder address.')
   const root=u.href.replace(/\/?$/,'/'),url=new URL('view.html?id='+encodeURIComponent(d.id),root).href
   await dbApi.setDoc(ref(d.id),dataFor(d,host));return url
  }
  api.unpublish=async id=>{if(!api.authorized)throw Error('Sign in first.');await dbApi.updateDoc(ref(id),{published:false})}
  reload.onclick=async()=>{try{const snap=await dbApi.getDocs(dbApi.collection(db,'greetings'))
   const root=by('base').value.replace(/\/?$/,'/')
   window.loadCloudRecords(snap.docs.map(x=>{const d=x.data();return {id:x.id,name:d.name,sender:d.host,message:d.message,photoUrl:d.photoUrl||'',songUrl:d.songUrl||'',liveUrl:d.published?new URL('view.html?id='+x.id,root).href:''}}));report('Loaded '+snap.size+' sent cards.')
  }catch(e){fail(e)}}
 }catch(e){report('Google connection unavailable: '+e.message)}
}

})().catch(e=>{document.getElementById("cloudStatus").textContent=e.message})
