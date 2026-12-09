import {categories,destinations,pois,businesses,identities,merchants,flattenTree,isTargetingVisible,buildPayload,matchMerchant,normalizeCategorySelection,toggleCategorySelection,categorySelectionStatus,normalizeDestinationSelection} from './model.js';

const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STORAGE = 'announcement-targeting-prototype-v1';
const categoryNodes = flattenTree(categories), destinationNodes = flattenTree(destinations);
const catById = new Map(categoryNodes.map(n=>[n.id,n])), destById = new Map(destinationNodes.map(n=>[n.id,n]));
const poiById = new Map(pois.map(n=>[n.id,n]));
const fresh = () => ({audience:'all',businessIds:[],identityIds:[],categoryIds:[],destinationIds:[],poiIds:[],startDate:'',endDate:'',title:'',body:'',mustRead:false,tag:'',syncHall:false,supplierIds:'',status:'未提交'});
let state = fresh(), lastSaved = null, openPicker = null, categoryActive = categories[0].id, destinationPath = [], poiRequest = 0, poiTimer, toastTimer, demoNetwork = 'normal', dirty = false, suppressPoiFocus = false;
try{const saved=JSON.parse(localStorage.getItem(STORAGE));if(saved?.state){state={...fresh(),...saved.state};state.categoryIds=normalizeCategorySelection(state.categoryIds);state.destinationIds=normalizeDestinationSelection(state.destinationIds);lastSaved=buildPayload(state);}}catch{}
const pathText = node => (node?.path || []).map(n=>n.name).join(' / ');
const nodeName = (nodes,id) => nodes.find(n=>n.id===id)?.name || id;
const isVisible = () => isTargetingVisible(state.audience,state.businessIds);

const navLabels = ['产品管理','资源管理','结算管理','产品定价','订单管理','采购管理','景点信息','营销管理','分销管理','渠道中台','多语言管理','配置管理','供应商管理','景点玩乐业务工作台','团队游业务工作台','旅游学院','社会化服务平台','线下设备管理','普通案例管理','投诉管理','质量管理','平台规则'];
const navIcons = ['▦','⚙','▣','♧','▤','¥','✥','▧','◆','◆','▥','⚙','▣','✥','✥','▣','▣','▣','▣','▣','▧','▣'];
$('platform-nav').innerHTML=navLabels.map((n,i)=>`<div class="nav-item"><span class="nav-icon">${navIcons[i]}</span><span>${n}</span><span class="nav-arrow">›</span></div>`).join('');
$('businesses').innerHTML=businesses.map(n=>`<label><input type="checkbox" value="${esc(n.id)}">${esc(n.name)}</label>`).join('');
$('identities').innerHTML=identities.map(n=>`<label><input type="checkbox" value="${esc(n.id)}">${esc(n.name)}</label>`).join('');

function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3200);}
function changed(){dirty=true;state.status='未提交';$('status-text').textContent=state.status;$('local-save-note').textContent='';}
function toggleArray(key,id,checked){const values=new Set(state[key]);checked?values.add(id):values.delete(id);state[key]=[...values];changed();}
function clearErrors(){document.querySelectorAll('.error').forEach(n=>n.textContent='');document.querySelectorAll('.invalid').forEach(n=>n.classList.remove('invalid'));}

