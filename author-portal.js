(() => {
 const key='jahr-manuscript-draft';
 const form=document.querySelector('#manuscript-form');
 const list=document.querySelector('#draft-list');
 const load=()=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
 const fileStore=(mode, action)=>new Promise((resolve,reject)=>{
  const request=indexedDB.open('jahr-author-drafts',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('files');
  request.onerror=()=>reject(request.error);
  request.onsuccess=()=>{
   const db=request.result;
   const transaction=db.transaction('files',mode);
   const operation=action(transaction.objectStore('files'));
   let result;
   operation.onsuccess=()=>{result=operation.result};
   transaction.oncomplete=()=>{db.close();resolve(result)};
   transaction.onerror=()=>{db.close();reject(transaction.error)};
   transaction.onabort=()=>{db.close();reject(transaction.error)};
  };
 });
 const getFile=()=>fileStore('readonly',store=>store.get('manuscript'));
 const putFile=file=>fileStore('readwrite',store=>store.put(file,'manuscript'));
 const deleteFile=()=>fileStore('readwrite',store=>store.delete('manuscript'));
 if(form){
  const fileInput=form.querySelector('#manuscript-file');
  const fileStatus=form.querySelector('#file-status');
  const draft=load();
  if(draft) for(const [name,value] of Object.entries(draft)) if(form.elements[name] && form.elements[name].type!=='file') form.elements[name].value=value;
  getFile().then(file=>{if(file)fileStatus.textContent=`Saved document: ${file.name}`}).catch(()=>{fileStatus.textContent='Local document storage is unavailable in this browser.'});
  fileInput.addEventListener('change',()=>{
   const file=fileInput.files[0];
   if(!file)return;
   if(!/\.(doc|docx)$/i.test(file.name)||file.size>20*1024*1024){
    fileInput.setCustomValidity('Choose a DOC or DOCX file no larger than 20 MB.');
    fileInput.reportValidity();
   }else{fileInput.setCustomValidity('');fileStatus.textContent=`Selected: ${file.name} (saved when you save the draft)`;}
  });
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   const data=Object.fromEntries(new FormData(form).entries());
   delete data.manuscript;
   const button=form.querySelector('button[type="submit"]');
   button.disabled=true;
   try{
    if(fileInput.files[0]) await putFile(fileInput.files[0]);
    localStorage.setItem(key,JSON.stringify(data));
    location.href='author-dashboard.html';
   }catch{document.querySelector('#save-message').textContent='Could not save the draft or document in this browser. Check browser storage and try again.';button.disabled=false}
  });
 }
 if(list){
  const draft=load(); if(!draft)return;
  list.replaceChildren();
  const label=document.createElement('span');label.className='status';label.textContent='Local draft';
  const title=document.createElement('h2');title.textContent=draft.title||'Untitled manuscript';
  const detail=document.createElement('p');detail.className='muted';detail.textContent=[draft.type,draft.author].filter(Boolean).join(' · ');
  const note=document.createElement('p');note.textContent='Saved on this browser. This draft has not been submitted.';
  const documentInfo=document.createElement('p');documentInfo.className='muted';documentInfo.textContent='Checking saved document…';
  getFile().then(file=>{documentInfo.textContent=file?`Saved document: ${file.name}`:'No manuscript document attached.'}).catch(()=>{documentInfo.textContent='Unable to read the saved document.'});
  const edit=document.createElement('a');edit.className='button';edit.href='manuscript-form.html';edit.textContent='Continue editing';
  const remove=document.createElement('button');remove.className='secondary';remove.style.marginLeft='10px';remove.textContent='Delete draft';
  remove.onclick=async()=>{if(confirm('Delete this local draft and its saved document?')){try{await deleteFile();localStorage.removeItem(key);location.reload()}catch{documentInfo.textContent='Could not delete the saved document. Please try again.'}}};
  list.append(label,title,detail,note,documentInfo,edit,remove);
 }
})();
