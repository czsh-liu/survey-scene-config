const { useState, useRef, useEffect } = React;
const IDENTITIES = [
  { id: "tour", title: "度假商家客服", icon: "tour-op.png", description: "度假商家客服为预定度假产品的客人提供售前咨询等服务" },
  { id: "activity", title: "门票活动商家顾问", icon: "act-op.png", description: "门票活动商家顾问熟知目的地吃喝玩乐，为客人提供目的地的售前/售后咨询，订单退改等服务" },
  { id: "custom", title: "定制师", icon: "customtravel.png", description: "定制师熟知各类精品酒店、景点、玩法 精通小众的旅游体验，为旅行者量身定制行程" },
  { id: "manager", title: "行中管家", icon: "manager.png", description: "行中管家为定制客人提供行程关怀和订单咨询等服务" },
  { id: "shopping", title: "在线购商家", icon: "shopping.png", description: "在线购商家，熟知店内每一款商品，给顾客提供最专业的咨询解答" },
  { id: "visa", title: "签证商家顾问", icon: "visa-consultant.png", description: "签证商家顾问为客户提供签证售前咨询服务并推荐合适的签证产品" },
  { id: "driver-owner", title: "司导商家主理人", icon: "customtravel.png", description: "注册当地司导主理人，负责IM咨询，运营及店铺的管理工作，为用户提供目的地包车司导服务" },
  { id: "driver-staff", title: "司导商家子账号", icon: "tour-op.png", description: "注册当地司导子账号，负责司导业务IM咨询等客服工作" }
];
const SCENARIOS = [
  { value: "unbound", label: "未绑定" }, { value: "bound", label: "已绑定" }, { value: "error", label: "校验失败" }
];
const WECHAT_REQUIRED_IDENTITIES = new Set(["tour", "custom", "manager"]);
const NOTICE = "为完善对客服务，要求对客服务账号必须关联企业微信，请在注册社会化身份前进行企微绑定";
const ERROR_NOTICE = "暂时无法校验企业微信绑定状态，请重试";

function Icon({ name, className = "icon" }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7"></path><path d="M5 9v11h5v-6h4v6h5V9"></path></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect></>,
    tag: <><path d="M3 4v7l10 10 8-8L11 3H4Z"></path><circle cx="7" cy="7" r="1"></circle></>,
    order: <><rect x="5" y="4" width="14" height="17" rx="1"></rect><path d="M9 2h6v4H9zM9 10h6M9 14h6M9 18h4"></path></>,
    chart: <><path d="M11 3a9 9 0 1 0 10 10H11Z"></path><path d="M14 2v8h8a8 8 0 0 0-8-8Z"></path></>,
    money: <><circle cx="12" cy="12" r="9"></circle><path d="m8 7 4 5 4-5M8 12h8M8 15h8M12 12v6"></path></>,
    team: <><circle cx="8" cy="7" r="3"></circle><circle cx="17" cy="7" r="3"></circle><path d="M3 20v-3a5 5 0 0 1 10 0v3M15 13a5 5 0 0 1 7 4v3"></path></>,
    marketing: <><path d="M3 4h18v14h-7l-4 4v-4H3Z"></path><path d="m7 12 3-3 3 3 4-5"></path></>,
    headset: <><path d="M4 13v-2a8 8 0 0 1 16 0v2M20 16v2a3 3 0 0 1-3 3h-3"></path><rect x="2" y="11" width="4" height="7" rx="2"></rect><rect x="18" y="11" width="4" height="7" rx="2"></rect></>,
    search: <><circle cx="10" cy="10" r="7"></circle><path d="m15 15 6 6"></path></>,
    user: <><circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="9" r="3"></circle><path d="M6 19v-2a6 6 0 0 1 12 0v2"></path></>,
    clock: <><circle cx="12" cy="12" r="9"></circle><path d="M12 6v6l4 3"></path></>,
    chat: <path d="M3 4h18v13H10l-5 4v-4H3Z"></path>,
    help: <><circle cx="12" cy="12" r="9"></circle><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5M12 17h.01"></path></>,
    arrow: <path d="m9 4 8 8-8 8"></path>,
    plus: <path d="M12 3v18M3 12h18"></path>,
    link: <><path d="M10 7 12 5a5 5 0 0 1 7 7l-2 2M14 17l-2 2a5 5 0 0 1-7-7l2-2M8 16l8-8"></path></>,
    error: <><circle cx="12" cy="12" r="9"></circle><path d="M12 7v6M12 17h.01"></path></>
  };
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.grid}</svg>;
}