function renderBase(){
  state.categoryIds=normalizeCategorySelection(state.categoryIds);state.destinationIds=normalizeDestinationSelection(state.destinationIds);
  $('audience').value=state.audience;
  ['startDate','endDate','title','body','tag','supplierIds'].forEach(key=>{const id={startDate:'start-date',endDate:'end-date',supplierIds:'supplier-ids'}[key]||key;$(id).value=state[key]||'';});
  document.querySelectorAll('#businesses input').forEach(n=>n.checked=state.businessIds.includes(n.value));
  document.querySelectorAll('#identities input').forEach(n=>n.checked=state.identityIds.includes(n.value));
  document.querySelector(`input[name=mustRead][value=${state.mustRead?'yes':'no'}]`).checked=true;
  $('status-text').textContent=state.status||'未提交';
  renderVisibility();renderSelections();
}
function renderVisibility(){
  $('type-fields').hidden=state.audience!=='type';$('supplier-ids-row').hidden=state.audience!=='ids';
  const visible=isVisible();$('targeting-fields').hidden=!visible;
  if(!visible){closePickers(false);poiRequest++;clearTimeout(poiTimer);}
}
function setTrigger(kind,count){const el=$(kind+'-trigger');el.querySelector('span').textContent=count?`已选择 ${count} 项`:`请选择商品${kind==='category'?'品类':'目的地'}（可多选）`;el.querySelector('span').className=count?'':'placeholder';}
function renderTags(kind,ids,label){$(kind+'-tags').innerHTML=ids.map(id=>`<span class="selected-tag" title="${esc(label(id))}">${esc(label(id))}<button type="button" data-remove="${kind}" data-id="${esc(id)}" aria-label="移除${esc(label(id))}">×</button></span>`).join('');}
function renderSelections(){
  setTrigger('category',state.categoryIds.length);setTrigger('destination',state.destinationIds.length);
  renderTags('category',state.categoryIds,id=>pathText(catById.get(id)));
  renderTags('destination',state.destinationIds,id=>pathText(destById.get(id)));
  renderTags('poi',state.poiIds,id=>poiById.get(id)?.name||id);
  $('poi-count').textContent=`已选 ${state.poiIds.length} 个POI`;
  const active=[];if(state.categoryIds.length)active.push(`品类 ${state.categoryIds.length} 项`);if(state.destinationIds.length)active.push(`目的地 ${state.destinationIds.length} 项`);if(state.poiIds.length)active.push(`POI ${state.poiIds.length} 项`);
  $('target-summary-title').textContent=active.length?`推送范围：${active.join(' + ')}`:'当前不限制品类、目的地和POI';
  $('target-summary-detail').textContent=active.length?'商家需同时满足已配置的维度；同一维度内命中任一选项即可。':'公告向所选业务线及供应商身份的商家展示。';
}
function closePickers(focus=false){const last=openPicker;['category','destination','poi'].forEach(kind=>{$(kind+'-panel').hidden=true;$(kind==='poi'?'poi-search':kind+'-trigger').setAttribute('aria-expanded','false');});openPicker=null;if(focus&&last){suppressPoiFocus=last==='poi';$(last==='poi'?'poi-search':last+'-trigger').focus();suppressPoiFocus=false;}}
function positionPanel(kind){const panel=$(kind+'-panel');panel.classList.remove('upward');const r=panel.getBoundingClientRect(),trigger=$(kind+'-picker').getBoundingClientRect();if(r.bottom>window.innerHeight-62&&trigger.top>r.height+76)panel.classList.add('upward');}
function open(kind){if(!isVisible())return;if(openPicker===kind&&kind!=='poi'){closePickers();return;}closePickers();openPicker=kind;$(kind+'-panel').hidden=false;$(kind==='poi'?'poi-search':kind+'-trigger').setAttribute('aria-expanded','true');if(kind==='category')renderCategory();if(kind==='destination')renderDestination();if(kind==='poi')searchPois();positionPanel(kind);}

