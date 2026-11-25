(() => {
  'use strict';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"></path></svg>';
  const caretIcon = '<svg class="editor-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"></path></svg>';
  const count = value => Array.from(String(value ?? '')).length;
  let activeDialog = null;
  let toastTimer;

  function toast(message) {
    if (window.SurveyUI?.toast) { window.SurveyUI.toast(message); return; }
    let node = document.getElementById('editor-toast');
    if (!node) { node = document.createElement('div'); node.id = 'editor-toast'; node.className = 'editor-toast'; node.setAttribute('role','status'); document.body.appendChild(node); }
    node.textContent = message; node.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => node.hidden = true, 2600);
  }

  const errorMarkup = field => `<p class="editor-error" data-editor-error="${field}" role="alert" hidden></p>`;
  function field(label,key,control,{required=false,wide=false,helper='',counter=null}={}) {
    return `<div class="editor-field${wide?' editor-wide':''}" data-editor-field="${key}"><div class="editor-label-row"><label class="editor-label${required?' editor-required':''}" for="editor-${key}">${label}</label>${counter?`<span class="editor-counter" data-editor-count="${key}">0/${counter}</span>`:''}</div>${control}${helper?`<p class="editor-helper">${helper}</p>`:''}${errorMarkup(key)}</div>`;
  }

  function editorMarkup(scene,isModal) {
    const data = window.SurveyData;
    const options = values => values.map(value => `<option value="${escape(value)}">${escape(value)}</option>`).join('');
    const textInput = (key,placeholder) => `<input id="editor-${key}" name="${key}" type="text" placeholder="${placeholder}" autocomplete="off">`;
    return `<form class="editor-form" id="editor-form" novalidate>
      <div class="editor-header"><div class="editor-heading"><h2 id="editor-title">${scene?'编辑调研场景':'新增调研场景'}</h2><span class="editor-status${scene?.status==='online'?' is-online':''}">${scene?.status==='online'?'已上线':'未上线'}</span></div>${isModal?`<button class="editor-close" type="button" data-editor-cancel aria-label="关闭编辑弹窗">${closeIcon}</button>`:''}</div>
      <div class="editor-body"><section class="editor-section" aria-labelledby="editor-info-title"><h3 class="editor-section-title" id="editor-info-title">基本信息</h3><div class="editor-fields">
        ${field('调研场景名称','name',textInput('name','例如：产品上下线'),{required:true,wide:true,counter:20})}
      </div></section><section class="editor-section" aria-labelledby="editor-scope-title"><h3 class="editor-section-title" id="editor-scope-title">生效范围与规则</h3><div class="editor-fields">
        ${field('业务线','business',`<select id="editor-business" name="business"><option value="">请选择业务线</option>${options(data.businesses)}</select>`,{required:true})}
        <fieldset class="editor-field editor-radio-field" data-editor-field="terminal"><legend class="editor-required">终端</legend><div class="editor-radio-group"><label><input name="editor-terminal" type="radio" value="APP">APP</label><label><input name="editor-terminal" type="radio" value="PC">PC</label></div><p class="editor-helper">APP 与 PC 分别配置调研</p>${errorMarkup('terminal')}</fieldset>
        <fieldset class="editor-field editor-wide editor-radio-field" data-editor-field="locales"><legend class="editor-required">调研语种范围</legend><div class="editor-locale-grid">${data.localeOptions.map(locale=>`<label class="editor-locale-option"><input type="checkbox" name="editor-locale" value="${escape(locale.code)}">${escape(locale.label)}</label>`).join('')}</div><p class="editor-helper">至少选择一种语种，可多选</p>${errorMarkup('locales')}</fieldset>
        ${field('触发方式','trigger',`<select id="editor-trigger" name="trigger">${options(data.triggers)}</select>`,{required:true})}
        <div class="editor-field" data-editor-field="groupId"><div class="editor-label-row"><label class="editor-label editor-required" id="editor-group-label" for="editor-groupId">防打扰分组</label><button class="editor-text-button" type="button" data-editor-manage-groups>配置分组选项</button></div><div class="editor-picker" data-editor-picker="group"><button id="editor-groupId" class="editor-picker-trigger" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="editor-group-panel"><span id="editor-group-value" class="editor-picker-placeholder">请选择防打扰分组</span>${caretIcon}</button><div class="editor-picker-panel" id="editor-group-panel" hidden><input class="editor-picker-search" id="editor-group-search" type="text" placeholder="搜索防打扰分组" autocomplete="off" aria-label="搜索防打扰分组"><div class="editor-group-options" id="editor-group-options" role="listbox" aria-label="防打扰分组选项"></div><div class="editor-group-actions"><p class="editor-helper">按业务线-功能模块命名</p><button class="editor-text-button" type="button" data-editor-clear-group>清空选择</button></div></div></div><p class="editor-helper" id="editor-group-helper">同一商家账号反馈或关闭后，该分组其他场景不再触发</p>${errorMarkup('groupId')}</div>
      </div></section><section class="editor-section" aria-labelledby="editor-content-title"><h3 class="editor-section-title" id="editor-content-title">调研内容</h3><div class="editor-fields">
        ${field('问题','question','<textarea id="editor-question" name="question" rows="2" placeholder="例如：你对产品上下线的功能是否满意？"></textarea>',{required:true,counter:50})}
        ${field('问题sharkkey','questionKey',textInput('questionKey','例如：vbk.ups.product_online.question'),{required:true,helper:'与调研问题对应的 sharkkey'})}
        <div class="editor-field editor-wide" data-editor-field="reasonIds"><div class="editor-label-row"><label class="editor-label" for="editor-reasonIds">不满原因选项</label><div class="editor-label-actions"><button class="editor-text-button" type="button" data-editor-manage-reasons>配置不满原因选项</button><span class="editor-reason-count" id="editor-reason-count">已选择 0 / 9</span></div></div><div class="editor-picker" data-editor-picker="reasons"><button id="editor-reasonIds" class="editor-picker-trigger" type="button" aria-expanded="false" aria-controls="editor-reason-panel"><span id="editor-reason-value" class="editor-picker-placeholder">请选择不满原因（可不选）</span>${caretIcon}</button><div class="editor-picker-panel" id="editor-reason-panel" hidden><div class="editor-reason-top"><input class="editor-picker-search" id="editor-reason-search" type="text" placeholder="输入不满原因描述或 ID" autocomplete="off" aria-label="搜索不满原因"><span class="editor-reason-count" id="editor-reason-panel-count">0 / 9</span></div><div class="editor-reason-options" id="editor-reason-options"></div></div></div><div class="editor-reason-chips" id="editor-reason-chips"></div><p class="editor-helper">非必选，最多选择 9 个选项</p>${errorMarkup('reasonIds')}</div>
      </div></section><div class="editor-metadata"><span>维护人：<strong>${escape(scene?.owner||data.currentUser)}</strong></span><span>保存后更新为最后编辑人：<strong>${escape(data.currentUser)}</strong></span></div><p class="editor-general-error" id="editor-general-error" role="alert" hidden></p></div>
      <div class="editor-footer"><span class="editor-footer-hint">${scene?'保存配置后，当前上线状态保持不变':'新增配置保存后默认为未上线'}</span><div class="editor-footer-actions"><button class="button" type="button" data-editor-cancel>取消</button><button class="button primary" type="submit">保存</button></div></div>
    </form>`;
  }

  function makeEditor(container,{sceneId=null,onSaved,onClose,onCancel,isModal=false}={}) {
    const data = window.SurveyData;
    if (!data) throw new Error('调研配置数据尚未加载');
    const scene = sceneId === null ? null : data.getScene(Number(sceneId));
    if (sceneId !== null && !scene) {
      container.innerHTML='<div class="editor-page-notice">未找到该调研场景，请返回列表重新选择。</div>';
      return {destroy(){},close(){onClose?.();}};
    }
    container.innerHTML=editorMarkup(scene,isModal);
    const form=container.querySelector('form');
    const $=key=>form.querySelector(`#editor-${key}`);
    const initial=scene||{name:'',business:'',trigger:'流程成功触发',terminal:'PC',question:'',questionKey:'',groupId:null,locales:['zh-CN'],reasonIds:[]};
    let selectedGroup=initial.groupId===null||initial.groupId===undefined||initial.groupId===''?null:Number(initial.groupId);
    let selectedReasons=[...(initial.reasonIds||[])].map(Number);
    let submitted=false, destroyed=false, groupsDialog=null, reasonsDialog=null, refreshReasonManager=null;
    for(const key of ['name','business','trigger','question','questionKey']) $(key).value=initial[key]||'';
    form.querySelectorAll('[name="editor-terminal"]').forEach(input=>input.checked=input.value===initial.terminal);
    form.querySelectorAll('[name="editor-locale"]').forEach(input=>input.checked=(initial.locales||[]).includes(input.value));

    function current() {
      return {name:$('name').value.trim(),business:$('business').value,trigger:$('trigger').value,terminal:form.querySelector('[name="editor-terminal"]:checked')?.value||'',question:$('question').value.trim(),questionKey:$('questionKey').value.trim(),groupId:selectedGroup,locales:Array.from(form.querySelectorAll('[name="editor-locale"]:checked')).map(input=>input.value),reasonIds:[...selectedReasons]};
    }

    function showErrors(errors={}) {
      form.querySelectorAll('[data-editor-error]').forEach(node=>{ const message=errors[node.dataset.editorError];node.textContent=message||'';node.hidden=!message; });
      for(const key of ['name','business','trigger','question','questionKey','groupId','reasonIds']) $(key)?.setAttribute('aria-invalid',String(!!errors[key]));
      for(const key of ['terminal','locales']) form.querySelector(`[data-editor-field="${key}"]`)?.setAttribute('aria-invalid',String(!!errors[key]));
    }
    function revalidate() { if(submitted) showErrors(data.validateScene(current())); }
    function updateCounters() {
      for(const [key,maximum] of [['name',20],['question',50]]) { const node=form.querySelector(`[data-editor-count="${key}"]`);node.textContent=`${count($(key).value)}/${maximum}`;node.classList.toggle('is-over',count($(key).value)>maximum); }
    }
    function syncTrigger() {
      const always=$('trigger').value==='常驻按钮';
      $('group-label').classList.toggle('editor-required',!always);
      $('group-helper').textContent=always?'常驻按钮可不选择防打扰分组':'同一商家账号反馈或关闭后，该分组其他场景不再触发';
      updateGroupValue();revalidate();
    }
    function closePickers(except=null) {
      for(const [type,panel,trigger] of [['group','group-panel','groupId'],['reasons','reason-panel','reasonIds']]) if(type!==except){$(panel).hidden=true;$(trigger).setAttribute('aria-expanded','false');}
    }
    function togglePicker(type) {
      const isGroup=type==='group',panel=$(isGroup?'group-panel':'reason-panel'),trigger=$(isGroup?'groupId':'reasonIds'),opening=panel.hidden;
      closePickers();panel.hidden=!opening;trigger.setAttribute('aria-expanded',String(opening));
      if(opening){const search=$(isGroup?'group-search':'reason-search');search.value='';if(isGroup)renderGroupOptions();else renderReasonOptions();search.focus();}
    }
    function updateGroupValue() {
      const group=data.getGroups().find(group=>Number(group.id)===selectedGroup);
      $('group-value').textContent=group?.name||($('trigger').value==='常驻按钮'?'请选择防打扰分组（可不选）':'请选择防打扰分组');
      $('group-value').classList.toggle('editor-picker-placeholder',!group);
    }
    function renderGroupOptions() {
      const keyword=$('group-search').value.trim().toLowerCase();
      const groups=data.getGroups().filter(group=>group.name.toLowerCase().includes(keyword));
      $('group-options').innerHTML=groups.length?groups.map(group=>`<button class="editor-group-option" type="button" role="option" aria-selected="${Number(group.id)===selectedGroup}" data-editor-group="${group.id}"><span>${escape(group.name)}</span>${Number(group.id)===selectedGroup?'<span class="editor-option-check">已选</span>':''}</button>`).join(''):'<div class="editor-picker-empty">没有匹配的分组</div>';
    }
    function updateReasons() {
      const selected=selectedReasons.map(id=>data.reasons.find(reason=>Number(reason.id)===id)).filter(Boolean);
      $('reason-count').textContent=`已选择 ${selected.length} / 9`;
      $('reason-panel-count').textContent=`${selected.length} / 9`;
      $('reason-value').textContent=selected.length?`已选择 ${selected.length} 个不满原因`:'请选择不满原因（可不选）';
      $('reason-value').classList.toggle('editor-picker-placeholder',!selected.length);
      $('reason-chips').innerHTML=selected.map(reason=>`<span class="editor-reason-chip"><span>${escape(reason.description)}</span><button class="editor-chip-close" type="button" data-editor-remove-reason="${reason.id}" aria-label="移除 ${escape(reason.description)}">${closeIcon}</button></span>`).join('');
      renderReasonOptions();
    }
    function renderReasonOptions() {
      const keyword=$('reason-search').value.trim().toLowerCase();
      const reasons=data.reasons.filter(reason=>reason.description.toLowerCase().includes(keyword)||String(reason.id)===keyword);
      $('reason-options').innerHTML=reasons.length?reasons.map(reason=>{const checked=selectedReasons.includes(Number(reason.id)),disabled=!checked&&selectedReasons.length>=9;return `<label class="editor-reason-option${disabled?' is-disabled':''}"><input type="checkbox" data-editor-reason="${reason.id}"${checked?' checked':''}${disabled?' disabled':''}><span class="editor-reason-description">${escape(reason.description)}</span><span class="editor-reason-id">${reason.id}</span></label>`;}).join(''):'<div class="editor-picker-empty">没有匹配的不满原因</div>';
    }
    function changeReason(id,checked) {
      if(checked&&!selectedReasons.includes(id)){if(selectedReasons.length>=9){showErrors({...data.validateScene(current()),reasonIds:'最多选择 9 个不满原因'});updateReasons();return;}selectedReasons.push(id);}
      if(!checked)selectedReasons=selectedReasons.filter(value=>value!==id);
      updateReasons();revalidate();
    }

    function openGroupManager() {
      closePickers();
      if(groupsDialog?.open)return;
      groupsDialog=document.createElement('dialog');groupsDialog.className='editor-groups-dialog';groupsDialog.setAttribute('aria-labelledby','editor-groups-title');
      groupsDialog.innerHTML=`<div class="editor-header"><h2 id="editor-groups-title">配置分组选项</h2><button class="editor-close" type="button" data-editor-groups-close aria-label="关闭分组配置">${closeIcon}</button></div><div class="editor-groups-body"><form id="editor-group-form" novalidate><p class="editor-group-form-title" id="editor-group-form-title">新增分组</p><div class="editor-group-form-fields"><label>业务线<select class="editor-group-business" id="editor-group-business"><option value="">请选择业务线</option>${data.businesses.map(business=>`<option>${escape(business)}</option>`).join('')}</select></label><label>功能模块<input class="editor-group-module" id="editor-group-module" type="text" placeholder="例如：商品" autocomplete="off"></label><button class="button primary" id="editor-group-save" type="submit">新增分组</button></div><div class="editor-group-form-actions"><p class="editor-group-manage-error" id="editor-group-manage-error" role="alert"></p><button class="editor-text-button" id="editor-group-edit-cancel" type="button" hidden>取消编辑</button></div></form><div class="editor-groups-summary"><span id="editor-managed-count"></span><input class="editor-picker-search editor-groups-search" id="editor-managed-search" type="text" placeholder="搜索已配置分组" aria-label="搜索已配置分组"></div><div class="editor-managed-groups" id="editor-managed-groups"></div></div><div class="editor-footer"><span class="editor-footer-hint">分组按业务线-功能模块命名</span><button class="button" type="button" data-editor-groups-close>完成</button></div>`;
      document.body.appendChild(groupsDialog);
      const g=key=>groupsDialog.querySelector(`#editor-${key}`);
      let editingGroup=null;
      function renderManaged(){const list=data.getGroups();g('managed-count').textContent=`已配置 ${list.length} 个分组`;const query=g('managed-search').value.trim().toLowerCase();const matched=list.filter(group=>group.name.toLowerCase().includes(query));g('managed-groups').innerHTML=matched.length?matched.map(group=>`<div class="editor-managed-group"><span>${escape(group.name)}</span><button class="editor-text-button" type="button" data-editor-update-group="${group.id}">编辑</button></div>`).join(''):'<div class="editor-picker-empty">没有匹配的分组</div>';}
      function resetGroupForm(){editingGroup=null;g('group-business').value='';g('group-module').value='';g('group-form-title').textContent='新增分组';g('group-save').textContent='新增分组';g('group-edit-cancel').hidden=true;g('group-manage-error').textContent='';}
      groupsDialog.addEventListener('click',event=>{if(event.target.closest('[data-editor-groups-close]'))groupsDialog.close();const button=event.target.closest('[data-editor-update-group]');if(button){const group=data.getGroups().find(group=>Number(group.id)===Number(button.dataset.editorUpdateGroup));if(!group)return;editingGroup=Number(group.id);g('group-business').value=group.business;g('group-module').value=group.module;g('group-form-title').textContent='编辑分组';g('group-save').textContent='保存修改';g('group-edit-cancel').hidden=false;g('group-manage-error').textContent='';g('group-module').focus();}});
      g('group-edit-cancel').addEventListener('click',resetGroupForm);
      g('managed-search').addEventListener('input',renderManaged);
      g('group-form').addEventListener('submit',event=>{event.preventDefault();try{const payload={business:g('group-business').value,module:g('group-module').value.trim()};const wasEditing=editingGroup!==null;const group=wasEditing?data.updateGroup(editingGroup,payload):data.addGroup(payload);if(!wasEditing)selectedGroup=Number(group.id);resetGroupForm();renderManaged();updateGroupValue();renderGroupOptions();revalidate();toast(wasEditing?'已更新分组选项':'已新增分组选项');}catch(error){g('group-manage-error').textContent=error.message||'请完整填写分组信息';}});
      groupsDialog.addEventListener('close',()=>{groupsDialog?.remove();groupsDialog=null;});
      renderManaged();groupsDialog.showModal();g('group-business').focus();
    }

    function openReasonManager() {
      closePickers();
      if(reasonsDialog?.open)return;
      const dialog=document.createElement('dialog');
      reasonsDialog=dialog;dialog.className='editor-groups-dialog editor-reasons-dialog';dialog.id='editor-reasons-dialog';dialog.setAttribute('aria-labelledby','editor-reasons-title');
      dialog.innerHTML=`<div class="editor-header"><h2 id="editor-reasons-title">配置不满原因选项</h2><button class="editor-close" type="button" data-editor-reasons-close aria-label="关闭不满原因配置">${closeIcon}</button></div><div class="editor-groups-body"><form id="editor-reason-manage-form" novalidate><p class="editor-group-form-title" id="editor-reason-form-title">新增不满原因</p><div class="editor-reason-form-fields"><div class="editor-reason-manage-field"><label for="editor-reason-description"><span class="editor-required">不满原因描述</span><textarea id="editor-reason-description" rows="2" placeholder="请输入不满原因描述" aria-required="true" aria-describedby="editor-reason-description-error"></textarea></label><p class="editor-error" id="editor-reason-description-error" data-editor-reason-error="description" role="alert" hidden></p></div><div class="editor-reason-manage-field"><label for="editor-reason-sharkkey"><span class="editor-required">不满原因sharkkey</span><input id="editor-reason-sharkkey" type="text" placeholder="例如：vbk.ups.reason.operation_complex" autocomplete="off" aria-required="true" aria-describedby="editor-reason-sharkkey-helper editor-reason-sharkkey-error"></label><p class="editor-helper" id="editor-reason-sharkkey-helper">与不满原因描述对应的 sharkkey</p><p class="editor-error" id="editor-reason-sharkkey-error" data-editor-reason-error="sharkkey" role="alert" hidden></p></div><button class="button primary" id="editor-reason-save" type="submit">新增</button></div><p class="editor-group-manage-error editor-reason-manage-error" id="editor-reason-manage-error" role="alert" hidden></p><div class="editor-reason-form-actions"><p class="editor-helper" id="editor-reason-form-helper">新增后立即保存</p><button class="editor-text-button" id="editor-reason-edit-cancel" type="button" hidden>取消编辑</button></div></form><div class="editor-groups-summary"><span id="editor-managed-reason-count"></span><input class="editor-picker-search editor-groups-search" id="editor-managed-reason-search" type="text" placeholder="搜索不满原因 ID 或描述" autocomplete="off" aria-label="搜索已配置不满原因"></div><div class="editor-managed-reasons"><table class="editor-reason-catalog"><colgroup><col style="width:100px"><col><col><col style="width:66px"></colgroup><thead><tr><th scope="col">不满原因ID</th><th scope="col">不满原因描述</th><th scope="col">不满原因sharkkey</th><th scope="col">操作</th></tr></thead><tbody id="editor-managed-reasons"></tbody></table></div></div><div class="editor-footer"><span class="editor-footer-hint">新增选项后可在场景中选择</span><button class="button" type="button" data-editor-reasons-close>完成</button></div>`;
      document.body.appendChild(dialog);
      const r=key=>dialog.querySelector(`#editor-${key}`);
      let editingReason=null;
      function renderManaged() {
        const list=data.getReasons();
        const keyword=r('managed-reason-search').value.trim().toLowerCase();
        const matched=list.filter(reason=>String(reason.id)===keyword||reason.description.toLowerCase().includes(keyword));
        r('managed-reason-count').textContent=`已配置 ${list.length} 个选项`;
        r('managed-reasons').innerHTML=matched.length?matched.map(reason=>`<tr><td>${reason.id}</td><td>${escape(reason.description)}</td><td>${reason.sharkkey?escape(reason.sharkkey):'<span class="editor-unconfigured-key">未配置</span>'}</td><td><button class="editor-text-button" type="button" data-editor-update-reason="${reason.id}">编辑</button></td></tr>`).join(''):'<tr><td class="editor-picker-empty" colspan="4">没有匹配的不满原因</td></tr>';
      }
      let managerErrors={};
      function showManagerErrors(errors={},message='') {
        managerErrors={...errors};
        for(const field of ['description','sharkkey']) {
          const node=dialog.querySelector(`[data-editor-reason-error="${field}"]`);
          node.textContent=errors[field]||'';node.hidden=!errors[field];
          r(`reason-${field}`).setAttribute('aria-invalid',String(!!errors[field]));
        }
        r('reason-manage-error').textContent=message;r('reason-manage-error').hidden=!message;
      }
      function resetReasonForm() {
        editingReason=null;r('reason-description').value='';r('reason-sharkkey').value='';
        r('reason-form-title').textContent='新增不满原因';r('reason-save').textContent='新增';
        r('reason-form-helper').textContent='新增后立即保存';r('reason-edit-cancel').hidden=true;showManagerErrors();
      }
      refreshReasonManager=renderManaged;
      dialog.addEventListener('click',event=>{
        if(event.target.closest('[data-editor-reasons-close]')){dialog.close();return;}
        const button=event.target.closest('[data-editor-update-reason]');
        if(button){const reason=data.getReasons().find(item=>Number(item.id)===Number(button.dataset.editorUpdateReason));if(!reason)return;editingReason=Number(reason.id);r('reason-description').value=reason.description;r('reason-sharkkey').value=reason.sharkkey||'';r('reason-form-title').textContent='编辑不满原因';r('reason-save').textContent='保存修改';r('reason-form-helper').textContent='保存后同步更新引用该原因的场景';r('reason-edit-cancel').hidden=false;showManagerErrors();r('reason-description').focus();}
      });
      r('reason-edit-cancel').addEventListener('click',()=>{resetReasonForm();r('reason-description').focus();});
      r('managed-reason-search').addEventListener('input',renderManaged);
      for(const field of ['description','sharkkey']) r(`reason-${field}`).addEventListener('input',()=>{const errors={...managerErrors};delete errors[field];showManagerErrors(errors);});
      r('reason-manage-form').addEventListener('submit',event=>{
        event.preventDefault();
        const description=r('reason-description').value.trim();
        const sharkkey=r('reason-sharkkey').value.trim();
        const errors={};
        if(!description)errors.description='请填写不满原因描述';
        if(!sharkkey)errors.sharkkey='请填写不满原因sharkkey';
        if(Object.keys(errors).length){showManagerErrors(errors);r(`reason-${errors.description?'description':'sharkkey'}`).focus();return;}
        try {
          const wasEditing=editingReason!==null;
          const reason=wasEditing?data.updateReason(editingReason,{description,sharkkey}):data.addReason({description,sharkkey});
          resetReasonForm();renderManaged();updateReasons();revalidate();
          toast(`已${wasEditing?'保存':'新增'}不满原因（ID：${reason.id}）`);r('reason-description').focus();
        } catch(error) {const fieldErrors=error.fieldErrors||{};const first=['description','sharkkey'].find(field=>fieldErrors[field]);showManagerErrors(fieldErrors,first?'':error.message||(editingReason!==null?'保存失败，请重试':'新增失败，请重试'));r(`reason-${first||'description'}`).focus();}
      });
      dialog.addEventListener('close',()=>{dialog.remove();if(reasonsDialog===dialog){reasonsDialog=null;refreshReasonManager=null;}});
      renderManaged();dialog.showModal();r('reason-description').focus();
    }

    function cancel() { if(isModal) container.close();else onCancel?.(); }
    form.addEventListener('click',event=>{
      if(event.target.closest('[data-editor-cancel]')){cancel();return;}
      if(event.target.closest('[data-editor-manage-groups]')){openGroupManager();return;}
      if(event.target.closest('[data-editor-manage-reasons]')){openReasonManager();return;}
      if(event.target.closest('#editor-groupId')){togglePicker('group');return;}
      if(event.target.closest('#editor-reasonIds')){togglePicker('reasons');return;}
      if(event.target.closest('[data-editor-clear-group]')){selectedGroup=null;updateGroupValue();renderGroupOptions();revalidate();return;}
      const group=event.target.closest('[data-editor-group]');if(group){selectedGroup=Number(group.dataset.editorGroup);updateGroupValue();closePickers();revalidate();$('groupId').focus();return;}
      const remove=event.target.closest('[data-editor-remove-reason]');if(remove){changeReason(Number(remove.dataset.editorRemoveReason),false);}
    });
    form.addEventListener('change',event=>{
      if(event.target.id==='editor-trigger')syncTrigger();
      else if(event.target.matches('[data-editor-reason]'))changeReason(Number(event.target.dataset.editorReason),event.target.checked);
      else revalidate();
    });
    form.addEventListener('input',event=>{
      if(event.target.id==='editor-group-search'){renderGroupOptions();return;}
      if(event.target.id==='editor-reason-search'){renderReasonOptions();return;}
      updateCounters();revalidate();
    });
    form.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&(!$('group-panel').hidden||!$('reason-panel').hidden)){event.preventDefault();event.stopPropagation();closePickers();}
      if(event.key==='Enter'&&['editor-group-search','editor-reason-search'].includes(event.target.id))event.preventDefault();
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();submitted=true;const payload=current();const errors=data.validateScene(payload);showErrors(errors);$('general-error').hidden=true;
      if(Object.keys(errors).length){const first=Object.keys(errors)[0];const fieldNode=form.querySelector(`[data-editor-field="${first}"]`);(fieldNode?.querySelector('input:not(:disabled),textarea:not(:disabled),select:not(:disabled),button')||fieldNode)?.focus();return;}
      try{const row=data.saveScene(payload,scene?Number(scene.id):null);toast(scene?'已保存配置':'已新增调研场景，配置状态为未上线');if(isModal)container.close();onSaved?.(row);}catch(error){if(error.fieldErrors)showErrors(error.fieldErrors);else{$('general-error').textContent=error.message||'保存失败，请重试';$('general-error').hidden=false;}}
    });
    const outside=event=>{if(!form.contains(event.target))closePickers();};
    document.addEventListener('click',outside);
    const unsubscribe=data.subscribe?.(()=>{if(!destroyed){updateGroupValue();renderGroupOptions();updateReasons();refreshReasonManager?.();}});
    function destroy(){if(destroyed)return;destroyed=true;document.removeEventListener('click',outside);unsubscribe?.();if(groupsDialog){groupsDialog.remove();groupsDialog=null;}if(reasonsDialog){reasonsDialog.remove();reasonsDialog=null;}refreshReasonManager=null;onClose?.();}
    if(isModal)container.addEventListener('close',destroy,{once:true});
    syncTrigger();updateCounters();updateReasons();renderGroupOptions();
    return {destroy,close:cancel,focus:()=>$('name').focus(),getValues:current};
  }

  function open(options={}) {
    if(activeDialog){activeDialog.close();activeDialog.remove();activeDialog=null;}
    const dialog=document.createElement('dialog');dialog.className='editor-dialog';dialog.id='editor-dialog';dialog.setAttribute('aria-labelledby','editor-title');document.body.appendChild(dialog);activeDialog=dialog;
    const controller=makeEditor(dialog,{...options,isModal:true,onClose:()=>{options.onClose?.();dialog.remove();if(activeDialog===dialog)activeDialog=null;}});
    dialog.showModal();controller.focus?.();return controller;
  }
  function mount(target,options={}) {
    const container=typeof target==='string'?document.querySelector(target):target;
    if(!container)throw new Error('未找到编辑页面容器');container.classList.add('editor-page-panel');return makeEditor(container,{...options,isModal:false});
  }
  window.SurveyEditor={open,mount,close:()=>activeDialog?.close()};
})();
