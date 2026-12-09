/**
 * 公告定向的模拟数据和纯函数。所有标识均为演示数据，不调用真实接口。
 * 同一维度内 OR，启用的维度间 AND；商家在每个维度拥有任一命中商品即可，
 * 不要求同一商品同时满足全部维度。
 */
export const categories = [
  { id: 'cat_ticket', name: '景点门票', children: [
    { id: 'cat_ticket_themepark', name: '主题乐园' },
    { id: 'cat_ticket_scenic', name: '自然景观' },
    { id: 'cat_ticket_landmark', name: '城市地标' },
    { id: 'cat_ticket_museum', name: '博物馆 / 展馆' },
    { id: 'cat_ticket_show', name: '演出 / 赛事' },
    { id: 'cat_ticket_zoo', name: '动物园 / 海洋馆' }
  ] },
  { id: 'cat_daytour', name: '一日游', children: [
    { id: 'cat_daytour_city', name: '城市一日游' },
    { id: 'cat_daytour_outdoor', name: '户外一日游' },
    { id: 'cat_daytour_private', name: '私家一日游' }
  ] },
  { id: 'cat_transport', name: '交通接驳', children: [
    { id: 'cat_transport_airport', name: '接送机' },
    { id: 'cat_transport_charter', name: '当地包车' },
    { id: 'cat_transport_bus', name: '观光巴士' }
  ] },
  { id: 'cat_service', name: '旅行服务', children: [
    { id: 'cat_service_guide', name: '导游 / 讲解' },
    { id: 'cat_service_wifi', name: 'Wi-Fi / 电话卡' },
    { id: 'cat_service_luggage', name: '行李寄存' }
  ] },
  { id: 'cat_food', name: '餐饮美食', children: [
    { id: 'cat_food_meal', name: '特色餐饮' },
    { id: 'cat_food_buffet', name: '自助餐' },
    { id: 'cat_food_cruise', name: '游船餐饮' }
  ] },
  { id: 'cat_experience', name: '当地体验', children: [
    { id: 'cat_experience_culture', name: '文化体验' },
    { id: 'cat_experience_sports', name: '户外运动' },
    { id: 'cat_experience_spa', name: '温泉 / SPA' }
  ] },
  { id: 'cat_citypass', name: '城市通票' }
];

export const destinations = [
  { id: 'dest_asia', name: '亚洲', children: [
    { id: 'dest_china', name: '中国大陆', children: [
      { id: 'dest_jiangsu', name: '江苏' },
      { id: 'dest_shanghai', name: '上海' },
      { id: 'dest_zhejiang', name: '浙江' },
      { id: 'dest_beijing', name: '北京' },
      { id: 'dest_guangdong', name: '广东' },
      { id: 'dest_anhui', name: '安徽' },
      { id: 'dest_hainan', name: '海南' },
      { id: 'dest_yunnan', name: '云南' }
    ] },
    { id: 'dest_japan', name: '日本' },
    { id: 'dest_korea', name: '韩国' },
    { id: 'dest_thailand', name: '泰国' },
    { id: 'dest_singapore', name: '新加坡' },
    { id: 'dest_malaysia', name: '马来西亚' }
  ] },
  { id: 'dest_europe', name: '欧洲', children: [
    { id: 'dest_france', name: '法国' },
    { id: 'dest_italy', name: '意大利' },
    { id: 'dest_uk', name: '英国' }
  ] },
  { id: 'dest_north_america', name: '北美洲', children: [
    { id: 'dest_usa', name: '美国' },
    { id: 'dest_canada', name: '加拿大' }
  ] },
  { id: 'dest_south_america', name: '南美洲', children: [
    { id: 'dest_brazil', name: '巴西' },
    { id: 'dest_argentina', name: '阿根廷' }
  ] },
  { id: 'dest_oceania', name: '大洋洲', children: [
    { id: 'dest_australia', name: '澳大利亚' },
    { id: 'dest_new_zealand', name: '新西兰' }
  ] },
  { id: 'dest_africa', name: '非洲', children: [
    { id: 'dest_south_africa', name: '南非' },
    { id: 'dest_egypt', name: '埃及' }
  ] }
];

