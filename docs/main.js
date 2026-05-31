(() => {
  "use strict";
  console.info("DIMENSIONAL BEAM BATTLE v46: stronger core-rage fire aura");

  const $ = (id) => document.getElementById(id);

  const canvas = $("gameCanvas");
  const screenSlot = $("screenSlot");
  const lobby = $("lobby");
  const select = $("select");
  const selectBtn = $("selectBtn");
  const quickBtn = $("quickBtn");
  const legacyModeBtn = $("legacyModeBtn");
  const startBtn = $("startBtn");
  const backBtn = $("backBtn");
  const lobbyBtn = $("lobbyBtn");
  const restartBtn = $("restartBtn");
  const qualityBtn = $("qualityBtn");
  const qualitySelect = $("qualitySelect");
  const qualityNotice = $("qualityNotice");
  const qualityNoticeValue = $("qualityNoticeValue");
  const noticeSettingsBtn = $("noticeSettingsBtn");
  const noticeCloseBtn = $("noticeCloseBtn");
  const settingsBtn = $("settingsBtn");
  const settings = $("settings");
  const closeSettingsBtn = $("closeSettingsBtn");
  const resetSettingsBtn = $("resetSettingsBtn");
  const streamMusicBtn = $("streamMusicBtn");
  const battleResult = $("battleResult");
  const resultKicker = $("resultKicker");
  const resultTitle = $("resultTitle");
  const resultText = $("resultText");
  const resultLobbyBtn = $("resultLobbyBtn");
  const resultRetryBtn = $("resultRetryBtn");
  const musicVol = $("musicVol");
  const sfxVol = $("sfxVol");
  const musicVolText = $("musicVolText");
  const sfxVolText = $("sfxVolText");
  const bindButtons = [...document.querySelectorAll(".bind-btn")];
  const unitCards = [...document.querySelectorAll(".unit-card")];

  const bossHud = $("bossHud");
  const bossBar = $("bossBar");
  const bossPercent = $("bossPercent");
  const banner = $("banner");
  const bannerTitle = $("bannerTitle");
  const bannerSub = $("bannerSub");

  const hpText = $("hpText");
  const energyText = $("energyText");
  const phaseText = $("phaseText");
  const beamText = $("beamText");
  const scoreText = $("scoreText");
  const fpsText = $("fpsText");
  const shieldText = $("shieldText");
  const playerStatus = $("playerStatus");
  const playerHpFill = $("playerHpFill");
  const playerEnergyFill = $("playerEnergyFill");
  const guardBubble = $("guardBubble");
  const guardTime = $("guardTime");
  const damageFlash = $("damageFlash");

  const skillEls = {
    primary: $("skPrimary"),
    blink: $("skBlink"),
    nova: $("skNova"),
    laser: $("skLaser"),
    guard: $("skGuard"),
    over: $("skOver")
  };

  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance"
  });

  if (!gl) {
    document.body.innerHTML = "<p style='color:white;padding:20px'>WebGLが使えません。</p>";
    return;
  }

  const TAU = Math.PI * 2;
  const MAX_POINTS = 20000;
  const MAX_BEAM_VERTS = 72000;
  const MAX_LINES = 8000;
  const GAME_W = 1280;
  const GAME_H = 720;

  const state = {
    mode: "lobby",
    unit: "prism",
    legacyMode: false,
    quality: 4,
    w: 1280,
    h: 720,
    t: 0,
    last: 0,
    score: 0,
    alive: false,
    victory: false,
    victoryTimer: 0,
    victoryFinal: false,
    victoryCleanup: false,
    paused: false,
    phase: 1,
    phaseTimer: 0,
    rageBoost: 0,
    rageHugeShots: 0,
    rageHugeTotal: 0,
    attackTimer: 0,
    attackName: "NONE",
    attackQueue: [],
    comboName: "OPENING",
    shake: 0,
    shakeX: 0,
    shakeY: 0,
    screenFx: {
      flash: 0,
      blur: 0,
      warp: 0,
      chroma: 0
    },
    postRipples: [],
    keys: new Set(),
    pointer: { active: false, x: 640, y: 560 },
    player: {
      x: 640, y: 560,
      vx: 0, vy: 0,
      hp: 5, maxHp: 5,
      energy: 100, maxEnergy: 100,
      speed: 335,
      radius: 10,
      inv: 0,
      shield: 0,
      over: 0
    },
    boss: {
      x: 640, y: 220,
      tx: 640, ty: 220,
      hp: 1800,
      maxHp: 1800,
      radius: 58,
      flash: 0,
      rot: 0,
      moveLock: 0,
      warpCooldown: 0,
      dashBoost: 0,
      snakeTime: 0,
      destroyed: false
    },
    cd: {
      primary: 0,
      blink: 0,
      nova: 0,
      laser: 0,
      guard: 0,
      over: 0
    },
    cdMax: {
      primary: 0.12,
      blink: 2.2,
      nova: 5.8,
      laser: 7.2,
      guard: 9.5,
      over: 16
    },
    cost: {
      primary: 3,
      blink: 10,
      nova: 22,
      laser: 28,
      guard: 22,
      over: 68
    },
    enemyBeams: [],
    playerBeams: [],
    bullets: [],
    delayedBursts: [],
    particles: [],
    rings: [],
    shockwaves: [],
    sparks: [],
    stars: [],
    fpsFrames: 0,
    fpsLast: 0,
    fps: 60
  };

  const AUDIO_CONFIG = {
    enabled: true,
    masterVolume: 0.82,
    musicVolume: 0,
    sfxVolume: 0.70,
    chargeVolume: 0.22,
    enemyBeamVolume: 0.34,
    playerBeamVolume: 0.16,
    damageVolume: 0.36,
    musicFadeIn: 2.2,
    musicFadeOut: 2.6,
    finalCrossFade: 3.0,
    streamSafeMusic: false,
    chargePitch: 1.00,
    beamPitch: 1.00,
    beamPitchWidthReference: 70,
    beamPitchWidthDrop: 0.16,
    beamPitchMin: 0.68,
    pitchRandom: 0.035,
    paths: {
      music: "assets/battle.ogg",
      final: "assets/final.ogg",
      free: "assets/free.ogg",
      charge: "assets/charge_0.wav",
      damage: "assets/damage.wav",
      beam: ["assets/beam_0.wav", "assets/beam_1.wav", "assets/beam_2.wav"]
    }
  };
  window.DBB_AUDIO = AUDIO_CONFIG;

  class GameAudio {
    constructor(config){
      this.config=config;
      this.ctx=null;
      this.buffers=new Map();
      this.loading=null;
      this.musicSource=null;
      this.musicGain=null;
      this.currentMusicKey=null;
      this.musicNodes=new Set();
      this.musicRequestId=0;
      this.lastChargeAt=0;
      this.lastBeamAt=0;
    }

    async init(){
      if(!this.config.enabled) return;
      if(!this.ctx){
        const AC=window.AudioContext || window.webkitAudioContext;
        if(!AC) return;
        this.ctx=new AC();
      }
      if(this.ctx.state==="suspended"){
        try{ await this.ctx.resume(); }catch{}
      }
      if(!this.loading) this.loading=this.loadAll();
      await this.loading;
    }

    async loadAll(){
      const entries=[
        ["music",this.config.paths.music],
        ["final",this.config.paths.final],
        ["free",this.config.paths.free],
        ["charge",this.config.paths.charge],
        ["damage",this.config.paths.damage],
        ["beam0",this.config.paths.beam[0]],
        ["beam1",this.config.paths.beam[1]],
        ["beam2",this.config.paths.beam[2]],
      ];
      await Promise.all(entries.map(async ([key,path])=>{
        try{
          const res=await fetch(path);
          if(!res.ok) throw new Error(`${res.status} ${path}`);
          const arr=await res.arrayBuffer();
          const buf=await this.ctx.decodeAudioData(arr);
          this.buffers.set(key,buf);
        }catch(e){
          console.warn("[audio] load failed:", key, path, e.message || e);
        }
      }));
    }

    playBuffer(key,{volume=1,pitch=1,detune=0,when=0,loop=false}={}){
      if(!this.ctx || !this.buffers.has(key) || !this.config.enabled) return null;
      const src=this.ctx.createBufferSource();
      const gain=this.ctx.createGain();
      src.buffer=this.buffers.get(key);
      src.loop=loop;
      src.playbackRate.value=Math.max(.08,pitch);
      if(src.detune) src.detune.value=detune;
      gain.gain.value=Math.max(0,volume)*this.config.masterVolume;
      src.connect(gain).connect(this.ctx.destination);
      src.start(this.ctx.currentTime+when);
      return {src,gain};
    }

    registerMusicNode(node){
      if(!node) return null;
      this.musicNodes.add(node);
      try{
        node.src.addEventListener("ended",()=>this.musicNodes.delete(node),{once:true});
      }catch{}
      return node;
    }

    async startMusic(){
      const requestId=++this.musicRequestId;
      await this.init();
      if(requestId!==this.musicRequestId) return;

      // 配信用BGMモード中は、戦闘開始から最後までfree.oggを使う。
      const key=this.config.streamSafeMusic ? "free" : "music";
      if(this.musicSource && this.currentMusicKey===key) return;
      if(this.musicNodes.size || this.musicSource) this.stopMusic({invalidate:false});
      await this.startMusicTrack(key, this.config.musicFadeIn||2.2, requestId);
    }

    async startMusicTrack(key="music", fadeIn=this.config.musicFadeIn||2.2, requestId=this.musicRequestId){
      await this.init();
      if(requestId!==this.musicRequestId) return;
      if(!this.buffers.has(key)) return;
      const node=this.registerMusicNode(this.playBuffer(key,{
        volume:0,
        pitch:1,
        loop:true
      }));
      if(!node) return;
      if(requestId!==this.musicRequestId){
        try{ node.src.stop(); }catch{}
        this.musicNodes.delete(node);
        return;
      }

      this.musicSource=node.src;
      this.musicGain=node.gain;
      this.currentMusicKey=key;

      const now=this.ctx.currentTime;
      const target=this.config.musicVolume*this.config.masterVolume;
      try{
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setValueAtTime(0,now);
        this.musicGain.gain.linearRampToValueAtTime(target,now+fadeIn);
      }catch{
        this.musicGain.gain.value=target;
      }
    }

    async crossFadeToTrack(key,duration=this.config.finalCrossFade||3.0){
      const requestId=this.musicRequestId;
      await this.init();
      if(requestId!==this.musicRequestId) return;
      if(this.currentMusicKey===key) return;
      if(!this.buffers.has(key)) return;

      const oldSrc=this.musicSource;
      const oldGain=this.musicGain;

      const node=this.registerMusicNode(this.playBuffer(key,{
        volume:0,
        pitch:1,
        loop:true
      }));
      if(!node) return;
      if(requestId!==this.musicRequestId){
        try{ node.src.stop(); }catch{}
        this.musicNodes.delete(node);
        return;
      }

      this.musicSource=node.src;
      this.musicGain=node.gain;
      this.currentMusicKey=key;

      const now=this.ctx.currentTime;
      const target=this.config.musicVolume*this.config.masterVolume;

      try{
        node.gain.gain.cancelScheduledValues(now);
        node.gain.gain.setValueAtTime(0,now);
        node.gain.gain.linearRampToValueAtTime(target,now+duration);

        if(oldGain && oldSrc){
          oldGain.gain.cancelScheduledValues(now);
          oldGain.gain.setValueAtTime(oldGain.gain.value,now);
          oldGain.gain.linearRampToValueAtTime(0.0001,now+duration);
          oldSrc.stop(now+duration+.08);
        }
      }catch{
        if(oldSrc){ try{ oldSrc.stop(); }catch{} }
        node.gain.gain.value=target;
      }
    }

    async crossFadeToFinal(duration=this.config.finalCrossFade||3.0){
      // 配信用BGMモードではphase4以降もfree.oggのまま維持する。
      if(this.config.streamSafeMusic) return;
      await this.crossFadeToTrack("final",duration);
    }

    async setStreamSafeMusic(enabled,phase=1){
      this.config.streamSafeMusic=!!enabled;

      // ロビーでは次の戦闘開始時に反映する。戦闘中はその場で切り替える。
      if(state.mode!=="battle") return;

      const key=this.config.streamSafeMusic ? "free" : (phase>=4 ? "final" : "music");
      await this.crossFadeToTrack(key,.85);
    }

    fadeOutMusic(duration=this.config.musicFadeOut||2.4){
      ++this.musicRequestId;
      if(!this.ctx){
        this.stopMusic({invalidate:false});
        return;
      }
      const now=this.ctx.currentTime;
      for(const node of [...this.musicNodes]){
        try{
          node.gain.gain.cancelScheduledValues(now);
          node.gain.gain.setValueAtTime(node.gain.gain.value,now);
          node.gain.gain.linearRampToValueAtTime(0.0001,now+duration);
          node.src.stop(now+duration+.08);
        }catch{
          try{ node.src.stop(); }catch{}
        }
      }
      this.musicNodes.clear();
      this.musicSource=null;
      this.musicGain=null;
      this.currentMusicKey=null;
    }

    stopMusic({invalidate=true}={}){
      if(invalidate) ++this.musicRequestId;
      for(const node of [...this.musicNodes]){
        try{ node.src.stop(); }catch{}
      }
      this.musicNodes.clear();
      if(this.musicSource){
        try{ this.musicSource.stop(); }catch{}
      }
      this.musicSource=null;
      this.musicGain=null;
      this.currentMusicKey=null;
    }

    setMusicVolume(value){
      this.config.musicVolume=clamp(value,0,1);
      if(this.musicGain && this.ctx){
        const now=this.ctx.currentTime;
        const target=this.config.musicVolume*this.config.masterVolume;
        try{
          this.musicGain.gain.cancelScheduledValues(now);
          this.musicGain.gain.setTargetAtTime(target,now,.08);
        }catch{
          this.musicGain.gain.value=target;
        }
      }
    }

    playDamage(){
      if(!this.ctx || !this.buffers.has("damage")) return;
      this.playBuffer("damage",{
        volume:this.config.damageVolume*this.config.sfxVolume,
        pitch:.96+Math.random()*.08,
        detune:Math.random()*24-12
      });
    }

    playCharge(power=1){
      if(!this.ctx || !this.buffers.has("charge")) return;
      const now=this.ctx.currentTime;
      if(now-this.lastChargeAt<.045) return;
      this.lastChargeAt=now;
      const jitter=(Math.random()*2-1)*this.config.pitchRandom;
      this.playBuffer("charge",{
        volume:this.config.chargeVolume*this.config.sfxVolume*Math.min(1.35,.65+power*.24),
        pitch:this.config.chargePitch*(1+jitter),
        detune:(power-1)*55
      });
    }

    playBeam(power=1, owner="enemy", width=70){
      if(!this.ctx) return;
      const now=this.ctx.currentTime;
      if(now-this.lastBeamAt<.035) return;
      this.lastBeamAt=now;
      const volumeKey=owner==="player" ? "playerBeamVolume" : "enemyBeamVolume";
      const baseVol=this.config[volumeKey]*this.config.sfxVolume*Math.min(1.45,.62+power*.26);

      // ビームが横に太いほど発射音を低くする。
      // beamPitchWidthReference / beamPitchWidthDrop / beamPitchMin は AUDIO_CONFIG で調整可能。
      const ref=Math.max(1,scale(this.config.beamPitchWidthReference||70));
      const widthRatio=Math.max(0,width/ref);
      const widthDrop=Math.max(0,widthRatio-1)*(this.config.beamPitchWidthDrop||0);
      const basePitch=Math.max(this.config.beamPitchMin||.55,(this.config.beamPitch||1)-widthDrop);

      ["beam0","beam1","beam2"].forEach((key,i)=>{
        const jitter=(Math.random()*2-1)*this.config.pitchRandom;
        this.playBuffer(key,{
          volume:baseVol*(i===1?.78:i===2?.58:1),
          pitch:basePitch*(1+jitter+(i-1)*.025),
          detune:(power-1)*70+(i-1)*18
        });
      });
    }
  }

  const audio = new GameAudio(AUDIO_CONFIG);

  const DEFAULT_BINDINGS = {
    primary: "Space",
    blink: "ShiftLeft",
    nova: "KeyQ",
    laser: "KeyE",
    guard: "KeyC",
    over: "KeyV"
  };

  const ACTIONS = {
    primary,
    blink,
    nova,
    laser,
    guard,
    over
  };

  const SKILL_INFO = {
    primary: { name:"通常ビーム", desc:"ボス方向へ即発射する基本攻撃。", cost:()=>state.cost.primary, extra:"連射用" },
    blink: { name:"ブリンク", desc:"移動方向へ瞬間移動。短い無敵つき。", cost:()=>state.cost.blink, extra:"回避" },
    nova: { name:"ノヴァ爆破", desc:"周囲のビーム・弾を消し、ボスへ爆破ダメージ。", cost:()=>state.cost.nova, extra:"爆破" },
    laser: { name:"極太レーザー", desc:"高火力の太いレーザー。危険なビームも一部消す。", cost:()=>state.cost.laser, extra:"高火力" },
    guard: { name:"位相防壁", desc:"短時間の無敵防壁。持続時間はプレイヤー下に表示。", cost:()=>state.cost.guard, extra:"無敵" },
    over: { name:"オーバードライブ", desc:"数秒間、攻撃と回転率を強化。", cost:()=>state.cost.over, extra:"強化" }
  };

  const SAVE_KEY = "dimensional_beam_battle_settings_v4";
  let waitingBind = null;
  let keyBindings = {...DEFAULT_BINDINGS};

  function loadUserSettings(){
    try{
      const saved=JSON.parse(localStorage.getItem(SAVE_KEY)||"{}");
      if(saved.bindings) keyBindings={...DEFAULT_BINDINGS,...saved.bindings};
      if(typeof saved.musicVolume==="number") AUDIO_CONFIG.musicVolume=clamp(saved.musicVolume,0,1);
      if(typeof saved.sfxVolume==="number") AUDIO_CONFIG.sfxVolume=clamp(saved.sfxVolume,0,1);
      if(typeof saved.streamSafeMusic==="boolean") AUDIO_CONFIG.streamSafeMusic=saved.streamSafeMusic;
      if(Number.isInteger(saved.quality)) state.quality=clamp(saved.quality,0,4);
    }catch{}
  }

  function saveUserSettings(){
    try{
      localStorage.setItem(SAVE_KEY,JSON.stringify({
        bindings:keyBindings,
        musicVolume:AUDIO_CONFIG.musicVolume,
        sfxVolume:AUDIO_CONFIG.sfxVolume,
        streamSafeMusic:AUDIO_CONFIG.streamSafeMusic,
        quality:state.quality
      }));
    }catch{}
  }

  function keyLabel(code){
    const labels={
      Space:"SPACE",
      ShiftLeft:"SHIFT",
      ShiftRight:"R-SHIFT",
      ControlLeft:"CTRL",
      ControlRight:"R-CTRL",
      AltLeft:"ALT",
      AltRight:"R-ALT",
      ArrowUp:"↑",
      ArrowDown:"↓",
      ArrowLeft:"←",
      ArrowRight:"→"
    };
    if(labels[code]) return labels[code];
    if(code.startsWith("Key")) return code.slice(3);
    if(code.startsWith("Digit")) return code.slice(5);
    return code.replace("Left","").replace("Right","");
  }

  function isActionPressed(action){
    const code=keyBindings[action] || DEFAULT_BINDINGS[action];
    if(code==="ShiftLeft") return state.keys.has("ShiftLeft") || state.keys.has("ShiftRight");
    if(code==="ControlLeft") return state.keys.has("ControlLeft") || state.keys.has("ControlRight");
    return state.keys.has(code);
  }

  function isSkillBoundCode(code){
    return Object.values(keyBindings).includes(code);
  }

  const QUALITY_NAMES=["最低","低","中","高","最大"];
  function qualityName(){ return QUALITY_NAMES[state.quality] || "最大"; }
  function qualityAtLeast(level){ return state.quality>=level; }
  function triggerScreenRipple(power=1,x=state.w*.5,y=state.h*.5){
    if(state.quality<3) return;
    const p=clamp(power,.80,3.0);
    const duration=(state.quality===4?1.18:.92) + Math.min(.16,p*.04);
    const speed=(state.quality===4?1.72:1.48) + Math.min(.18,p*.03);
    const ripple={
      start: performance.now()*.001,
      duration,
      intensity:(state.quality===4?1.18:.74)*p,
      x:clamp(x/Math.max(1,state.w),0,1),
      y:clamp(1-y/Math.max(1,state.h),0,1),
      speed
    };
    state.postRipples.push(ripple);
    const cap=8;
    if(state.postRipples.length>cap) state.postRipples.splice(0,state.postRipples.length-cap);
  }
  function triggerMaxQualityBlur(){
    if(state.quality!==4) return;
    state.screenFx.blur=Math.max(state.screenFx.blur,1.10);
    state.screenFx.warp=Math.max(state.screenFx.warp,.92);
    state.screenFx.chroma=Math.max(state.screenFx.chroma,.42);
  }
  function applyQualityChange(value,{restart=false}={}){
    state.quality=clamp(Number(value)||0,0,4);
    resize();
    if(sceneTarget) rebuildRenderTargets(state.w,state.h);
    initStars();
    if(qualitySelect) qualitySelect.value=String(state.quality);
    if(qualityNoticeValue) qualityNoticeValue.textContent=qualityName();
    saveUserSettings();
    if(restart && state.mode==="battle") startBattle();
    updateUi();
  }

  function updateSettingsUi(){
    for(const [action,el] of Object.entries(skillEls)){
      const kbd=el.querySelector("kbd");
      if(kbd) kbd.textContent=keyLabel(keyBindings[action]);
      const small=el.querySelector("small");
      if(small){
        const info=SKILL_INFO[action];
        small.textContent=`EN ${info.cost()} / ${info.extra}`;
        small.title=info.desc;
      }
    }

    for(const btn of bindButtons){
      const action=btn.dataset.action;
      const kbd=btn.querySelector("kbd");
      if(kbd) kbd.textContent=waitingBind===action ? "キー入力待ち" : keyLabel(keyBindings[action]);
      btn.classList.toggle("waiting",waitingBind===action);
    }

    if(musicVol){
      musicVol.value=Math.round(AUDIO_CONFIG.musicVolume*100);
      musicVolText.textContent=`${musicVol.value}%`;
    }
    if(sfxVol){
      sfxVol.value=Math.round(AUDIO_CONFIG.sfxVolume*100);
      sfxVolText.textContent=`${sfxVol.value}%`;
    }
    if(streamMusicBtn){
      streamMusicBtn.textContent=AUDIO_CONFIG.streamSafeMusic
        ? "配信用BGM：オン（free.ogg）"
        : "配信用BGMへ切り替える";
      streamMusicBtn.classList.toggle("stream-active",AUDIO_CONFIG.streamSafeMusic);
      streamMusicBtn.setAttribute("aria-pressed",AUDIO_CONFIG.streamSafeMusic?"true":"false");
    }
    if(qualitySelect) qualitySelect.value=String(state.quality);
    if(qualityNoticeValue) qualityNoticeValue.textContent=qualityName();
  }

  function openSettings(){
    waitingBind=null;
    settings.classList.remove("hidden");
    updateSettingsUi();
    const scroll=settings.querySelector(".settings-scroll");
    if(scroll) scroll.scrollTop=0;
  }

  function closeSettings(){
    waitingBind=null;
    settings.classList.add("hidden");
    updateSettingsUi();
  }

  function togglePause(){
    if(state.mode!=="battle" || !state.alive || state.victory) return;
    state.paused=!state.paused;
    if(state.paused){
      showBanner("一時停止", "Pで再開 / 設定からキー変更", 999);
    }else{
      clearTimeout(showBanner.timer);
      banner.classList.add("hidden");
    }
  }

  loadUserSettings();
  updateSettingsUi();

  const pointData = new Float32Array(MAX_POINTS * 6);
  const beamData = new Float32Array(MAX_BEAM_VERTS * 8);
  const lineData = new Float32Array(MAX_LINES * 4);

  const pointBuffer = gl.createBuffer();
  const beamBuffer = gl.createBuffer();
  const lineBuffer = gl.createBuffer();

  const quadBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);

  let sceneTarget=null;
  let historyTargets=[];
  let historyRead=0;
  let historyReady=false;

  function makeRenderTarget(w,h){
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    const framebuffer=gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
      throw new Error("WebGL framebuffer creation failed");
    }
    return {texture,framebuffer,w,h};
  }

  function destroyRenderTarget(target){
    if(!target) return;
    gl.deleteFramebuffer(target.framebuffer);
    gl.deleteTexture(target.texture);
  }

  function rebuildRenderTargets(w,h){
    destroyRenderTarget(sceneTarget);
    historyTargets.forEach(destroyRenderTarget);
    sceneTarget=makeRenderTarget(w,h);
    historyTargets=[makeRenderTarget(w,h),makeRenderTarget(w,h)];
    historyRead=0;
    historyReady=false;
    for(const target of historyTargets){
      gl.bindFramebuffer(gl.FRAMEBUFFER,target.framebuffer);
      gl.viewport(0,0,w,h);
      gl.clearColor(0,0,0,1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,w,h);
  }

  const bgProgram = createProgram(`
    attribute vec2 aPos;
    void main(){ gl_Position=vec4(aPos,0.0,1.0); }
  `, `
    precision mediump float;
    uniform vec2 uRes;
    uniform float uTime;
    uniform float uAlert;
    uniform float uBgPulse;
    uniform float uQuality;
    uniform float uFinal;
    uniform float uRage;

    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }

    void main(){
      vec2 uv=(gl_FragCoord.xy-.5*uRes.xy)/min(uRes.x,uRes.y);
      float r=length(uv);
      float a=atan(uv.y,uv.x);
      float q=clamp(uQuality/4.0,0.0,1.0);
      float finalMix=clamp(uFinal,0.0,1.0);
      float rageMix=clamp(uRage,0.0,1.0);

      float tunnel=abs(sin(r*(24.0+q*8.0)-uTime*(0.95+q*0.20)+sin(a*(6.0+q*2.0)+uTime*.5)*.75));
      tunnel=pow(1.0-tunnel,8.0+q*2.0)*smoothstep(1.05,.0,r);

      float grid=pow(abs(sin(a*(8.0+q*6.0)+uTime*(.20+q*.15))),14.0+q*8.0)*smoothstep(.95,.0,r);
      float ringLines=pow(abs(sin(r*(11.0+q*8.0)-uTime*(.55+q*.35))),16.0)*smoothstep(1.0,.12,r);
      float star=step(0.9986-q*0.0009,hash(floor((uv+uTime*.0016)*mix(150.0,285.0,q))));

      vec3 cold=vec3(.04,.75,1.0);
      vec3 hot=vec3(1.0,.08,.42);
      vec3 finalCold=vec3(.18,.22,.65);
      vec3 finalHot=vec3(.95,.10,.18);
      vec3 baseCold=mix(cold,finalCold,finalMix*.48);
      vec3 baseHot=mix(hot,finalHot,finalMix*.60);

      float pulseWave=pow(1.0-abs(sin(r*18.0-uTime*3.4)),10.0)*uBgPulse;
      float cyberLine=pow(abs(sin((uv.x+uv.y)*(14.0+q*10.0)+uTime*(1.4+q*.8))),24.0+q*10.0)*uBgPulse*smoothstep(1.0,.05,r);
      float finalVeil=pow(abs(sin(uv.y*(7.0+q*4.0)-uTime*(.65+q*.30)+sin(uv.x*3.2)*.8)),7.0)*smoothstep(1.08,.15,r)*finalMix;
      float ember=step(0.9992,hash(floor((uv*vec2(220.0,130.0)+uTime*vec2(18.0,-10.0)))))*finalMix*(0.25+0.55*q);
      float rageGlow=pow(1.0-smoothstep(.15,1.05,r),2.0)*(0.08+0.16*rageMix)*finalMix;

      float bgBlend=max(uAlert*.75,uBgPulse*.45);
      vec3 core=mix(baseCold,baseHot,bgBlend);
      vec3 col=core*tunnel*(.10+q*.08+uBgPulse*.08)
             +mix(vec3(.20,.45,.95),vec3(.52,.12,.78),finalMix)*grid*(.02+q*.07)
             +mix(vec3(.08,.65,.95),vec3(.90,.16,.34),finalMix)*ringLines*(.01+q*.05)
             +vec3(.1,.9,1.0)*pulseWave*(.08+q*.08)
             +mix(vec3(1.0,.12,.55),vec3(1.0,.18,.12),finalMix)*cyberLine*(.04+q*.10)
             +mix(vec3(.35,.08,.26),vec3(.62,.05,.08),finalMix)*finalVeil*(.10+q*.10)
             +vec3(1.0,.22,.14)*ember
             +mix(vec3(.62,.10,.22),vec3(1.0,.12,.08),rageMix)*rageGlow
             +vec3(star)*(.12+q*.32)*(1.0-finalMix*.25);

      col*=smoothstep(1.08,.0,r);
      gl_FragColor=vec4(col,1.0);
    }
  `);

  const beamProgram = createProgram(`
    attribute vec2 aPos;
    attribute vec2 aUV;
    attribute float aHue;
    attribute float aAlpha;
    attribute float aSeed;
    attribute float aKind;
    uniform vec2 uRes;
    uniform float uTime;
    varying vec2 vUV;
    varying float vHue;
    varying float vAlpha;
    varying float vSeed;
    varying float vKind;

    void main(){
      vec2 clip=(aPos/uRes)*2.0-1.0;
      gl_Position=vec4(clip.x,-clip.y,0.0,1.0);
      vUV=aUV;
      vHue=aHue;
      vAlpha=aAlpha;
      vSeed=aSeed;
      vKind=aKind;
    }
  `, `
    precision mediump float;
    varying vec2 vUV;
    varying float vHue;
    varying float vAlpha;
    varying float vSeed;
    varying float vKind;
    uniform float uTime;
    uniform float uQuality;

    vec3 hsv2rgb(vec3 c){
      vec4 K=vec4(1.0,2.0/3.0,1.0/3.0,3.0);
      vec3 p=abs(fract(c.xxx+K.xyz)*6.0-K.www);
      return c.z*mix(K.xxx,clamp(p-K.xxx,0.0,1.0),c.y);
    }

    float hash(float n){ return fract(sin(n)*43758.5453); }

    void main(){
      float x=abs(vUV.x);
      float y=vUV.y;
      vec3 edge=hsv2rgb(vec3(vHue/360.0,.82,1.0));

      if(vKind < .5){
        float rail=1.0-smoothstep(.0,1.0,x);
        float core=1.0-smoothstep(.0,.22,x);
        float edgeLine=smoothstep(.62,.96,x);
        float a=(rail*.50+core*.70+edgeLine*.32)*vAlpha;

        // hueが赤寄りなら、超極太警戒線として赤く表示。
        float redWarn = step(340.0, vHue) + (1.0-step(18.0, vHue));
        redWarn = clamp(redWarn,0.0,1.0);

        vec3 yellow=mix(vec3(1.0,.82,.18),vec3(1.0,.96,.55),core*.65);
        vec3 red=mix(vec3(1.0,.12,.10),vec3(1.0,.68,.55),core*.70);
        vec3 c=mix(yellow,red,redWarn);
        gl_FragColor=vec4(c*a,a);
        return;
      }

      // 最低品質: 当たり判定どおりの濃い単色ビーム。外側の発光はなし。
      if(uQuality < .5){
        float body=1.0-smoothstep(.985,1.0,x);
        float core=1.0-smoothstep(.0,.30,x);
        float a=min((body*1.38+core*.54)*vAlpha*1.72,1.0);
        vec3 col=mix(edge,vec3(1.0),core*.12);
        gl_FragColor=vec4(col*a,a);
        return;
      }

      // 低品質: 当たり判定幅の内側だけで、わずかに光る。
      if(uQuality < 1.5){
        float body=1.0-smoothstep(.975,1.0,x);
        float core=1.0-smoothstep(.0,.24,x);
        float inner=1.0-smoothstep(.10,.62,x);
        float a=min((body*1.24+inner*.34+core*.98)*vAlpha*1.46,1.0);
        vec3 col=mix(edge,vec3(1.0),core*.30);
        gl_FragColor=vec4(col*a,a);
        return;
      }

      // ビーム全体に伸びる連続サイドオーラ。
      // 横に出ていたブツ切れ板を廃止して、ビームの始点から終点まで同じ膜が走るようにする。
      if(vKind > 2.5){
        float side=abs(vUV.x);
        float outerRail=smoothstep(.46,.72,side)*(1.0-smoothstep(.90,1.0,side));
        float innerMist=1.0-smoothstep(.12,.78,side);
        float edgeMist=pow(1.0-smoothstep(.10,1.0,side),.75);

        // 長さ方向の模様は「途切れ」ではなく、薄い流れ線だけにする。
        float flow=.72+.28*sin(y*34.0-uTime*5.5+vSeed*.017);
        float vein=pow(abs(sin(y*9.0+vUV.x*2.4+uTime*1.4+vSeed*.01)),10.0);

        float fade=smoothstep(.0,.018,y)*smoothstep(1.0,.982,y);
        float alpha=(outerRail*.78+edgeMist*.30+innerMist*.10+vein*.16)*vAlpha*flow*fade;
        alpha=min(alpha,1.05);

        vec3 col=mix(edge,vec3(.78,.96,1.0),outerRail*.38+vein*.18);
        gl_FragColor=vec4(col*alpha,alpha);
        return;
      }

      float wave=sin(y*42.0+uTime*12.0+vSeed)*.08+sin(y*19.0-uTime*8.0+vSeed*2.3)*.05;
      float core=1.0-smoothstep(.045,.22,abs(vUV.x+wave));
      float inner=1.0-smoothstep(.14,.46,x);

      float sideGlow=pow(1.0-smoothstep(.0,1.0,x),.48);
      float bodyGlow=1.0-smoothstep(.68,1.0,x);
      float outerMist=pow(1.0-smoothstep(.15,1.0,x),.86);

      float streak=step(.955,fract(sin((floor(y*42.0)+vSeed*17.0))*13.5453));
      float holes=smoothstep(.05,.18,abs(sin(y*20.0+vSeed*3.0+uTime*2.0)+vUV.x*2.0));

      float endFade=smoothstep(.0,.035,y)*smoothstep(1.0,.965,y);
      endFade=mix(.82,1.0,endFade);

      float alpha=(sideGlow*.70+bodyGlow*.36+outerMist*.30+inner*.86+core*2.18+streak*.78)*vAlpha;
      alpha*=mix(1.02,1.45,holes)*endFade;
      alpha=min(alpha*1.48,1.95);

      vec3 rim=edge*(sideGlow*.92+outerMist*.48);
      vec3 col=mix(rim,vec3(1.0),clamp(core*1.30+inner*.46,0.0,1.0));
      if(vKind > 1.5) col=mix(col,vec3(.78,.96,1.0),.38);
      gl_FragColor=vec4(col*alpha,alpha);
    }
  `);

  const pointProgram = createProgram(`
    attribute vec2 aPos;
    attribute float aSize;
    attribute float aHue;
    attribute float aAlpha;
    attribute float aKind;
    uniform vec2 uRes;
    varying float vHue;
    varying float vAlpha;
    varying float vKind;

    void main(){
      vec2 clip=(aPos/uRes)*2.0-1.0;
      gl_Position=vec4(clip.x,-clip.y,0.0,1.0);
      gl_PointSize=aSize;
      vHue=aHue;
      vAlpha=aAlpha;
      vKind=aKind;
    }
  `, `
    precision mediump float;
    varying float vHue;
    varying float vAlpha;
    varying float vKind;
    uniform float uTime;

    vec3 hsv2rgb(vec3 c){
      vec4 K=vec4(1.0,2.0/3.0,1.0/3.0,3.0);
      vec3 p=abs(fract(c.xxx+K.xyz)*6.0-K.www);
      return c.z*mix(K.xxx,clamp(p-K.xxx,0.0,1.0),c.y);
    }

    void main(){
      vec2 p=gl_PointCoord.xy*2.0-1.0;
      float d=length(p);
      if(d>1.0) discard;
      vec3 col;
      float a;
      if(vKind<.5){
        col=vec3(1.0);
        a=smoothstep(1.0,.0,d)*vAlpha;
      }else if(vKind<1.5){
        col=hsv2rgb(vec3(vHue/360.0,.88,1.0));
        float core=smoothstep(.24,.0,d);
        a=(pow(smoothstep(1.0,.0,d),2.1)*.7+core)*vAlpha;
        col=mix(col,vec3(1.0),core);
      }else if(vKind<2.5){
        col=hsv2rgb(vec3(vHue/360.0,.72,1.0));
        a=pow(smoothstep(1.0,.0,d),2.7)*vAlpha;
      }else if(vKind<3.5){
        col=vec3(1.0);
        a=pow(smoothstep(1.0,.0,d),7.0)*vAlpha;
      }else if(vKind<4.5){
        col=hsv2rgb(vec3(vHue/360.0,.65,1.0));
        a=pow(smoothstep(1.0,.0,d),1.12)*vAlpha;
      }else {
        float ang=atan(p.y,p.x);
        float flick=.72+.28*sin(uTime*12.0+ang*5.0+vHue*.07);
        float squash=length(vec2(p.x*0.82,p.y*(1.22+.16*flick)));
        float core=smoothstep(.42,.02,squash);
        float flame=smoothstep(1.05,.10,squash);
        float tongues=pow(max(0.0,sin((ang+uTime*3.4)*3.0)*.5+.5),2.0);
        a=(flame*.55 + core*1.12 + tongues*flame*.24)*vAlpha;
        col=mix(hsv2rgb(vec3(vHue/360.0,.95,1.0)), vec3(1.0,.96,.78), core*.78);
      }
      gl_FragColor=vec4(col*a,a);
    }
  `);

  const lineProgram = createProgram(`
    attribute vec2 aPos;
    attribute vec2 aColor;
    uniform vec2 uRes;
    varying vec2 vColor;
    void main(){
      vec2 clip=(aPos/uRes)*2.0-1.0;
      gl_Position=vec4(clip.x,-clip.y,0.0,1.0);
      vColor=aColor;
    }
  `, `
    precision mediump float;
    varying vec2 vColor;
    vec3 hsv2rgb(vec3 c){
      vec4 K=vec4(1.0,2.0/3.0,1.0/3.0,3.0);
      vec3 p=abs(fract(c.xxx+K.xyz)*6.0-K.www);
      return c.z*mix(K.xxx,clamp(p-K.xxx,0.0,1.0),c.y);
    }
    void main(){
      vec3 c=hsv2rgb(vec3(vColor.x/360.0,.85,1.0));
      gl_FragColor=vec4(c*vColor.y,vColor.y);
    }
  `);

  const shockProgram = createProgram(`
    attribute vec2 aPos;
    varying vec2 vUv;
    void main(){
      vUv=aPos*.5+.5;
      gl_Position=vec4(aPos,0.0,1.0);
    }
  `, `
    precision mediump float;
    varying vec2 vUv;
    uniform vec2 uRes;
    uniform float uTime;
    uniform int uCount;
    uniform vec2 uPos[8];
    uniform vec4 uData[8];

    vec3 hsv2rgb(vec3 c){
      vec4 K=vec4(1.0,2.0/3.0,1.0/3.0,3.0);
      vec3 p=abs(fract(c.xxx+K.xyz)*6.0-K.www);
      return c.z*mix(K.xxx,clamp(p-K.xxx,0.0,1.0),c.y);
    }

    void main(){
      vec2 p=vUv*uRes;
      vec3 col=vec3(0.0);
      float alpha=0.0;

      for(int i=0;i<8;i++){
        if(i>=uCount) break;

        vec4 d=uData[i];
        float radius=d.x;
        float life=d.y;
        float hue=d.z;
        float power=d.w;

        float dist=distance(p,uPos[i]);
        float ring=1.0-smoothstep(radius, radius+18.0+power*18.0, dist)
                  - (1.0-smoothstep(radius-10.0-power*10.0, radius, dist));
        ring=max(ring,0.0);

        float outer=1.0-smoothstep(radius, radius+90.0+power*55.0, dist);
        float inner=smoothstep(radius*.25, radius, dist);
        float halo=outer*inner;

        // サイバーっぽい放射線と格子。衝撃波が背景を走る感じ。
        vec2 dir=normalize(p-uPos[i]+vec2(.001));
        float angle=atan(dir.y,dir.x);
        float radial=pow(abs(sin(angle*18.0+uTime*5.0+hue*.01)),28.0);
        float grid=pow(abs(sin((p.x+p.y)*.022-uTime*4.0)),38.0);

        vec3 base=hsv2rgb(vec3(hue/360.0,.82,1.0));
        vec3 cyan=vec3(.15,.92,1.0);

        col += mix(base,cyan,.45)*(ring*.75+halo*.12+radial*halo*.10+grid*ring*.09)*life*power;
        alpha += (ring*.22+halo*.045+radial*halo*.035+grid*ring*.035)*life*power;
      }

      alpha=clamp(alpha,0.0,.34);
      gl_FragColor=vec4(col*alpha,alpha);
    }
  `);


  const screenProgram = createProgram(`
    attribute vec2 aPos;
    varying vec2 vUv;
    void main(){
      vUv=aPos*.5+.5;
      gl_Position=vec4(aPos,0.0,1.0);
    }
  `, `
    precision mediump float;
    varying vec2 vUv;
    uniform float uTime;
    uniform float uFlash;
    uniform float uBlur;
    uniform float uWarp;
    uniform float uChroma;

    float hash(float n){ return fract(sin(n)*43758.5453); }

    void main(){
      vec2 uv=vUv*2.0-1.0;
      float r=length(uv);
      float a=atan(uv.y,uv.x);

      float shock=sin((r-uTime*1.8)*34.0)*.5+.5;
      shock=pow(shock,8.0)*smoothstep(.95,.08,r)*uWarp;

      float streak=pow(abs(sin(a*18.0+uTime*11.0)),36.0)*smoothstep(.85,.05,r)*uBlur;
      float scan=step(.965,fract((vUv.y+uTime*.55)*42.0))*uFlash*.28;
      float vignette=smoothstep(.35,1.05,r);

      vec3 col=vec3(0.0);
      col+=vec3(1.0,.08,.42)*(shock*.55+uFlash*.12);
      col+=vec3(.10,.85,1.0)*streak*.45;
      col+=vec3(1.0,.85,.25)*scan;
      col+=vec3(uChroma*.08,0.0,uChroma*.16)*vignette;

      float alpha=clamp(uFlash*.10+uBlur*.14+uWarp*.16+uChroma*.08+streak*.22+shock*.28+scan,0.0,.62);
      gl_FragColor=vec4(col*alpha,alpha);
    }
  `);


  const postProgram = createProgram(`
    attribute vec2 aPos;
    varying vec2 vUv;
    void main(){
      vUv=aPos*.5+.5;
      gl_Position=vec4(aPos,0.0,1.0);
    }
  `, `
    precision mediump float;
    varying vec2 vUv;
    uniform sampler2D uScene;
    uniform sampler2D uHistory;
    uniform vec2 uResolution;
    uniform float uQuality;
    uniform int uRippleCount;
    uniform vec4 uRippleData[8];
    uniform vec2 uRippleMeta[8];
    uniform float uBlur;
    uniform float uAfterimage;
    uniform float uBloom;
    uniform float uChroma;

    vec3 sampleScene(vec2 uv){
      return texture2D(uScene,clamp(uv,vec2(.001),vec2(.999))).rgb;
    }

    void main(){
      vec2 uv=vUv;
      vec2 px=1.0/uResolution;
      float aspect=uResolution.x/uResolution.y;

      for(int i=0;i<8;i++){
        if(i>=uRippleCount) break;
        vec4 rd=uRippleData[i];
        vec2 rm=uRippleMeta[i];
        float age=rd.z;
        float intensity=rd.w;
        float duration=rm.x;
        float speed=rm.y;
        if(age<=0.0 || duration<=0.0 || intensity<=0.0) continue;

        vec2 center=vec2(rd.x,rd.y);
        vec2 dir=uv-center;
        vec2 corrected=dir;
        corrected.x*=aspect;
        float dist=max(length(corrected),.0001);
        float radius=age*speed;
        float width=mix(.16,.10,clamp(intensity*.24,0.0,1.0));
        float band=smoothstep(width,0.0,abs(dist-radius));
        float wave=sin((dist-radius)*58.0);
        float envelope=exp(-abs(dist-radius)*20.0);
        float decay=pow(max(0.0,1.0-age/duration),0.72);
        vec2 radial=dir/max(length(dir),.0001);
        uv+=radial*wave*envelope*band*intensity*.050*decay;
      }

      float blurAmount=uBlur*(uQuality>=4.0?2.8:uQuality>=3.0?1.75:.75);
      vec2 blurStep=px*blurAmount;
      vec3 col=sampleScene(uv);
      if(blurAmount>.01){
        col=(col*4.0
          +sampleScene(uv+vec2( blurStep.x,0.0))
          +sampleScene(uv+vec2(-blurStep.x,0.0))
          +sampleScene(uv+vec2(0.0, blurStep.y))
          +sampleScene(uv+vec2(0.0,-blurStep.y))
          +sampleScene(uv+blurStep)
          +sampleScene(uv-blurStep))/10.0;
      }

      if(uBloom>.001){
        vec2 bpx=px*(uQuality>=4.0?5.0:uQuality>=3.0?3.5:2.0);
        vec3 glow=(sampleScene(uv+vec2( bpx.x,0.0))
                 + sampleScene(uv+vec2(-bpx.x,0.0))
                 + sampleScene(uv+vec2(0.0, bpx.y))
                 + sampleScene(uv+vec2(0.0,-bpx.y))
                 + sampleScene(uv+bpx)
                 + sampleScene(uv-bpx))/6.0;
        glow=max(glow-vec3(.26),vec3(0.0));
        col+=glow*uBloom;
      }

      if(uChroma>.001){
        vec2 cpx=px*(1.5+uChroma*5.0);
        col.r=mix(col.r,sampleScene(uv+cpx).r,clamp(uChroma*.38,0.0,.55));
        col.b=mix(col.b,sampleScene(uv-cpx).b,clamp(uChroma*.46,0.0,.62));
      }

      vec3 history=texture2D(uHistory,vUv).rgb;
      col=max(col,history*uAfterimage);
      gl_FragColor=vec4(col,1.0);
    }
  `);

  const presentProgram = createProgram(`
    attribute vec2 aPos;
    varying vec2 vUv;
    void main(){
      vUv=aPos*.5+.5;
      gl_Position=vec4(aPos,0.0,1.0);
    }
  `, `
    precision mediump float;
    varying vec2 vUv;
    uniform sampler2D uTexture;
    void main(){ gl_FragColor=texture2D(uTexture,vUv); }
  `);

  function shader(type, src){
    const s=gl.createShader(type);
    gl.shaderSource(s,src);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function createProgram(vs,fs){
    const p=gl.createProgram();
    gl.attachShader(p,shader(gl.VERTEX_SHADER,vs));
    gl.attachShader(p,shader(gl.FRAGMENT_SHADER,fs));
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  function clamp(v,min,max){ return Math.max(min,Math.min(max,v)); }
  function rand(min,max){ return min+Math.random()*(max-min); }
  function scale(v){ return v*Math.min(GAME_W/1280,GAME_H/720); }
  function angleTo(x1,y1,x2,y2){ return Math.atan2(y2-y1,x2-x1); }
  function distPointSegment(px,py,x1,y1,x2,y2){
    const vx=x2-x1, vy=y2-y1;
    const wx=px-x1, wy=py-y1;
    const c1=vx*wx+vy*wy;
    const c2=vx*vx+vy*vy || 1;
    const t=clamp(c1/c2,0,1);
    const x=x1+vx*t, y=y1+vy*t;
    return Math.hypot(px-x,py-y);
  }

  function distSegmentSegment(ax,ay,bx,by,cx,cy,dx,dy){
    // 2Dでは端点から相手線分への距離の最小値で実用十分。
    return Math.min(
      distPointSegment(ax,ay,cx,cy,dx,dy),
      distPointSegment(bx,by,cx,cy,dx,dy),
      distPointSegment(cx,cy,ax,ay,bx,by),
      distPointSegment(dx,dy,ax,ay,bx,by)
    );
  }


  function finalBeamHalfWidthFrom(width,power){
    // addBeamQuadの本体ビーム幅と同じ式。
    // ここでの値は「中心線から片側の見た目幅」。
    return width*(.56+.90)*(.86+power*.17);
  }

  function finalBeamHitHalfWidthFrom(width,power){
    // 当たり判定は見た目の約35%。
    return finalBeamHalfWidthFrom(width,power)*.35;
  }

  function autoWarningForBeam(o,width,power){
    // 敵ビーム専用。プレイヤー速度・ビーム幅・現在位置から、避ける時間を確保する。
    const px=state.player.x;
    const py=state.player.y;
    const dist=distPointSegment(px,py,o.x1,o.y1,o.x2,o.y2);

    const playerR=scale(state.player.radius);
    const hitHalf=finalBeamHitHalfWidthFrom(width,power);

    // 判断時間込みで、実速度より少し低く見積もる。
    const effectiveSpeed=Math.max(scale(90),scale(state.player.speed*.72));
    const safetyMargin=scale(42)+hitHalf*.28;
    const requiredMove=Math.max(0,hitHalf+playerR+safetyMargin-dist);
    const escapeTime=requiredMove/effectiveSpeed;

    const widthFactor=clamp(hitHalf/scale(120),0,1);
    const powerFactor=clamp((power-1)*.22,0,.45);
    const baseTime=.82+widthFactor*.55+powerFactor;

    return Math.max(baseTime,.45+escapeTime);
  }

  function fitScreenDisplay(){
    if(!screenSlot) return;
    const slot=screenSlot.getBoundingClientRect();
    if(slot.width<=0 || slot.height<=0) return;
    const aspect=GAME_W/GAME_H;
    let displayW=slot.width;
    let displayH=displayW/aspect;
    if(displayH>slot.height){
      displayH=slot.height;
      displayW=displayH*aspect;
    }
    canvas.parentElement.style.width=`${Math.max(1,displayW)}px`;
    canvas.parentElement.style.height=`${Math.max(1,displayH)}px`;
  }

  function resize(){
    fitScreenDisplay();
    const w=GAME_W;
    const h=GAME_H;
    const targetsMissing=!sceneTarget || historyTargets.length!==2 || !historyTargets[0] || !historyTargets[1];
    if(canvas.width!==w || canvas.height!==h || state.w!==w || state.h!==h || targetsMissing){
      canvas.width=w; canvas.height=h; state.w=w; state.h=h;
      gl.viewport(0,0,w,h);
      rebuildRenderTargets(w,h);
    }
  }

  function setMode(mode){
    state.mode=mode;
    lobby.classList.toggle("hidden",mode!=="lobby");
    select.classList.toggle("hidden",mode!=="select");
    bossHud.classList.toggle("hidden",mode!=="battle");
    if(settings) settings.classList.add("hidden");
    if(mode!=="battle"){
      state.alive=false;
      state.paused=false;
      audio.stopMusic();
      hideBattleResult();
    }
  }

  function initStars(){
    state.stars=[];
    const count=[55,95,155,235,340][state.quality] || 340;
    for(let i=0;i<count;i++){
      state.stars.push({x:Math.random()*state.w,y:Math.random()*state.h,r:rand(1,3.8),a:rand(.18,.82),vy:rand(5,32)});
    }
  }

  function updateLegacyModeButton(){
    if(!legacyModeBtn) return;
    legacyModeBtn.textContent=state.legacyMode
      ? "通常モードに戻す（HP 2倍）"
      : "旧モードに切り替える（従来HP）";
    legacyModeBtn.classList.toggle("legacy-active",state.legacyMode);
  }

  function applyUnit(){
    const p=state.player;
    const hpMultiplier=state.legacyMode?1:2;
    if(state.unit==="needle"){
      p.maxHp=6*hpMultiplier; p.hp=p.maxHp; p.maxEnergy=115; p.speed=405;
      state.cdMax.primary=.145; state.cdMax.blink=1.55; state.cdMax.nova=6.2; state.cdMax.laser=6.0; state.cdMax.guard=11.2; state.cdMax.over=14.2;
    }else if(state.unit==="aegis"){
      p.maxHp=9*hpMultiplier; p.hp=p.maxHp; p.maxEnergy=155; p.speed=285;
      state.cdMax.primary=.225; state.cdMax.blink=2.75; state.cdMax.nova=5.2; state.cdMax.laser=8.3; state.cdMax.guard=7.3; state.cdMax.over=18;
    }else{
      p.maxHp=7*hpMultiplier; p.hp=p.maxHp; p.maxEnergy=130; p.speed=335;
      state.cdMax.primary=.185; state.cdMax.blink=2.1; state.cdMax.nova=5.7; state.cdMax.laser=7.1; state.cdMax.guard=9.5; state.cdMax.over=16;
    }
    p.energy=p.maxEnergy;
  }

  function startBattle(){
    resize();
    hideBattleResult();
    clearTimeout(showBattleResult.timer);
    audio.startMusic();
    applyUnit();
    setMode("battle");
    state.t=0; state.score=0; state.alive=true; state.victory=false; state.paused=false; state.phase=1;
    state.player.x=state.w/2; state.player.y=state.h*.80; state.player.inv=1.4; state.player.shield=0; state.player.over=0;
    state.boss.x=state.w/2; state.boss.y=-scale(120); state.boss.tx=state.w/2; state.boss.ty=state.h*.30;
    state.boss.moveLock=1.35; state.boss.dashBoost=.95;
    state.boss.maxHp=6200; state.boss.hp=state.boss.maxHp; state.boss.flash=0; state.boss.rot=0; state.boss.warpCooldown=0; state.boss.snakeTime=0; state.boss.destroyed=false;
    state.victoryTimer=0; state.victoryFinal=false; state.victoryCleanup=false; state.phaseTimer=0; state.rageBoost=0; state.rageHugeShots=0; state.rageHugeTotal=0;
    state.attackQueue=[]; state.comboName="OPENING";
    state.attackTimer=1.45; state.attackName="BOOT";
    state.enemyBeams=[]; state.playerBeams=[]; state.bullets=[]; state.delayedBursts=[]; state.particles=[]; state.rings=[]; state.shockwaves=[]; state.sparks=[]; state.postRipples=[];
    for(const k of Object.keys(state.cd)) state.cd[k]=0;
    state.shake=.22;
    initStars();
    burst(state.player.x,state.player.y,190,100);
    showBanner("戦闘開始", "警戒線を避け、スペースキーでボスを攻撃", 1.45);
  }

  function showBanner(title,sub,time){
    bannerTitle.textContent=title;
    bannerSub.textContent=sub;
    banner.classList.remove("hidden");
    clearTimeout(showBanner.timer);
    showBanner.timer=setTimeout(()=>banner.classList.add("hidden"),time*1000);
  }

  function hideBattleResult(){
    if(battleResult) battleResult.classList.add("hidden");
  }

  function showBattleResult(isVictory=false,{delay=0}={}){
    clearTimeout(showBattleResult.timer);
    const open=()=>{
      if(!battleResult) return;
      resultKicker.textContent=isVictory ? "完全勝利" : "戦闘終了";
      resultTitle.textContent=isVictory ? "次元コア撃破" : "次元崩壊";
      resultText.textContent=isVictory
        ? "ボスを撃破しました。ロビーに戻るか、同じ機体でもう一度戦えます。"
        : "機体が破壊されました。ロビーに戻るか、同じ機体でもう一度挑戦できます。";
      battleResult.classList.remove("hidden");
    };
    if(delay>0) showBattleResult.timer=setTimeout(open,delay);
    else open();
  }

  function cancelEnemyBarrageForVictory(){
    // 敵側だけを即座に無害化し、描画は少し残して自然に薄れさせる。
    for(const b of state.enemyBeams){
      b.cancelled=true;
      b.cancelLife=Math.max(b.cancelLife||0,.74);
      b.cancelMax=Math.max(b.cancelMax||0,b.cancelLife);
      b.fade=1;
      b.damage=0;
      // 警戒中のビームも、その後に発射音や衝撃を出さない。
      b.wasActive=true;
    }

    for(const o of state.bullets){
      o.cancelled=true;
      o.cancelLife=Math.max(o.cancelLife||0,.92);
      o.cancelMax=Math.max(o.cancelMax||0,o.cancelLife);
      o.fade=1;
      o.damageCd=999;
    }

    // まだ発生していない敵弾幕予約はキャンセルする。
    state.delayedBursts=[];
  }

  function nextPhase(){
    state.phase++;
    if(state.phase>5){
      state.victory=true;
      audio.fadeOutMusic(3.2);
      state.victoryTimer=0;
      state.victoryFinal=false;
      state.alive=false;
      state.boss.hp=0;
      cancelEnemyBarrageForVictory();
      state.shake=1.0;
      showBanner("コア崩壊", "ボスが崩壊を始めた", 2.4);
      return;
    }
    if(state.phase>=4){
      audio.crossFadeToFinal(AUDIO_CONFIG.finalCrossFade || 3.0);
    }

    state.boss.maxHp=6000+(state.phase-1)*1150;
    state.boss.hp=state.boss.maxHp;
    state.phaseTimer=0;

    // Phaseクリア回復。通常モード（HP 2倍）では+5、旧モードでは従来どおり+1。
    const phaseHeal=state.legacyMode?1:5;
    state.player.hp=Math.min(state.player.maxHp,state.player.hp+phaseHeal);

    // Core Rageは「一定時間強化」。
    // Phaseごとに、Rage後の巨大ビーム優先回数を変える。
    state.rageBoost=9.5;
    const rageHugeShotByPhase={1:2,2:3,3:5,4:7,5:7};
    state.rageHugeShots=rageHugeShotByPhase[state.phase] || 7;
    state.rageHugeTotal=state.rageHugeShots;
    state.attackQueue=["PHASE_RAGE"];

    state.player.inv=Math.max(state.player.inv,.55);
    state.shake=1.0;
    burst(state.boss.x,state.boss.y,80+state.phase*40,260);
    addRing(state.boss.x,state.boss.y,80+state.phase*40,state.w*.72,1.05);
    addShockwave(state.boss.x,state.boss.y,80+state.phase*40,.85);
    showBanner(`フェーズ ${state.phase}`, "コア暴走", 1.05);
  }

  function damageBoss(amount){
    if(!state.alive || state.victory) return;
    if(state.player.over>0) amount*=1.14;

    // 各Phase開始から15秒は85%カット。
    // 15秒以降、さらに15秒かけて徐々に防御が消える。
    const shieldFade=clamp((state.phaseTimer-15)/15,0,1);
    const cut=0.85*(1-shieldFade);
    amount*=1-cut;

    state.boss.hp-=amount;
    state.boss.flash=.12;
    state.score+=amount*1.4;
    if(state.boss.hp<=0) nextPhase();
  }

  function hurtPlayer(){
    if(!state.alive || state.player.inv>0 || state.player.shield>0) return false;

    state.player.hp--;
    audio.playDamage();
    if(damageFlash){
      damageFlash.classList.remove("hit");
      void damageFlash.offsetWidth;
      damageFlash.classList.add("hit");
    }
    // 全体無敵は短め。再ダメージ制御の本命は各ビーム/弾のdamageCd。
    state.player.inv=.42;
    state.shake=.55;
    state.screenFx.flash=Math.max(state.screenFx.flash,.22);
    burst(state.player.x,state.player.y,345,120);
    addRing(state.player.x,state.player.y,345,scale(160),.55);

    // ここで当たったビームや弾幕を消さない。
    // 前は周囲の敵ビームを消していたので、被弾すると攻撃が不自然に消えていた。

    if(state.player.hp<=0){
      state.alive=false;
      audio.fadeOutMusic(1.4);
      showBattleResult(false);
    }

    return true;
  }

  function addBeam(list, o){
    const isPlayerBeam = list === state.playerBeams || o.owner === "player";
    let width=o.width??scale(70);
    let power=o.power??1;
    if(!isPlayerBeam){
      const rage=state.rageBoost>0 ? 1 : 0;
      width*=1+state.phase*.045+rage*.18;
      power+=state.phase*.045+rage*.25;
    }
    const manualWarning=o.warning??(isPlayerBeam ? 0 : .95);

    // 超極太/強ビームは、黄色ではなく赤い警戒線にする。
    const hugeWarningTypes = new Set([
      "rageSweep",
      "ragePillar",
      "rageCross",
      "fatTracking",
      "crushGate",
      "predict",
      "pillar",
      "center",
      "scissors"
    ]);
    const hugeWarning = !isPlayerBeam && (
      power >= 1.55 ||
      width >= scale(72) ||
      hugeWarningTypes.has(o.beamType)
    );

    // 重要: 自動警戒時間は敵ビームだけ。プレイヤービームは押した瞬間に本体化。
    const speedBasedWarning=isPlayerBeam ? 0 : autoWarningForBeam(o,width,power);
    const warning=isPlayerBeam ? 0 : Math.max(manualWarning,speedBasedWarning);

    list.push({
      x1:o.x1,y1:o.y1,x2:o.x2,y2:o.y2,
      hue:o.hue??340,
      width,
      warning,
      active:o.active??.5,
      age: isPlayerBeam ? warning + .0001 : 0,
      damage:o.damage??1,
      kind:o.kind??1,
      power,
      beamType:o.beamType??"normal",
      hugeWarning,
      owner:isPlayerBeam?"player":"enemy",
      seed:Math.random()*1000,
      hit:false,
      damageCd:0,
      wasActive:isPlayerBeam,
      shake:o.shake??.2
    });

    if(isPlayerBeam){
      audio.playBeam(power,"player",width);
      playerMuzzleFx(o.x1,o.y1,o.hue??190,power);
      beamTrailSparkles({x1:o.x1,y1:o.y1,x2:o.x2,y2:o.y2,width,hue:o.hue??190},power);
    }else{
      audio.playCharge(power);
      if(manualWarning<=.001){
        addShockwave(o.x1,o.y1,o.hue??190,power*.78);
      }
    }
  }

  function addBullet(x,y,vx,vy,hue,r){
    const rr=Math.max(r||scale(8), scale(10.5));
    const cap=[110,170,270,410,580][state.quality] || 580;

    // 既に画面上にある小弾を途中で消さない。
    // 上限に達した場合は、新しい弾だけを追加しない。
    if(state.bullets.length>=cap) return false;

    state.bullets.push({x,y,vx,vy,hue,r:rr,life:0,hit:false,damageCd:0});
    return true;
  }

  function addRing(x,y,hue,maxR,life){
    state.rings.push({x,y,hue,r:0,maxR,life,max:life});
  }

  function addShockwave(x,y,hue=190,power=1){
    const p=clamp(power,.25,2.55);
    const maxLife=.55+Math.min(.28,p*.10);
    state.shockwaves.push({
      x,y,
      hue,
      power:p,
      life:maxLife,
      max:maxLife,
      radius:scale(20),
      speed:scale(340+p*105)
    });

    // 品質に応じて同時に表示する波紋数を変える。
    const maxWaves=[0,1,3,5,8][state.quality] || 0;
    if(maxWaves===0){ state.shockwaves.length=0; return; }
    if(state.shockwaves.length>maxWaves) state.shockwaves.splice(0,state.shockwaves.length-maxWaves);
  }

  function beamTrailSparkles(b,power=1){
    if(state.quality===0) return;
    const dx=b.x2-b.x1, dy=b.y2-b.y1;
    const len=Math.hypot(dx,dy)||1;
    const ux=dx/len, uy=dy/len;
    const nx=-uy, ny=ux;
    const count=Math.floor(([0,4,12,28,52][state.quality] || 0)*clamp(power,.55,2.4));
    for(let i=0;i<count;i++){
      const t=rand(.02,.56);
      const side=rand(-1,1)*(b.width||scale(20))*.56;
      const speed=scale(rand(105,275)*(state.quality===4?1.22:1));
      const spread=scale(rand(-48,48));
      const life=rand(.20,.62);
      state.particles.push({
        x:b.x1+dx*t+nx*side,
        y:b.y1+dy*t+ny*side,
        vx:ux*speed+nx*spread,
        vy:uy*speed+ny*spread,
        life,max:life,
        hue:(b.hue||190)+rand(-18,18),
        r:scale(rand(state.quality>=3?3.5:2.5,state.quality===4?13:8))
      });
    }
  }

  function playerMuzzleFx(x,y,hue=190,power=1){
    // プレイヤー側は予告なし。その代わり発射瞬間の砲口エフェクトを増やす。
    const p=clamp(power,.65,2.3);
    if(!state.victory && (p>=1.15 || Math.random()<.10)){
      addShockwave(x,y,hue,p*.45);
    }
    addRing(x,y,hue,scale(64+p*26),.26);
    addRing(x,y,(hue+90)%360,scale(34+p*16),.16);
    burst(x,y,hue,Math.floor(16+p*18));

    state.shake=Math.max(state.shake,.055*p);
    if(qualityAtLeast(1)) state.screenFx.flash=Math.max(state.screenFx.flash,.07*p);
    if(qualityAtLeast(3)) state.screenFx.blur=Math.max(state.screenFx.blur,.12*p);
    if(qualityAtLeast(2)) state.screenFx.chroma=Math.max(state.screenFx.chroma,.08*p);
    
  }

  function burst(x,y,hue,count){
    const mult=[.14,.28,.58,.96,1.40][state.quality] || 1.40;
    const real=Math.max(0,Math.floor(count*mult));
    for(let i=0;i<real;i++){
      const a=rand(0,TAU), sp=scale(rand(50,340));
      state.particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rand(.25,.9),max:.9,hue,r:scale(rand(4,16))});
    }
  }

  function movePlayer(dt){
    const beforeX=state.player.x;
    const beforeY=state.player.y;

    let dx=0,dy=0;
    if(state.keys.has("ArrowLeft")||state.keys.has("KeyA")) dx-=1;
    if(state.keys.has("ArrowRight")||state.keys.has("KeyD")) dx+=1;
    if(state.keys.has("ArrowUp")||state.keys.has("KeyW")) dy-=1;
    if(state.keys.has("ArrowDown")||state.keys.has("KeyS")) dy+=1;

    if(state.pointer.active){
      const vx=state.pointer.x-state.player.x, vy=state.pointer.y-state.player.y;
      const d=Math.hypot(vx,vy);
      if(d>scale(10)){ dx+=vx/d; dy+=vy/d; }
    }

    if(dx||dy){
      const len=Math.hypot(dx,dy);
      const slow=state.keys.has("ControlLeft")||state.keys.has("ControlRight");
      const sp=scale(slow?state.player.speed*.48:state.player.speed);
      state.player.x+=dx/len*sp*dt;
      state.player.y+=dy/len*sp*dt;
    }

    const m=scale(25);
    state.player.x=clamp(state.player.x,m,state.w-m);
    state.player.y=clamp(state.player.y,m,state.h-m);

    const invDt=dt>0?1/dt:0;
    state.player.vx=(state.player.x-beforeX)*invDt;
    state.player.vy=(state.player.y-beforeY)*invDt;
  }

  function primary(){
    if(state.cd.primary>0 || state.player.energy<state.cost.primary || !state.alive) return;
    state.cd.primary=state.cdMax.primary*(state.player.over>0?.82:1);
    state.player.energy-=state.player.over>0?1.2:3;

    const a=angleTo(state.player.x,state.player.y,state.boss.x,state.boss.y);
    const len=state.w*1.15;
    const w=scale(state.unit==="needle"?18:state.unit==="aegis"?26:22);
    addBeam(state.playerBeams,{owner:"player",x1:state.player.x,y1:state.player.y,x2:state.player.x+Math.cos(a)*len,y2:state.player.y+Math.sin(a)*len,hue:state.unit==="needle"?55:190,width:w,warning:0,active:.10,damage:state.unit==="needle"?34:24,kind:2,shake:.03,power:.85});
    if(Math.random()<.72) burst(state.player.x,state.player.y,190,8);
  }

  function blink(){
    if(state.cd.blink>0 || state.player.energy<state.cost.blink || !state.alive) return;
    let dx=0,dy=0;
    if(state.keys.has("ArrowLeft")||state.keys.has("KeyA")) dx-=1;
    if(state.keys.has("ArrowRight")||state.keys.has("KeyD")) dx+=1;
    if(state.keys.has("ArrowUp")||state.keys.has("KeyW")) dy-=1;
    if(state.keys.has("ArrowDown")||state.keys.has("KeyS")) dy+=1;
    if(!dx&&!dy) dy=-1;
    const d=Math.hypot(dx,dy);
    const oldX=state.player.x, oldY=state.player.y;
    const range=scale(state.unit==="needle"?170:state.unit==="aegis"?112:140);
    state.player.x=clamp(state.player.x+dx/d*range,scale(25),state.w-scale(25));
    state.player.y=clamp(state.player.y+dy/d*range,scale(25),state.h-scale(25));
    state.cd.blink=state.cdMax.blink;
    state.player.energy-=state.cost.blink;
    state.player.inv=Math.max(state.player.inv,.32);
    addBeam(state.playerBeams,{owner:"player",x1:oldX,y1:oldY,x2:state.player.x,y2:state.player.y,hue:260,width:scale(36),warning:0,active:.18,damage:0,kind:2,power:.75});
    burst(oldX,oldY,260,35); burst(state.player.x,state.player.y,260,55);
  }

  function nova(){
    if(state.cd.nova>0 || state.player.energy<state.cost.nova || !state.alive) return;
    state.cd.nova=state.cdMax.nova;
    state.player.energy-=state.cost.nova;

    const r=scale(state.unit==="aegis"?280:225);
    const beforeB=state.enemyBeams.length;
    const beforeO=state.bullets.length;

    state.enemyBeams=state.enemyBeams.filter(b=>distPointSegment(state.player.x,state.player.y,b.x1,b.y1,b.x2,b.y2)>r);
    state.bullets=state.bullets.filter(b=>Math.hypot(b.x-state.player.x,b.y-state.player.y)>r);

    const cleared=(beforeB-state.enemyBeams.length)*12+(beforeO-state.bullets.length);
    damageBoss(155+cleared);

    state.player.inv=Math.max(state.player.inv,.50);
    state.shake=.75;
    state.screenFx.flash=Math.max(state.screenFx.flash,.42);
    state.screenFx.warp=Math.max(state.screenFx.warp,.35);
    state.screenFx.chroma=Math.max(state.screenFx.chroma,.30);

    addShockwave(state.player.x,state.player.y,190,state.quality===4?1.95:1.05);
    if(state.quality>=3) triggerScreenRipple(state.quality===4?2.15:1.55,state.player.x,state.player.y);
    if(state.quality===4) triggerMaxQualityBlur();
    addRing(state.player.x,state.player.y,190,r,.72);
    addRing(state.player.x,state.player.y,310,r*.62,.45);
    addRing(state.player.x,state.player.y,55,r*.34,.32);
    burst(state.player.x,state.player.y,190,240);

    for(let i=0;i<12;i++){
      const a=i*TAU/12+state.t*.4;
      addBeam(state.playerBeams,{
        owner:"player",
        x1:state.player.x,
        y1:state.player.y,
        x2:state.player.x+Math.cos(a)*r*.95,
        y2:state.player.y+Math.sin(a)*r*.95,
        hue:190+i*12,
        width:scale(18),
        warning:0,
        active:.18,
        damage:0,
        kind:2,
        shake:.03,
        power:.55
      });
    }
  }

  function laser(){
    if(state.cd.laser>0 || state.player.energy<state.cost.laser || !state.alive) return;
    state.cd.laser=state.cdMax.laser;
    state.player.energy-=state.cost.laser;
    const x1=state.player.x, y1=state.player.y;
    const x2=state.boss.x, y2=state.boss.y;
    const laserWidth=scale(state.unit==="needle"?118:104);
    const clearWidth=laserWidth*.85;

    addBeam(state.playerBeams,{owner:"player",x1,y1,x2,y2,hue:320,width:laserWidth,warning:0,active:.66,damage:state.unit==="needle"?620:480,kind:2,shake:.55,power:1.85});
    addBeam(state.playerBeams,{owner:"player",x1:x1+rand(-8,8),y1:y1+rand(-8,8),x2:x2+rand(-20,20),y2:y2+rand(-20,20),hue:190,width:scale(58),warning:0,active:.48,damage:0,kind:2,shake:.15,power:1.35});

    const beforeBeams=state.enemyBeams.length;
    const beforeBullets=state.bullets.length;

    state.enemyBeams=state.enemyBeams.filter(b=>{
      const d=distSegmentSegment(x1,y1,x2,y2,b.x1,b.y1,b.x2,b.y2);
      if(d<=clearWidth){
        burst((b.x1+b.x2)*.5,(b.y1+b.y2)*.5,b.hue||320,14);
        return false;
      }
      return true;
    });

    state.bullets=state.bullets.filter(o=>{
      const d=distPointSegment(o.x,o.y,x1,y1,x2,y2);
      if(d<=clearWidth+o.r){
        burst(o.x,o.y,o.hue||320,5);
        return false;
      }
      return true;
    });

    const cleared=(beforeBeams-state.enemyBeams.length)*35+(beforeBullets-state.bullets.length)*3;
    if(cleared>0) damageBoss(cleared);

    state.shake=.78;
    state.screenFx.flash=Math.max(state.screenFx.flash,state.quality>=3?.42:.24);
    if(state.quality>=3){
      state.screenFx.blur=Math.max(state.screenFx.blur,state.quality===4?.86:.36);
      state.screenFx.warp=Math.max(state.screenFx.warp,state.quality===4?.88:.42);
      state.screenFx.chroma=Math.max(state.screenFx.chroma,state.quality===4?.62:.30);
      addShockwave(state.player.x,state.player.y,320,state.quality===4?2.45:1.35);
      addShockwave(state.boss.x,state.boss.y,190,state.quality===4?1.85:.92);
      triggerScreenRipple(state.quality===4?2.55:1.85,state.player.x,state.player.y);
    }
    if(state.quality===4) triggerMaxQualityBlur();
    addRing(state.player.x,state.player.y,320,scale(110),.34);
    burst(state.boss.x,state.boss.y,320,160);
  }

  function guard(){
    if(state.cd.guard>0 || state.player.energy<state.cost.guard || !state.alive) return;
    state.cd.guard=state.cdMax.guard;
    state.player.energy-=state.cost.guard;
    state.player.shield=state.unit==="aegis"?3.4:2.2;
    state.player.inv=Math.max(state.player.inv,state.player.shield);
    addRing(state.player.x,state.player.y,115,scale(state.unit==="aegis"?210:155),state.player.shield);
    burst(state.player.x,state.player.y,115,120);
  }

  function over(){
    if(state.cd.over>0 || state.player.energy<state.cost.over || !state.alive) return;
    state.cd.over=state.cdMax.over;
    state.player.energy-=state.cost.over;
    state.player.over=state.unit==="needle"?4.4:3.8;
    state.player.inv=Math.max(state.player.inv,.75);
    state.shake=.55;
    addRing(state.player.x,state.player.y,50,state.w*.42,.9);
    if(state.quality>=3) addShockwave(state.player.x,state.player.y,50,state.quality===4?2.2:1.2);
    if(state.quality>=3) triggerScreenRipple(state.quality===4?2.15:1.58,state.player.x,state.player.y);
    if(state.quality===4) triggerMaxQualityBlur();
    burst(state.player.x,state.player.y,50,180);
  }

  function triggerBeamImpact(b){
    const p = b.power || 1;
    audio.playBeam(p,"enemy",b.width||70);
    // 小さいビームでも最低限揺らす。
    state.shake = Math.max(state.shake, .12, (b.shake || .25) * (0.72 + p * .50));
    if(qualityAtLeast(1)) state.screenFx.flash = Math.max(state.screenFx.flash, .10 * p);
    if(qualityAtLeast(3)) state.screenFx.blur = Math.max(state.screenFx.blur, .18 * p);
    if(qualityAtLeast(2)) state.screenFx.warp = Math.max(state.screenFx.warp, .12 * p);
    if(qualityAtLeast(2)) state.screenFx.chroma = Math.max(state.screenFx.chroma, .14 * p);
    if(state.quality>=3 && p>=1.85) triggerScreenRipple(p*1.08,(b.x1+b.x2)*.5,(b.y1+b.y2)*.5);
    if(state.quality===4 && p>=1.55) triggerMaxQualityBlur();

    // 衝撃波は基本「発射地点」だけ。中央や命中地点には出しすぎない。
    if(p>=.95) addShockwave(b.x1,b.y1,b.hue||340,p*.45);

    if(b.owner!=="player"){
      spawnBeamSideBullets(b);
    }

    if (p >= 1.55) {
      burst(b.x1, b.y1, b.hue || 340, Math.floor(10 * p));
    }
  }

  const THIN_VOLLEY_TYPES=new Set([
    "needle",
    "aimBarrage",
    "holdNeedle",
    "snakeShot",
    "centerSpread",
    "focusBurst"
  ]);

  function spawnBeamSideBullets(b){
    const p=b.power||1;
    const thinVolley=THIN_VOLLEY_TYPES.has(b.beamType)
      || ((b.width||0)<=scale(24) && p<=.95);

    // 細いビームを大量に撃つ攻撃では、小弾を毎回は出さない。
    // 出る場合も1発だけにして、画面が小弾だらけになるのを防ぐ。
    if(thinVolley && Math.random()>.30) return;

    const baseCount=1+Math.floor(state.phase/2)+(p>1.35?1:0);
    const count=thinVolley?1:clamp(baseCount,1,4);
    const dir=Math.atan2(b.y2-b.y1,b.x2-b.x1);

    for(let i=0;i<count;i++){
      const spread=(i-(count-1)/2)*.26+rand(-.08,.08);
      const a=dir+spread;
      const sp=scale(82+state.phase*10+rand(-8,18));
      addBullet(b.x1,b.y1,Math.cos(a)*sp,Math.sin(a)*sp,(b.hue+40+i*18)%360,scale(8.5));
    }
  }

  function dashBossNear(x,y,hue=285){
    const oldX=state.boss.x, oldY=state.boss.y;
    const margin=scale(95);
    const nx=clamp(x,margin,state.w-margin);
    const ny=clamp(y,margin,state.h*.62);

    // 瞬間移動はやめる。目標座標だけ変えて、update側の補間で滑らかに寄る。
    state.boss.tx=nx;
    state.boss.ty=ny;
    state.boss.moveLock=1.15;
    state.boss.dashBoost=.95;
    state.boss.warpCooldown=0;

    state.shake=Math.max(state.shake,.18);
    state.screenFx.warp=Math.max(state.screenFx.warp,.22);
    state.screenFx.chroma=Math.max(state.screenFx.chroma,.22);
    addRing(oldX,oldY,hue,scale(70),.30);
    addRing(nx,ny,hue,scale(115),.42);
    burst(oldX,oldY,hue,22);
    burst(nx,ny,hue,42);
  }

  function pickBossCombo(){
    const p=state.phase;
    const combos=[
      {name:"狙撃連射", list:["HOLD_SNIPER","SNIPER","AIM_BARRAGE","CORNER"]},
      {name:"柱封鎖", list:["PILLAR","PILLAR","SAFE_GAP","HORIZON"]},
      {name:"回転圧縮", list:["ROTARY","SPIRAL","ROTARY","ORBS"]},
      {name:"横壁から斜め裁断", list:["RIFT","SCISSORS","RIFT","SNIPER"]},
      {name:"接近細ビーム", list:["WARP_NEEDLE","NEEDLE_RUSH","NEEDLE_RUSH","RETREAT_CROSS"]},
      {name:"接近連射", list:["WARP_NEEDLE","NEEDLE_RUSH","HOLD_NEEDLE","NEEDLE_RUSH"]},
      {name:"予測潰し", list:["HOLD_SNIPER","PREDICT","AIM_BARRAGE","PREDICT"]},
      {name:"中央爆散", list:["CENTER_BEAM","CENTER_ORBS","FAN"]},
      {name:"包囲檻", list:["BLOOM","FAN","BLOOM","SAFE_GAP"]},
      {name:"雨と小弾", list:["RAIN","ORBS","RAIN","CORNER"]},
      {name:"同技連打", list:["SNIPER","SNIPER","SNIPER","WARP_NEEDLE"]},
    ];

    if(p>=3){
      combos.push(
        {name:"近接追撃", list:["WARP_NEEDLE","NEEDLE_RUSH","NEEDLE_RUSH","NEEDLE_RUSH","PILLAR"]},
        {name:"極太柱二連", list:["PILLAR","PILLAR","SCISSORS","HORIZON"]},
        {name:"回転三連", list:["ROTARY","ROTARY","SPIRAL","FAN"]},
        {name:"予測巨大ビーム", list:["PREDICT","PREDICT","CENTER_ORBS"]},
        {name:"中央核爆散", list:["CENTER_BEAM","CENTER_ORBS","CENTER_ORBS","SPIRAL"]},
        {name:"蛇行速射", list:["SNAKE_START","SNAKE_SHOT","SNAKE_SHOT","SNAKE_SHOT","SNAKE_SHOT"]},
        {name:"収束爆心", list:["FOCUS_BOMB","FOCUS_BURST","AIM_BARRAGE"]},
        {name:"怒り太ビーム", list:["RAGE_SWEEP","RAGE_PILLARS","RAGE_CROSS"]},
        {name:"圧殺ゲート", list:["CRUSH_GATE","FAT_TRACKING","RAGE_SWEEP"]}
      );
    }

    const c=combos[Math.floor(rand(0,combos.length))];
    state.comboName=c.name;
    return c.list.slice();
  }

  function bossAttack(){
    const hugeActions=["RAGE_SWEEP","RAGE_PILLARS","RAGE_CROSS","FAT_TRACKING","CRUSH_GATE","PREDICT","CENTER_BEAM"];
    const normalSingles=[
      "PILLAR","SNIPER","ROTARY","RIFT","RAIN","BLOOM",
      "SCISSORS","SAFE_GAP","SPIRAL","CORNER","HORIZON","FAN","ORBS",
      "AIM_BARRAGE","PREDICT","CENTER_BEAM","CENTER_ORBS",
      "HOLD_SNIPER","HOLD_NEEDLE",
      "FOCUS_BOMB","FOCUS_BURST","SNAKE_START",
      "RAGE_SWEEP","RAGE_PILLARS","RAGE_CROSS","FAT_TRACKING","CRUSH_GATE",
      "WARP_NEEDLE","WARP_NEEDLE","NEEDLE_RUSH"
    ];

    if(state.attackQueue.length===0){
      if(state.rageHugeShots>0){
        const phaseHugeSettings={
          1:{start:.62,end:.18,shots:2},
          2:{start:.76,end:.20,shots:3},
          3:{start:.84,end:.22,shots:5},
          4:{start:.90,end:.24,shots:7},
          5:{start:.92,end:.25,shots:7}
        };
        const cfg=phaseHugeSettings[state.phase] || phaseHugeSettings[5];
        const step=state.rageHugeTotal-state.rageHugeShots;
        const t=clamp(step/Math.max(1,cfg.shots-1),0,1);
        const hugeChance=cfg.start+(cfg.end-cfg.start)*t;

        if(Math.random()<hugeChance){
          state.attackQueue=[hugeActions[Math.floor(rand(0,hugeActions.length))]];
        }else{
          state.attackQueue=[normalSingles[Math.floor(rand(0,normalSingles.length))]];
        }
        state.rageHugeShots--;
      }else{
        if(Math.random()<.30){
          state.attackQueue=pickBossCombo();
        }else{
          state.attackQueue=[normalSingles[Math.floor(rand(0,normalSingles.length))]];
        }
      }
    }

    const action=state.attackQueue.shift();
    runBossAction(action);

    const overlapChance=clamp(
      (state.rageBoost>0?.68:.42)+state.phase*.035,
      0,
      state.rageBoost>0?.82:.62
    );

    const maxOverlapQueue=clamp(2+state.phase,3,6);

    if(state.alive && state.attackQueue.length<maxOverlapQueue && Math.random()<overlapChance){
      const extras=[
        "SNIPER",
        "AIM_BARRAGE",
        "ORBS",
        "CENTER_ORBS",
        "FAT_TRACKING",
        "RAGE_CROSS",
        "RAGE_PILLARS",
        "CRUSH_GATE"
      ];
      state.attackQueue.unshift(extras[Math.floor(rand(0,extras.length))]);
    }

    if(state.alive) state.attackTimer=Math.max(.15,state.attackTimer*.69);
  }

  function runBossAction(action){
    const p=state.phase;
    const c={x:state.boss.x,y:state.boss.y};

    if(action==="PILLAR"){
      state.attackName="JUDGEMENT PILLAR";
      const count=1+Math.min(2,p);
      for(let i=0;i<count;i++){
        const side=i===0?(Math.random()<.5?-1:1):(Math.random()<.5?-1:1);
        const x=i===0?clamp(state.player.x+side*rand(scale(120),scale(220)),state.w*.12,state.w*.88):rand(state.w*.15,state.w*.85);
        addBeam(state.enemyBeams,{x1:x,y1:-scale(100),x2:x+rand(-scale(26),scale(26)),y2:state.h+scale(100),hue:345,width:scale(66+p*8),warning:1.25,active:.62,damage:1,kind:1,shake:.48,power:1.75,beamType:"pillar"});
      }
      state.attackTimer=1.35-p*.03;

    }else if(action==="SNIPER"){
      state.attackName="SNIPER RAY";
      const aim=angleTo(c.x,c.y,state.player.x,state.player.y);
      const count=p>=4?3:2;
      for(let i=0;i<count;i++){
        const off=(i-(count-1)/2)*.16;
        const a=aim+off;
        addBeam(state.enemyBeams,{x1:c.x,y1:c.y,x2:c.x+Math.cos(a)*state.w*1.35,y2:c.y+Math.sin(a)*state.w*1.35,hue:25,width:scale(48+p*6),warning:1.05,active:.52,damage:1,kind:1,shake:.42,power:1.45,beamType:"sniper"});
      }
      state.attackTimer=1.05-p*.025;

    }else if(action==="ROTARY"){
      state.attackName="ROTARY CROSS";
      const n=4+Math.min(3,p);
      for(let i=0;i<n;i++){
        const a=state.boss.rot+i*TAU/n;
        addBeam(state.enemyBeams,{x1:c.x-Math.cos(a)*state.w,y1:c.y-Math.sin(a)*state.w,x2:c.x+Math.cos(a)*state.w,y2:c.y+Math.sin(a)*state.w,hue:285,width:scale(35+p*5),warning:1.12,active:.82,damage:1,kind:1,shake:.34,power:1.25,beamType:"cross"});
      }
      state.attackTimer=1.30;

    }else if(action==="RIFT"){
      state.attackName="RIFT WALL";
      const rows=2+Math.min(3,p);
      const gapY=state.player.y;
      for(let i=0;i<rows;i++){
        const y=state.h*(.22+i*.16);
        if(Math.abs(y-gapY)<scale(55)) continue;
        addBeam(state.enemyBeams,{x1:-scale(100),y1:y,x2:state.w+scale(100),y2:y+Math.sin(state.t+i)*state.h*.075,hue:200,width:scale(36+p*6),warning:1.05,active:.68,damage:1,kind:1,shake:.26,power:1.0,beamType:"wall"});
      }
      state.attackTimer=1.20;

    }else if(action==="RAIN"){
      state.attackName="RAIN + ORBS";
      const n=2+Math.min(4,p);
      const gap=rand(state.w*.20,state.w*.80);
      for(let i=0;i<n;i++){
        const x=state.w*(i+.5)/n + rand(-scale(30),scale(30));
        if(Math.abs(x-gap)<scale(80)) continue;
        addBeam(state.enemyBeams,{x1:x,y1:-scale(100),x2:x,y2:state.h+scale(100),hue:335,width:scale(36+p*5),warning:1.05,active:.56,damage:1,kind:1,shake:.28,power:1.15,beamType:"rain"});
      }
      spawnOrbRing(c.x,c.y,6+p,80+p*10,260);
      state.attackTimer=1.25;

    }else if(action==="BLOOM"){
      state.attackName="BLOOM CAGE";
      const n=7+p*2;
      for(let i=0;i<n;i++){
        const a=state.boss.rot*1.7+i*TAU/n;
        const sx=c.x+Math.cos(a)*scale(50);
        const sy=c.y+Math.sin(a)*scale(50);
        addBeam(state.enemyBeams,{x1:sx,y1:sy,x2:sx+Math.cos(a+.35)*state.w,y2:sy+Math.sin(a+.35)*state.w,hue:55+i*12,width:scale(27+p*4),warning:.95,active:.52,damage:1,kind:1,shake:.20,power:.95,beamType:"cage"});
      }
      spawnOrbRing(c.x,c.y,5+p,105+p*8,210);
      state.attackTimer=1.35;

    }else if(action==="SCISSORS"){
      state.attackName="DIAGONAL SCISSORS";
      const margin=scale(120);
      addBeam(state.enemyBeams,{x1:-margin,y1:-margin,x2:state.w+margin,y2:state.h+margin,hue:15,width:scale(50+p*5),warning:1.15,active:.58,damage:1,kind:1,shake:.38,power:1.55,beamType:"scissors"});
      addBeam(state.enemyBeams,{x1:state.w+margin,y1:-margin,x2:-margin,y2:state.h+margin,hue:15,width:scale(50+p*5),warning:1.15,active:.58,damage:1,kind:1,shake:.38,power:1.55,beamType:"scissors"});
      if(p>=3){
        const y=clamp(state.player.y+rand(-scale(120),scale(120)),state.h*.18,state.h*.88);
        addBeam(state.enemyBeams,{x1:-margin,y1:y,x2:state.w+margin,y2:y+rand(-scale(80),scale(80)),hue:335,width:scale(34+p*4),warning:1.1,active:.5,damage:1,kind:1,shake:.22,power:1.05,beamType:"gap"});
      }
      state.attackTimer=1.30;

    }else if(action==="SAFE_GAP"){
      state.attackName="SAFE GAP WALL";
      const cols=5+Math.min(3,p);
      const safe=rand(1,cols-1);
      for(let i=0;i<cols;i++){
        if(Math.abs(i-safe)<=0) continue;
        const x=state.w*(i+.5)/cols;
        addBeam(state.enemyBeams,{x1:x,y1:-scale(100),x2:x+Math.sin(i+state.t)*scale(45),y2:state.h+scale(100),hue:320,width:scale(36+p*5),warning:1.25,active:.70,damage:1,kind:1,shake:.22,power:1.05,beamType:"gap"});
      }
      state.attackTimer=1.35;

    }else if(action==="SPIRAL"){
      state.attackName="SPIRAL SWEEP";
      const n=5+Math.min(4,p);
      for(let i=0;i<n;i++){
        const a=state.boss.rot*2.1+i*TAU/n;
        addBeam(state.enemyBeams,{x1:c.x,y1:c.y,x2:c.x+Math.cos(a)*state.w*1.2,y2:c.y+Math.sin(a)*state.w*1.2,hue:185+i*18,width:scale(34+p*5),warning:1.18,active:.78,damage:1,kind:1,shake:.28,power:1.18,beamType:"spiral"});
      }
      state.attackTimer=1.45;

    }else if(action==="CORNER"){
      state.attackName="CORNER SNIPE";
      const corners=[
        {x:-scale(80),y:-scale(80)},
        {x:state.w+scale(80),y:-scale(80)},
        {x:-scale(80),y:state.h+scale(80)},
        {x:state.w+scale(80),y:state.h+scale(80)}
      ];
      const count=p>=4?3:2;
      for(let i=0;i<count;i++){
        const s=corners[Math.floor(rand(0,corners.length))];
        const a=angleTo(s.x,s.y,state.player.x+rand(-scale(90),scale(90)),state.player.y+rand(-scale(90),scale(90)));
        addBeam(state.enemyBeams,{x1:s.x,y1:s.y,x2:s.x+Math.cos(a)*state.w*1.7,y2:s.y+Math.sin(a)*state.w*1.7,hue:35,width:scale(40+p*4),warning:1.35,active:.55,damage:1,kind:1,shake:.36,power:1.5,beamType:"corner"});
      }
      state.attackTimer=1.35;

    }else if(action==="HORIZON"){
      state.attackName="HORIZON SPLIT";
      const safeY=state.player.y;
      const candidates=[state.h*.20,state.h*.34,state.h*.50,state.h*.66,state.h*.82];
      for(const y of candidates){
        if(Math.abs(y-safeY)<scale(95)) continue;
        addBeam(state.enemyBeams,{x1:-scale(100),y1:y,x2:state.w+scale(100),y2:y,hue:205,width:scale(34+p*5),warning:1.20,active:.62,damage:1,kind:1,shake:.20,power:.95,beamType:"fan"});
      }
      state.attackTimer=1.25;

    }else if(action==="FAN"){
      state.attackName="ORBITAL FAN";
      const aim=angleTo(c.x,c.y,state.player.x,state.player.y);
      for(let i=-2;i<=2;i++){
        const a=aim+i*.22;
        addBeam(state.enemyBeams,{x1:c.x,y1:c.y,x2:c.x+Math.cos(a)*state.w*1.1,y2:c.y+Math.sin(a)*state.w*1.1,hue:295+i*16,width:scale(31+p*4),warning:.95,active:.48,damage:1,kind:1,shake:.18,power:.95,beamType:"fan"});
      }
      const orbCount=8+p*2;
      for(let i=0;i<orbCount;i++){
        const a=i*TAU/orbCount+state.boss.rot;
        const sx=c.x+Math.cos(a)*scale(45), sy=c.y+Math.sin(a)*scale(45);
        addBullet(sx,sy,Math.cos(a)*scale(95+p*9),Math.sin(a)*scale(95+p*9),250+i*10,scale(7));
      }
      state.attackTimer=1.15;

    }else if(action==="ORBS"){
      state.attackName="ORBIT ORBS";
      spawnOrbRing(c.x,c.y,10+p*3,110+p*10,230);
      state.attackTimer=.95;

    }else if(action==="WARP_NEEDLE"){
      state.attackName="CLOSE NEEDLE";
      const side=Math.random()<.5?-1:1;
      const tx=state.player.x + side*rand(scale(145),scale(215));
      const ty=state.player.y - rand(scale(105),scale(175));
      dashBossNear(tx,ty,285);
      if(state.attackQueue.length===0 && Math.random()<.78){
        state.attackQueue.unshift("HOLD_NEEDLE","NEEDLE_RUSH",Math.random()<.45?"RETREAT_CROSS":"AIM_BARRAGE");
      }
      state.attackTimer=.68;

    }else if(action==="NEEDLE_RUSH"){
      state.attackName="NEEDLE RUSH";
      const count=4+Math.min(4,p);
      for(let i=0;i<count;i++){
        const aim=angleTo(c.x,c.y,state.player.x+rand(-scale(55),scale(55)),state.player.y+rand(-scale(55),scale(55)));
        const a=aim+(i-(count-1)/2)*.055;
        addBeam(state.enemyBeams,{x1:c.x,y1:c.y,x2:c.x+Math.cos(a)*state.w*1.1,y2:c.y+Math.sin(a)*state.w*1.1,hue:300+i*10,width:scale(18+p*2),warning:.55+i*.09,active:.30,damage:1,kind:1,shake:.12,power:.70,beamType:"needle"});
      }
      state.attackTimer=.55;

    }else if(action==="AIM_BARRAGE"){
      state.attackName="AIM BARRAGE";
      const count=5+Math.min(5,p);
      for(let i=0;i<count;i++){
        const aim=angleTo(c.x,c.y,state.player.x+rand(-scale(42),scale(42)),state.player.y+rand(-scale(42),scale(42)));
        const a=aim+(i-(count-1)/2)*.035;
        addBeam(state.enemyBeams,{x1:c.x,y1:c.y,x2:c.x+Math.cos(a)*state.w*1.15,y2:c.y+Math.sin(a)*state.w*1.15,hue:330+i*7,width:scale(16+p*2),warning:.42+i*.07,active:.28,damage:1,kind:1,shake:.10,power:.62,beamType:"aimBarrage"});
      }
      state.attackTimer=.72;

    }else if(action==="PREDICT"){
      state.attackName="PREDICTIVE CRUSH";
      const lead=0.72+Math.min(.55,p*.08);
      const px=clamp(state.player.x+state.player.vx*lead,state.w*.10,state.w*.90);
      const py=clamp(state.player.y+state.player.vy*lead,state.h*.16,state.h*.88);
      const fromBoss=Math.random()<.55;
      if(fromBoss){
        const a=angleTo(c.x,c.y,px,py);
        addBeam(state.enemyBeams,{x1:c.x,y1:c.y,x2:c.x+Math.cos(a)*state.w*1.35,y2:c.y+Math.sin(a)*state.w*1.35,hue:12,width:scale(78+p*8),warning:1.35,active:.60,damage:1,kind:1,shake:.50,power:1.85,beamType:"predict"});
      }else{
        addBeam(state.enemyBeams,{x1:px,y1:-scale(100),x2:px+rand(-scale(22),scale(22)),y2:state.h+scale(100),hue:12,width:scale(82+p*8),warning:1.35,active:.62,damage:1,kind:1,shake:.52,power:1.9,beamType:"predict"});
      }
      // 予測地点を少し粒子で示す
      burst(px,py,12,22);
      state.attackTimer=1.42;

    }else if(action==="CENTER_BEAM"){
      state.attackName="CENTER BEAM";
      const vertical=Math.random()<.55;
      if(vertical){
        const x=state.w*.5+rand(-scale(35),scale(35));
        addBeam(state.enemyBeams,{x1:x,y1:-scale(110),x2:x+rand(-scale(22),scale(22)),y2:state.h+scale(110),hue:205,width:scale(66+p*7),warning:1.12,active:.70,damage:1,kind:1,shake:.42,power:1.45,beamType:"center"});
      }else{
        const y=state.h*.5+rand(-scale(35),scale(35));
        addBeam(state.enemyBeams,{x1:-scale(110),y1:y,x2:state.w+scale(110),y2:y+rand(-scale(20),scale(20)),hue:205,width:scale(62+p*7),warning:1.12,active:.70,damage:1,kind:1,shake:.42,power:1.45,beamType:"center"});
      }
      state.attackTimer=1.18;

    }else if(action==="CENTER_ORBS"){
      state.attackName="CENTER ORBS";
      const cx=state.w*.5, cy=state.h*.5;
      burst(cx,cy,210,45);
      addRing(cx,cy,210,scale(170),.55);
      const count=14+p*4;
      for(let i=0;i<count;i++){
        const a=i*TAU/count + state.t*.35;
        const sp=scale(85+p*9+rand(-10,18));
        addBullet(cx,cy,Math.cos(a)*sp,Math.sin(a)*sp,205+i*7,scale(6.5));
      }
      // 中央ビーム後に少しだけ追加で扇ビーム
      if(p>=3 && Math.random()<.55){
        for(let i=-1;i<=1;i++){
          const a=-Math.PI/2+i*.25+rand(-.05,.05);
          addBeam(state.enemyBeams,{x1:cx,y1:cy,x2:cx+Math.cos(a)*state.w,y2:cy+Math.sin(a)*state.w,hue:235+i*18,width:scale(22+p*3),warning:.75,active:.36,damage:1,kind:1,shake:.12,power:.75,beamType:"centerSpread"});
        }
      }
      state.attackTimer=.95;

    }else if(action==="HOLD_SNIPER"){
      state.attackName="HOLD SNIPER";
      // その場で一度停止して、警戒線を急成長させてから狙撃。
      state.boss.tx=state.boss.x;
      state.boss.ty=state.boss.y;
      state.boss.moveLock=1.05;
      state.boss.dashBoost=0;
      addRing(state.boss.x,state.boss.y,30,scale(86),.42);
      const aim=angleTo(c.x,c.y,state.player.x,state.player.y);
      const count=p>=4?3:2;
      for(let i=0;i<count;i++){
        const off=(i-(count-1)/2)*.11;
        const a=aim+off;
        addBeam(state.enemyBeams,{x1:c.x,y1:c.y,x2:c.x+Math.cos(a)*state.w*1.35,y2:c.y+Math.sin(a)*state.w*1.35,hue:30,width:scale(54+p*6),warning:.82,active:.48,damage:1,kind:1,shake:.38,power:1.38,beamType:"holdSniper"});
      }
      state.attackTimer=1.08;

    }else if(action==="HOLD_NEEDLE"){
      state.attackName="HOLD NEEDLE";
      // 接近後に一瞬止まってから細ビームを連射。
      state.boss.tx=state.boss.x;
      state.boss.ty=state.boss.y;
      state.boss.moveLock=.85;
      state.boss.dashBoost=0;
      addRing(state.boss.x,state.boss.y,300,scale(70),.36);
      const count=5+Math.min(5,p);
      for(let i=0;i<count;i++){
        const aim=angleTo(c.x,c.y,state.player.x+rand(-scale(44),scale(44)),state.player.y+rand(-scale(44),scale(44)));
        const a=aim+(i-(count-1)/2)*.047;
        addBeam(state.enemyBeams,{x1:c.x,y1:c.y,x2:c.x+Math.cos(a)*state.w*1.12,y2:c.y+Math.sin(a)*state.w*1.12,hue:300+i*8,width:scale(17+p*2),warning:.48+i*.075,active:.28,damage:1,kind:1,shake:.10,power:.64,beamType:"holdNeedle"});
      }
      state.attackTimer=.86;

    }else if(action==="PHASE_RAGE"){
      state.attackName="PHASE RAGE";
      state.boss.moveLock=.8;
      state.boss.tx=state.w*.5;
      state.boss.ty=state.h*.28;
      const hue=15+state.phase*18;
      addRing(state.boss.x,state.boss.y,hue,state.w*.45,.75);
      burst(state.boss.x,state.boss.y,hue,80);
      for(let i=0;i<8+state.phase*2;i++){
        const a=i*TAU/(8+state.phase*2)+state.boss.rot;
        const sp=scale(95+state.phase*12);
        addBullet(state.boss.x,state.boss.y,Math.cos(a)*sp,Math.sin(a)*sp,hue+i*12,scale(9.5));
      }
      state.attackTimer=.55;

    }else if(action==="RAGE_SWEEP"){
      state.attackName="RAGE SWEEP";
      const base=state.boss.rot+rand(-.25,.25);
      const count=2+Math.min(2,Math.floor(state.phase/2));
      for(let i=0;i<count;i++){
        const a=base+i*.32;
        addBeam(state.enemyBeams,{x1:c.x-Math.cos(a)*state.w,y1:c.y-Math.sin(a)*state.w,x2:c.x+Math.cos(a)*state.w,y2:c.y+Math.sin(a)*state.w,hue:8+i*18,width:scale(82+p*10),warning:1.28,active:.78,damage:1,kind:1,shake:.55,power:1.9,beamType:"rageSweep"});
      }
      state.attackTimer=1.05;

    }else if(action==="RAGE_PILLARS"){
      state.attackName="RAGE PILLARS";
      const lanes=3+Math.min(3,p);
      const safe=clamp(Math.floor(state.player.x/state.w*lanes),0,lanes-1);
      for(let i=0;i<lanes;i++){
        if(Math.abs(i-safe)===0 && Math.random()<.65) continue;
        const x=state.w*(i+.5)/lanes+rand(-scale(25),scale(25));
        addBeam(state.enemyBeams,{x1:x,y1:-scale(120),x2:x+rand(-scale(28),scale(28)),y2:state.h+scale(120),hue:340+i*12,width:scale(72+p*9),warning:1.22,active:.68,damage:1,kind:1,shake:.48,power:1.75,beamType:"ragePillar"});
      }
      state.attackTimer=1.0;

    }else if(action==="RAGE_CROSS"){
      state.attackName="RAGE CROSS";
      const a1=angleTo(c.x,c.y,state.player.x,state.player.y);
      const a2=a1+Math.PI*.5;
      for(const a of [a1,a2]){
        addBeam(state.enemyBeams,{x1:c.x-Math.cos(a)*state.w,y1:c.y-Math.sin(a)*state.w,x2:c.x+Math.cos(a)*state.w,y2:c.y+Math.sin(a)*state.w,hue:285,width:scale(66+p*8),warning:1.18,active:.64,damage:1,kind:1,shake:.42,power:1.55,beamType:"rageCross"});
      }
      spawnOrbRing(c.x,c.y,8+p*2,105+p*12,285);
      state.attackTimer=1.08;

    }else if(action==="FAT_TRACKING"){
      state.attackName="FAT TRACKING";
      const lead=.95+state.phase*.06;
      const tx=clamp(state.player.x+state.player.vx*lead,state.w*.12,state.w*.88);
      const ty=clamp(state.player.y+state.player.vy*lead,state.h*.16,state.h*.86);
      const a=angleTo(c.x,c.y,tx,ty);
      addBeam(state.enemyBeams,{x1:c.x,y1:c.y,x2:c.x+Math.cos(a)*state.w*1.35,y2:c.y+Math.sin(a)*state.w*1.35,hue:28,width:scale(88+p*10),warning:1.45,active:.72,damage:1,kind:1,shake:.58,power:2.0,beamType:"fatTracking"});
      scheduleBulletBurst(tx,ty,28,12+p*3,1.50,1.1+p*.1);
      state.attackTimer=1.38;

    }else if(action==="CRUSH_GATE"){
      state.attackName="CRUSH GATE";
      const gap=clamp(state.player.y+rand(-scale(40),scale(40)),state.h*.24,state.h*.80);
      const ys=[state.h*.22,state.h*.38,state.h*.54,state.h*.70,state.h*.86];
      for(const y of ys){
        if(Math.abs(y-gap)<scale(90)) continue;
        addBeam(state.enemyBeams,{x1:-scale(130),y1:y,x2:state.w+scale(130),y2:y+rand(-scale(20),scale(20)),hue:205,width:scale(56+p*7),warning:1.18,active:.62,damage:1,kind:1,shake:.35,power:1.35,beamType:"crushGate"});
      }
      state.attackTimer=1.12;

    }else if(action==="FOCUS_BOMB"){
      state.attackName="FOCUS BOMB";
      const fx=clamp(state.player.x+rand(-scale(120),scale(120)),state.w*.16,state.w*.84);
      const fy=clamp(state.player.y+rand(-scale(95),scale(65)),state.h*.22,state.h*.82);
      addRing(fx,fy,210,scale(95),.65);

      const sources=[
        {x:c.x,y:c.y},
        {x:state.w*.08,y:state.h*.12},
        {x:state.w*.92,y:state.h*.12},
        {x:state.w*.08,y:state.h*.88},
        {x:state.w*.92,y:state.h*.88}
      ];

      for(let i=0;i<Math.min(sources.length,3+Math.floor(p/2));i++){
        const s=sources[i];
        addBeam(state.enemyBeams,{x1:s.x,y1:s.y,x2:fx,y2:fy,hue:210+i*18,width:scale(34+p*4),warning:1.08,active:.46,damage:1,kind:1,shake:.18,power:1.05,beamType:"focusBomb"});
      }
      scheduleBulletBurst(fx,fy,210,18+p*5,1.18,1.2+p*.12);
      state.attackTimer=1.35;

    }else if(action==="FOCUS_BURST"){
      state.attackName="FOCUS BURST";
      const fx=rand(state.w*.24,state.w*.76);
      const fy=rand(state.h*.28,state.h*.74);
      addRing(fx,fy,30,scale(120),.52);
      for(let i=0;i<6;i++){
        const a=i*TAU/6+state.boss.rot;
        addBeam(state.enemyBeams,{x1:fx,y1:fy,x2:fx+Math.cos(a)*state.w,y2:fy+Math.sin(a)*state.w,hue:30+i*18,width:scale(24+p*3),warning:.92,active:.34,damage:1,kind:1,shake:.12,power:.82,beamType:"focusBurst"});
      }
      scheduleBulletBurst(fx,fy,30,22+p*4,.95,1.0+p*.10);
      state.attackTimer=1.15;

    }else if(action==="SNAKE_START"){
      state.attackName="SNAKE DRIVE";
      state.boss.snakeTime=2.6;
      state.boss.moveLock=2.6;
      state.boss.dashBoost=.65;
      state.attackQueue.unshift("SNAKE_SHOT","SNAKE_SHOT","SNAKE_SHOT","SNAKE_SHOT",Math.random()<.55?"SNAKE_SHOT":"RETREAT_CROSS");
      state.attackTimer=.34;

    }else if(action==="SNAKE_SHOT"){
      state.attackName="SNAKE SHOT";
      const count=3+Math.min(3,p);
      for(let i=0;i<count;i++){
        const aim=angleTo(c.x,c.y,state.player.x+rand(-scale(48),scale(48)),state.player.y+rand(-scale(48),scale(48)));
        const a=aim+(i-(count-1)/2)*.055+Math.sin(state.t*8)*.035;
        addBeam(state.enemyBeams,{x1:c.x,y1:c.y,x2:c.x+Math.cos(a)*state.w*1.08,y2:c.y+Math.sin(a)*state.w*1.08,hue:295+i*9,width:scale(15+p*2),warning:.45+i*.055,active:.25,damage:1,kind:1,shake:.08,power:.62,beamType:"snakeShot"});
      }
      if(Math.random()<.45) spawnOrbRing(c.x,c.y,4+p,90+p*8,300);
      state.attackTimer=.31;

    }else if(action==="RETREAT_CROSS"){
      state.attackName="RETREAT CROSS";
      dashBossNear(state.w/2+rand(-state.w*.16,state.w*.16),state.h*.26+rand(-state.h*.04,state.h*.04),210);
      const cc={x:state.boss.x,y:state.boss.y};
      for(let i=0;i<4;i++){
        const a=state.boss.rot+i*TAU/4;
        addBeam(state.enemyBeams,{x1:cc.x-Math.cos(a)*state.w,y1:cc.y-Math.sin(a)*state.w,x2:cc.x+Math.cos(a)*state.w,y2:cc.y+Math.sin(a)*state.w,hue:210+i*20,width:scale(30+p*4),warning:.92,active:.55,damage:1,kind:1,shake:.20,power:.9,beamType:"retreat"});
      }
      state.attackTimer=1.05;
    }
  }

  function spawnOrbRing(x,y,count,speed,hue){
    for(let i=0;i<count;i++){
      const a=i*TAU/count+state.t*.2;
      addBullet(x,y,Math.cos(a)*scale(speed),Math.sin(a)*scale(speed),hue+i*9,scale(8));
    }
  }

  function updateVictory(dt){
    state.victoryTimer+=dt;
    const t=state.victoryTimer;

    // 勝利演出中も背景・ボス・弾を動かし続ける。止まって見せない。
    state.boss.flash=Math.max(state.boss.flash,.35+Math.sin(t*24)*.22);
    state.boss.rot+=dt*(4.0+t*.9);
    state.screenFx.chroma=Math.max(state.screenFx.chroma,.08);
    state.screenFx.warp=Math.max(state.screenFx.warp,.05);

    if(!state.victoryFinal){
      state.boss.x+=Math.sin(t*41)*scale(1.6+t*.18);
      state.boss.y+=Math.cos(t*33)*scale(1.2+t*.14);
    }

    if(t<1.2){
      if(Math.random()<.72){
        const x=state.boss.x+rand(-scale(80),scale(80));
        const y=state.boss.y+rand(-scale(62),scale(62));
        burst(x,y,rand(0,360),14);
        addRing(x,y,rand(20,340),scale(rand(34,85)),.35);
      }
    }else if(t<3.8){
      if(Math.random()<.95){
        const x=state.boss.x+rand(-scale(125),scale(125));
        const y=state.boss.y+rand(-scale(95),scale(95));
        burst(x,y,rand(0,360),26);
        addRing(x,y,rand(0,360),scale(rand(70,170)),.54);
        if(Math.random()<.28) addShockwave(x,y,rand(0,360),.55);
      }

      if(Math.random()<.48){
        const count=12+Math.floor(t*2);
        const x=state.boss.x+rand(-scale(90),scale(90));
        const y=state.boss.y+rand(-scale(72),scale(72));
        for(let i=0;i<count;i++){
          const a=i*TAU/count+rand(-.08,.08);
          const sp=scale(rand(85,205));
          addBullet(x,y,Math.cos(a)*sp,Math.sin(a)*sp,40+i*16,scale(9.5));
        }
      }
    }else if(t<5.7){
      // 最終爆発直前。コアが暴走して画面全体に裂け目が走る。
      state.shake=Math.max(state.shake,.75);
      state.screenFx.flash=Math.max(state.screenFx.flash,.18);
      state.screenFx.blur=Math.max(state.screenFx.blur,.20);
      if(Math.random()<.42){
        const angle=rand(0,TAU);
        addBeam(state.playerBeams,{owner:"player",x1:state.boss.x,y1:state.boss.y,x2:state.boss.x+Math.cos(angle)*state.w*1.2,y2:state.boss.y+Math.sin(angle)*state.w*1.2,hue:rand(0,360),width:scale(rand(22,42)),warning:0,active:.14,damage:0,kind:2,shake:.06,power:.72});
      }
      if(Math.random()<.9) burst(state.boss.x+rand(-scale(150),scale(150)),state.boss.y+rand(-scale(110),scale(110)),rand(0,360),20);
    }

    if(t>=5.7 && !state.victoryFinal){
      state.victoryFinal=true;
      state.boss.destroyed=true;
      state.shake=2.35;
      state.screenFx.flash=1.05;
      state.screenFx.blur=.78;
      state.screenFx.warp=.95;
      state.screenFx.chroma=.82;

      // 段階的な大爆発。1発で終わらず、時間差で爆心を増やす。
      burst(state.boss.x,state.boss.y,55,620);
      addRing(state.boss.x,state.boss.y,55,state.w*1.05,2.0);
      addRing(state.boss.x,state.boss.y,190,state.w*.72,1.35);
      addShockwave(state.boss.x,state.boss.y,55,1.25);

      for(let k=0;k<7;k++){
        scheduleBulletBurst(
          state.boss.x+rand(-scale(170),scale(170)),
          state.boss.y+rand(-scale(125),scale(125)),
          40+k*25,
          24+k*5,
          .18+k*.18,
          1.15+k*.12
        );
      }

      showBattleResult(true,{delay:900});
    }

    // 最終爆発後も余韻は出すが、白い裂け目ビームや強フラッシュは収束させる。
    if(state.victoryFinal){
      if(t < 7.4 && Math.random()<.18){
        const x=state.w*.5+rand(-state.w*.35,state.w*.35);
        const y=state.h*.42+rand(-state.h*.28,state.h*.28);
        burst(x,y,rand(0,360),7);
        if(Math.random()<.14) addRing(x,y,rand(0,360),scale(rand(40,90)),.34);
      }

      // ここで白飛びだけ整理する。
      // プレイヤービームは通常寿命まで残す。小弾は即削除せず、薄れて消える。
      if(t > 7.2 && !state.victoryCleanup){
        state.victoryCleanup=true;
        for(const b of state.enemyBeams){
          b.cancelled=true;
          b.cancelLife=Math.max(b.cancelLife||0,.46);
          b.cancelMax=Math.max(b.cancelMax||0,b.cancelLife);
          b.fade=Math.min(b.fade??1,1);
          b.damage=0;
          b.wasActive=true;
        }
        for(const o of state.bullets){
          o.cancelled=true;
          o.cancelLife=Math.max(o.cancelLife||0,.62);
          o.cancelMax=Math.max(o.cancelMax||0,o.cancelLife);
          o.fade=Math.min(o.fade??1,1);
          o.damageCd=999;
        }
        state.screenFx.flash=0;
        state.screenFx.blur=Math.min(state.screenFx.blur,.10);
        state.screenFx.warp=Math.min(state.screenFx.warp,.10);
        state.screenFx.chroma=Math.min(state.screenFx.chroma,.10);
        addRing(state.w*.5,state.h*.42,190,state.w*.55,1.1);
        burst(state.w*.5,state.h*.42,190,90);
      }
    }
  }

  function update(dt){
    if(state.mode!=="battle"){
      updateEffects(dt);
      return;
    }

    state.fpsFrames++;
    if(performance.now()-state.fpsLast>500){
      state.fps=Math.round(state.fpsFrames*1000/(performance.now()-state.fpsLast||1));
      state.fpsFrames=0;
      state.fpsLast=performance.now();
    }

    if(!state.alive){
      if(state.victory){
        state.t+=dt;
        updateVictory(dt);
        updateBeams(dt);
      }
      updateDelayedBursts(dt);
      updateBullets(dt);
      updateEffects(dt);
      return;
    }

    if(state.paused){
      return;
    }

    state.t+=dt;
    state.score+=dt*10;
    state.phaseTimer+=dt;
    state.rageBoost=Math.max(0,state.rageBoost-dt);
    state.boss.rot+=dt*(.5+state.phase*.08);
    state.boss.warpCooldown=Math.max(0,state.boss.warpCooldown-dt);
    state.boss.moveLock=Math.max(0,state.boss.moveLock-dt);
    state.boss.dashBoost=Math.max(0,state.boss.dashBoost-dt);
    state.boss.snakeTime=Math.max(0,state.boss.snakeTime-dt);

    if(state.boss.snakeTime>0){
      state.boss.tx=clamp(state.player.x+Math.sin(state.t*7.2)*scale(185),scale(90),state.w-scale(90));
      state.boss.ty=clamp(state.player.y-scale(155)+Math.sin(state.t*11.0)*scale(44),scale(75),state.h*.58);
      state.boss.moveLock=.12;
      state.boss.dashBoost=Math.max(state.boss.dashBoost,.18);
    }else if(state.boss.moveLock<=0){
      state.boss.tx=state.w/2+Math.sin(state.t*.62)*state.w*.13;
      state.boss.ty=state.h*.30+Math.cos(state.t*.49)*state.h*.055;
    }

    const follow=1-Math.pow(state.boss.dashBoost>0?.00008:.002,dt);
    state.boss.x += (state.boss.tx-state.boss.x)*follow;
    state.boss.y += (state.boss.ty-state.boss.y)*follow;

    state.player.inv=Math.max(0,state.player.inv-dt);
    state.player.shield=Math.max(0,state.player.shield-dt);
    state.player.over=Math.max(0,state.player.over-dt);
    state.boss.flash=Math.max(0,state.boss.flash-dt);
    state.player.energy=Math.min(state.player.maxEnergy,state.player.energy+dt*(state.player.over>0?19:16));

    for(const k of Object.keys(state.cd)) state.cd[k]=Math.max(0,state.cd[k]-dt);

    movePlayer(dt);
    if(isActionPressed("primary")) primary();
    if(isActionPressed("blink")) blink();
    if(isActionPressed("nova")) nova();
    if(isActionPressed("laser")) laser();
    if(isActionPressed("guard")) guard();
    if(isActionPressed("over")) over();

    state.attackTimer-=dt;
    if(state.attackTimer<=0) bossAttack();

    updateBeams(dt);
    updateBullets(dt);
    updateDelayedBursts(dt);
    collision();
    updateEffects(dt);
  }

  function updateBeams(dt){
    for(const b of state.enemyBeams) {
      b.age+=dt;
      b.damageCd=Math.max(0,(b.damageCd||0)-dt);

      if(b.cancelled){
        b.cancelLife=Math.max(0,(b.cancelLife||0)-dt);
        b.fade=clamp(b.cancelLife/Math.max(.001,b.cancelMax||1),0,1);
        continue;
      }

      if(!b.wasActive && b.age>=b.warning){
        b.wasActive=true;
        triggerBeamImpact(b);
      }
    }
    state.enemyBeams=state.enemyBeams.filter(b=>b.cancelled ? b.cancelLife>0 : b.age<b.warning+b.active);

    for(const b of state.playerBeams){
      b.age+=dt;
      if(b.damage>0 && b.age<.075 && distPointSegment(state.boss.x,state.boss.y,b.x1,b.y1,b.x2,b.y2)<state.boss.radius+b.width*.35){
        damageBoss(b.damage);
        if(b.owner==="player"){
          const hx=state.boss.x+rand(-scale(22),scale(22));
          const hy=state.boss.y+rand(-scale(22),scale(22));
          burst(hx,hy,b.hue,8);
          addRing(hx,hy,b.hue,scale(36+b.power*16),.18);
        }else if(Math.random()<.45){
          burst(state.boss.x+rand(-25,25),state.boss.y+rand(-25,25),b.hue,4);
        }
      }
    }
    state.playerBeams=state.playerBeams.filter(b=>b.age<(b.warning+b.active));
  }

  function updateBullets(dt){
    for(const b of state.bullets){
      b.life+=dt;
      b.damageCd=Math.max(0,(b.damageCd||0)-dt);
      b.x+=b.vx*dt;
      b.y+=b.vy*dt;

      if(b.cancelled){
        b.cancelLife=Math.max(0,(b.cancelLife||0)-dt);
        b.fade=clamp(b.cancelLife/Math.max(.001,b.cancelMax||1),0,1);
      }
    }

    // 通常時は画面外へ完全に抜けた時だけ削除。
    // 勝利キャンセル中は、画面内でも透明になり切ったら削除する。
    const pad=scale(80);
    state.bullets=state.bullets.filter(b=>
      (!b.cancelled || b.cancelLife>0)
      && b.x>-pad && b.x<state.w+pad
      && b.y>-pad && b.y<state.h+pad
    );
  }

  function scheduleBulletBurst(x,y,hue,count,delay,power=1){
    state.delayedBursts.push({x,y,hue,count,delay,power});
  }

  function updateDelayedBursts(dt){
    for(const d of state.delayedBursts){
      d.delay-=dt;
      if(d.delay<=0 && !d.done){
        d.done=true;
        const count=d.count;
        addRing(d.x,d.y,d.hue,scale(110+d.power*38),.48);
        burst(d.x,d.y,d.hue,Math.floor(22+d.power*18));
        for(let i=0;i<count;i++){
          const a=i*TAU/count+rand(-.035,.035);
          const sp=scale(95+d.power*35+rand(-12,25));
          addBullet(d.x,d.y,Math.cos(a)*sp,Math.sin(a)*sp,d.hue+i*9,scale(8.8+d.power*1.2));
        }
      }
    }
    state.delayedBursts=state.delayedBursts.filter(d=>!d.done);
  }

  function beamVisualHalfWidth(b){
    const grow=clamp((b.age-b.warning)/.13,0,1);
    const power=b.power||1;
    return b.width*(.56+.90*grow)*(.86+power*.17);
  }

  function beamHitHalfWidth(b){
    // 判定はさらに小さめ。
    // 白い中心芯に近い部分だけを危険判定にして、ピンクの外側発光・サイドオーラは判定外。
    return beamVisualHalfWidth(b)*.35;
  }

  function collision(){
    for(const b of state.enemyBeams){
      if(b.cancelled || b.age<b.warning) continue;

      const hitW=beamHitHalfWidth(b);
      const d=distPointSegment(state.player.x,state.player.y,b.x1,b.y1,b.x2,b.y2);

      if(d<scale(state.player.radius*.78)+hitW && (b.damageCd||0)<=0){
        const damaged=hurtPlayer();
        if(damaged){
          b.damageCd=1.05;
          state.shake=Math.max(state.shake,b.shake||0);
          burst(state.player.x,state.player.y,b.hue||345,18);
        }
      }
    }

    for(const o of state.bullets){
      if(o.cancelled) continue;
      const d=Math.hypot(o.x-state.player.x,o.y-state.player.y);
      if(d<scale(state.player.radius*.82)+o.r*.58 && (o.damageCd||0)<=0){
        const damaged=hurtPlayer();
        if(damaged){
          o.damageCd=.95;
          burst(state.player.x,state.player.y,o.hue||345,12);
          addRing(state.player.x,state.player.y,o.hue||345,scale(42),.24);
        }
      }
    }

    // 弾幕は被弾しても消さない。寿命や画面外判定で自然に消える。
  }

  function updateEffects(dt){
    state.shake=Math.max(0,state.shake-dt*1.6);
    state.screenFx.flash=Math.max(0,state.screenFx.flash-dt*1.9);
    state.screenFx.blur=Math.max(0,state.screenFx.blur-dt*([1.55,1.28,1.02,.82,.58][state.quality] || 1.0));
    state.screenFx.warp=Math.max(0,state.screenFx.warp-dt*([1.65,1.42,1.16,.92,.72][state.quality] || 1.1));
    state.screenFx.chroma=Math.max(0,state.screenFx.chroma-dt*1.35);
    if(state.shake>0){
      const s=state.shake*scale(22);
      state.shakeX=rand(-s,s);
      state.shakeY=rand(-s,s);
    }else{
      state.shakeX=0; state.shakeY=0;
    }

    for(const p of state.particles){
      p.life-=dt;
      p.x+=p.vx*dt; p.y+=p.vy*dt;
      p.vx*=Math.pow(.05,dt); p.vy*=Math.pow(.05,dt);
    }
    state.particles=state.particles.filter(p=>p.life>0);

    for(const r of state.rings){
      r.life-=dt;
      const k=1-r.life/r.max;
      r.r=r.maxR*(1-Math.pow(1-k,2));
    }
    state.rings=state.rings.filter(r=>r.life>0);

    for(const sw of state.shockwaves){
      sw.life-=dt;
      sw.radius+=sw.speed*dt;
      sw.speed*=Math.pow(.82,dt);
    }
    state.shockwaves=state.shockwaves.filter(sw=>sw.life>0);

    for(const s of state.stars){
      s.y+=s.vy*dt;
      if(s.y>state.h){s.y=-5;s.x=Math.random()*state.w;}
    }
  }

  function render(now){
    resize();
    const dt=Math.min(.033,((now-(state.last||now))/1000)||0);
    state.last=now;

    update(dt);

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);

    // Render the entire game scene into a texture first.
    // Rebuild defensively if a target was cleared before this frame.
    if(!sceneTarget || historyTargets.length!==2 || !historyTargets[0] || !historyTargets[1]){
      rebuildRenderTargets(state.w,state.h);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,sceneTarget.framebuffer);
    gl.viewport(0,0,state.w,state.h);
    drawBackground(now);
    drawShockwaves(now);
    drawBeamMeshes(now);
    drawLines();
    drawPoints();
    drawScreenEffects(now);

    // Then run a real WebGL post-processing pass, equivalent to the uploaded reference.
    drawPostProcessedFrame(now);
    updateUi();

    requestAnimationFrame(render);
  }

  function bindFullscreenProgram(program){
    gl.bindBuffer(gl.ARRAY_BUFFER,quadBuffer);
    const aPos=gl.getAttribLocation(program,"aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos,2,gl.FLOAT,false,0,0);
  }

  function bindTextureUnit(texture,unit,program,name){
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.uniform1i(gl.getUniformLocation(program,name),unit);
  }

  function drawPostProcessedFrame(now){
    const readTarget=historyTargets[historyRead];
    const writeTarget=historyTargets[1-historyRead];
    const q=state.quality;
    const fx=state.screenFx;
    const seconds=now*.001;
    state.postRipples=state.postRipples.filter(r=>seconds-r.start<r.duration);

    const rippleData=new Float32Array(32);
    const rippleMeta=new Float32Array(16);
    const rippleCount=Math.min(8,state.postRipples.length);
    for(let i=0;i<rippleCount;i++){
      const r=state.postRipples[state.postRipples.length-rippleCount+i];
      rippleData[i*4]=r.x;
      rippleData[i*4+1]=r.y;
      rippleData[i*4+2]=Math.max(0,seconds-r.start);
      rippleData[i*4+3]=r.intensity;
      rippleMeta[i*2]=r.duration;
      rippleMeta[i*2+1]=r.speed;
    }

    const bloom=[0,.22,.48,.86,1.32][q] || 0;
    const baseAfter=[0,0,.16,.28,.42][q] || 0;
    const afterimage=clamp(baseAfter+fx.blur*(q===4?.34:q===3?.22:.10),0,.88);
    const blur=q>=2?fx.blur:0;
    const chroma=q>=3?fx.chroma:0;

    gl.bindFramebuffer(gl.FRAMEBUFFER,writeTarget.framebuffer);
    gl.viewport(0,0,state.w,state.h);
    gl.disable(gl.BLEND);
    gl.useProgram(postProgram);
    bindFullscreenProgram(postProgram);
    bindTextureUnit(sceneTarget.texture,0,postProgram,"uScene");
    bindTextureUnit(readTarget.texture,1,postProgram,"uHistory");
    gl.uniform2f(gl.getUniformLocation(postProgram,"uResolution"),state.w,state.h);
    gl.uniform1f(gl.getUniformLocation(postProgram,"uQuality"),q);
    gl.uniform1i(gl.getUniformLocation(postProgram,"uRippleCount"),rippleCount);
    gl.uniform4fv(gl.getUniformLocation(postProgram,"uRippleData[0]"),rippleData);
    gl.uniform2fv(gl.getUniformLocation(postProgram,"uRippleMeta[0]"),rippleMeta);
    gl.uniform1f(gl.getUniformLocation(postProgram,"uBlur"),blur);
    gl.uniform1f(gl.getUniformLocation(postProgram,"uAfterimage"),historyReady?afterimage:0);
    gl.uniform1f(gl.getUniformLocation(postProgram,"uBloom"),bloom);
    gl.uniform1f(gl.getUniformLocation(postProgram,"uChroma"),chroma);
    gl.drawArrays(gl.TRIANGLES,0,6);

    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,state.w,state.h);
    gl.disable(gl.BLEND);
    gl.useProgram(presentProgram);
    bindFullscreenProgram(presentProgram);
    bindTextureUnit(writeTarget.texture,0,presentProgram,"uTexture");
    gl.drawArrays(gl.TRIANGLES,0,6);

    historyRead=1-historyRead;
    historyReady=true;
  }

  function drawBackground(now){
    gl.disable(gl.BLEND);
    gl.useProgram(bgProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER,quadBuffer);
    const aPos=gl.getAttribLocation(bgProgram,"aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos,2,gl.FLOAT,false,0,0);
    gl.uniform2f(gl.getUniformLocation(bgProgram,"uRes"),state.w,state.h);
    gl.uniform1f(gl.getUniformLocation(bgProgram,"uTime"),now*.001);
    gl.uniform1f(gl.getUniformLocation(bgProgram,"uAlert"),state.player.inv>0 && state.player.hp<state.player.maxHp?.8:0);
    const bgPulse=clamp(state.shockwaves.reduce((m,s)=>Math.max(m,(s.life/s.max)*s.power),0),0,.75);
    gl.uniform1f(gl.getUniformLocation(bgProgram,"uBgPulse"),bgPulse);
    gl.uniform1f(gl.getUniformLocation(bgProgram,"uQuality"),state.quality);
    gl.uniform1f(gl.getUniformLocation(bgProgram,"uFinal"),state.phase>=4?1:0);
    gl.uniform1f(gl.getUniformLocation(bgProgram,"uRage"),clamp(state.rageBoost/9.5,0,1));
    gl.drawArrays(gl.TRIANGLES,0,6);
  }

  function drawShockwaves(now){
    // v31: 位置依存の輪っかは使わず、画面全体の波紋エフェクトに置き換える。
    return;
  }

  function addBeamQuad(idx,b,camX,camY,alphaMul=1,widthMul=1,alongShift=0){
    const active=b.age>=b.warning;
    const total=b.warning+b.active;
    const remain=clamp(1-b.age/total,0,1);
    const grow=active?clamp((b.age-b.warning)/.13,0,1):0;
    const power=b.power||1;

    // 警戒線は点滅なし。警戒時間の前半で早めに太くなり、太さは最終ビーム幅に比例。
    const warnProgress=active?1:clamp(b.age/Math.max(.001,b.warning*.42),0,1);
    const warnEase=1.0-Math.pow(1.0-warnProgress,3.35);

    // 薄い警戒線は「実際の当たり判定幅」と一致させる。
    // 外側グローやサイドオーラの幅ではなく、危険判定そのものを見せる。
    const finalHit=finalBeamHitHalfWidthFrom(b.width,power);
    const warnMin=Math.max(scale(1.4),finalHit*.08);
    // 警戒線は当たり判定と一致させる。太い攻撃でも上限で切らない。
    const warnTarget=Math.max(finalHit,scale(3.5));
    const warnWidth=(warnMin+(warnTarget-warnMin)*warnEase);

    const fade=b.fade??1;
    const alpha=(active?remain*(1.26+.32*Math.sin(state.t*18+b.seed)):(.18+.42*warnEase))*alphaMul*(.95+power*.24)*fade;
    const isEnemy=b.owner!=="player";
    // 最低・低の敵ビームは、見た目も当たり判定幅そのものに固定。
    // 大きい発光レイヤーを使わず、警戒線より太くならない。
    const activeWidth=(isEnemy && state.quality<=1)
      ? finalHit
      : b.width*(.56+.90*grow)*(.86+power*.17);
    const width=(active?activeWidth:warnWidth)*widthMul;
    const kind=active?b.kind:0;
    const hue=active?b.hue:(b.hugeWarning?2:52);

    const dx=b.x2-b.x1, dy=b.y2-b.y1;
    const len=Math.hypot(dx,dy)||1;
    const nx=-dy/len, ny=dx/len;
    const w=width;
    const sx=dx/len*alongShift, sy=dy/len*alongShift;
    const x1=b.x1+camX+sx, y1=b.y1+camY+sy, x2=b.x2+camX+sx, y2=b.y2+camY+sy;

    const verts=[
      [x1+nx*w,y1+ny*w,-1,0],
      [x1-nx*w,y1-ny*w, 1,0],
      [x2+nx*w,y2+ny*w,-1,1],
      [x2+nx*w,y2+ny*w,-1,1],
      [x1-nx*w,y1-ny*w, 1,0],
      [x2-nx*w,y2-ny*w, 1,1],
    ];

    for(const v of verts){
      if(idx>=MAX_BEAM_VERTS) break;
      const o=idx*8;
      beamData[o]=v[0]; beamData[o+1]=v[1];
      beamData[o+2]=v[2]; beamData[o+3]=v[3];
      beamData[o+4]=hue; beamData[o+5]=alpha; beamData[o+6]=b.seed; beamData[o+7]=kind;
      idx++;
    }
    return idx;
  }

  function addBeamShieldPanels(idx,b,camX,camY){
    if(b.age<b.warning) return idx;

    const dx=b.x2-b.x1, dy=b.y2-b.y1;
    const len=Math.hypot(dx,dy)||1;
    const nx=-dy/len, ny=dx/len;
    const power=b.power||1;

    // 盾膜は判定に含めない。見た目だけの薄い全長レイヤー。
    const w=beamVisualHalfWidth(b)*(power>1.45?1.78:1.55);
    const hue=(b.hue+185)%360;
    const remain=clamp(1-b.age/(b.warning+b.active),.12,1.0);
    const alpha=(.26+.07*power)*remain*(b.fade??1);

    const x1=b.x1+camX, y1=b.y1+camY, x2=b.x2+camX, y2=b.y2+camY;

    const verts=[
      [x1+nx*w,y1+ny*w,-1,0],
      [x1-nx*w,y1-ny*w, 1,0],
      [x2+nx*w,y2+ny*w,-1,1],
      [x2+nx*w,y2+ny*w,-1,1],
      [x1-nx*w,y1-ny*w, 1,0],
      [x2-nx*w,y2-ny*w, 1,1],
    ];

    for(const v of verts){
      if(idx>=MAX_BEAM_VERTS) break;
      const o=idx*8;
      beamData[o]=v[0]; beamData[o+1]=v[1];
      beamData[o+2]=v[2]; beamData[o+3]=v[3];
      beamData[o+4]=hue; beamData[o+5]=alpha; beamData[o+6]=b.seed+777.0; beamData[o+7]=3.0;
      idx++;
    }

    return idx;
  }

  function drawBeamMeshes(now){
    let n=0;
    const cx=state.shakeX, cy=state.shakeY;
    const q=state.quality;

    for(const b of state.enemyBeams) {
      const bp=(b.power||1);
      n=addBeamQuad(n,b,cx,cy);
      if(b.age>=b.warning && q>=2) n=addBeamQuad(n,b,cx,cy,.10*bp,1.12,0);
      if(q>=2) n=addBeamShieldPanels(n,b,cx,cy);
      if(b.age>=b.warning && q>=3) n=addBeamQuad(n,b,cx,cy,.14*bp,1.18,-scale(12)*bp);
      if(b.age>=b.warning && q>=4 && bp>.9){
        n=addBeamQuad(n,b,cx,cy,.15*bp,1.24,-scale(24)*bp);
        n=addBeamQuad(n,b,cx,cy,.09*bp,1.32,-scale(42)*bp);
      }
    }
    for(const b of state.playerBeams) {
      n=addBeamQuad(n,b,cx,cy);
      if(b.age>=b.warning && q>=2) n=addBeamQuad(n,b,cx,cy,.12,1.12,0);
      if(q>=2) n=addBeamShieldPanels(n,b,cx,cy);
      if(b.age>=b.warning && q>=3) n=addBeamQuad(n,b,cx,cy,.16,1.18,-scale(14));
      if(b.age>=b.warning && q>=4){
        n=addBeamQuad(n,b,cx,cy,.18,1.24,-scale(28));
        n=addBeamQuad(n,b,cx,cy,.10,1.34,-scale(52));
      }
    }

    if(n===0) return;
    gl.enable(gl.BLEND);
    // シェーダー出力は premultiplied alpha。最低・低では通常合成にして濃さを保つ。
    // 中以上だけ加算合成を使い、派手な発光へ切り替える。
    gl.blendFunc(q<=1?gl.ONE:gl.SRC_ALPHA,q<=1?gl.ONE_MINUS_SRC_ALPHA:gl.ONE);
    gl.useProgram(beamProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER,beamBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,beamData.subarray(0,n*8),gl.DYNAMIC_DRAW);

    const stride=8*4;
    const aPos=gl.getAttribLocation(beamProgram,"aPos");
    const aUV=gl.getAttribLocation(beamProgram,"aUV");
    const aHue=gl.getAttribLocation(beamProgram,"aHue");
    const aAlpha=gl.getAttribLocation(beamProgram,"aAlpha");
    const aSeed=gl.getAttribLocation(beamProgram,"aSeed");
    const aKind=gl.getAttribLocation(beamProgram,"aKind");
    gl.enableVertexAttribArray(aPos); gl.enableVertexAttribArray(aUV); gl.enableVertexAttribArray(aHue);
    gl.enableVertexAttribArray(aAlpha); gl.enableVertexAttribArray(aSeed); gl.enableVertexAttribArray(aKind);
    gl.vertexAttribPointer(aPos,2,gl.FLOAT,false,stride,0);
    gl.vertexAttribPointer(aUV,2,gl.FLOAT,false,stride,2*4);
    gl.vertexAttribPointer(aHue,1,gl.FLOAT,false,stride,4*4);
    gl.vertexAttribPointer(aAlpha,1,gl.FLOAT,false,stride,5*4);
    gl.vertexAttribPointer(aSeed,1,gl.FLOAT,false,stride,6*4);
    gl.vertexAttribPointer(aKind,1,gl.FLOAT,false,stride,7*4);
    gl.uniform2f(gl.getUniformLocation(beamProgram,"uRes"),state.w,state.h);
    gl.uniform1f(gl.getUniformLocation(beamProgram,"uTime"),now*.001);
    gl.uniform1f(gl.getUniformLocation(beamProgram,"uQuality"),q);
    gl.drawArrays(gl.TRIANGLES,0,n);
  }

  function pushLine(n,x1,y1,x2,y2,hue,alpha){
    let o=n*4;
    lineData[o]=x1; lineData[o+1]=y1; lineData[o+2]=hue; lineData[o+3]=alpha;
    o=(n+1)*4;
    lineData[o]=x2; lineData[o+1]=y2; lineData[o+2]=hue; lineData[o+3]=alpha;
  }

  function drawLines(){
    let n=0;
    const cx=state.shakeX, cy=state.shakeY;

    // player ship wings and boss orbit arms
    if(state.mode==="battle"){
      const px=state.player.x+cx, py=state.player.y+cy;
      const wing=scale(18);
      pushLine(n++,px,py-wing,px-wing,py+wing,190,.8); n++;
      pushLine(n++,px,py-wing,px+wing,py+wing,190,.8); n++;
      pushLine(n++,px-wing,py+wing,px+wing,py+wing,0,.55); n++;

      const bx=state.boss.x+cx, by=state.boss.y+cy;
      for(let i=0;i<6;i++){
        const a=state.boss.rot+i*TAU/6;
        pushLine(n++,bx,by,bx+Math.cos(a)*scale(105),by+Math.sin(a)*scale(105),310+i*16,.38); n++;
      }
    }

    if(n===0) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    gl.useProgram(lineProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER,lineBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,lineData.subarray(0,n*4),gl.DYNAMIC_DRAW);
    const stride=4*4;
    const aPos=gl.getAttribLocation(lineProgram,"aPos");
    const aColor=gl.getAttribLocation(lineProgram,"aColor");
    gl.enableVertexAttribArray(aPos); gl.enableVertexAttribArray(aColor);
    gl.vertexAttribPointer(aPos,2,gl.FLOAT,false,stride,0);
    gl.vertexAttribPointer(aColor,2,gl.FLOAT,false,stride,2*4);
    gl.uniform2f(gl.getUniformLocation(lineProgram,"uRes"),state.w,state.h);
    gl.drawArrays(gl.LINES,0,n);
  }

  function pushPoint(n,x,y,size,hue,alpha,kind){
    const o=n*6;
    pointData[o]=x; pointData[o+1]=y; pointData[o+2]=size; pointData[o+3]=hue; pointData[o+4]=alpha; pointData[o+5]=kind;
  }

  function drawPoints(){
    let n=0;
    const cx=state.shakeX, cy=state.shakeY;

    for(const s of state.stars) pushPoint(n++,s.x+cx*.15,s.y+cy*.15,s.r,0,s.a,3);

    if(state.mode==="battle" && !state.boss.destroyed){
      const bh=318+state.phase*10;
      const rage=clamp(state.rageBoost/9.5,0,1);
      const finalMix=state.phase>=4?1:0;
      pushPoint(n++,state.boss.x+cx,state.boss.y+cy,scale(205+state.boss.flash*150),bh,.42+state.boss.flash*2.2,4);
      if(rage>0){
        const pulse=.74+.26*Math.sin(state.t*15.0);
        const surge=.72+.28*Math.sin(state.t*8.5);
        pushPoint(n++,state.boss.x+cx,state.boss.y+cy,scale(312+96*pulse+finalMix*30),2,.20+rage*.20+finalMix*.08,4);
        pushPoint(n++,state.boss.x+cx,state.boss.y+cy,scale(236+64*surge+finalMix*22),358,.32+rage*.28+finalMix*.10,4);
        pushPoint(n++,state.boss.x+cx,state.boss.y+cy,scale(160+42*pulse),18,.44+rage*.26,4);
        pushPoint(n++,state.boss.x+cx,state.boss.y+cy,scale(118+22*surge),28,.52+rage*.22,5);

        const ringCount=8;
        for(let i=0;i<ringCount;i++){
          const baseA=state.t*2.4+i*TAU/ringCount;
          const radius=scale(128+Math.sin(state.t*4.2+i*1.4)*12);
          const fx=state.boss.x+cx+Math.cos(baseA)*radius;
          const fy=state.boss.y+cy+Math.sin(baseA)*radius*0.82;
          pushPoint(n++,fx,fy,scale(22+rage*10),14+i*3,.26+rage*.18,5);
          pushPoint(n++,fx-Math.cos(baseA)*scale(12),fy-Math.sin(baseA)*scale(12),scale(15+rage*6),4+i*2,.16+rage*.12,5);
        }

        const outerCount=6;
        for(let i=0;i<outerCount;i++){
          const baseA=-state.t*1.75+i*TAU/outerCount+Math.sin(state.t*1.6+i)*.24;
          const radius=scale(170+Math.sin(state.t*3.2+i*1.9)*18);
          const fx=state.boss.x+cx+Math.cos(baseA)*radius;
          const fy=state.boss.y+cy+Math.sin(baseA)*radius*0.88;
          pushPoint(n++,fx,fy,scale(26+rage*12),8+i*4,.22+rage*.16+finalMix*.05,5);
          pushPoint(n++,fx-Math.cos(baseA)*scale(16),fy-Math.sin(baseA)*scale(16),scale(18+rage*7),0+i*3,.13+rage*.10,5);
        }
      }
      pushPoint(n++,state.boss.x+cx,state.boss.y+cy,scale(96),bh,1.0,1);
      for(let i=0;i<6;i++){
        const a=state.boss.rot+i*TAU/6;
        pushPoint(n++,state.boss.x+cx+Math.cos(a)*scale(105),state.boss.y+cy+Math.sin(a)*scale(105),scale(23),bh+i*18,.75,1);
      }
    }

    for(const b of state.bullets) pushPoint(n++,b.x+cx,b.y+cy,b.r*3.55,b.hue,.92*(b.fade??1),1);

    for(const p of state.particles){
      if(n>=MAX_POINTS) break;
      pushPoint(n++,p.x+cx,p.y+cy,p.r*(p.life/p.max)*2,p.hue,clamp(p.life/p.max,0,1),2);
    }

    for(const r of state.rings){
      if(n>=MAX_POINTS) break;
      pushPoint(n++,r.x+cx,r.y+cy,r.r*2,r.hue,clamp(r.life/r.max,0,1)*.38,4);
    }

    if(state.mode==="battle"){
      if(state.player.shield>0 || state.player.inv>0) pushPoint(n++,state.player.x+cx,state.player.y+cy,scale(state.player.shield>0?150:88),state.player.shield>0?115:190,state.player.shield>0?.35:.18,4);
      if(state.player.over>0) pushPoint(n++,state.player.x+cx,state.player.y+cy,scale(110),50,.25,4);
      pushPoint(n++,state.player.x+cx,state.player.y+cy,scale(54),0,.48,0);
      pushPoint(n++,state.player.x+cx,state.player.y+cy,scale(16),0,1,0);
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    gl.useProgram(pointProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER,pointBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,pointData.subarray(0,n*6),gl.DYNAMIC_DRAW);
    const stride=6*4;
    const aPos=gl.getAttribLocation(pointProgram,"aPos");
    const aSize=gl.getAttribLocation(pointProgram,"aSize");
    const aHue=gl.getAttribLocation(pointProgram,"aHue");
    const aAlpha=gl.getAttribLocation(pointProgram,"aAlpha");
    const aKind=gl.getAttribLocation(pointProgram,"aKind");
    gl.enableVertexAttribArray(aPos); gl.enableVertexAttribArray(aSize); gl.enableVertexAttribArray(aHue);
    gl.enableVertexAttribArray(aAlpha); gl.enableVertexAttribArray(aKind);
    gl.vertexAttribPointer(aPos,2,gl.FLOAT,false,stride,0);
    gl.vertexAttribPointer(aSize,1,gl.FLOAT,false,stride,2*4);
    gl.vertexAttribPointer(aHue,1,gl.FLOAT,false,stride,3*4);
    gl.vertexAttribPointer(aAlpha,1,gl.FLOAT,false,stride,4*4);
    gl.vertexAttribPointer(aKind,1,gl.FLOAT,false,stride,5*4);
    gl.uniform2f(gl.getUniformLocation(pointProgram,"uRes"),state.w,state.h);
    gl.uniform1f(gl.getUniformLocation(pointProgram,"uTime"),state.t);
    gl.drawArrays(gl.POINTS,0,n);
  }

  function drawScreenEffects(now){
    const fx=state.screenFx;
    if(state.quality===0 || (fx.flash<=0 && fx.blur<=0 && fx.warp<=0 && fx.chroma<=0)) return;
    const qScale=[0,.18,.52,1.00,1.58][state.quality] || 1;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    gl.useProgram(screenProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER,quadBuffer);
    const aPos=gl.getAttribLocation(screenProgram,"aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos,2,gl.FLOAT,false,0,0);
    gl.uniform1f(gl.getUniformLocation(screenProgram,"uTime"),now*.001);
    gl.uniform1f(gl.getUniformLocation(screenProgram,"uFlash"),fx.flash*qScale);
    gl.uniform1f(gl.getUniformLocation(screenProgram,"uBlur"),fx.blur*qScale);
    gl.uniform1f(gl.getUniformLocation(screenProgram,"uWarp"),fx.warp*qScale);
    gl.uniform1f(gl.getUniformLocation(screenProgram,"uChroma"),fx.chroma*qScale);
    gl.drawArrays(gl.TRIANGLES,0,6);
  }

  function updateUi(){
    const hpRate=clamp(state.player.hp/state.player.maxHp,0,1);
    const energyRate=clamp(state.player.energy/state.player.maxEnergy,0,1);
    const bossBeamCount=state.enemyBeams.length+state.playerBeams.length;

    hpText.textContent=`${state.player.hp}/${state.player.maxHp}`;
    energyText.textContent=`${Math.floor(state.player.energy)}/${state.player.maxEnergy}`;
    phaseText.textContent=`${state.phase}`;
    if(beamText) beamText.textContent=bossBeamCount;
    if(scoreText) scoreText.textContent=Math.floor(state.score);
    if(fpsText) fpsText.textContent=state.fps;

    hpText.parentElement.style.setProperty("--val",`${hpRate*100}%`);
    energyText.parentElement.style.setProperty("--val",`${energyRate*100}%`);
    phaseText.parentElement.style.setProperty("--val",`${clamp(state.phase/5,0,1)*100}%`);

    hpText.parentElement.classList.toggle("danger",hpRate<=.34);
    energyText.parentElement.classList.toggle("danger",energyRate<=.22);
    energyText.parentElement.classList.toggle("warn",energyRate>.22 && energyRate<=.45);

    qualityBtn.textContent=`品質：${qualityName()}`;

    const hp=clamp(state.boss.hp/state.boss.maxHp,0,1);
    bossBar.style.width=`${hp*100}%`;
    const shieldCut=0.85*(1-clamp((state.phaseTimer-15)/15,0,1));
    bossPercent.textContent=shieldCut>.02 ? `${Math.ceil(hp*100)}%  SHIELD ${Math.round(shieldCut*100)}%` : `${Math.ceil(hp*100)}%`;
    if(shieldText) {
      shieldText.textContent=shieldCut>.02 ? `${Math.round(shieldCut*100)}%` : "なし";
      shieldText.parentElement.style.setProperty("--val",`${shieldCut*100}%`);
    }

    if(playerStatus){
      playerStatus.classList.toggle("hidden",state.mode!=="battle");
      const rect=canvas.getBoundingClientRect();
      const uiScale=clamp(rect.width/GAME_W,.42,1.45);
      const x=state.player.x/state.w*rect.width;
      const y=state.player.y/state.h*rect.height;
      const showAbove=state.player.y>state.h*.72;
      playerStatus.classList.toggle("above",showAbove);
      playerStatus.style.left=`${x}px`;
      playerStatus.style.top=`${showAbove?y-70*uiScale:y+30*uiScale}px`;
      playerStatus.style.transform=`translate(-50%, 0) scale(${uiScale})`;
      playerHpFill.style.width=`${hpRate*100}%`;
      playerEnergyFill.style.width=`${energyRate*100}%`;

      const guardMax=state.unit==="aegis"?3.4:2.2;
      const guardRate=clamp(state.player.shield/guardMax,0,1);
      guardBubble.classList.toggle("hidden",state.player.shield<=0);
      guardBubble.style.setProperty("--guard",`${guardRate*100}%`);
      guardTime.textContent=state.player.shield>0?state.player.shield.toFixed(1):"";
    }

    for(const [k,el] of Object.entries(skillEls)){
      const cd=state.cd[k]||0, max=state.cdMax[k]||1;
      const cost=state.cost[k]||0;
      const enoughEnergy=state.player.energy>=cost;
      const usable=state.mode==="battle" && cd<=0 && enoughEnergy;
      el.style.setProperty("--cd",`${clamp(cd/max,0,1)*100}%`);
      el.classList.toggle("ready",usable);
      el.classList.toggle("no-energy",state.mode==="battle" && cd<=0 && !enoughEnergy);

      const kbd=el.querySelector("kbd");
      if(kbd) kbd.textContent=keyLabel(keyBindings[k]);

      const small=el.querySelector("small");
      if(small){
        const info=SKILL_INFO[k];
        small.textContent=`EN ${cost} / ${info.extra}`;
        small.title=info.desc;
        el.dataset.tip=`${info.name}｜消費EN ${cost}\n${info.desc}`;
      }

      if(state.mode!=="battle") {
        el.querySelector("i").textContent="-";
      } else if(cd>0) {
        el.querySelector("i").textContent=cd.toFixed(1);
      } else if(!enoughEnergy) {
        el.querySelector("i").textContent="不足";
      } else {
        el.querySelector("i").textContent="使用可";
      }
    }

    updateSettingsUi();
  }

  selectBtn.addEventListener("click",()=>setMode("select"));
  backBtn.addEventListener("click",()=>setMode("lobby"));
  quickBtn.addEventListener("click",()=>{state.unit="prism";startBattle();});
  legacyModeBtn.addEventListener("click",()=>{
    state.legacyMode=!state.legacyMode;
    updateLegacyModeButton();
  });
  startBtn.addEventListener("click",startBattle);
  resultLobbyBtn.addEventListener("click",()=>setMode("lobby"));
  resultRetryBtn.addEventListener("click",startBattle);
  lobbyBtn.addEventListener("click",()=>setMode("lobby"));
  restartBtn.addEventListener("click",()=>state.mode==="battle"?startBattle():setMode("lobby"));
  qualityBtn.addEventListener("click",()=>{
    applyQualityChange((state.quality+1)%5,{restart:state.mode==="battle"});
  });

  qualitySelect.addEventListener("change",()=>{
    applyQualityChange(qualitySelect.value,{restart:state.mode==="battle"});
  });

  noticeSettingsBtn.addEventListener("click",()=>{
    qualityNotice.classList.add("hidden");
    openSettings();
  });
  if(noticeCloseBtn) noticeCloseBtn.addEventListener("click",()=>qualityNotice.classList.add("hidden"));

  settingsBtn.addEventListener("click",openSettings);
  closeSettingsBtn.addEventListener("click",closeSettings);
  settings.addEventListener("click",e=>{ if(e.target===settings) closeSettings(); });

  resetSettingsBtn.addEventListener("click",()=>{
    keyBindings={...DEFAULT_BINDINGS};
    AUDIO_CONFIG.musicVolume=0;
    AUDIO_CONFIG.sfxVolume=.70;
    AUDIO_CONFIG.streamSafeMusic=false;
    state.quality=4;
    resize(); initStars();
    audio.setMusicVolume(AUDIO_CONFIG.musicVolume);
    audio.setStreamSafeMusic(false,state.phase);
    saveUserSettings();
    updateSettingsUi();
  });

  streamMusicBtn.addEventListener("click",()=>{
    const enabled=!AUDIO_CONFIG.streamSafeMusic;
    audio.setStreamSafeMusic(enabled,state.phase);
    saveUserSettings();
    updateSettingsUi();
  });

  musicVol.addEventListener("input",()=>{
    AUDIO_CONFIG.musicVolume=clamp(Number(musicVol.value)/100,0,1);
    audio.setMusicVolume(AUDIO_CONFIG.musicVolume);
    musicVolText.textContent=`${musicVol.value}%`;
    saveUserSettings();
  });

  sfxVol.addEventListener("input",()=>{
    AUDIO_CONFIG.sfxVolume=clamp(Number(sfxVol.value)/100,0,1);
    sfxVolText.textContent=`${sfxVol.value}%`;
    saveUserSettings();
  });

  bindButtons.forEach(btn=>{
    btn.addEventListener("click",()=>{
      waitingBind=btn.dataset.action;
      updateSettingsUi();
    });
  });

  unitCards.forEach(card=>{
    card.addEventListener("click",()=>{
      unitCards.forEach(c=>c.classList.remove("selected"));
      card.classList.add("selected");
      state.unit=card.dataset.unit;
    });
  });

  window.addEventListener("keydown",e=>{
    if(waitingBind){
      e.preventDefault();
      keyBindings[waitingBind]=e.code;
      waitingBind=null;
      saveUserSettings();
      updateSettingsUi();
      return;
    }

    state.keys.add(e.code);

    if(e.code==="Escape" && !settings.classList.contains("hidden")){
      closeSettings();
      return;
    }

    if(e.code==="KeyP" && !isSkillBoundCode(e.code)) {
      e.preventDefault();
      togglePause();
      return;
    }

    if(e.code==="KeyR" && !isSkillBoundCode(e.code)) {
      state.mode==="battle"?startBattle():setMode("lobby");
    }

    if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].includes(e.code) || isSkillBoundCode(e.code)) {
      e.preventDefault();
    }
  });
  window.addEventListener("keyup",e=>state.keys.delete(e.code));

  canvas.addEventListener("pointerdown",e=>{
    if(state.mode!=="battle") return;
    const rect=canvas.getBoundingClientRect();
    state.pointer.active=true;
    state.pointer.x=(e.clientX-rect.left)*canvas.width/rect.width;
    state.pointer.y=(e.clientY-rect.top)*canvas.height/rect.height;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",e=>{
    if(!state.pointer.active) return;
    const rect=canvas.getBoundingClientRect();
    state.pointer.x=(e.clientX-rect.left)*canvas.width/rect.width;
    state.pointer.y=(e.clientY-rect.top)*canvas.height/rect.height;
  });
  canvas.addEventListener("pointerup",e=>{
    state.pointer.active=false;
    try{canvas.releasePointerCapture(e.pointerId);}catch{}
  });

  resize();
  initStars();
  updateLegacyModeButton();
  setMode("lobby");
  requestAnimationFrame(render);
})();
