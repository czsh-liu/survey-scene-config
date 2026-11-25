(function () {
  'use strict';
  // Offline prototype data. Translation keys and historical maintainers are examples.
  // Catalog IDs retain the order of the supplied appendix tables.
  const businesses = Object.freeze(['公共', '度假', '景玩', '用车', '邮轮', '签证']);
  const triggers = Object.freeze(['流程成功触发', '浏览时弹窗', '页面嵌入', '常驻按钮']);
  const localeOptions = Object.freeze([
    {code: 'zh-CN', label: '简体中文'}, {code: 'zh-TW', label: '繁体中文'},
    {code: 'en-US', label: '英文'}, {code: 'ja-JP', label: '日文'},
    {code: 'ko-KR', label: '韩文'}, {code: 'th-TH', label: '泰文'}
  ].map(item => Object.freeze(item)));
  const seedReasons = Object.freeze([{"id":1,"description":"指标口径看不懂"},{"id":2,"description":"缺少同行参照和趋势对比"},{"id":3,"description":"找不到想要的数据"},{"id":4,"description":"数据不够及时"},{"id":5,"description":"数据与实际经营对不上"},{"id":6,"description":"看完数据不知道下一步怎么做"},{"id":7,"description":"移动端功能不全"},{"id":8,"description":"其他（自定义填写）"},{"id":9,"description":"拟合NPS的计算口径看不懂"},{"id":10,"description":"考核结果与实际经营感受不一致"},{"id":11,"description":"NPS明细导出的字段不够用"},{"id":12,"description":"看完不知道该怎么提升NPS"},{"id":13,"description":"指标统计口径看不懂"},{"id":14,"description":"缺少数据导出"},{"id":15,"description":"排名下降找不到原因"},{"id":16,"description":"提升建议太笼统不知道怎么操作"},{"id":17,"description":"排名数据更新不够及时"},{"id":18,"description":"不知道各指标对排名的影响程度"},{"id":19,"description":"功能不会使用"},{"id":20,"description":"功能不够便捷"},{"id":21,"description":"找不到想要的功能"},{"id":22,"description":"页面加载不流畅"},{"id":23,"description":"页面经常报错"},{"id":24,"description":"字段含义不明"},{"id":25,"description":"规则校验复杂"},{"id":26,"description":"功能指引缺失"},{"id":27,"description":"翻译质量问题"},{"id":28,"description":"部分订单无法发起退订"},{"id":29,"description":"信息缺失"},{"id":30,"description":"缺少想要的数据"},{"id":31,"description":"缺少问题的诊断"},{"id":32,"description":"商户评级的规则看不懂"},{"id":33,"description":"考核明细的数据不够看"},{"id":34,"description":"看完不知道该怎么提升我的评级"},{"id":35,"description":"数据与考核结果对不上"},{"id":36,"description":"申诉规则不清楚"},{"id":37,"description":"不知道怎么申诉"},{"id":38,"description":"申诉后想要获得更多进度的信息"},{"id":39,"description":"功能操作步骤复杂"},{"id":40,"description":"缺少想要的功能"},{"id":41,"description":"页面杂乱"},{"id":42,"description":"页面加载不流畅、卡顿"},{"id":43,"description":"提示文案不清晰"},{"id":44,"description":"不清楚操作流程"},{"id":45,"description":"AI汇总不好用"},{"id":46,"description":"资金总览数据不全"},{"id":47,"description":"账单管理和发票管理列出的待办事项不全"},{"id":48,"description":"系统经常报错"},{"id":49,"description":"不清楚首页操作流程"},{"id":50,"description":"账单操作步骤复杂"},{"id":51,"description":"上传和下载发票步骤复杂"},{"id":52,"description":"与我无关公告太多"},{"id":53,"description":"必读公告弹窗太多"},{"id":54,"description":"搜索麻烦"},{"id":55,"description":"公告看不懂"},{"id":56,"description":"APP端不能搜索公告"},{"id":57,"description":"消息太多"},{"id":58,"description":"消息分类不明"},{"id":59,"description":"消息通知遗漏"},{"id":60,"description":"事件太多"},{"id":61,"description":"事件分类检索能力弱"},{"id":62,"description":"事件描述不清晰"},{"id":63,"description":"找不到需要的功能入口"},{"id":64,"description":"搜索不准/搜不到"},{"id":65,"description":"推荐内容与我的业务无关"},{"id":66,"description":"页面加载慢"},{"id":67,"description":"页面信息太多不知道从哪看"},{"id":68,"description":"自助工具解决不了我的问题"},{"id":69,"description":"分类层级太深，找不到对应文章"},{"id":70,"description":"搜不到/搜索结果不准"},{"id":71,"description":"文章内容过时，与系统现状不一致"},{"id":72,"description":"只有结论没有操作步骤或截图"},{"id":73,"description":"同一问题多篇文章说法不一"},{"id":74,"description":"没有覆盖我遇到的问题"},{"id":75,"description":"不知道规则在哪个分类下"},{"id":76,"description":"规则表述看不懂"},{"id":77,"description":"更新不及时，看到的不是最新版"},{"id":78,"description":"没有生效时间和版本记录"},{"id":79,"description":"中英文表述不一致"},{"id":80,"description":"多份规则互相矛盾"},{"id":81,"description":"课程内容太基础"},{"id":82,"description":"视频太长、没有重点"},{"id":83,"description":"更新不及时"},{"id":84,"description":"缺少实操演示"},{"id":85,"description":"与我的业务线不相关"},{"id":86,"description":"不能倍速/断点续播"},{"id":87,"description":"筛选和操作不便捷"},{"id":88,"description":"问题描述看不懂，不知道如何修改"},{"id":89,"description":"判定结果和实际情况对不上（误判）"},{"id":90,"description":"判定是对的，但整改很费力，整改时间太紧"},{"id":91,"description":"通知不够及时"},{"id":92,"description":"问题描述看不懂"},{"id":93,"description":"不支持自动申诉（自定义填写）"}].map(item => Object.freeze({...item, sharkkey: ''})));
  const seedGroups = [{"id":1,"name":"度假-商品","business":"度假","module":"商品"},{"id":2,"name":"度假-订单（线路类）","business":"度假","module":"订单（线路类）"},{"id":3,"name":"度假-订单（定制）","business":"度假","module":"订单（定制）"},{"id":4,"name":"度假-行中","business":"度假","module":"行中"},{"id":5,"name":"度假-数据参谋","business":"度假","module":"数据参谋"},{"id":6,"name":"度假-售前","business":"度假","module":"售前"},{"id":7,"name":"景玩-商品","business":"景玩","module":"商品"},{"id":8,"name":"景玩-订单","business":"景玩","module":"订单"},{"id":9,"name":"景玩-行中","business":"景玩","module":"行中"},{"id":10,"name":"景玩-数据参谋","business":"景玩","module":"数据参谋"},{"id":11,"name":"公共-结算","business":"公共","module":"结算"},{"id":12,"name":"公共-触达","business":"公共","module":"触达"},{"id":13,"name":"公共-商服","business":"公共","module":"商服"},{"id":14,"name":"公共-营销","business":"公共","module":"营销"},{"id":15,"name":"公共-入驻签约","business":"公共","module":"入驻签约"},{"id":16,"name":"公共-治理","business":"公共","module":"治理"},{"id":17,"name":"邮轮-商品","business":"邮轮","module":"商品"},{"id":18,"name":"邮轮-订单","business":"邮轮","module":"订单"},{"id":19,"name":"邮轮-VBK团","business":"邮轮","module":"VBK团"}];
  const seedScenes = [{"id":1,"name":"产品上下线","business":"度假","trigger":"流程成功触发","terminal":"PC","question":"你对产品上下线的功能是否满意？","questionKey":"vbk.ups.scene_1.question","groupId":1,"locales":["zh-CN"],"reasonIds":[],"owner":"黎烨华","status":"online"},{"id":2,"name":"批量修改产品信息","business":"度假","trigger":"流程成功触发","terminal":"PC","question":"你对批量修改产品信息的功能是否满意？","questionKey":"vbk.ups.scene_2.question","groupId":1,"locales":["zh-CN"],"reasonIds":[],"owner":"黎烨华","status":"online"},{"id":3,"name":"新建资源","business":"度假","trigger":"流程成功触发","terminal":"PC","question":"你对创建资源的功能是否满意？","questionKey":"vbk.ups.scene_3.question","groupId":1,"locales":["zh-CN"],"reasonIds":[],"owner":"黎烨华","status":"offline"},{"id":4,"name":"数据参谋整体看数调研","business":"度假","trigger":"浏览时弹窗","terminal":"PC","question":"你对数据参谋的看数体验是否满意？","questionKey":"vbk.ups.scene_4.question","groupId":5,"locales":["zh-CN"],"reasonIds":[1,2,3,4,5,6,7,8],"owner":"陈程","status":"online"},{"id":5,"name":"新建/编辑商品流程","business":"景玩","trigger":"流程成功触发","terminal":"PC","question":"你对本次产品录入体验是否满意？","questionKey":"vbk.ups.scene_5.question","groupId":7,"locales":["zh-CN","zh-TW","en-US","ja-JP","ko-KR","th-TH"],"reasonIds":[24,25,26,27],"owner":"杨岳","status":"online"},{"id":6,"name":"新建/编辑商品流程","business":"景玩","trigger":"流程成功触发","terminal":"APP","question":"你对本次产品录入体验是否满意？","questionKey":"vbk.ups.scene_6.question","groupId":7,"locales":["zh-CN"],"reasonIds":[24,25,26,27],"owner":"杨岳","status":"offline"},{"id":7,"name":"公告中心列表嵌入","business":"公共","trigger":"页面嵌入","terminal":"PC","question":"你对公告中心使用体验是否满意？","questionKey":"vbk.ups.scene_7.question","groupId":12,"locales":["zh-CN","zh-TW","en-US","ja-JP","ko-KR","th-TH"],"reasonIds":[52,53,54,55],"owner":"刘家鹏","status":"online"},{"id":8,"name":"公告中心列表嵌入","business":"公共","trigger":"页面嵌入","terminal":"APP","question":"你对公告中心使用体验是否满意？","questionKey":"vbk.ups.scene_8.question","groupId":12,"locales":["zh-CN","zh-TW","en-US","ja-JP","ko-KR","th-TH"],"reasonIds":[52,53,56,55],"owner":"刘家鹏","status":"offline"},{"id":9,"name":"订单详情整体功能","business":"度假","trigger":"常驻按钮","terminal":"PC","question":"你对订单页面的信息与功能是否满意？","questionKey":"vbk.ups.scene_9.question","groupId":null,"locales":["zh-CN"],"reasonIds":[],"owner":"方世向","status":"online"},{"id":10,"name":"商服大厅首页整体体验","business":"公共","trigger":"页面嵌入","terminal":"PC","question":"你对商家服务大厅的使用体验是否满意？","questionKey":"vbk.ups.scene_10.question","groupId":13,"locales":["zh-CN","zh-TW","en-US","ja-JP","ko-KR","th-TH"],"reasonIds":[63,64,65,66,67,68],"owner":"谢金玲","status":"online"},{"id":11,"name":"知识库首页文章列表","business":"公共","trigger":"页面嵌入","terminal":"PC","question":"你对知识库的内容与查找体验是否满意？","questionKey":"vbk.ups.scene_11.question","groupId":13,"locales":["zh-CN","zh-TW","en-US","ja-JP","ko-KR","th-TH"],"reasonIds":[69,70,71,72,73,74],"owner":"谢金玲","status":"online"},{"id":12,"name":"结算账单页","business":"公共","trigger":"浏览时弹窗","terminal":"PC","question":"你对结算账单的功能是否满意？","questionKey":"vbk.ups.scene_12.question","groupId":11,"locales":["zh-CN","zh-TW","en-US","ja-JP","ko-KR","th-TH"],"reasonIds":[39,40,41,42,43,44],"owner":"严思奇","status":"online"},{"id":13,"name":"结算首页","business":"公共","trigger":"浏览时弹窗","terminal":"APP","question":"你对结算首页是否满意？","questionKey":"vbk.ups.scene_13.question","groupId":11,"locales":["zh-CN"],"reasonIds":[46,47,39,40,41,42,48,43,49],"owner":"严思奇","status":"offline"},{"id":14,"name":"邮轮商品上下线","business":"邮轮","trigger":"流程成功触发","terminal":"PC","question":"你对创建产品的功能是否满意？","questionKey":"vbk.ups.scene_14.question","groupId":17,"locales":["zh-CN"],"reasonIds":[],"owner":"王欢","status":"online"},{"id":15,"name":"用车订单服务反馈","business":"用车","trigger":"常驻按钮","terminal":"APP","question":"你对用车订单的操作体验是否满意？","questionKey":"vbk.ups.scene_15.question","groupId":null,"locales":["zh-CN"],"reasonIds":[20,21,22,23,8],"owner":"演示用户","status":"offline"},{"id":16,"name":"签证申请服务反馈","business":"签证","trigger":"常驻按钮","terminal":"PC","question":"你对签证申请的操作体验是否满意？","questionKey":"vbk.ups.scene_16.question","groupId":null,"locales":["zh-CN"],"reasonIds":[],"owner":"演示用户","status":"offline"}];
  const currentUser = '演示用户';
  const storageKey = 'vbk-survey-admin-prototype-v2';
  const schemaVersion = 2;
  const clone = value => JSON.parse(JSON.stringify(value));
  const text = value => typeof value === 'string' ? value.trim() : '';
  const length = value => Array.from(text(value)).length;
  const localeCodes = new Set(localeOptions.map(item => item.code));
  const listeners = new Set();
  let persistent = true;
  let state = {version: schemaVersion, groups: clone(seedGroups), scenes: clone(seedScenes), reasons: clone(seedReasons), nextSceneId: 17, nextGroupId: 20, nextReasonId: 94};

  function identifier(value) {
    if (value === null || value === undefined || value === '') return null;
    const number = typeof value === 'number' ? value : Number(value);
    return Number.isSafeInteger(number) && number > 0 ? number : NaN;
  }
  function unique(values) { return [...new Set(values)]; }
  function normalizeScene(data) {
    data = data && typeof data === 'object' ? data : {};
    const trigger = text(data.trigger);
    return {
      name: text(data.name), business: text(data.business), trigger,
      terminal: text(data.terminal), question: text(data.question),
      questionKey: text(data.questionKey), groupId: identifier(data.groupId),
      locales: Array.isArray(data.locales) ? unique(data.locales.map(text)) : [],
      reasonIds: Array.isArray(data.reasonIds) ? unique(data.reasonIds.map(identifier)) : []
    };
  }
  function checkScene(data, groups, reasons) {
    const row = normalizeScene(data);
    const reasonCodes = new Set(reasons.map(item => item.id));
    const errors = {};
    if (!row.name) errors.name = '请填写调研场景名称';
    else if (length(row.name) > 20) errors.name = '调研场景名称最多20个字';
    if (!businesses.includes(row.business)) errors.business = '请选择业务线';
    if (!triggers.includes(row.trigger)) errors.trigger = '请选择触发方式';
    if (!['APP', 'PC'].includes(row.terminal)) errors.terminal = '请选择APP或PC';
    if (!row.question) errors.question = '请填写调研问题';
    else if (length(row.question) > 50) errors.question = '调研问题最多50个字';
    if (!row.questionKey) errors.questionKey = '请填写问题sharkkey';
    if (row.groupId === null) {
      if (row.trigger !== '常驻按钮') errors.groupId = '请选择防打扰分组';
    } else if (!groups.some(item => item.id === row.groupId)) errors.groupId = '请选择有效的防打扰分组';
    if (!row.locales.length) errors.locales = '请至少选择一种语种';
    else if (row.locales.some(code => !localeCodes.has(code))) errors.locales = '请选择有效的语种';
    if (row.reasonIds.length > 9) errors.reasonIds = '最多选择9个不满原因选项';
    else if (row.reasonIds.some(id => !reasonCodes.has(id))) errors.reasonIds = '请选择字典中的不满原因选项';
    if (data && data.reasonIds != null && !Array.isArray(data.reasonIds)) errors.reasonIds = '请选择字典中的不满原因选项';
    return errors;
  }
  function validateScene(data) { return checkScene(data, state.groups, state.reasons); }
  function dataError(message, fieldErrors) {
    const error = new Error(message);
    if (fieldErrors) error.fieldErrors = fieldErrors;
    return error;
  }
  function validSnapshot(snapshot) {
    if (!snapshot || snapshot.version !== schemaVersion || !Array.isArray(snapshot.groups) || !Array.isArray(snapshot.scenes)) return false;
    const groups = snapshot.groups;
    if (!groups.length || groups.some(item => !item || !Number.isSafeInteger(item.id) || item.id < 1 || !businesses.includes(item.business) || !text(item.module) || item.name !== item.business + '-' + text(item.module))) return false;
    if (new Set(groups.map(item => item.id)).size !== groups.length || new Set(groups.map(item => item.name)).size !== groups.length) return false;
    const reasons = snapshot.reasons === undefined ? state.reasons : snapshot.reasons;
    if (!Array.isArray(reasons) || reasons.some(item => !item || !Number.isSafeInteger(item.id) || item.id < 1 || !text(item.description))) return false;
    if (new Set(reasons.map(item => item.id)).size !== reasons.length || new Set(reasons.map(item => text(item.description))).size !== reasons.length) return false;
    const scenes = snapshot.scenes;
    if (scenes.some(item => !item || !Number.isSafeInteger(item.id) || item.id < 1 || !['online', 'offline'].includes(item.status) || !text(item.owner) || Object.keys(checkScene(item, groups, reasons)).length)) return false;
    if (new Set(scenes.map(item => item.id)).size !== scenes.length) return false;
    return true;
  }
  function adoptSnapshot(snapshot) {
    // Remove obsolete success-copy settings while preserving every other saved value.
    const scenes = clone(snapshot.scenes);
    // Older v2 snapshots have no dictionary; retain current reasons when they arrive.
    const reasonSource = snapshot.reasons === undefined ? state.reasons : snapshot.reasons;
    const reasons = reasonSource.map(item => ({id: item.id, description: text(item.description), sharkkey: text(item.sharkkey)}));
    const nextReasonId = Math.max(state.nextReasonId, Number.isSafeInteger(snapshot.nextReasonId) ? snapshot.nextReasonId : 94, 94, ...reasons.map(item => item.id + 1));
    const migrated = snapshot.reasons === undefined || snapshot.nextReasonId !== nextReasonId || reasonSource.some(item => item.description !== text(item.description) || item.sharkkey !== text(item.sharkkey)) || scenes.some(row => 'success' in row || 'successKey' in row);
    scenes.forEach(row => { delete row.success; delete row.successKey; });
    state = {
      version: schemaVersion, groups: clone(snapshot.groups), scenes, reasons,
      nextSceneId: Math.max(Number.isSafeInteger(snapshot.nextSceneId) ? snapshot.nextSceneId : 1, 1, ...snapshot.scenes.map(item => item.id + 1)),
      nextGroupId: Math.max(Number.isSafeInteger(snapshot.nextGroupId) ? snapshot.nextGroupId : 1, 1, ...snapshot.groups.map(item => item.id + 1)),
      nextReasonId
    };
    return migrated;
  }
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    if (validSnapshot(saved) && adoptSnapshot(saved)) persist();
  } catch (_) { persistent = false; }
  function persist() {
    try { window.localStorage.setItem(storageKey, JSON.stringify(state)); persistent = true; }
    catch (_) { persistent = false; }
  }
  function notify() {
    listeners.forEach(fn => { try { fn(); } catch (error) { console.error(error); } });
  }
  function commit() { persist(); notify(); }
  function getGroups() { return clone(state.groups); }
  function getReasons() { return clone(state.reasons); }
  function getScenes() { return clone(state.scenes); }
  function getScene(id) {
    const row = state.scenes.find(item => item.id === identifier(id));
    return row ? clone(row) : null;
  }
  function saveScene(data, id = null) {
    const errors = validateScene(data);
    if (Object.keys(errors).length) throw dataError('请检查必填字段及选项', errors);
    const normalized = normalizeScene(data);
    let row;
    if (id === null || id === undefined) {
      row = {...normalized, id: state.nextSceneId++, owner: currentUser, status: 'offline'};
      state.scenes.push(row);
    } else {
      row = state.scenes.find(item => item.id === identifier(id));
      if (!row) throw dataError('该调研场景不存在');
      Object.assign(row, normalized, {owner: currentUser});
    }
    commit();
    return clone(row);
  }
  function setStatus(id, status) {
    if (!['online', 'offline'].includes(status)) throw dataError('配置状态仅支持已上线或未上线');
    const row = state.scenes.find(item => item.id === identifier(id));
    if (!row) throw dataError('该调研场景不存在');
    row.status = status;
    commit();
    return clone(row);
  }
  function normalizedGroup(data) {
    const business = text(data && data.business);
    const module = text(data && data.module);
    const fields = {};
    if (!businesses.includes(business)) fields.business = '请选择业务线';
    if (!module) fields.module = '请填写模块名称';
    if (Object.keys(fields).length) throw dataError('请填写分组信息', fields);
    return {business, module, name: business + '-' + module};
  }
  function addGroup(data) {
    const normalized = normalizedGroup(data);
    if (state.groups.some(item => item.name === normalized.name)) throw dataError('该防打扰分组已存在', {module: '该防打扰分组已存在'});
    const row = {id: state.nextGroupId++, ...normalized};
    state.groups.push(row);
    commit();
    return clone(row);
  }
  function updateGroup(id, data) {
    const groupId = identifier(id);
    const row = state.groups.find(item => item.id === groupId);
    if (!row) throw dataError('该防打扰分组不存在');
    const normalized = normalizedGroup(data);
    if (state.groups.some(item => item.id !== groupId && item.name === normalized.name)) throw dataError('该防打扰分组已存在', {module: '该防打扰分组已存在'});
    Object.assign(row, normalized);
    commit();
    return clone(row);
  }
  function normalizedReason(data, reasonId = null) {
    const description = text(data && data.description);
    const sharkkey = text(data && data.sharkkey);
    const fields = {};
    if (!description) fields.description = '请填写不满原因描述';
    else if (state.reasons.some(item => item.id !== reasonId && item.description === description)) fields.description = '该不满原因描述已存在';
    if (!sharkkey) fields.sharkkey = '请填写不满原因sharkkey';
    if (Object.keys(fields).length) throw dataError(fields.description || fields.sharkkey, fields);
    return {description, sharkkey};
  }
  function addReason(data) {
    const normalized = normalizedReason(data);
    const row = {id: state.nextReasonId++, ...normalized};
    state.reasons.push(row);
    commit();
    return clone(row);
  }
  function updateReason(id, data) {
    const reasonId = identifier(id);
    const row = state.reasons.find(item => item.id === reasonId);
    if (!row) throw dataError('该不满原因不存在');
    Object.assign(row, normalizedReason(data, reasonId));
    commit();
    return clone(row);
  }
  function subscribe(fn) {
    if (typeof fn !== 'function') throw new TypeError('subscribe需要回调函数');
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('storage', event => {
      if (event.key !== storageKey || !event.newValue) return;
      try {
        const snapshot = JSON.parse(event.newValue);
        if (validSnapshot(snapshot)) {
          if (adoptSnapshot(snapshot)) persist();
          notify();
        }
      } catch (_) { /* Ignore incomplete or incompatible prototype data. */ }
    });
  }
  window.SurveyData = Object.freeze({
    businesses, triggers, localeOptions, currentUser,
    get reasons() { return getReasons(); },
    getGroups, getScenes, getScene, validateScene, saveScene, setStatus,
    getReasons, addReason, updateReason, addGroup, updateGroup, subscribe,
    isPersistent: () => persistent
  });
})();