export const pois = [
  { id: '100001', name: '上海迪士尼度假区', region: '上海 / 浦东新区', destinationId: 'dest_shanghai', categoryId: 'cat_ticket_themepark' },
  { id: '100002', name: '上海海昌海洋公园', region: '上海 / 浦东新区', destinationId: 'dest_shanghai', categoryId: 'cat_ticket_zoo' },
  { id: '100003', name: '东方明珠广播电视塔', region: '上海 / 浦东新区', destinationId: 'dest_shanghai', categoryId: 'cat_ticket_landmark' },
  { id: '100004', name: '上海野生动物园', region: '上海 / 浦东新区', destinationId: 'dest_shanghai', categoryId: 'cat_ticket_zoo' },
  { id: '100005', name: '上海欢乐谷', region: '上海 / 松江区', destinationId: 'dest_shanghai', categoryId: 'cat_ticket_themepark' },
  { id: '100006', name: '上海博物馆', region: '上海 / 黄浦区', destinationId: 'dest_shanghai', categoryId: 'cat_ticket_museum' },
  { id: '100007', name: '拙政园', region: '江苏 / 苏州 / 姑苏区', destinationId: 'dest_jiangsu', categoryId: 'cat_ticket_scenic' },
  { id: '100008', name: '苏州博物馆', region: '江苏 / 苏州 / 姑苏区', destinationId: 'dest_jiangsu', categoryId: 'cat_ticket_museum' },
  { id: '100009', name: '杭州西湖', region: '浙江 / 杭州 / 西湖区', destinationId: 'dest_zhejiang', categoryId: 'cat_ticket_scenic' },
  { id: '100010', name: '北京环球度假区', region: '北京 / 通州区', destinationId: 'dest_beijing', categoryId: 'cat_ticket_themepark' },
  { id: '100011', name: '东京迪士尼乐园', region: '日本 / 千叶县 / 浦安市', destinationId: 'dest_japan', categoryId: 'cat_ticket_themepark' },
  { id: '100012', name: '日本环球影城', region: '日本 / 大阪府 / 大阪', destinationId: 'dest_japan', categoryId: 'cat_ticket_themepark' },
  { id: '100013', name: '巴黎迪士尼乐园', region: '法国 / 法兰西岛 / 巴黎', destinationId: 'dest_france', categoryId: 'cat_ticket_themepark' },
  { id: '100014', name: '埃菲尔铁塔', region: '法国 / 法兰西岛 / 巴黎', destinationId: 'dest_france', categoryId: 'cat_ticket_landmark' },
  { id: '100015', name: '加州迪士尼乐园', region: '美国 / 加利福尼亚州 / 阿纳海姆', destinationId: 'dest_usa', categoryId: 'cat_ticket_themepark' }
];

export const businesses = [
  { id: 'car', name: '用车(999)' }, { id: 'charter', name: '包车游(999)' },
  { id: 'leader', name: '微领队(999)' }, { id: 'premium', name: '高端游(999)' },
  { id: 'rental', name: '租车(999)' }, { id: 'online', name: '在线购(999)' },
  { id: 'procurement', name: '国旅直采(999)' }, { id: 'group', name: '跟团游&私家团(999)' },
  { id: 'cruise', name: '邮轮(999)' }, { id: 'study', name: '游学(999)' },
  { id: 'theme', name: '主题游(999)' }, { id: 'custom', name: '定制游(999)' },
  { id: 'activity', name: '景点玩乐(999)' }, { id: 'instore', name: '到店购(999)' },
  { id: 'visa', name: '签证(999)' }, { id: 'advisor', name: '全球旅顾(999)' }
];

export const identities = [
  { id: 'ground_self', name: '地面自营' }, { id: 'agency', name: '代理' },
  { id: 'retail', name: '零售' }, { id: 'oem', name: 'OEM' },
  { id: 'resource', name: '度假资源' }, { id: 'self_sale', name: '自研自售' },
  { id: 'joint', name: '联合发团' }, { id: 'ground_agency', name: '地面代理' },
  { id: 'ground_retail', name: '地面零售' }
];

export const merchants = [
  { id: 'M10001', name: '上海欢乐旅行社（模拟）', businessIds: ['activity'], identityIds: ['agency'], products: [
    { categoryId: 'cat_ticket_themepark', destinationId: 'dest_shanghai', poiId: '100001' },
    { categoryId: 'cat_ticket_landmark', destinationId: 'dest_shanghai', poiId: '100003' },
    { categoryId: 'cat_citypass', destinationId: 'dest_shanghai', poiId: null }
  ] },
  { id: 'M10002', name: '苏杭慢游供应商（模拟）', businessIds: ['activity'], identityIds: ['ground_self'], products: [
    { categoryId: 'cat_ticket_scenic', destinationId: 'dest_jiangsu', poiId: '100007' },
    { categoryId: 'cat_daytour_city', destinationId: 'dest_zhejiang', poiId: '100009' }
  ] },
  { id: 'M10003', name: '日本乐园旅行社（模拟）', businessIds: ['activity'], identityIds: ['retail'], products: [
    { categoryId: 'cat_ticket_themepark', destinationId: 'dest_japan', poiId: '100011' },
    { categoryId: 'cat_ticket_themepark', destinationId: 'dest_japan', poiId: '100012' }
  ] }
];