function categoryRow(node,search=false){
  const status=categorySelectionStatus(state.categoryIds,node.id),branch=Boolean(node.children?.length);
  const extra=search?`<small class="search-path">${esc(pathText(node))}</small>`:branch&&status.count?`<small class="search-path">已选 ${status.count} / ${status.total}</small>`:'';
  return `<div class="tree-item ${categoryActive===node.id&&!search?'active':''}"><input type="checkbox" data-category-id="${esc(node.id)}" aria-label="${esc(node.name)}" aria-checked="${status.indeterminate?'mixed':status.checked?'true':'false'}" ${status.checked?'checked':''}><button type="button" data-category-open="${esc(node.id)}"><span>${esc(node.name)}${extra}</span>${branch?'<span class="tree-arrow">›</span>':''}</button></div>`;
}
function applyCategoryCheckboxStates(){
  $('category-columns').querySelectorAll('[data-category-id]').forEach(input=>{const status=categorySelectionStatus(state.categoryIds,input.dataset.categoryId);input.checked=status.checked;input.indeterminate=status.indeterminate;input.setAttribute('aria-checked',status.indeterminate?'mixed':status.checked?'true':'false');});
}
function renderCategory(){
  const query=$('category-search').value.trim().toLowerCase();
  if(query){const found=categoryNodes.filter(n=>pathText(n).toLowerCase().includes(query));$('category-columns').innerHTML=`<div class="tree-search-results">${found.length?found.map(n=>categoryRow(n,true)).join(''):'<div class="empty-state">未找到相关品类</div>'}</div>`;}
  else{const parent=catById.get(categoryActive)||catById.get(categories[0].id);$('category-columns').innerHTML=`<div class="tree-column"><div class="column-title">一级品类</div>${categories.map(n=>categoryRow(catById.get(n.id))).join('')}</div><div class="tree-column"><div class="column-title">${parent.children?.length?'二级品类':'叶子品类'} · ${esc(parent.name)}</div>${parent.children?.length?parent.children.map(n=>categoryRow(catById.get(n.id))).join(''):'<div class="tree-placeholder">该品类无二级分类<br>可直接勾选一级品类</div>'}</div>`;}
  applyCategoryCheckboxStates();
}
function selectCategory(id,checked){
  const node=catById.get(id);if(!node)return;
  state.categoryIds=toggleCategorySelection(state.categoryIds,id,checked);
  if(node.level===1&&node.children?.length&&!$('category-search').value.trim())categoryActive=id;
  changed();renderCategory();renderSelections();
  $('category-columns').querySelector(`[data-category-id="${id}"]`)?.focus({preventScroll:true});
}

function destinationRow(node,level){return `<div class="tree-item ${destinationPath[level]===node.id?'active':''}"><input type="checkbox" data-destination-id="${esc(node.id)}" aria-label="${esc(node.name)}" ${state.destinationIds.includes(node.id)?'checked':''}><button type="button" data-destination-open="${esc(node.id)}"><span>${esc(node.name)}</span>${node.children?.length?'<span class="tree-arrow">›</span>':''}</button></div>`;}
function renderDestination(){
  const query=$('destination-search').value.trim().toLowerCase();
  if(query){const found=destinationNodes.filter(n=>pathText(n).toLowerCase().includes(query));$('destination-columns').innerHTML=`<div class="tree-search-results">${found.length?found.map(n=>`<div class="tree-item"><input type="checkbox" data-destination-id="${esc(n.id)}" aria-label="${esc(n.name)}" ${state.destinationIds.includes(n.id)?'checked':''}><button type="button" data-destination-open="${esc(n.id)}"><span>${esc(n.name)}<small class="search-path">${esc(pathText(n))}</small></span></button></div>`).join(''):'<div class="empty-state">未找到相关目的地</div>'}</div>`;return;}
  const titles=['洲','国家','省份'];let nodes=destinations;const columns=[];
  const maxColumns=destinationPath[1]==='dest_china'?3:2;
  for(let level=0;level<maxColumns;level++){columns.push(`<div class="tree-column"><div class="column-title">${titles[level]}</div>${nodes?.length?nodes.map(n=>destinationRow(destById.get(n.id),level)).join(''):`<div class="tree-placeholder">${level?'请先选择洲名称':'暂无数据'}</div>`}</div>`);const active=nodes?.find(n=>n.id===destinationPath[level]);nodes=active?.children||[];}
  $('destination-columns').innerHTML=columns.join('');
}
function exploreDestination(id){const node=destById.get(id);if(!node)return;destinationPath=node.path.map(n=>n.id);$('destination-search').value='';renderDestination();}