function ProductShell({ children, blocked }) {
  const nav = [["home", "首页"], ["grid", "产品管理"], ["tag", "运力管理"], ["order", "订单管理"], ["chart", "数据参谋"], ["money", "结算管理"], ["team", "供应商管理"], ["marketing", "营销中心"], ["headset", "客户服务"], ["team", "供应商服务"]];
  return <div className="product-ui" inert={blocked ? "" : undefined} aria-hidden={blocked ? "true" : undefined}>
    <aside className="sidebar" aria-label="原页面导航展示">
      <img className="logo" src="assets/logo.png" alt="vBooking"></img>
      <div className="nav-list">{nav.map(([icon, text], i) => <div key={text} className={"nav-item" + (text === "客户服务" ? " active" : "")}><Icon name={icon}></Icon><span>{text}</span>{i > 0 && <Icon name="arrow" className="chevron"></Icon>}{text === "供应商服务" && <small>NEW</small>}</div>)}</div>
      <div className="nav-collapse"><Icon name="arrow" className="chevron"></Icon></div>
    </aside>
    <header className="topbar" aria-label="原页面顶栏展示">
      <div className="business"><span>跟团游</span><span className="contract">未签约</span><span>⌄</span></div>
      <div className="top-spacer"></div>
      <div className="search-visual"><Icon name="search"></Icon><span>搜索产品/订单/帮助文档</span></div>
      <div className="top-links"><span>公告中心</span><span>商家服务大厅</span><span>满意度调研</span><span>下载 ⌄</span><span className="locale"><i className="flag">★</i> 中 ⌄</span><div className="account"><Icon name="user"></Icon>商家账号 ⌄</div></div>
    </header>
    <main className="content">{children}</main>
    <aside className="service-rail" aria-label="原页面服务入口展示">{[["clock", "事件"], ["chat", "消息"], ["clock", "咨询"], ["help", "商服"]].map(([icon, title], i) => <div className="rail-item" key={title}>{i === 0 && <span className="rail-badge">99+</span>}<Icon name={icon}></Icon><span>{title}</span></div>)}</aside>
  </div>;
}

function BindingDialog({ width, onCancel, onBind }) {
  const box = useRef(null);
  const cancel = useRef(null);
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancel.current?.focus({ preventScroll: true });
    const handle = e => {
      if (e.key === "Escape") { e.preventDefault(); onCancel(); }
      if (e.key === "Tab") {
        const buttons = Array.from(box.current?.querySelectorAll("button") || []);
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener("keydown", handle);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", handle); };
  }, [onCancel]);
  return <div className="modal-shade" data-screen-label="未绑定企业微信拦截弹窗">
    <section className="modal" ref={box} role="alertdialog" aria-modal="true" aria-labelledby="binding-title" aria-describedby="binding-notice" style={{ width }}>
      <div className="modal-layout">
        <svg className="warning-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"></circle><path d="M12 6v7" stroke="#fff" strokeWidth="2" strokeLinecap="round"></path><circle cx="12" cy="17" r="1.2" fill="#fff"></circle></svg>
        <div className="modal-text"><h2 id="binding-title">请先绑定企业微信</h2><p id="binding-notice">{NOTICE}</p></div>
      </div>
      <div className="modal-actions"><button type="button" className="btn" ref={cancel} onClick={onCancel}>取消</button><button type="button" className="btn primary" onClick={onBind}>去绑定</button></div>
    </section>
  </div>;
}