/** path 包含根到自身，level 从 1 开始；不会修改原树。 */
export function flattenTree(tree) {
  const result = [];
  const visit = (nodes, parentId = null, path = []) => {
    for (const node of nodes || []) {
      const nextPath = [...path, node];
      result.push({ ...node, level: nextPath.length, parentId, path: nextPath });
      visit(node.children, node.id, nextPath);
    }
  };
  visit(tree);
  return result;
}

const categoryMap = new Map(flattenTree(categories).map(node => [node.id, node]));
const destinationMap = new Map(flattenTree(destinations).map(node => [node.id, node]));
const poiMap = new Map(pois.map(poi => [poi.id, poi]));
const businessMap = new Map(businesses.map(business => [business.id, business]));
const identityMap = new Map(identities.map(identity => [identity.id, identity]));
const unique = values => [...new Set(Array.isArray(values) ? values : [])];
const knownIds = (values, map) => unique(values).filter(id => map.has(id));
const supplierIdsFrom = values => unique((Array.isArray(values) ? values : String(values || '').split(/[\s,，]+/))
  .map(value => String(value).trim()).filter(Boolean));

const isCategoryLeaf = node => !node.children?.length;
const categoryLeafIdsFor = id => {
  const node = categoryMap.get(id);
  if (!node) return [];
  return isCategoryLeaf(node) ? [id] : flattenTree([node]).filter(isCategoryLeaf).map(leaf => leaf.id);
};

/** 兼容旧草稿的一级选项；所有返回值均是实际可推送的叶子品类。 */
export function normalizeCategorySelection(ids) {
  return unique(unique(ids).flatMap(categoryLeafIdsFor));
}

/** 一级勾选全选其叶子，取消一级移除其叶子；二级及独立一级叶子单选。 */
export function toggleCategorySelection(ids, id, checked) {
  const selected = new Set(normalizeCategorySelection(ids));
  for (const leafId of categoryLeafIdsFor(id)) {
    if (checked) selected.add(leafId);
    else selected.delete(leafId);
  }
  return [...selected];
}

/** 供复选框回显全选 / 半选；count 与 total 都按可选叶子计算。 */
export function categorySelectionStatus(ids, id) {
  const selected = new Set(normalizeCategorySelection(ids));
  const leaves = categoryLeafIdsFor(id);
  const count = leaves.filter(leafId => selected.has(leafId)).length;
  const total = leaves.length;
  return { checked: total > 0 && count === total, indeterminate: count > 0 && count < total, count, total };
}

/** 旧版四层目的地缓存折算到现在可选的中国大陆省份或海外国家。 */
const legacyDestinationIds = {
  dest_suzhou: 'dest_jiangsu', dest_nanjing: 'dest_jiangsu',
  dest_wuxi: 'dest_jiangsu', dest_changzhou: 'dest_jiangsu',
  dest_shanghai_city: 'dest_shanghai',
  dest_hangzhou: 'dest_zhejiang', dest_ningbo: 'dest_zhejiang', dest_huzhou: 'dest_zhejiang',
  dest_beijing_city: 'dest_beijing',
  dest_guangzhou: 'dest_guangdong', dest_shenzhen: 'dest_guangdong',
  dest_tokyo_prefecture: 'dest_japan', dest_tokyo: 'dest_japan',
  dest_osaka_prefecture: 'dest_japan', dest_osaka: 'dest_japan',
  dest_chiba_prefecture: 'dest_japan', dest_urayasu: 'dest_japan',
  dest_seoul_province: 'dest_korea', dest_seoul: 'dest_korea',
  dest_bangkok_province: 'dest_thailand', dest_bangkok: 'dest_thailand',
  dest_ile_de_france: 'dest_france', dest_paris: 'dest_france',
  dest_lazio: 'dest_italy', dest_rome: 'dest_italy',
  dest_england: 'dest_uk', dest_london: 'dest_uk',
  dest_california: 'dest_usa', dest_los_angeles: 'dest_usa', dest_anaheim: 'dest_usa',
  dest_rio_state: 'dest_brazil', dest_rio: 'dest_brazil',
  dest_nsw: 'dest_australia', dest_sydney: 'dest_australia',
  dest_western_cape: 'dest_south_africa', dest_cape_town: 'dest_south_africa'
};

export function normalizeDestinationSelection(ids) {
  return unique(unique(ids).map(id => legacyDestinationIds[id] || id).filter(id => destinationMap.has(id)));
}

export function isTargetingVisible(audience, businessIds) {
  const ids = unique(businessIds);
  return audience === 'type' && ids.length === 1 && ids[0] === 'activity';
}