function poiResultRows(results){return results.map(p=>`<label class="poi-result"><input type="checkbox" data-poi-id="${esc(p.id)}" aria-label="${esc(p.name)}" ${state.poiIds.includes(p.id)?'checked':''}><span><strong>${esc(p.name)}</strong><small>${esc(p.region)} · POI ID：${esc(p.id)}</small></span></label>`).join('');}
function searchPois(){
  clearTimeout(poiTimer);const request=++poiRequest,query=$('poi-search').value.trim().toLowerCase();$('poi-clear-query').hidden=!query;
  if(!query){$('poi-result-label').textContent='搜索POI';$('poi-results').innerHTML='<div class="empty-state">输入名称、地区或ID开始搜索<br><small>例如：上海、迪士尼、西湖</small></div>';return;}
  $('poi-result-label').textContent=`搜索“${$('poi-search').value.trim()}”`;$('poi-results').innerHTML='<div class="empty-state"><span class="loading-dot"></span>正在搜索POI…</div>';
  poiTimer=setTimeout(()=>{
    if(request!==poiRequest||!isVisible())return;
    if(demoNetwork==='fail'){$('poi-results').innerHTML='<div class="empty-state">POI搜索失败，请稍后重试<br><button type="button" id="poi-retry">重试</button></div>';return;}
    const results=demoNetwork==='empty'?[]:pois.filter(p=>[p.name,p.region,p.id,p.keywords?.join?.(' ')||p.keywords||'',p.pinyin||''].join(' ').toLowerCase().includes(query));
    $('poi-result-label').textContent=`“${$('poi-search').value.trim()}” · ${results.length} 个结果`;
    $('poi-results').innerHTML=results.length?poiResultRows(results):'<div class="empty-state">未找到相关POI<br><small>试试更短的名称、地区或POI ID</small></div>';positionPanel('poi');
  },320);
}

