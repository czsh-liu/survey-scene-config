(() => {
  'use strict';
  const D = window.SurveyData;
  const $ = id => document.getElementById(id);
  const escape = text => String(text).replace(/[&<>"']/g,ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const empty = '<span class="empty-value">—</span>';
  const textCell = value => value ? escape(value) : empty;
  const statusLabel = status => status === 'online' ? '已上线' : '未上线';
  let page = 1, pageSize = 8, pendingStatusId = null, toastTimer;
  let filters = {keyword:'',business:'',terminal:'',status:''};
  window.SurveyUI = {toast(message,error=false) {clearTimeout(toastTimer);$('toast-text').textContent=message;$('toast').className=`toast${error?' error':''}`;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3200);}};
  $('current-user').textContent = D.currentUser;
  function filteredRows() {
    return D.getScenes().filter(r => (!filters.keyword || String(r.id) === filters.keyword || r.name.toLowerCase().includes(filters.keyword.toLowerCase())) && (!filters.business || r.business === filters.business) && (!filters.terminal || r.terminal === filters.terminal) && (!filters.status || r.status === filters.status));
  }
  function render(resetScroll=false) {
    const list = filteredRows(), pages = Math.max(1,Math.ceil(list.length/pageSize));
    page = Math.max(1,Math.min(page,pages));
    const start = (page-1)*pageSize;
    const groups = new Map(D.getGroups().map(g => [Number(g.id),g.name]));
    const reasons = new Map(D.reasons.map(r => [Number(r.id),r.description]));
    const locales = new Map(D.localeOptions.map(l => [l.code,l.label]));
    $('scene-rows').innerHTML = list.slice(start,start+pageSize).map(r => `<tr data-scene-id="${r.id}">
      <td class="fixed-id">${r.id}</td><td class="fixed-name">${escape(r.name)}</td>
      <td>${escape(r.business)}</td><td><span class="terminal">${escape(r.terminal)}</span></td><td>${textCell(r.locales.map(code => locales.get(code)).filter(Boolean).join('、'))}</td><td>${escape(r.trigger)}</td><td class="group">${textCell(groups.get(Number(r.groupId)))}</td>
      <td>${textCell(r.question)}</td><td>${textCell(r.reasonIds.map(id => reasons.get(Number(id))).filter(Boolean).join('；'))}</td>
      <td>${textCell(r.owner)}</td><td><span class="status ${r.status}">${statusLabel(r.status)}</span></td>
      <td class="fixed-actions"><div class="row-actions"><button class="link-button" type="button" data-edit="${r.id}" aria-label="编辑 ${escape(r.name)} ${r.terminal}">编辑</button><button class="link-button${r.status === 'online'?' down':''}" type="button" data-status="${r.id}" aria-label="${r.status==='online'?'下线':'上线'} ${escape(r.name)} ${r.terminal}">${r.status==='online'?'下线':'上线'}</button></div></td>
    </tr>`).join('');
    $('result-count').textContent=`共 ${list.length} 条`;
    $('range-text').textContent=list.length?`显示第 ${start+1}–${Math.min(start+pageSize,list.length)} 条，共 ${list.length} 条`:'共 0 条';
    $('page-buttons').innerHTML=Array.from({length:pages},(_,i)=>`<button class="page-btn ${page===i+1?'active':''}" type="button" data-page="${i+1}" aria-label="第 ${i+1} 页"${page===i+1?' aria-current="page"':''}>${i+1}</button>`).join('');
    $('previous-page').disabled=page<=1;$('next-page').disabled=page>=pages;
    if(resetScroll)$('table-viewport').scrollTop=0;
  }
  function resetFilters() {$('filter-form').reset();filters={keyword:'',business:'',terminal:'',status:''};page=1;render(true);}
  function onSaved(row,isNew) {
    if(isNew){resetFilters();const index=D.getScenes().findIndex(r=>r.id===row.id);page=Math.floor(index/pageSize)+1;}
    render(true);window.SurveyUI.toast(isNew?'已新增调研场景，配置状态为未上线':'已保存调研场景');
  }
  $('filter-form').addEventListener('submit',e=>{e.preventDefault();filters={keyword:$('keyword').value.trim(),business:$('business-filter').value,terminal:$('terminal-filter').value,status:$('status-filter').value};page=1;render(true);});
  $('reset-button').addEventListener('click',resetFilters);
  $('page-size').addEventListener('change',e=>{pageSize=Number(e.target.value);page=1;render(true);});
  $('previous-page').addEventListener('click',()=>{page--;render(true);});
  $('next-page').addEventListener('click',()=>{page++;render(true);});
  $('page-buttons').addEventListener('click',e=>{const button=e.target.closest('[data-page]');if(button){page=Number(button.dataset.page);render(true);}});
  $('create-button').addEventListener('click',()=>window.SurveyEditor.open({sceneId:null,onSaved:row=>onSaved(row,true)}));
  $('scene-rows').addEventListener('click',e=>{
    const edit=e.target.closest('[data-edit]');if(edit){window.SurveyEditor.open({sceneId:Number(edit.dataset.edit),onSaved:row=>onSaved(row,false)});return;}
    const status=e.target.closest('[data-status]');if(!status)return;
    pendingStatusId=Number(status.dataset.status);const r=D.getScene(pendingStatusId);if(!r)return;
    const action=r.status==='online'?'下线':'上线';
    $('status-title').textContent=`${action}调研场景`;$('status-scene-name').textContent=`${r.name}（${r.terminal}）`;
    $('status-description').textContent=`确认后，配置状态将变为「${r.status==='online'?'未上线':'已上线'}」。`;$('confirm-status').textContent=`确认${action}`;$('status-dialog').showModal();
  });
  document.querySelectorAll('[data-close-status]').forEach(button=>button.addEventListener('click',()=>$('status-dialog').close()));
  $('confirm-status').addEventListener('click',()=>{const row=D.getScene(pendingStatusId);if(!row)return;try{const updated=D.setStatus(row.id,row.status==='online'?'offline':'online');$('status-dialog').close();render();window.SurveyUI.toast(updated.status==='online'?'已上线':'已下线');}catch(error){window.SurveyUI.toast(error.message,true);}});
  D.subscribe(()=>render());
  try {
    const focusId=Number(sessionStorage.getItem('survey-list-focus-id'));
    sessionStorage.removeItem('survey-list-focus-id');
    const index=D.getScenes().findIndex(row=>row.id===focusId);
    if(index>=0){page=Math.floor(index/pageSize)+1;window.SurveyUI.toast('已保存调研场景');}
  } catch (_) {}
  render();
})();