function ExistingForm({ selected, onReset }) {
  return <section className="panel registration-panel" data-screen-label="进入所选身份的注册流程">
    <div className="panel-title registration-title"><span>填写注册资料</span><button type="button" className="btn" onClick={onReset}>重新选择身份</button></div>
    <p className="selected-label">已选择身份：{selected.title}</p>
    <div className="sub-title">基础资料</div>
    <div className="basic-form">
      <div className="field"><label>证件区域<em>*</em></label><div className="area-radio">◉ 境内　 ○ 境外</div></div>
      {["身份证人像面照片", "身份证国徽面照片"].map(label => <div className="field field-upload" key={label}><label>{label}<em>*</em></label><div className="upload-demo"><Icon name="plus"></Icon><span>上传图片</span></div></div>)}
      <div className="field"><label htmlFor="demo-name">姓名<em>*</em></label><input id="demo-name" placeholder="填写你的真实姓名" autoComplete="off"></input></div>
    </div>
    <p className="form-boundary">交互稿仅展示进入所选身份的资料填写流程；示意表单不代表完整业务字段。</p>
  </section>;
}

function SocialIdentityApp({ defaults }) {
  const requestedScenario = new URLSearchParams(location.search).get("scenario");
  const [t, setTweak] = useTweaks({ ...defaults, scenario: SCENARIOS.some(s => s.value === requestedScenario) ? requestedScenario : defaults.scenario });
  const [stage, setStage] = useState("idle");
  const [pending, setPending] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const requestId = useRef(0);
  const busy = useRef(false);
  const timer = useRef(null);
  const cardRefs = useRef({});
  const lastCard = useRef(null);
  const isBinding = document.body.dataset.page === "binding";

  function reset({ restoreFocus = false } = {}) {
    requestId.current += 1;
    clearTimeout(timer.current);
    busy.current = false;
    setPending(null); setSelected(null); setError(false); setStage("idle");
    if (restoreFocus) requestAnimationFrame(() => cardRefs.current[lastCard.current]?.focus({ preventScroll: true }));
  }

  useEffect(() => { reset(); }, [t.scenario]);
  useEffect(() => {
    const onPageHide = () => { requestId.current += 1; clearTimeout(timer.current); busy.current = false; };
    const onPageShow = e => { if (e.persisted) reset(); };
    window.addEventListener("pagehide", onPageHide); window.addEventListener("pageshow", onPageShow);
    return () => { onPageHide(); window.removeEventListener("pagehide", onPageHide); window.removeEventListener("pageshow", onPageShow); };
  }, []);

  function selectCard(id) {
    if (busy.current || stage === "blocked") return;
    lastCard.current = id;
    if (!WECHAT_REQUIRED_IDENTITIES.has(id)) {
      requestId.current += 1;
      clearTimeout(timer.current);
      setPending(null); setError(false); setSelected(id); setStage("form");
      return;
    }
    busy.current = true;
    const currentRequest = ++requestId.current;
    setSelected(null); setError(false); setPending(id); setStage("checking");
    // Simulate the agreed asynchronous check. No production API is called.
    timer.current = setTimeout(() => {
      if (currentRequest !== requestId.current) return;
      busy.current = false; setPending(null);
      if (t.scenario === "bound") { setSelected(id); setStage("form"); }
      else if (t.scenario === "error") { setSelected(null); setStage("idle"); setError(true); }
      else { setSelected(null); setStage("blocked"); }
    }, t.delay);
  }

  function toggleSettings() {
    const next = !settingsOpen;
    setSettingsOpen(next);
    window.postMessage({ type: next ? "miaoda:tweaks:activate" : "miaoda:tweaks:deactivate" }, "*");
  }
  useEffect(() => {
    const handle = e => { if (e.data?.type === "miaoda:tweaks:dismissed") setSettingsOpen(false); };
    window.addEventListener("message", handle); return () => window.removeEventListener("message", handle);
  }, []);

  const selectedIdentity = IDENTITIES.find(i => i.id === selected);
  const scenarioLabel = SCENARIOS.find(s => s.value === t.scenario)?.label;
  return <>
    <div className="demo-bar" data-miaoda-chrome="">
      <div className="demo-brand"><b>社会化身份注册 · 交互稿</b><span>{isBinding ? "绑定页跳转演示" : `演示状态：${scenarioLabel}`}</span></div>
      <div className="demo-actions"><a href="交互说明.md" target="_blank" rel="noreferrer">交互说明</a>{!isBinding && <><button type="button" onClick={() => reset()}>重置</button><button type="button" onClick={toggleSettings} aria-expanded={settingsOpen}>演示设置</button></>}</div>
    </div>
    <ProductShell blocked={stage === "blocked"}>
      {isBinding ? <section className="panel binding-panel" data-screen-label="绑定页跳转演示"><Icon name="link"></Icon><h1>企业微信绑定</h1><p>已从注册页跳转至绑定页面。<br></br>此页仅展示跳转结果，绑定流程不在本次设计范围内。</p><a className="btn primary" href="index.html">返回身份选择页</a><small>返回后仍需重新点击身份卡片，校验最新绑定状态。</small></section> : <>
        <section className="panel" data-screen-label="选择社会化身份">
          <h1 className="panel-title">选择社会化身份</h1>
          <div className="card-grid" aria-busy={stage === "checking"}>
            {IDENTITIES.map(identity => <button type="button" key={identity.id} ref={el => cardRefs.current[identity.id] = el} className={"identity-card" + (selected === identity.id ? " selected" : "")} aria-label={identity.title} aria-pressed={selected === identity.id} disabled={stage === "checking" || stage === "blocked"} onClick={() => selectCard(identity.id)} data-identity={identity.id}>
              <img className="card-icon" src={"assets/" + identity.icon} alt=""></img><span className="card-copy"><strong className="card-title">{identity.title}</strong><span className="card-description">{identity.description}</span></span>
              {pending === identity.id && <span className="checking-cover" role="status"><span className="spinner"></span>正在校验…</span>}
            </button>)}
          </div>
        </section>
        {stage === "form" && selectedIdentity && <ExistingForm selected={selectedIdentity} onReset={() => reset({ restoreFocus: true })}></ExistingForm>}
        <footer className="support"><b>商户支持</b><div>商户支持中心</div><div>suppliersupport@trip.com</div><p>电话：(021)3406 4880　 邮编：200335　 传真：(021)5426 1600　 地址：金钟路968号凌空SOHO 8#</p></footer>
      </>}
    </ProductShell>
    {error && <div className="toast" role="alert"><Icon name="error"></Icon><span>{ERROR_NOTICE}</span></div>}
    {stage === "blocked" && <BindingDialog width={t.modalWidth} onCancel={() => reset({ restoreFocus: true })} onBind={() => { reset(); location.assign("binding.html"); }}></BindingDialog>}
    {!isBinding && <TweaksPanel title="演示与风格"><TweakSection label="校验演示"></TweakSection><TweakRadio label="当前账号的企微状态" value={t.scenario} options={SCENARIOS} onChange={v => setTweak("scenario", v)}></TweakRadio><TweakSlider label="校验等待时间" value={t.delay} min={0} max={3000} step={50} unit="ms" onChange={v => setTweak("delay", v)}></TweakSlider><TweakSection label="弹窗样式"></TweakSection><TweakRadio label="弹窗宽度" value={t.modalWidth} options={[{ value: 480, label: "480px" }, { value: 520, label: "520px" }]} onChange={v => setTweak("modalWidth", v)}></TweakRadio></TweaksPanel>}
  </>;
}
Object.assign(window, { SocialIdentityApp });