function error(id,message,input){$(id).textContent=message;if(input)$(input).classList.add('invalid');}
function validate(){clearErrors();let valid=true;
  if(!state.startDate||!state.endDate){error('dates-error','请选择完整的公告有效期');valid=false;}else if(state.endDate<state.startDate){error('dates-error','结束日期不能早于开始日期');valid=false;}
  if(state.audience==='type'&&!state.businessIds.length){error('business-error','请选择至少一条受众业务线');valid=false;}
  if(state.audience==='type'&&!state.identityIds.length){error('identity-error','请选择至少一种供应商身份');valid=false;}
  if(state.audience==='ids'&&!state.supplierIds.trim()){error('ids-error','请输入供应商ID','supplier-ids');valid=false;}
  if(!state.title.trim()){error('title-error','请输入公告标题','title');valid=false;}
  if(!state.body.trim()){error('body-error','请输入公告正文','body');valid=false;}
  if(!valid){document.querySelector('.error:not(:empty)')?.closest('.form-row')?.scrollIntoView({behavior:'smooth',block:'center'});toast('请补充必填信息');}return valid;
}
function persist(submitted=false){
  const next={...state,status:submitted?'已提交（模拟）':'草稿（模拟）'};
  const payload=buildPayload(next);payload.supplierIds=next.audience==='ids'?next.supplierIds.split(/[,，\s]+/).filter(Boolean):[];
  try{localStorage.setItem(STORAGE,JSON.stringify({state:next,payload}));}catch{toast('浏览器无法保存，请检查本地存储设置');return false;}
  state=next;lastSaved=payload;dirty=false;$('status-text').textContent=state.status;$('local-save-note').textContent='已保存至当前浏览器';toast(submitted?'已完成模拟提交，可在“查看保存数据”中检查':'草稿已保存至当前浏览器');return true;
}
let modalReturnFocus;
function modal(title,html,actions=[{label:'关闭',primary:true,action:()=>{$('modal').close();}}]){
  closePickers();modalReturnFocus=document.activeElement;$('modal-title').textContent=title;$('modal-content').innerHTML=html;$('modal-actions').innerHTML='';
  actions.forEach(action=>{const button=document.createElement('button');button.type='button';button.textContent=action.label;if(action.primary)button.className='primary';button.addEventListener('click',action.action);$('modal-actions').append(button);});
  if(!$('modal').open)$('modal').showModal();
}
$('modal-close').onclick=()=>$('modal').close();$('modal').addEventListener('close',()=>modalReturnFocus?.focus());
function scopeDescription(){const p=buildPayload(state);if(!p.targeting.enabled)return '当前受众下不启用品类、目的地、POI限制。';const rows=[];if(state.categoryIds.length)rows.push(`品类：${state.categoryIds.map(id=>pathText(catById.get(id))).join('、')}`);if(state.destinationIds.length)rows.push(`目的地：${state.destinationIds.map(id=>pathText(destById.get(id))).join('、')}`);if(state.poiIds.length)rows.push(`POI：${state.poiIds.map(id=>poiById.get(id)?.name||id).join('、')}`);return rows.length?rows.join('；')+'。已配置维度均需命中。':'品类、目的地、POI均不限。';}
function preview(phone=false){
  const article=`<article class="preview-article"><h2>${esc(state.title.trim()||'公告标题预览')}</h2><div class="preview-meta">${esc(state.startDate||'开始日期')} — ${esc(state.endDate||'结束日期')} · ${state.mustRead?'必读公告':'普通公告'}</div><div class="preview-body">${esc(state.body.trim()||'这里将展示公告正文。')}</div></article>`;
  modal(phone?'App预览（模拟）':'公告预览（模拟）',`<div class="note-box">此预览使用当前未保存的表单内容。<br>${esc(scopeDescription())}</div>${phone?`<div class="phone-frame"><div class="phone-top">9:41　　公告详情</div>${article}</div>`:article}`);
}
function loadScenario(filled=false){
  closePickers();clearErrors();state=fresh();state.audience='type';state.businessIds=['activity'];state.identityIds=identities.map(n=>n.id);state.startDate='2026-12-09';state.endDate='2026-12-31';state.title='景点玩乐商品服务规则更新通知';state.body='各位商家：\n\n为提升游客体验，请及时查看并确认最新的景点玩乐商品服务规则，完善商品信息与服务保障。\n\n感谢您的支持与配合。';
  if(filled){state.categoryIds=[categories[0].children[0].id];state.destinationIds=[destinations[0].id];state.poiIds=[pois[0].id];}
  categoryActive=categories[0].id;destinationPath=[];$('category-search').value='';$('destination-search').value='';$('poi-search').value='';$('poi-clear-query').hidden=true;changed();renderBase();window.scrollTo({top:0,behavior:'smooth'});toast(filled?'已加载示例，可继续修改各项配置':'已进入仅景点玩乐配置，三个新字段均可选');
}
function savedData(){modal('模拟保存数据',lastSaved?`<div class="note-box">下方为最近一次本地保存结果。当前未保存的修改不在其中；切换到不适用的受众后，三个推送维度将排除。</div><pre>${esc(JSON.stringify(lastSaved,null,2))}</pre>`:'<div class="empty-state">尚无保存记录<br>填写表单后点击“保存”即可查看</div>');}
function inspect(){
  if(state.audience!=='type'||!state.businessIds.length||!state.identityIds.length){toast('模拟商家匹配需要选择指定类型、业务线及供应商身份');return;}
  modal('模拟商家匹配',`<div class="note-box">按当前表单校验商家属性；各配置维度分别匹配商家旗下商品，再取 AND。空维度不限。</div><select class="merchant-select" id="merchant-select" aria-label="选择模拟商家">${merchants.map(m=>`<option value="${esc(m.id)}">${esc(m.name)} · ${esc(m.id)}</option>`).join('')}</select><div id="merchant-output"></div>`);
  $('merchant-select').onchange=renderMerchant;renderMerchant();
}
function renderMerchant(){
  const merchant=merchants.find(m=>m.id===$('merchant-select').value),result=matchMerchant(buildPayload(state),merchant);
  $('merchant-output').innerHTML=`<div class="merchant-card"><strong>${esc(merchant.name)}</strong><div class="product-line">业务线：${esc(merchant.businessIds.map(id=>nodeName(businesses,id)).join('、'))}</div><div class="product-line">身份：${esc(merchant.identityIds.map(id=>nodeName(identities,id)).join('、'))}</div>${merchant.products.map(p=>`<div class="product-line">${esc(pathText(catById.get(p.categoryId)))} · ${esc(pathText(destById.get(p.destinationId)))} · ${esc(poiById.get(p.poiId)?.name||p.poiId||'无POI')}</div>`).join('')}</div><div class="merchant-result ${result.matches?'pass':'fail'}">${result.matches?'✓ 该商家可以看到此公告':'× 该商家不会看到此公告'}</div>${result.checks.map(c=>`<div class="match-row"><span class="${c.pass?'pass':'fail'}">${c.pass?'✓':'×'}</span>${esc(c.label)} · ${esc(c.detail)}</div>`).join('')}`;
}
function guide(){modal('交互说明与演示控制',`<p>沿用真实公告创建页的布局、受众选项及底部按钮，仅对景点玩乐定向配置作本期改动。</p><table class="guide-table"><tr><th>场景</th><th>交互规则</th></tr><tr><td>字段显隐</td><td>指定类型，且业务线仅景点玩乐时显示三字段。多选业务线或切换受众后隐藏，草稿保留，保存排除。</td></tr><tr><td>品类</td><td>勾选一级默认全选其下二级，支持取消部分二级，一级显示半选短横线。无二级的一级品类可直接选中；始终保存叶子品类及其所属一级ID。</td></tr><tr><td>目的地</td><td>洲 / 国家 / 省份三级；仅中国大陆展开省份，其他国家为叶子。点击名称展开，勾选框独立选择；选父级包含下级，不自动勾选子级。</td></tr><tr><td>POI</td><td>输入关键词搜索，多选、删除、清空。跨关键词保留已选，按POI ID去重。</td></tr><tr><td>推送范围</td><td>空值不限。各已配置维度 AND；每个维度内部 OR。按商家旗下商品分别匹配各维度。</td></tr><tr><td>保存与提交</td><td>保存可存不完整草稿；保存并提交校验有效期、受众、身份和内容后进行模拟提交。刷新回显最近保存状态。</td></tr></table><h4 class="guide-section">模拟POI搜索状态</h4><select id="network-mode" aria-label="模拟POI搜索状态"><option value="normal">正常返回</option><option value="fail">搜索失败</option><option value="empty">空结果</option></select><p class="helper">此控制仅用于演示；恢复正常后重新输入关键词或点重试。所有数据均为虚构数据，真实业务接口尚未联调。</p><p><a href="README.md" target="_blank">打开完整交互说明</a></p>`);$('network-mode').value=demoNetwork;$('network-mode').onchange=e=>demoNetwork=e.target.value;}