/**
 * selectedIds / leafIds 只保留实际叶子品类；勾选一级有二级时先展开成二级叶子。
 * firstLevelIds 用于落表与候选召回，不能直接用于最终品类限制。
 * explicitFirstLevelIds 只包含自身即叶子的一级品类。
 * 隐藏时仅从提交快照中排除，调用方草稿不被清空。
 */
export function buildPayload(state) {
  const audience = state.audience || 'all';
  const businessIds = audience === 'type' ? knownIds(state.businessIds, businessMap) : [];
  const identityIds = audience === 'type' ? knownIds(state.identityIds, identityMap) : [];
  const enabled = isTargetingVisible(audience, state.businessIds);
  const selectedIds = enabled ? normalizeCategorySelection(state.categoryIds) : [];
  const firstLevelIds = unique(selectedIds.map(id => categoryMap.get(id).path[0].id));
  const explicitFirstLevelIds = selectedIds.filter(id => categoryMap.get(id).level === 1);
  const secondLevelIds = selectedIds.filter(id => categoryMap.get(id).level === 2);
  return {
    audience,
    businessIds,
    identityIds,
    supplierIds: audience === 'ids' ? supplierIdsFrom(state.supplierIds) : [],
    title: String(state.title || ''),
    body: String(state.body || ''),
    startDate: state.startDate || '',
    endDate: state.endDate || '',
    mustRead: Boolean(state.mustRead),
    tag: state.tag || '',
    syncHall: Boolean(state.syncHall),
    status: state.status || '未提交',
    targeting: {
      enabled,
      category: { selectedIds, leafIds: [...selectedIds], firstLevelIds, explicitFirstLevelIds, secondLevelIds },
      destinationIds: enabled ? normalizeDestinationSelection(state.destinationIds) : [],
      poiIds: enabled ? knownIds(state.poiIds, poiMap) : [],
      relation: 'AND'
    }
  };
}

function intersects(left, right) {
  const set = new Set(right || []);
  return (left || []).some(value => set.has(value));
}

function check(label, pass, detail) {
  return { label, pass: Boolean(pass), detail };
}

/** 按商家属性集合匹配；各维度可以由不同商品分别命中。 */
export function matchMerchant(payload, merchant) {
  const checks = [];
  const products = Array.isArray(merchant.products) ? merchant.products : [];
  if (payload.audience === 'type') {
    checks.push(check('受众业务线', intersects(payload.businessIds, merchant.businessIds),
      (merchant.businessIds || []).map(id => businessMap.get(id)?.name || id).join('、') || '无业务线'));
    checks.push(check('供应商身份', !payload.identityIds.length || intersects(payload.identityIds, merchant.identityIds),
      !payload.identityIds.length ? '未配置，不限身份' : (merchant.identityIds || []).map(id => identityMap.get(id)?.name || id).join('、') || '无供应商身份'));
  } else if (payload.audience === 'ids') {
    checks.push(check('供应商 ID', payload.supplierIds.includes(merchant.id), merchant.id));
  } else if (payload.audience === 'staff') {
    checks.push(check('受众范围', Boolean(merchant.isInternal), '仅携程内部员工'));
  } else if (payload.audience === 'distributor') {
    checks.push(check('受众范围', Boolean(merchant.isPiaovip), '仅 piaovip 分销商'));
  } else if (payload.audience === 'all') {
    checks.push(check('受众范围', true, '下发至全部供应商'));
  } else {
    checks.push(check('受众范围', false, '当前受众类型不支持模拟匹配'));
  }

  const targeting = payload.targeting;
  if (targeting?.enabled) {
    const selectedCategoryIds = normalizeCategorySelection(targeting.category.selectedIds);
    const categoryPass = !selectedCategoryIds.length || products.some(product => selectedCategoryIds.includes(product.categoryId));
    checks.push(check('按品类推送', categoryPass,
      !selectedCategoryIds.length ? '未配置，不限品类' : selectedCategoryIds.map(id => categoryMap.get(id)?.name || id).join('、')));

    const destinationIds = normalizeDestinationSelection(targeting.destinationIds);
    const destinationPass = !destinationIds.length || products.some(product => {
      const node = destinationMap.get(legacyDestinationIds[product.destinationId] || product.destinationId);
      return node && destinationIds.some(id => node.path.some(ancestor => ancestor.id === id));
    });
    checks.push(check('按目的地推送', destinationPass,
      !destinationIds.length ? '未配置，不限目的地' : destinationIds.map(id => destinationMap.get(id)?.name || id).join('、')));

    const poiIds = targeting.poiIds || [];
    const poiPass = !poiIds.length || products.some(product => poiIds.includes(product.poiId));
    checks.push(check('按POI推送', poiPass,
      !poiIds.length ? '未配置，不限 POI' : poiIds.map(id => poiMap.get(id)?.name || id).join('、')));
  }
  return { matches: checks.every(item => item.pass), checks };
}