$('audience').onchange=e=>{state.audience=e.target.value;changed();clearErrors();renderVisibility();renderSelections();};
$('businesses').onchange=e=>{if(e.target.matches('input')){toggleArray('businessIds',e.target.value,e.target.checked);clearErrors();renderVisibility();renderSelections();}};
$('identities').onchange=e=>{if(e.target.matches('input')){toggleArray('identityIds',e.target.value,e.target.checked);clearErrors();}};
['startDate','endDate','title','body','tag','supplierIds'].forEach(key=>{const id={startDate:'start-date',endDate:'end-date',supplierIds:'supplier-ids'}[key]||key;$(id).addEventListener('input',e=>{state[key]=e.target.value;changed();});});
document.querySelectorAll('input[name=mustRead]').forEach(n=>n.onchange=()=>{state.mustRead=n.value==='yes';changed();});
$('category-trigger').onclick=()=>open('category');$('destination-trigger').onclick=()=>open('destination');
$('category-search').oninput=renderCategory;$('destination-search').oninput=renderDestination;
$('poi-search').addEventListener('focus',()=>{if(!suppressPoiFocus&&openPicker!=='poi')open('poi');});$('poi-search').addEventListener('click',()=>{if(openPicker!=='poi')open('poi');});$('poi-search').addEventListener('input',()=>{if(openPicker!=='poi')open('poi');else searchPois();});
$('poi-clear-query').onclick=()=>{$('poi-search').value='';searchPois();$('poi-search').focus();};
document.addEventListener('change',e=>{const n=e.target;if(n.dataset.categoryId)selectCategory(n.dataset.categoryId,n.checked);if(n.dataset.destinationId){toggleArray('destinationIds',n.dataset.destinationId,n.checked);if(n.checked){const node=destById.get(n.dataset.destinationId);if(node?.level<=2){destinationPath=node.path.map(n=>n.id);renderDestination();$('destination-columns').querySelector(`[data-destination-id="${node.id}"]`)?.focus({preventScroll:true});}}renderSelections();}if(n.dataset.poiId){toggleArray('poiIds',n.dataset.poiId,n.checked);renderSelections();}});
document.addEventListener('click',e=>{
  const n=e.target.closest('button');if(!n)return;
  if(n.dataset.categoryOpen){const node=catById.get(n.dataset.categoryOpen);categoryActive=node.level===1?node.id:node.parentId;$('category-search').value='';renderCategory();}
  if(n.dataset.destinationOpen)exploreDestination(n.dataset.destinationOpen);
  if(n.dataset.close)closePickers(true);
  if(n.dataset.clear){state[`${n.dataset.clear==='destination'?'destination':n.dataset.clear}Ids`]=[];changed();renderSelections();if(n.dataset.clear==='category')renderCategory();if(n.dataset.clear==='destination')renderDestination();if(n.dataset.clear==='poi')searchPois();}
  if(n.dataset.remove){const key=n.dataset.remove+'Ids';state[key]=state[key].filter(id=>id!==n.dataset.id);changed();renderSelections();if(openPicker==='category')renderCategory();if(openPicker==='destination')renderDestination();if(openPicker==='poi')searchPois();}
  if(n.id==='poi-retry')searchPois();
});
document.addEventListener('pointerdown',e=>{if(openPicker&&!e.target.closest('.picker'))closePickers();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openPicker){e.preventDefault();closePickers(true);}});
window.addEventListener('resize',()=>{if(openPicker)positionPanel(openPicker);});
$('announcement-form').onsubmit=e=>e.preventDefault();
$('scenario').onclick=()=>loadScenario();$('filled-scenario').onclick=()=>loadScenario(true);$('inspect').onclick=inspect;$('saved-data').onclick=savedData;$('guide').onclick=guide;
$('preview').onclick=()=>preview();$('app-preview').onclick=()=>preview(true);$('save').onclick=()=>{closePickers();persist();};
$('submit').onclick=()=>{closePickers();if(!validate())return;modal('保存并提交（模拟）',`<p>将保存当前公告并完成模拟提交。</p><div class="note-box">${esc(scopeDescription())}</div><p class="helper">此操作仅写入当前浏览器，不会创建真实公告或向商家发送通知。</p>`,[{label:'取消',action:()=>$('modal').close()},{label:'确认模拟提交',primary:true,action:()=>{if(persist(true))$('modal').close();}}]);};
$('cancel').onclick=()=>{if(!dirty){toast('当前没有未保存的修改');return;}modal('放弃未保存的修改？','<p>将恢复最近一次保存的草稿；没有保存记录时恢复为新建状态。</p>',[{label:'继续编辑',action:()=>$('modal').close()},{label:'放弃修改',primary:true,action:()=>{try{const saved=JSON.parse(localStorage.getItem(STORAGE));state=saved?.state?{...fresh(),...saved.state}:fresh();}catch{state=fresh();}dirty=false;clearErrors();renderBase();$('modal').close();toast('已恢复最近保存的状态');}}]);};
$('reset').onclick=()=>modal('重置原型？','<p>清空此原型在当前浏览器的模拟保存记录，恢复默认新建状态。</p>',[{label:'取消',action:()=>$('modal').close()},{label:'重置',primary:true,action:()=>{try{localStorage.removeItem(STORAGE);}catch{}state=fresh();lastSaved=null;dirty=false;demoNetwork='normal';categoryActive=categories[0].id;destinationPath=[];$('category-search').value='';$('destination-search').value='';$('poi-search').value='';$('poi-clear-query').hidden=true;$('attachment').value='';$('attachment-name').textContent='';$('local-save-note').textContent='';clearErrors();renderBase();$('modal').close();window.scrollTo({top:0});toast('已恢复默认新建状态');}}]);
$('attachment').onchange=e=>{const file=e.target.files[0];if(!file)return;if(file.size>10*1024*1024){e.target.value='';toast('单个文件大小不能超过10MB');return;}$('attachment-name').textContent=`${file.name}（本地演示，未上传）`;toast('已选择本地附件，仅演示文件选择');};
renderBase();if(lastSaved)$('local-save-note').textContent='已恢复当前浏览器保存的草稿';
