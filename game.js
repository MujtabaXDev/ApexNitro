/* Apex Nitro • Orbital Series
   Coordinates are in metres. Track progress increases toward negative world Z.
   Assets are loaded locally so the game also runs from file URLs. */

(() => {
  'use strict';

  const ROAD_WIDTH = 22;
  const HALF_ROAD = ROAD_WIDTH / 2;
  const GRAVITY = 42;
  const RPM_ARC_LENGTH = 235;
  const RAMP_LENGTH = 23, RAMP_HEIGHT = 3.6;

  const LIVERIES = {
    cyber: {
      cls: 'S-CLASS // HYPERCAR', rank: '4,210',
      body: 0xff2604, accent: 0xffad19,
      speedLabel: '425 KM/H', speedPct: 82, accelLabel: '1.9 S', accelPct: 86,
      handLabel: '1.48 G', handPct: 72, nitroLabel: '452 KM/H', nitroPct: 80
    },
    cyan: {
      cls: 'S-CLASS // AERO SPEC', rank: '4,265',
      body: 0x006cbf, accent: 0x81dcff,
      speedLabel: '430 KM/H', speedPct: 86, accelLabel: '1.85 S', accelPct: 89,
      handLabel: '1.52 G', handPct: 84, nitroLabel: '456 KM/H', nitroPct: 88
    },
    venom: {
      cls: 'S-CLASS // PROTOTYPE', rank: '4,340',
      body: 0x35125c, accent: 0xff2bd6,
      speedLabel: '436 KM/H', speedPct: 92, accelLabel: '1.8 S', accelPct: 94,
      handLabel: '1.55 G', handPct: 88, nitroLabel: '462 KM/H', nitroPct: 95
    },
    arctic: {
      cls: 'S-CLASS // TITANIUM', rank: '4,195',
      body: 0xcfdbe8, accent: 0x00d9ff,
      speedLabel: '422 KM/H', speedPct: 80, accelLabel: '1.92 S', accelPct: 84,
      handLabel: '1.58 G', handPct: 93, nitroLabel: '449 KM/H', nitroPct: 82
    }
  };

  const TRACKS = {
    drive: {
      title:'PALM DRIVE', sub:'DOWNTOWN • MIDDAY', length:4600,distLabel:'4.6 KM',
      cond:'CLEAR SKIES',diff:'MEDIUM',diffLevel:2,recRank:'1,750',skyTop:0x88ceff,
      fogHex:0x92bef5,rainOpacity:0,aiBoost:-1,svgPath:'M0 0'
    },
    sunset: {
      title: 'SUNSET BOULEVARD', sub: 'COASTAL EXPRESSWAY • TWILIGHT DUSK',
      length: 4200, distLabel: '4.2 KM', cond: 'TWILIGHT DUSK', diff: 'MEDIUM', diffLevel: 2, recRank: '1,650',
      skyTop: 0x120d26, skyMid: 0x2c1b47, skyHorizon: 0x8a4562, fogHex: 0x1d1633,
      rainOpacity: 0.25, aiBoost: -3,
      svgPath: 'M 48 168 C 60 95, 124 62, 176 78 C 228 96, 272 52, 294 92 C 310 128, 256 178, 192 172 C 130 166, 90 198, 48 168 Z'
    },
    neonbay: {
      title: 'NEON BAY HIGHWAY', sub: 'COASTAL CIRCUIT • NIGHT RAIN',
      length: 5500, distLabel: '5.5 KM', cond: 'NIGHT RAIN', diff: 'HARD', diffLevel: 2, recRank: '1,920',
      skyTop: 0x070e20, skyMid: 0x14223d, skyHorizon: 0x3b3d63, fogHex: 0x0f1930,
      rainOpacity: 0.62, aiBoost: 0,
      svgPath: 'M 52 178 C 28 154, 44 120, 78 106 C 102 96, 98 58, 138 54 C 178 50, 192 74, 224 56 C 260 36, 298 52, 286 88 C 276 122, 228 136, 186 162 C 146 186, 80 206, 52 178 Z'
    },
    marina: {
      title: 'MARINA BAY CIRCUIT', sub: 'HARBOR SUPERHIGHWAY • MIDNIGHT STORM',
      length: 6100, distLabel: '6.1 KM', cond: 'MIDNIGHT STORM', diff: 'EXTREME', diffLevel: 3, recRank: '2,480',
      skyTop: 0x040814, skyMid: 0x0a1730, skyHorizon: 0x1d2d52, fogHex: 0x081124,
      rainOpacity: 0.85, aiBoost: 4,
      svgPath: 'M 58 182 C 36 126, 74 52, 130 58 C 176 62, 162 118, 212 110 C 258 100, 280 48, 302 86 C 316 116, 280 180, 224 180 C 164 180, 102 202, 58 182 Z'
    }
  };

  const AI_CONFIGS = [
    { name: 'V. ALONSO', body: 0xb80f24, accent: 0xff4422, lane: -6.5, startZ: 24, baseSpeed: 76 },
    { name: 'J. CHEN',   body: 0x1c212b, accent: 0xffae00, lane:  6.2, startZ: 36, baseSpeed: 79 },
    { name: 'M. ROSSI',  body: 0xd96b00, accent: 0x00f0ff, lane: -2.2, startZ: 50, baseSpeed: 81 },
    { name: 'S. PETROV', body: 0x0e4da4, accent: 0x00f5ff, lane:  2.4, startZ: 64, baseSpeed: 84 },
    { name: 'K. TANAKA', body: 0x5c1880, accent: 0xff2bd6, lane: -5.8, startZ: 80, baseSpeed: 87 }
  ];

  // Course coordinates are metres along the highway. All props and physics sample
  // the same profile, including gradients used by the camera and suspension.
  let course = 'drive';
  function getRoadCurveX(z) {
    if(course==='drive')return 37*(1-Math.cos(z*.009))-8*(1-Math.cos(z*.021));
    if(course==='sunset')return 52*Math.sin(z*.006)-21*Math.sin(z*.012);
    if(course==='marina')return 27*Math.sin(z*.013)-13*Math.sin(z*.019)+41*Math.sin(z*.004);
    return 42*Math.sin(z*.0071)-13*Math.sin(z*.0175);
  }
  function getRoadCurveSlope(z) {
    return (getRoadCurveX(z+.3)-getRoadCurveX(z-.3))/.6;
  }
  function getRoadHeightY(z) {
    if(course==='drive')return 2+1.15*Math.sin(z*.008);
    if(course==='sunset')return 2+6*Math.sin(z*.008)+3*Math.sin(z*.014);
    if(course==='marina')return 2+4*Math.sin(z*.015)-2*Math.sin(z*.009);
    return 2+4*Math.sin(z*.008)-2.3*Math.sin(z*.017);
  }
  const gradeAt=z=>Math.atan((getRoadHeightY(z+1)-getRoadHeightY(z-1))*.5);

  function asphaltTexture(){
    const bytes=new Uint8Array(512*512);
    let seed=143;
    for(let i=0;i<bytes.length;i++){
      seed=Math.imul(1664525,seed)+1013904223|0;
      bytes[i]=seed>>>24;
    }
    const tex=new THREE.DataTexture(bytes,512,512,THREE.LuminanceFormat);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.generateMipmaps=true;
    tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.magFilter=THREE.LinearFilter;
    tex.anisotropy=4;
    tex.needsUpdate=true;
    return tex;
  }

  function createCarbonTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#141922';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 8) {
      for (let x = 0; x < 128; x += 8) {
        const shift = ((x + y) / 8) % 2 === 0;
        const g = ctx.createLinearGradient(x, y, x + 8, y + 8);
        g.addColorStop(0, shift ? '#283244' : '#12161f');
        g.addColorStop(1, shift ? '#12161f' : '#242e3e');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, 7, 7);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 10);
    return tex;
  }

  function createSoftSpriteTexture(innerColor, midColor, outerColor = 'rgba(0,0,0,0)') {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0.0, innerColor);
    g.addColorStop(0.35, midColor);
    g.addColorStop(1.0, outerColor);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function createContactShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 512;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 125);
    g.addColorStop(0, 'rgba(0,0,0,0.92)');
    g.addColorStop(0.65, 'rgba(0,0,0,0.58)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.scale(1, 2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.restore();
    return new THREE.CanvasTexture(c);
  }

  function createRampChevronTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 1024;
    const ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(0, 48, 76, 0.45)';
    ctx.fillRect(0, 0, 512, 1024);

    // Holographic wireframe grid
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.55)';
    ctx.lineWidth = 3;
    for (let x = 0; x <= 512; x += 42) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1024); ctx.stroke(); }
    for (let y = 0; y <= 1024; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }

    // Glowing cyan & amber-gold chevrons
    for (let i = 0; i < 5; i++) {
      const y = 70 + i * 190;
      const isCyan = i < 2;
      ctx.beginPath();
      ctx.moveTo(76, y + 92); ctx.lineTo(256, y); ctx.lineTo(436, y + 92);
      ctx.lineTo(436, y + 148); ctx.lineTo(256, y + 56); ctx.lineTo(76, y + 148);
      ctx.closePath();
      ctx.fillStyle = isCyan ? '#2ef6ff' : '#ffb84d';
      ctx.shadowColor = isCyan ? '#00f5ff' : '#ff9900';
      ctx.shadowBlur = 32;
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    }
    ctx.shadowBlur = 24;
    ctx.shadowColor = '#00f5ff';
    ctx.strokeStyle = '#52f8ff';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, 494, 1006);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  }

  function createRampSideGridTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);
    const g = ctx.createLinearGradient(0, 256, 0, 0);
    g.addColorStop(0, 'rgba(0, 240, 255, 0.42)');
    g.addColorStop(1, 'rgba(0, 240, 255, 0.05)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = 'rgba(100, 248, 255, 0.85)';
    ctx.lineWidth = 2.5;
    for (let x = 0; x <= 512; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
    for (let y = 0; y <= 256; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // Each façade strip covers about 16 storeys. Project by the actual size of
  // the instance, rather than stretching a single photograph over every tower.
  function facadeMaterial(game,style) {
    return new THREE.ShaderMaterial({
      uniforms:{
        atlas:{value:game.facadeAtlas},
        environment:{value:game.skyDome.mat.uniforms.panorama.value},
        strip:{value:[0,1,3,2,0][style]},
        haze:{value:new THREE.Color(TRACKS[course].fogHex)},
        dusk:{value:course==='sunset'?1:.48}
      },
      vertexShader:`
        varying vec3 vPosition,vN;
        varying vec2 meters;
        varying float variation;
        void main(){
          vec4 world = instanceMatrix*vec4(position,1.);
          vPosition=world.xyz;
          vN=normalize(mat3(instanceMatrix)*normal);
          vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          float width=mix(size.z,size.x,abs(normal.z));
          if(abs(normal.x)+abs(normal.z)>1.001)width=size.x*3.14159;
          variation=fract(abs(instanceMatrix[3].x*.189+instanceMatrix[3].z*.061));
          meters=vec2(uv.x*width,uv.y*size.y);
          gl_Position=projectionMatrix*viewMatrix*world;
        }`,
      fragmentShader:`
        uniform sampler2D atlas,environment;
        uniform vec3 haze;
        uniform float strip,dusk;
        varying vec3 vPosition,vN;
        varying vec2 meters;
        varying float variation;
        void main(){
          vec3 normal=normalize(vN);
          vec3 view=normalize(cameraPosition-vPosition);
          float face=max(dot(view,normal),0.);
          vec2 st=meters/vec2(26.,52.)+vec2(variation,floor(variation*6.)/16.);
          // Mirror alternate repeats to avoid discontinuities between strips.
          vec2 f=1.-abs(mod(st,2.)-1.);
          vec2 uv=vec2((strip+.015+f.x*.97)*.25,.005+.99*f.y);
          vec3 photo=texture2D(atlas,uv).rgb;
          vec3 r=reflect(-view,normal);
          vec2 reflection=vec2(asin(sin(atan(r.x,-r.z)))*.31831+.5,clamp(.124+r.y*.8,.025,.99));
          vec3 env=texture2D(environment,reflection).rgb;
          float light=.58+.32*variation+.28*abs(normal.x);
          float glow=smoothstep(.46,.93,max(photo.r,photo.g));
          vec3 wall=pow(photo,vec3(1.5))*(light+glow*.54);
          wall*=mix(vec3(.61,.72,.88),vec3(1.,.93,.89),dusk);
          wall+=env*env*(.052+.42*pow(1.-face,3.))*(1.-glow);
          wall*=.65+.35*smoothstep(-7.,15.,vPosition.y);
          if(abs(normal.y)>.9)wall=vec3(.034,.048,.073);
          float d=length(cameraPosition-vPosition);
          wall=mix(wall,haze,1.-exp(-d*d*.0000062));
          gl_FragColor=vec4(wall,1.);
        }`
    });
  }

  function createGarageTileTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#151c29';
    ctx.fillRect(0, 0, 512, 512);
    // Subtle concrete/slate grain
    for (let i = 0; i < 4000; i++) {
      const v = 16 + Math.floor(Math.random() * 18);
      ctx.fillStyle = `rgb(${v},${v + 5},${v + 12})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    // Large architectural floor tile seams
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    tex.anisotropy = 8;
    return tex;
  }

  // ==========================================================================
  // PROCEDURAL HDR ENVIRONMENT MAP (PMREMGenerator)
  // ==========================================================================

  function createNeonStudioEnvMap(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x111723);

    // Rich overhead studio LED softbox strips (gives hypercar crisp automotive specular lines!)
    const whiteStrip = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.7, 3.0) });
    const cyanStrip = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.56, 1.65, 2.6) });
    const magentaStrip = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.5, 1.1) });
    const warmStrip = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.4, 0.9) });

    // Ceiling light panels
    [-6, 0, 6].forEach((x) => {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 22), whiteStrip);
      p.position.set(x, 10, 0);
      p.rotation.x = Math.PI / 2;
      envScene.add(p);
    });

    // Side neon horizon ribbons
    const leftNeon = new THREE.Mesh(new THREE.PlaneGeometry(28, 3.2), magentaStrip);
    leftNeon.position.set(-14, 2.5, 0);
    leftNeon.rotation.y = Math.PI / 2;
    envScene.add(leftNeon);

    const rightNeon = new THREE.Mesh(new THREE.PlaneGeometry(28, 3.2), cyanStrip);
    rightNeon.position.set(14, 2.5, 0);
    rightNeon.rotation.y = -Math.PI / 2;
    envScene.add(rightNeon);

    // Front horizon twilight band
    const frontHorizon = new THREE.Mesh(new THREE.PlaneGeometry(30, 4.5), warmStrip);
    frontHorizon.position.set(0, 1.8, -15);
    envScene.add(frontHorizon);

    // Back cyan/magenta neon ring
    const backRing = new THREE.Mesh(new THREE.TorusGeometry(9, 0.5, 8, 24), cyanStrip);
    backRing.position.set(0, 3, 14);
    envScene.add(backRing);

    const rt = pmrem.fromScene(envScene, 0.02);
    pmrem.dispose();
    return rt.texture;
  }

  // ==========================================================================
  // CUSTOM GLSL SHADERS (Twilight Storm Sky, Mirror-Wet Highway, Shimmering Bay)
  // ==========================================================================

  function createSkyDome() {
    // Longitude wraps over two hemispheres, with a separate view for the studio.
    const panorama = new THREE.TextureLoader().load(window.apexSky);
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: {
        panorama: {value:panorama}, uYaw:{value:0}, horizon:{value:.11}, uTime:{value:0},
        tint:{value:new THREE.Vector3(1,1,1)}
      },
      vertexShader: `
        varying vec3 ray;
        void main(){
          ray=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        uniform sampler2D panorama;
        uniform vec3 tint;
        uniform float uYaw, horizon;
        varying vec3 ray;
        void main(){
          vec3 d=normalize(ray);
          float a=atan(d.x,-d.z)+uYaw;
          float u=asin(sin(a))*.31831+.5;
          float v=asin(clamp(d.y,-1.,1.))*.955+horizon;
          if(horizon>.49){
            float y=clamp(.51+.68*asin(clamp(abs(d.y),0.,1.)),.502,.993);
            vec3 blue=texture2D(panorama,vec2(u,y)).rgb;
            if(d.y<0.)blue=mix(blue*.55,vec3(.22,.39,.52),smoothstep(0.,.06,-d.y));
            gl_FragColor=vec4(pow(blue,vec3(1.14)),1.);
            return;
          }
          vec3 sky=texture2D(panorama,vec2(u,max(v,.004))).rgb;
          sky=pow(sky,vec3(1.31))*tint;
          sky=mix(sky,vec3(.008,.021,.065),smoothstep(.88,1.37,v));
          gl_FragColor=vec4(sky,1.);
        }`
    });
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(820,64,40),mat);
    mesh.renderOrder=90;
    return {mesh,mat};
  }

  function createWetHighwayMaterial(panorama,district,finish) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        surface:{value:asphaltTexture()},panorama:{value:panorama},district:{value:district},finish:{value:finish},
        uPlayerPos: { value: new THREE.Vector3(0, 0, 0) },
        uNitroColor: { value: new THREE.Color(0x00e5ff) },
        uNitroIntensity: { value: 0.3 },
        uFogColor: { value: new THREE.Color(0x0f1930) },
        uFogDensity: { value: 0.0028 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying float vDist;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          vDist = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform sampler2D surface, panorama;
        uniform float district, finish;
        uniform vec3 uPlayerPos;
        uniform vec3 uNitroColor;
        uniform float uNitroIntensity;
        uniform vec3 uFogColor;
        uniform float uFogDensity;

        varying vec2 vUv;
        varying vec3 vWorldPos;
        varying float vDist;

        void main() {
          float trackZ = -vWorldPos.z;
          float laneU = vUv.x; // 0..1 across road width

          if(district==900.){
            float x=(laneU-.5)*22.;
            float side=abs(x);
            float stone=texture2D(surface,vec2(x,trackZ)*.15).r;
            float grain=texture2D(surface,vec2(x,trackZ)*.029).r;
            float stain=texture2D(surface,vec2(x,trackZ)*.001).r;
            float wear=abs(fract((side-.06)/5.38)-.5);
            vec3 col=vec3(.085,.099,.122)*(.49+.49*stone+.27*grain+.16*stain+.14*smoothstep(.02,.074,abs(wear-.17)));
            float yellow=1.-smoothstep(.075,.097,abs(side-.177));
            float lane=1.-smoothstep(.054,.077,abs(side-5.42));
            float shoulder=1.-smoothstep(.067,.098,abs(side-10.48));
            float walk=step(.44,fract((x+.29)/1.19))*step(abs(mod(trackZ+88.,132.)-66.),1.91);
            float stop=1.-smoothstep(.16,.21,abs(mod(trackZ+90.5,132.)-66.));
            float intersection=step(abs(mod(trackZ+88.,132.)-66.),2.4);
            col=mix(col,vec3(1.,.59,.027),yellow*(1.-intersection)*(.86+.14*grain));
            col=mix(col,vec3(.83,.84,.8),max(max(lane*(1.-intersection),shoulder),max(walk,stop))*(.77+.21*grain));
            float sun=smoothstep(-.25,.25,mod(trackZ+.61*x,84.)-16.);
            float shade=1.-smoothstep(-.26,.26,mod(trackZ+.61*x,84.)-56.);
            col*=mix(vec3(.51,.59,.71),vec3(1.27,1.19,1.08),sun*shade);
            float pole=abs(mod(trackZ+x*.45+12.,24.)-12.);
            col*=1.-.32*(1.-smoothstep(.05,.21,pole))*smoothstep(3.,10.,side);
            col*=1.-.36*smoothstep(10.34,11.,side);
            col=mix(col,vec3(.62,.79,.95),smoothstep(55.,345.,vDist));
            gl_FragColor=vec4(col,1.);
            return;
          }

          // Multiscale aggregate. Sample the sky along the reflected sightline.
          vec2 uv=vec2(laneU*22.,trackZ);
          float micro=texture2D(surface,uv*.249).r-.5;
          float stone=texture2D(surface,uv*.052).r-.5;
          float wet=smoothstep(.23,.72,texture2D(surface,uv*vec2(.001,.00021)).r*.69+stone*.22+.13);
          float scatter=texture2D(surface,uv*vec2(.014,.23)).r;
          float specMask=mix(.27,1.,wet)*(.46+scatter);
          float shoulder=min(laneU,1.-laneU);
          float tire=abs(fract((laneU-.04)/.23)-.5);
          float worn=smoothstep(.018,.11,abs(tire-.17));
          vec3 ray=normalize(vWorldPos-cameraPosition);
          vec2 mirror=vec2(asin(ray.x)*.31831+.5,(district==235.?.07:.118)-ray.y*.955);
          mirror+=vec2(.08*stone,.3*micro+.125*(scatter-.5))*(1.-wet*.6);
          vec3 env=texture2D(panorama,mirror).rgb;
          float cover=smoothstep(371.,397.,mod(trackZ+district,1000.))*(1.-smoothstep(562.,589.,mod(trackZ+district,1000.)));
          vec3 sky=env*env*(1.-cover*.95);
          vec3 col=vec3(.042,.055,.083)*(.84+.36*worn+micro*.52+stone*.35);
          col+=sky*specMask*(.19+.6*pow(1.+ray.y,4.));
          col*=.94+.46*micro+.32*stone;
          float strip=1.-smoothstep(.003,.006,abs(shoulder-.045));
          float dash=step(.49,fract(trackZ/12.));
          float lines=(1.-smoothstep(.003,.005,abs(fract((laneU-.385)/.23)-.5)*.23))*dash;
          col=mix(col,vec3(.68,.71,.76),max(strip,lines)*(.61+micro*.25));
          if(shoulder<.031) col=mix(vec3(.12,.135,.16),vec3(.91,.29,.065),step(.5,fract(trackZ*.35+shoulder*9.)))*(.75+stone*.27);
          float light=exp(-abs(mod(trackZ+12.,24.)-12.)*.17);
          col+=vec3(1.,.62,.32)*light*exp(-shoulder*8.)*specMask*.72;
          col+=vec3(.035,.53,.92)*exp(-shoulder*10.)*specMask*.46;
          float cabin=exp(-abs(abs(laneU-.5)-.3+micro*.12)*18.);
          col+=vec3(.16,.77,1.)*cover*cabin*specMask*(.3+.28*cos(trackZ*.8));
          float seam=1.-smoothstep(.0,.06,abs(mod(trackZ+10.,20.)-10.));
          col*=1.-seam*.49;
          float grid=step(.5,fract((floor(uv.x*1.45)+floor(trackZ*1.45))*.5));
          if(abs(trackZ-5.)<.69||abs(trackZ-finish)<.69) col=mix(col,vec3(.055+.7*grid),.82);

          // Player car taillight red + plasma nitro wet road reflection directly behind player
          vec2 toPlayer = vWorldPos.xz - uPlayerPos.xz;
          float behind = toPlayer.y; // +z is behind car
          if (behind > -2.5 && behind < 24.0) {
            float lateral = abs(toPlayer.x);
            float redStreak = exp(-abs(lateral-.82+scatter*.12)*3.2) * exp(-max(0.0, behind) * 0.18) * smoothstep(-2.5, 1.2, behind);
            col += vec3(1.15, 0.10, 0.14) * redStreak * specMask * 0.85;

            float nitroStreak = exp(-lateral * 0.95) * exp(-max(0.0, behind) * 0.22) * smoothstep(-1.0, 1.0, behind);
            col += uNitroColor * nitroStreak * uNitroIntensity * specMask * 1.15;
          }

          // Exponential distance fog matching scene.fog
          float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
          col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
  }

  function createBayWaterMaterial(road) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uFogColor: { value: new THREE.Color(0x0f1930) },
        uFogDensity: { value: 0.0022 },
        panorama:road.uniforms.panorama,
        surface:road.uniforms.surface,
        horizon:{value:course==='sunset'?.07:.118}
      },
      vertexShader: `
        varying vec3 vWorldPos;
        varying float vDist;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          vDist = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        varying vec3 vWorldPos;
        varying float vDist;

        uniform sampler2D panorama,surface;
        uniform float horizon;
        void main(){
          vec3 ray=normalize(vWorldPos-cameraPosition);
          float wave=texture2D(surface,vWorldPos.xz*vec2(.005,.034)+vec2(0.,uTime*.018)).r-.5;
          vec2 uv=vec2(asin(sin(atan(ray.x,-ray.z)))*.31831+.5,horizon-ray.y*.86);
          uv+=vec2(wave*.029,wave*.214);
          vec3 reflection=texture2D(panorama,uv).rgb;
          vec3 col=vec3(.014,.029,.055)+reflection*reflection*(.43+.39*wave);
          float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vDist * vDist);
          col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
  }

  // ==========================================================================
  // WEB AUDIO ENGINE
  // ==========================================================================

  class SoundEngine {
    constructor() {
      this.enabled = true; this.initialized = false; this.ctx = null;
      this.engineOsc1 = null; this.engineOsc2 = null;
      this.engineGain = null; this.nitroGain = null; this.driftGain = null;
    }

    init() {
      if (this.initialized) { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.engineGain = this.ctx.createGain(); this.engineGain.gain.value = 0.0;
      const engineFilter = this.ctx.createBiquadFilter(); engineFilter.type = 'lowpass'; engineFilter.frequency.value = 460;
      this.engineOsc1 = this.ctx.createOscillator(); this.engineOsc1.type = 'sawtooth'; this.engineOsc1.frequency.value = 65;
      this.engineOsc2 = this.ctx.createOscillator(); this.engineOsc2.type = 'triangle'; this.engineOsc2.frequency.value = 130;
      this.engineOsc1.connect(engineFilter); this.engineOsc2.connect(engineFilter);
      engineFilter.connect(this.engineGain); this.engineGain.connect(this.ctx.destination);
      this.engineOsc1.start(); this.engineOsc2.start();

      const bufSize = this.ctx.sampleRate * 2;
      const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

      const nitroSrc = this.ctx.createBufferSource(); nitroSrc.buffer = noiseBuf; nitroSrc.loop = true;
      const nitroFilter = this.ctx.createBiquadFilter(); nitroFilter.type = 'bandpass'; nitroFilter.frequency.value = 660; nitroFilter.Q.value = 1.2;
      this.nitroGain = this.ctx.createGain(); this.nitroGain.gain.value = 0.0;
      nitroSrc.connect(nitroFilter); nitroFilter.connect(this.nitroGain); this.nitroGain.connect(this.ctx.destination);
      nitroSrc.start();

      const driftSrc = this.ctx.createBufferSource(); driftSrc.buffer = noiseBuf; driftSrc.loop = true;
      const driftFilter = this.ctx.createBiquadFilter(); driftFilter.type = 'bandpass'; driftFilter.frequency.value = 1850; driftFilter.Q.value = 6.5;
      this.driftGain = this.ctx.createGain(); this.driftGain.gain.value = 0.0;
      driftSrc.connect(driftFilter); driftFilter.connect(this.driftGain); this.driftGain.connect(this.ctx.destination);
      driftSrc.start();

      this.initialized = true;
    }

    update(speedKmh, isNitro, isShockwave, isDrifting, isPlaying) {
      if (!this.initialized || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (!this.enabled || !isPlaying) {
        this.engineGain.gain.setTargetAtTime(0, now, 0.08);
        this.nitroGain.gain.setTargetAtTime(0, now, 0.08);
        this.driftGain.gain.setTargetAtTime(0, now, 0.08);
        return;
      }
      const norm = Math.min(speedKmh / 420, 1.15);
      const baseFreq = 58 + norm * 188 + (isShockwave ? 40 : isNitro ? 18 : 0);
      this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.05);
      this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.98, now, 0.05);
      this.engineGain.gain.setTargetAtTime(0.055 + norm * 0.045, now, 0.08);
      this.nitroGain.gain.setTargetAtTime(isShockwave ? 0.14 : isNitro ? 0.085 : 0, now, 0.07);
      this.driftGain.gain.setTargetAtTime(isDrifting ? 0.042 : 0, now, 0.06);
    }

    playTone(freq, duration, type = 'sine', vol = 0.14, slideTo = null) {
      if (!this.enabled || !this.initialized || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      gain.gain.setValueAtTime(vol, now); gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now); osc.stop(now + duration);
    }

    playPickup()        { this.playTone(540, 0.14, 'triangle', 0.12, 1080); }
    playRamp()          { this.playTone(260, 0.35, 'sawtooth', 0.09, 860); }
    playShockwave()     { this.playTone(120, 0.55, 'sawtooth', 0.18, 42); this.playTone(420, 0.45, 'triangle', 0.14, 980); }
    playKnockdown()     { this.playTone(140, 0.42, 'square', 0.16, 36); }
    playCountdown(isGo) { this.playTone(isGo ? 880 : 440, isGo ? 0.36 : 0.16, 'triangle', 0.15); }
  }

  // ==========================================================================
  // VELA R BODY, LIGHTS AND RUNNING GEAR
  // ==========================================================================

  const SHARED_ASSETS = {};
  function getSharedAssets() {
    if (!SHARED_ASSETS.ready) {
      SHARED_ASSETS.carbonTex = createCarbonTexture();
      SHARED_ASSETS.contactShadowTex = createContactShadowTexture();
      SHARED_ASSETS.blueGlowTex = createSoftSpriteTexture('rgba(255,255,255,1)', 'rgba(0,220,255,0.75)');
      SHARED_ASSETS.redGlowTex = createSoftSpriteTexture('rgba(255,220,220,0.95)', 'rgba(255,24,42,0.65)');
      SHARED_ASSETS.sprayTex = createSoftSpriteTexture('rgba(210,240,255,0.52)', 'rgba(140,205,255,0.18)');
      SHARED_ASSETS.ready = true;
    }
    return SHARED_ASSETS;
  }

  // Collapse rigid parts into one vertex-coloured draw. Keep the player
  // wheels separate so each can rotate around its own axle.
  function bakeParts(root,mat){
    root.updateMatrixWorld(true);
    const positions=[],colors=[],normals=[];
    const v=new THREE.Vector3(),n=new THREE.Matrix3();
    root.traverse(part=>{
      if(!part.isMesh||part.material.transparent)return;
      const g=part.geometry,attrs=g.attributes;
      const color=part.material.color;
      n.getNormalMatrix(part.matrixWorld);
      for(let i=0;i<(g.index?g.index.count:attrs.position.count);i++){
        const j=g.index?g.index.getX(i):i;
        v.fromBufferAttribute(attrs.position,j).applyMatrix4(part.matrixWorld);
        positions.push(v.x,v.y,v.z);
        v.fromBufferAttribute(attrs.normal,j).applyMatrix3(n).normalize();
        normals.push(v.x,v.y,v.z);
        if(attrs.color)colors.push(attrs.color.getX(j),attrs.color.getY(j),attrs.color.getZ(j));
        else colors.push(color.r,color.g,color.b);
      }
    });
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    return new THREE.Mesh(geo,mat);
  }

  // Compact racing silhouette for opponents beyond passing distance.
  function distantCar(paint){
    const root=new THREE.Group(),rubber=new THREE.MeshBasicMaterial({color:0x040609});
    const glass=new THREE.MeshBasicMaterial({color:0x101c30});
    const body=new THREE.MeshBasicMaterial({color:paint});
    const light=new THREE.MeshBasicMaterial({color:new THREE.Color(3,.02,.016)});
    function add(g,mat,x,y,z){
      const mesh=new THREE.Mesh(g,mat);mesh.position.set(x,y,z);root.add(mesh);
    }
    const box=(w,h,d,...a)=>add(new THREE.BoxGeometry(w,h,d),...a);
    const hull=new THREE.SphereGeometry(1,14,7);hull.scale(1.28,.459,2.42);
    add(hull,body,0,.508,0);
    box(2.16,.54,4.71,body,0,.517,0);
    const cabin=new THREE.SphereGeometry(1,12,6);cabin.scale(.906,.618,1.544);
    add(cabin,glass,0,.708,.16);
    box(1.17,.06,.65,body,0,1.297,.13);
    box(2.15,.399,.127,rubber,0,.484,2.37);
    box(2.15,.063,.178,light,0,.703,2.391);
    box(2.15,.032,.148,body,0,.327,2.43);
    for(const s of [-1,1]){
      box(.206,.112,.086,glass,s*.276,.44,2.46);
      box(.19,.107,.18,body,s*1.16,.909,-.662);
    }
    box(2.25,.07,.34,rubber,0,1.128,2.15);
    for(const side of [-1,1]){
      box(.051,.31,.096,rubber,side*.586,.99,2.17);
      for(const z of [-1.52,1.47]){
        const wheel=new THREE.CylinderGeometry(.413,.413,.34,10);
        wheel.rotateZ(Math.PI/2);
        add(wheel,rubber,side*1.016,.413,z);
      }
    }
    const car=bakeParts(root,new THREE.MeshPhongMaterial({vertexColors:true,specular:0x484e59,shininess:33}));
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(4,7),new THREE.MeshBasicMaterial({
      map:getSharedAssets().contactShadowTex,transparent:true,depthWrite:false
    }));
    shadow.rotation.x=-Math.PI/2;shadow.position.y=.057;car.add(shadow);
    return car;
  }

  function createHypercar(bodyColor, accentColor, isPlayer = false) {
    const assets = getSharedAssets();
    const car = new THREE.Group();

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: bodyColor,
      metalness: 0.48,
      roughness: 0.198,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.06
    });

    const accentMat = new THREE.MeshPhysicalMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.32,
      metalness: 0.55,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.6
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x030810,
      metalness: 0.92,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 0.78
    });

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x10141c,
      map: assets.carbonTex,
      metalness: 0.45,
      roughness: 0.38,
      envMapIntensity: 1.2
    });

        // Vela R. Each station describes z, half width, hood, shoulder and belt heights.
    const stations = [
      [-2.53,.64,.39,.38,.32],[-2.46,.91,.47,.49,.38],[-2.29,1.066,.53,.64,.44],
      [-2.03,1.14,.595,.796,.55],[-1.62,1.16,.68,.934,.65],[-1.4,1.16,.72,.946,.69],
      [-1.02,1.11,.78,.851,.665],[-.77,1.07,.795,.78,.63],[0,1.06,.8,.736,.57],
      [.56,1.13,.85,.816,.67],[1,1.193,.873,.918,.743],[1.46,1.21,.9,.973,.74],
      [1.91,1.18,.88,.914,.665],[2.235,1.136,.845,.858,.65],[2.39,1.035,.826,.79,.6],
      [2.44,.86,.8,.76,.6]
    ];
    const dark = new THREE.MeshStandardMaterial({color:0x06080c,metalness:.25,roughness:.46});
    const alloy = new THREE.MeshStandardMaterial({color:0x99a4b4,metalness:.85,roughness:.21});
    const led = new THREE.MeshBasicMaterial({color:new THREE.Color(2,3,4),toneMapped:false});
    const tailMat = new THREE.MeshBasicMaterial({color:new THREE.Color(2.7,.016,.007),toneMapped:false});
    const neon = new THREE.MeshBasicMaterial({color:accentColor,toneMapped:false});
    const panels = new Map();
    const V = (...args)=>new THREE.Vector3(...args);
    // Merge fixed panels by finish to keep the car to a handful of draw calls.
    function part(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){
      geo.rotateX(rx); geo.rotateY(ry); geo.rotateZ(rz); geo.translate(x,y,z);
      if(!panels.has(mat)) panels.set(mat,[]);
      panels.get(mat).push(geo);
    }
    const box=(mat,w,h,l,...pose)=>part(new THREE.BoxGeometry(w,h,l),mat,...pose);
    function tube(mat,r,pts){
      const line=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)));
      part(new THREE.TubeGeometry(line,Math.max(4,pts.length*(isPlayer?3:2)),r,isPlayer?6:4,false),mat);
    }
    function sheet(mat,rows){
      const points=rows.flat(2), idx=[], n=rows[0].length;
      for(let i=0;i<rows.length-1;++i) for(let j=0;j<n-1;++j){
        const a=i*n+j;
        idx.push(a,a+n,a+1,a+1,a+n,a+n+1);
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      geo.setIndex(idx);geo.computeVertexNormals();
      part(geo,mat);
    }
    const splines = [1,2,3,4].map(k=>new THREE.CatmullRomCurve3(stations.map(v=>V(v[0],v[k],0)),false,'catmullrom',.42));
    const rows=[];
    const slices=isPlayer?108:52;
    for(let i=0;i<=slices;i++){
      const pts=splines.map(curve=>curve.getPoint(i/slices));
      const z=pts[0].x, [w,h,f,b]=pts.map(v=>v.y);
      const d=Math.min(Math.abs(z+1.52),Math.abs(z-1.47));
      const arch=d<.48?.415+Math.sqrt(.48*.48-d*d):.18;
      rows.push({z,w,h,f,b,arch});
    }
    box(dark,1.68,.23,4.58,0,.276,0);
    const cabin = [
      [-1.21,.719,.732,.785,.32],[-1.02,.793,.804,.817,.425],
      [-.75,.991,.795,.85,.568],[-.39,1.19,.795,.868,.626],
      [-.12,1.29,.805,.87,.614],[.23,1.322,.82,.876,.61],
      [.55,1.298,.84,.864,.607],[.87,1.20,.855,.852,.59],
      [1.21,1.055,.875,.836,.546],[1.58,.888,.871,.815,.485]
    ];
    for(const sign of [-1,1]){
      const X=x=>sign*x;
      const surface=rows.map(({z,w,h,f,b,arch})=>{
        const top=Math.max(f,arch+.049), edge=Math.max(b,arch+.015);
        return [[0,h,z],[X(.30*w),h-.012,z],[X(.56*w),h*.8+f*.2-.019,z],
          [X(.72*w),h*.45+top*.55,z],[X(.85*w),top-.014,z],[X(.94*w),top,z],
          [X(.995*w),top*.65+edge*.35,z],[X(w),edge,z],
          [X(w-.016),edge*.76+arch*.24,z],[X(w-.054),arch*.7+edge*.3,z],[X(w-.017),arch,z]];
      });
      sheet(bodyMat,surface);
      sheet(dark,rows.map(({z,arch,w})=>[[X(w-.017),arch,z],[X(.806),arch-.012,z],[X(.803),.19,z]]));
      // Cockpit, windshield surround and buttresses.
      const glass=cabin.map(([z,h,b,w,a])=>[[0,h,z],[X(a*.68),h-.014,z],
        [X(a),Math.max(b,h-.058),z],[X(.53*(w+a)),b+.48*(h-b),z],[X(w),b-.027,z]]);
      sheet(glassMat,glass);
      sheet(bodyMat,glass.slice(4,7).map(r=>r.slice(0,3).map(([x,y,z])=>[x,y+.012,z])));
      tube(bodyMat,.029,glass.slice(1).map(r=>r[2]));
      tube(dark,.015,glass.map(r=>r[4]));
      sheet(bodyMat,[[[X(.61),1.252,.54],[X(.66),1.224,.59],[X(.84),.86,.93]],
        [[X(.546),1.04,1.21],[X(.78),1.036,1.24],[X(.98),.94,1.46]],
        [[X(.49),.9,1.74],[X(.85),.92,1.83],[X(.94),.89,1.89]]]);
      // Side intake, sill, panel seams and stalk-mounted mirrors.
      const scoop=[[X(1.079),.52,-.42],[X(1.088),.665,.08],[X(1.17),.729,.67],
        [X(1.174),.58,.78],[X(1.117),.295,.55],[X(1.086),.285,.16]];
      sheet(dark,scoop.map(q=>[q,[X(1.14),.519,.35]]).concat([[scoop[0],[X(1.14),.519,.35]]]));
      tube(bodyMat,.032,scoop.slice(1,5));
      tube(dark,.009,[[X(1.09),.72,-.895],[X(1.06),.44,-.921],[X(1.062),.264,-.74],[X(1.075),.25,.11]]);
      tube(alloy,.012,[[X(1.087),.692,.13],[X(1.098),.703,.267]]);
      box(carbonMat,.225,.089,2.017,X(1.034),.18,-.025);
      box(accentMat,.032,.024,1.937,X(1.145),.199,-.03);
      tube(dark,.024,[[X(.825),.819,-.696],[X(1.094),.936,-.605]]);
      const cap=new THREE.SphereGeometry(1,16,10);
      cap.scale(.155,.059,.101);part(cap,bodyMat,X(1.15),.952,-.61);
      box(glassMat,.222,.064,.021,X(1.15),.959,-.529,0,X(.16));
      // Blade headlamps and chamfered nose
      const nose=surface[0];
      sheet(bodyMat,nose.slice(0,8).map(([x,y,z])=>[[x,y,z],[x,.211,z+.018]]));
      sheet(bodyMat,surface.slice(0,20).map(r=>[r.at(-1),[r.at(-1)[0]*.93,.186,r.at(-1)[2]]]));
      const lens=[[X(.55),.5,-2.463],[X(.83),.55,-2.437],[X(.982),.605,-2.334],[X(1.051),.684,-2.226]];
      tube(dark,.065,lens);
      for(const offset of [0,.047]) tube(led,.013,lens.map(([x,y,z])=>[x+X(.013),y+.024-offset,z-.059]));
      sheet(dark,[[[X(.16),.225,-2.572],[X(.361),.36,-2.558]],
        [[X(.56),.199,-2.559],[X(.62),.39,-2.543]],[[X(.76),.212,-2.515],[X(.724),.389,-2.513]]]);
      tube(carbonMat,.058,[[0,.169,-2.59],[X(.698),.165,-2.571],[X(1.112),.171,-2.36],[X(1.12),.224,-2.16]]);
      tube(accentMat,.012,[[0,.158,-2.65],[X(.713),.159,-2.629],[X(1.136),.171,-2.408]]);
      sheet(carbonMat,[
        [[X(.378),.645,-1.834],[X(.46),.661,-1.834]],
        [[X(.353),.681,-1.615],[X(.519),.695,-1.615]],
        [[X(.319),.727,-1.339],[X(.525),.731,-1.339]]]);
      for(let k=0;k<3;k++)box(dark,.145,.022,.041,X(.433),.69+k*.019,-1.64+k*.099,-.14);
      // Rear mask and twin split light signatures
      sheet(bodyMat,surface.at(-1).slice(0,8).map(([x,y,z])=>[[x,y,z],[x,.241,z]]));
      sheet(dark,[[[0,.74,2.468],[0,.376,2.462]],[[X(.78),.744,2.468],[X(.825),.341,2.466]],
        [[X(1.103),.718,2.41],[X(1.08),.45,2.415]]]);
      const blade=[[X(.14),.698,2.49],[X(.55),.698,2.493],[X(.868),.704,2.493],[X(1.08),.679,2.451],[X(1.155),.635,2.305]];
      tube(tailMat,.019,blade);
      tube(tailMat,.013,[[X(.48),.622,2.49],[X(.793),.621,2.49],[X(1.07),.675,2.46]]);
      for (let k=0;k<6;k++) box(alloy,.014,.13,.018,X(.61+.063*k),.485,2.484,0,0,X(-.39));
      tube(bodyMat,.038,[[X(.45),.35,2.497],[X(.87),.313,2.502],[X(1.103),.416,2.452],[X(1.14),.51,2.346]]);
      tube(carbonMat,.046,[[0,.184,2.5],[X(.797),.19,2.536],[X(1.124),.245,2.459],[X(1.12),.23,2.12]]);
      for(const fx of [.123,.372,.68,.904]) box(dark,.031,.171,.47,X(fx),.227,2.357,-.194);
      box(carbonMat,.054,.31,.111,X(.59),.998,2.134,.45);
      box(carbonMat,.038,.159,.428,X(1.124),1.149,2.173,-.132);
      box(accentMat,.04,.024,.417,X(1.124),1.217,2.185,-.132);
      sheet(carbonMat,[[[0,1.162,1.993],[0,1.14,2.177],[0,1.19,2.37]],
        [[X(.742),1.156,1.985],[X(.742),1.134,2.173],[X(.742),1.184,2.368]],
        [[X(1.12),1.137,1.955],[X(1.12),1.11,2.164],[X(1.12),1.165,2.344]]]);
      tube(carbonMat,.022,[[0,1.19,2.37],[X(.82),1.187,2.368],[X(1.12),1.165,2.344]]);
      tube(neon,.009,[[X(.899),1.194,2.389],[X(1.1),1.175,2.37]]);
    }
    box(dark,1.75,.21,.19,0,.286,2.362);
    box(alloy,.082,.082,.023,0,.64,2.494,0,0,.785);
    for(let j=0;j<6;j++) box(carbonMat,1.052-.052*j,.041,.12,0,1.165-j*.044,.996+j*.135,.285);
    for(const [mat,items] of panels){
      const positions=[], normals=[];
      for(const geo of items){
        const g=geo.index?geo.toNonIndexed():geo;
        for(const v of g.attributes.position.array)positions.push(v);
        for(const v of g.attributes.normal.array)normals.push(v);
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
      if(mat.map)g.setAttribute('uv',new THREE.Float32BufferAttribute(positions.length/3*2,2));
      mat.side=THREE.DoubleSide;
      car.add(new THREE.Mesh(g,mat));
    }
    const tailGlowMat = new THREE.SpriteMaterial({map:assets.redGlowTex,blending:THREE.AdditiveBlending,transparent:true,opacity:.49,depthWrite:false});
    for(const tx of [-.795,.795]){
      const glow=new THREE.Sprite(tailGlowMat);
      glow.scale.set(1.05,.36,1);glow.position.set(tx,.672,2.53);car.add(glow);
    }

    // 7. Twin Central Titanium Jet Exhausts + Dual-Layer Plasma Afterburners
    const nozzleGeo = new THREE.CylinderGeometry(0.112, 0.125, 0.24, 18, 1, true);
    nozzleGeo.rotateX(Math.PI / 2);
    const nozzleMat = new THREE.MeshStandardMaterial({ color: 0x56647a, metalness: 0.95, roughness: 0.18, side: THREE.DoubleSide });
    const coreGeo = new THREE.CircleGeometry(0.096, 16);
    const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(.007, .015, .033) });

    [-0.25, 0.25].forEach((ex) => {
      const noz = new THREE.Mesh(nozzleGeo, nozzleMat);
      noz.position.set(ex, 0.473, 2.50);
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.position.set(ex, 0.473, 2.523);
      car.add(noz, core);
    });

    // Dual-layer volumetric jet flame (outer plasma cone + inner white-hot core + radial bloom sprite)
    const outerFlameGeo = new THREE.ConeGeometry(.148, 1.31, 14, 1, true);
    outerFlameGeo.rotateX(Math.PI / 2);
    outerFlameGeo.translate(0, 0, .655);
    const flameMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.1, 1.8, 2.8),
      transparent: true, opacity: 0.53,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });

    const innerFlameGeo = new THREE.ConeGeometry(.082, .91, 12);
    innerFlameGeo.rotateX(Math.PI / 2);
    innerFlameGeo.translate(0, 0, .455);
    const innerFlameMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(.89, 1.53, 2.04),
      transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false
    });

    const flameL = new THREE.Group();
    flameL.position.set(-0.25, 0.473, 2.62);
    flameL.add(new THREE.Mesh(outerFlameGeo, flameMat), new THREE.Mesh(innerFlameGeo, innerFlameMat));
    const glowSpL = new THREE.Sprite(new THREE.SpriteMaterial({ map: assets.blueGlowTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.9, depthWrite: false }));
    glowSpL.scale.set(1.2, 1.2, 1); glowSpL.position.z = 0.25;
    flameL.add(glowSpL);
    flameL.scale.set(0.01, 0.01, 0.01);
    car.add(flameL);

    const flameR = new THREE.Group();
    flameR.position.set(0.25, 0.473, 2.62);
    flameR.add(new THREE.Mesh(outerFlameGeo, flameMat), new THREE.Mesh(innerFlameGeo, innerFlameMat));
    const glowSpR = new THREE.Sprite(new THREE.SpriteMaterial({ map: assets.blueGlowTex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.9, depthWrite: false }));
    glowSpR.scale.set(1.2, 1.2, 1); glowSpR.position.z = 0.25;
    flameR.add(glowSpR);
    flameR.scale.set(0.01, 0.01, 0.01);
    car.add(flameR);

    // 8. Detailed Concave 10-Spoke Alloy Wheels + Brake Discs & Calipers
    const wheels = [];
    const tireGeo = new THREE.CylinderGeometry(0.424, 0.424, 0.296, 48); tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x040509, roughness: 0.78, metalness: 0.12 });
    const rimRingGeo = new THREE.TorusGeometry(0.307, 0.015, 8, 48); rimRingGeo.rotateY(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x46505b, metalness: 0.83, roughness: 0.24, envMapIntensity: 1.32 });
    const spokeGeo = new THREE.BoxGeometry(0.032, 0.611, 0.032);
    const hubGeo = new THREE.CylinderGeometry(0.067, 0.067, 0.39, 12); hubGeo.rotateZ(Math.PI / 2);
    const discGeo = new THREE.CylinderGeometry(0.265, 0.265, 0.036, 18); discGeo.rotateZ(Math.PI / 2);
    const discMat = new THREE.MeshStandardMaterial({ color: 0x343b48, metalness: 0.9, roughness: 0.28 });
    const caliperMat = new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.3 });

    [[-.995, .424, -1.52], [.995, .424, -1.52], [-1.04, .424, 1.47], [1.04, .424, 1.47]].forEach(([wx, wy, wz]) => {
      const wheelHolder = new THREE.Group();
      wheelHolder.position.set(wx, wy, wz);

      // Stationary brake caliper inside wheel
      const caliper = new THREE.Mesh(new THREE.BoxGeometry(.047,.169,.081), caliperMat);
      caliper.position.set(Math.sign(wx) * .156, 0.04, 0.14);
      wheelHolder.add(caliper);

      const spinGroup = new THREE.Group();
      spinGroup.add(new THREE.Mesh(tireGeo, tireMat));
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.x = Math.sign(wx)*0.16;
      spinGroup.add(disc);
      const axle=new THREE.Mesh(hubGeo,alloy);
      axle.position.x=Math.sign(wx)*.023;
      spinGroup.add(axle);

      const outerLip = new THREE.Mesh(rimRingGeo, alloy);
      outerLip.position.x = Math.sign(wx) * 0.179;
      spinGroup.add(outerLip);

      // 5 twin-spokes (10-spoke star pattern)
      for (let s = 0; s < 5; s++) {
        const sp = new THREE.Mesh(spokeGeo, rimMat);
        sp.position.x = Math.sign(wx) * 0.192;
        sp.rotation.x = (s * Math.PI) / 5;
        spinGroup.add(sp);
      }

      const wheel=bakeParts(spinGroup,new THREE.MeshStandardMaterial({
        vertexColors:true,roughness:.37,metalness:.54,envMapIntensity:.72
      }));
      wheelHolder.add(wheel);
      car.add(wheelHolder);
      wheels.push(wheel);
    });

    // 9. Ground Contact Shadow Plane (grounds the car visually on wet road & garage floor!)
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.96, 7.1),
      new THREE.MeshBasicMaterial({ map: assets.contactShadowTex, transparent: true, opacity: 0.82, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.057;
    shadowPlane.renderOrder=2;
    car.add(shadowPlane);

    let underglow = null;
    if (isPlayer) {
      underglow = new THREE.PointLight(accentColor, 0.6, 4);
      underglow.position.set(0, 0.65, 1.2);
      car.add(underglow);
    }

    return { group: car, wheels, neon, tailMat, caliperMat, shadowPlane, flameL, flameR, flameMat, underglow, bodyMat, accentMat, rimMat };
  }

  // ==========================================================================
  // RAMP MESH
  // ==========================================================================

  function createCurvedHologramRamp(chevronTex, sideGridTex) {
    const group = new THREE.Group();
    const width = 6.2;
    const length = RAMP_LENGTH;
    const height = RAMP_HEIGHT;
    const segs = 14;

    // Curved parabolic ramp surface
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const z = (0.5 - t) * length; // enters at +length/2, launches at -length/2
      const y = Math.pow(t, 1.85) * height;
      pos.push(-width / 2, y, z, width / 2, y, z);
      uvs.push(0, t, 1, t);
      if (i < segs) {
        const b = i * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const surfGeo = new THREE.BufferGeometry();
    surfGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    surfGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    surfGeo.setIndex(idx);
    surfGeo.computeVertexNormals();

    const surfMat = new THREE.MeshBasicMaterial({
      map: chevronTex,
      transparent: true, opacity: 0.94,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    group.add(new THREE.Mesh(surfGeo, surfMat));

    // Translucent cyan wireframe grid side walls (under the curved ramp!)
    const sideMat = new THREE.MeshBasicMaterial({
      map: sideGridTex,
      transparent: true, opacity: 0.72,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    [-width / 2, width / 2].forEach((sx) => {
      const sPos = [], sUvs = [], sIdx = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const z = (0.5 - t) * length;
        const y = Math.pow(t, 1.85) * height;
        sPos.push(sx, 0, z, sx, y, z);
        sUvs.push(t * 2, 0, t * 2, 1);
        if (i < segs) {
          const b = i * 2;
          sIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
      sGeo.setAttribute('uv', new THREE.Float32BufferAttribute(sUvs, 2));
      sGeo.setIndex(sIdx);
      group.add(new THREE.Mesh(sGeo, sideMat));
    });

    // Vertical holographic cyan light beams shooting upward from the launch lip
    const beamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.2, 2.0, 2.6),
      transparent: true, opacity: 0.24,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    [-width / 2, width / 2].forEach((bx) => {
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 11), beamMat);
      beam.position.set(bx, height + 5.2, -length / 2);
      group.add(beam);
    });

    // Wet cyan glow pool on the asphalt beneath the ramp
    const glowPool = new THREE.Mesh(
      new THREE.PlaneGeometry(width + 6, length + 6),
      new THREE.MeshBasicMaterial({
        map: getSharedAssets().blueGlowTex,
        transparent: true, opacity: 0.45,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    glowPool.rotation.x = -Math.PI / 2;
    glowPool.position.y = 0.08;
    group.add(glowPool);

    return group;
  }

  // ==========================================================================
  // COASTAL DISTRICTS
  // ==========================================================================

  // A district is batched into short sections so geometry far down the course
  // doesn't consume draw calls. Every beam is specified by its two end points.
  function buildDistricts(game, world, length, district) {
    const V=(...p)=>new THREE.Vector3(...p);
    const coord=(x,y,z)=>V(getRoadCurveX(z)+x,getRoadHeightY(z)+y,-z);
    const matte=color=>new THREE.MeshLambertMaterial({color});
    const light=(color)=>new THREE.MeshBasicMaterial({color,toneMapped:false});
    const steel=matte(0x141e2a), stone=matte(0x485364), ink=matte(0x050912), pearl=matte(0x919ca6);
    const ice=light(new THREE.Color(.19,1.12,1.6)), amber=light(new THREE.Color(1.65,.37,.042)),
      white=light(new THREE.Color(1.7,1.32,1.04)), scarlet=light(0xff200a);
    const block=new THREE.BoxGeometry(), round=new THREE.CylinderGeometry(.5,.5,1,18);
    const mast=new THREE.CylinderGeometry(.5,.5,1,5,1,true);
    const up=V(0,1,0), temp=new THREE.Object3D();
    const sections=new Map();
    const structural=new THREE.MeshLambertMaterial();
    const illumination=new THREE.MeshBasicMaterial({toneMapped:false});
    if(course==='drive'){
      // Shade the different sides of columns and cast edges under the cornices.
      illumination.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 sunNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n sunNormal=normalize(mat3(instanceMatrix)*normal);');
        shader.fragmentShader='varying vec3 sunNormal;\n'+shader.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
          'outgoingLight *= mix(vec3(.55,.64,.78),vec3(1.03,1.,.97),smoothstep(-.3,.64,dot(sunNormal,vec3(-.66,.72,.35))));\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );');
      };
    }
    const finishGroups=new Map([[steel,structural],[stone,structural],[ink,structural],[pearl,structural],
      [ice,illumination],[amber,illumination],[white,illumination],[scarlet,illumination]]);
    let frondGeo;
    const add=(geo,mat)=>{
      const index=Math.floor(-temp.position.z/150);
      if(!sections.has(index))sections.set(index,new Map());
      const batches=sections.get(index);
      const detail=geo===frondGeo || (Math.min(temp.scale.x,temp.scale.z)<.47 && temp.scale.y<24 && mat!==ice && mat!==amber);
      const shader=finishGroups.get(mat)||mat;
      const id=geo.id+'/'+shader.id+'/'+detail;
      if(!batches.has(id))batches.set(id,{mat:shader,geo,detail,transforms:[],colors:[]});
      temp.updateMatrix();
      batches.get(id).transforms.push(temp.matrix.clone());
      if(shader!==mat)batches.get(id).colors.push(mat.color);
    };
    const solid=(mat,where,w,h,d,turn=0,geo=block)=>{
      temp.position.copy(where);temp.rotation.set(0,turn,0);temp.scale.set(w,h,d); add(geo,mat);
    };
    const beam=(mat,a,b,w,d=w,geo=block)=>{
      temp.position.addVectors(a,b).multiplyScalar(.5);
      temp.scale.set(w,a.distanceTo(b),d);
      temp.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());
      add(geo,mat);
    };
    // Palm Drive: street-level shopping arcades, office blocks and hotels.
    if(course==='drive'){
      const glass=game.dayAtlas, plaza=game.shopAtlas;
      const dune=light(0xd09770), ivory=light(0xd9d6c7), silver=light(0x94a7b5);
      const gray=light(0x4d647f), trim=light(0x172c42), curb=light(0xfaead6);
      const bark=light(0x654432), soil=light(0x2b3a21);
      const foliage=light(0x52821c), shade=light(0x203f18), sunlit=light(0x86a922);
      for(const m of [dune,ivory,silver,gray,trim,curb,bark,soil,foliage,shade,sunlit])finishGroups.set(m,illumination);
      const flat=new THREE.PlaneGeometry();
      // Project UVs at architectural scale. The ground floor uses a separate
      // shop-window strip and the upper floors use four different façades.
      const facade=new THREE.ShaderMaterial({
        uniforms:{glass:{value:glass},plaza:{value:plaza}},
        vertexShader:`
          varying vec3 N,P;
          varying vec2 dimensions;
          varying float style;
          void main(){
            vec4 pos=instanceMatrix*vec4(position,1.);
            P=pos.xyz;
            N=normalize(mat3(instanceMatrix)*normal);
            float sx=length(instanceMatrix[0].xyz),sy=length(instanceMatrix[1].xyz),sz=length(instanceMatrix[2].xyz);
            style=instanceColor.r;
            float width=abs(normal.z)>.5?sx:sz;
            if(style==1.)width=3.14159*sx;
            dimensions=uv*vec2(width,sy);
            gl_Position=projectionMatrix*viewMatrix*pos;
          }`,
        fragmentShader:`
          varying vec3 N,P;
          varying vec2 dimensions;
          varying float style;
          uniform sampler2D glass,plaza;
          void main(){
            vec3 normal=normalize(N);
            vec3 v=normalize(cameraPosition-P);
            float face=max(0.,dot(normal,v));
            float sunlight=smoothstep(-.25,.4,dot(normal,vec3(-.86,.2,.43)));
            vec3 result;
            if(style>3.5){
              vec2 uv=dimensions/vec2(34.,5.95);
              result=texture2D(plaza,vec2(1.-abs(mod(uv.x,2.)-1.),.013+clamp(uv.y,0.,1.)*.467)).rgb;
              result*=vec3(.91,.93,.99)*(.98-.35*smoothstep(5.1,5.95,dimensions.y));
            }else{
              float h=style==0.?36.:style==1.?60.:style==2.?34.:45.;
              vec2 s=dimensions/vec2(style==1.?31.:22.,h);
              vec2 f=1.-abs(mod(s,2.)-1.);
              vec2 uv=vec2((style+.008+.984*f.x)*.25,.012+.976*f.y);
              result=texture2D(glass,uv).rgb;
              float fresnel=pow(1.-face,3.);
              result=mix(result,vec3(.64,.81,.95),fresnel*.28);
              result*=mix(vec3(.69,.78,.94),vec3(1.07,1.03,.99),sunlight);
              result*=.74+.26*smoothstep(6.,26.,P.y);
            }
            if(abs(normal.y)>.8)result=vec3(.42,.53,.66);
            result=pow(result,vec3(1.36));
            float dist=length(cameraPosition-P);
            result=mix(result,vec3(.64,.81,.97),1.-exp(-dist*dist*.0000105));
            gl_FragColor=vec4(result,1.);
          }`
      });
      const styles=Array.from({length:5},(_,k)=>{
        const id={id:'wall'+k,color:new THREE.Color(k,0,0)};
        finishGroups.set(id,facade);
        return id;
      });
      const random=k=>Math.abs(Math.sin(k*31.7+39)*137.37)%1;
      // An irregular, feathered palm canopy. The leaflets share a single mesh.
      const leaves=[];
      for(let j=0;j<17;j++){
        const a=j*2.4,r=2.9+random(j),rise=3.36-j*.22;
        const blade=(t,w,y=0)=>[Math.cos(a)*t*r-Math.sin(a)*w,
          1.84*Math.sin(t*2.37)+rise*t-1.69*t*t+y,Math.sin(a)*t*r+Math.cos(a)*w];
        for(let k=0;k<11;k++){
          const t=k/11, w=.52*Math.sin(.22+t*2.9);
          for(let s of [-1,1]){
            const a=blade(t,0),b=blade(t+.107,0),c=blade(t+.18,w*s,-.32),d=blade(t+.115,w*s,-.23);
            leaves.push(...a,...b,...c,...a,...c,...d);
          }
        }
      }
      frondGeo=new THREE.BufferGeometry();
      frondGeo.setAttribute('position',new THREE.Float32BufferAttribute(leaves,3));frondGeo.computeVertexNormals();
      const leafMat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false,vertexColors:true});
      const greens=[];
      for(let i=0;i<leaves.length/3;i++){
        const m=[foliage,shade,sunlit,shade,foliage][Math.floor(random(Math.floor(i/132))*5)];
        const b=.62+random(Math.floor(i/6))*.49;
        greens.push(m.color.r*b,m.color.g*b,m.color.b*b);
      }
      frondGeo.setAttribute('color',new THREE.Float32BufferAttribute(greens,3));
      for(let z=-42;z<length+80;z+=6)for(const side of [-1,1]){
        const at=(x,y,dz=0)=>coord(side*x,y,z+dz);
        const turn=-Math.atan(getRoadCurveSlope(z));
        const len=Math.hypot(6,getRoadCurveX(z+6)-getRoadCurveX(z));
        const plazaSide=(Math.floor((z+60)/156)%2===0)===(side<0);
        solid(silver,at(27,-.14,3),33,.67,9);
        solid(curb,at(11,.15,3),.34,.32,len+.09,turn);
        if(!plazaSide){
          solid(dune,at(11.56,.44,3),.63,.62,len+.12,turn);
          solid(ivory,at(11.56,.81,3),.78,.14,len+.12,turn);
          for(const y of [1.04,1.29])solid(gray,at(11.56,y,3),.082,.079,len+.1,turn);
          solid(dune,at(11.56,.81),.72,1.5,.73,turn);
          solid(curb,at(11.56,1.58),.8,.12,.82,turn);
        }else if(z%12===0){
          for(let k=0;k<3;k++){
            solid(trim,at(11.99,.68,k*4),.181,.98,.181);
            solid(amber,at(11.99,.99,k*4),.19,.092,.19);
          }
        }
        if((z+(side===1?6:0))%24===0){
          const root=at(14,0), top=at(13.3+random(z)*1.14,7+random(z+22)*4,1);
          beam(bark,root,top,.33,.33,mast);
          solid(leafMat,top,1,1,1,random(z)*6,frondGeo);
          solid(soil,at(14,.21),1.9,.15,1.9);
        }
        if(z%48===0){
          beam(gray,at(12.5,0),at(12.5,8),.12,.12,mast);
          beam(gray,at(12.5,8),at(9.21,8.77),.106);
          solid(trim,at(9.14,8.76),1.35,.16,.36);
          solid(white,at(9.14,8.675),1.24,.035,.31);
        }
      }
      for(let i=-1;i<length/36+3;i++)for(const side of [-1,1]){
        const z=i*36+(side===1?12:0);
        const seed=i*67+side*27;
        const turn=-Math.atan(getRoadCurveSlope(z));
        const gap=random(seed)>.79;
        const type=i===0?(side<0?0:1):Math.floor(random(seed+1)*4);
        const w=20+random(seed+2)*12, d=25+random(seed+3)*9;
        const at=(x,y,dz=0)=>V(getRoadCurveX(z)+side*x-Math.sin(turn)*dz,getRoadHeightY(z)+y,-z-Math.cos(turn)*dz);
        const lengthZ=36/Math.cos(turn);
        const h=gap?10:22+random(seed+11)*56;
        const bx=(side<0?24:29)+w/2+random(seed+6)*10;
        const towerGeo=type===1?round:block;
        const ledge=type===0?ivory:silver;
        solid(styles[type],at(bx,6+h/2),w,h,d,turn,towerGeo);
        solid(ledge,at(bx,h+6.24),w+.76,.57,d+.79,turn,towerGeo);
        solid(gray,at(bx,h+7.6),w*.66,2.16,d*.67,turn,towerGeo);
        if(type===0)for(let k=-3;k<=3;k++){
          solid(ivory,at(bx-w*.51/Math.cos(turn),6+h/2,k*d/7),.43,h,.55,turn);
        }
        if(type===2||type===1)for(let y=9;y<h+5;y+=type===2?3.4:12){
          solid(ledge,at(bx,y),w+.65,.17,d+.69,turn,towerGeo);
        }
        // Ground-floor glazing, cast shadows under the arcade and concrete piers.
        const arcade=(Math.floor((z+60)/156)%2===0)===(side<0);
        if(arcade){
          solid(styles[4],at(24,3.05),8,6,lengthZ+.45,turn);
          solid(gray,at(23,6.17),13,.49,lengthZ+.55,turn);
          solid(ivory,at(23,6.61),13,.41,lengthZ+.55,turn);
          solid(styles[3],at(24,8.02),10,2.55,lengthZ+.25,turn);
          solid(ledge,at(24,9.4),11,.27,lengthZ+.56,turn);
          for(let j=-2;j<=2;j++){
            solid(ledge,at(18,3.12,j*lengthZ/5),.65,5.87,.62,turn);
            solid(trim,at(18,.53,j*lengthZ/5),.78,.81,.78,turn);
          }
        }else{
          solid(styles[type===2?2:1],at(bx,3.15),w,6.4,d,turn,towerGeo);
          solid(gray,at(bx,6.36),w+.52,.59,d+.5,turn,towerGeo);
          solid(soil,at(22,.31),5,.46,lengthZ+.9,turn);
          for(let j=-2;j<=2;j++){
            solid(shade,at(22,1.06,j*lengthZ/5),4,1.5+random(seed+j),lengthZ*.22,turn);
            solid(foliage,at(22,1.79,j*lengthZ/5),4.03,.26,lengthZ*.223,turn);
          }
          if(!gap){
            solid(styles[0],at(bx+24,13),20,26,31,turn+.13);
          }
        }
        const farW=27+random(seed+56)*18,farH=35+random(seed+63)*92;
        solid(styles[(type+1)%4],at(85+random(seed)*38,farH/2),farW,farH,28,turn+.25);
      }
      // Cantilevered advertising panels mark the retail blocks.
      for(let k=0;k<2;k++){
        const c=document.createElement('canvas');c.width=768;c.height=216;
        const g=c.getContext('2d');
        const tint=g.createLinearGradient(0,20,768,135);
        tint.addColorStop(0,k?'#052847':'#fa4929');tint.addColorStop(1,k?'#17b0bb':'#41133e');
        g.fillStyle=tint;g.fillRect(0,0,768,216);
        g.fillStyle='#ffffff20';
        for(let j=0;j<8;j++){g.beginPath();g.arc(630,99,35+j*21,0,Math.PI*2);g.strokeStyle='#ffffff65';g.lineWidth=6;g.stroke();}
        g.font='italic 900 94px Arial';g.fillStyle='white';g.fillText(k?'V E L A':'A P E X',43,123);
        g.font='bold 25px Arial';g.fillText(k?'R A C I N G   D I V I S I O N':'O R B I T A L   S E R I E S',49,169);
        const mat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),toneMapped:false});
        for(let z=58+k*156;z<length;z+=312){
          const s=k?1:-1;
          const sign=coord(s*19,11.53,z), yaw=-s*.62-Math.atan(getRoadCurveSlope(z));
          solid(mat,sign,12.6,3.54,1,yaw,flat);
          for(const x of [-4,4])solid(gray,V(sign.x+x*Math.cos(yaw),sign.y-3.25,sign.z-x*Math.sin(yaw)-.18),.23,3.42,.26);
        }
      }
      // Arrow boards on the outer edge of each bend.
      const arrow=dir=>{
        const c=document.createElement('canvas');c.width=128;c.height=128;
        const g=c.getContext('2d');
        g.fillStyle='#0a1c31';g.fillRect(0,0,128,128);
        if(dir<0){g.translate(128,0);g.scale(-1,1);}
        g.beginPath();g.moveTo(32,4);g.lineTo(71,4);g.lineTo(112,64);g.lineTo(71,124);g.lineTo(32,124);g.lineTo(72,64);
        g.fillStyle='#05edff';g.fill();
        const map=new THREE.CanvasTexture(c);return new THREE.MeshBasicMaterial({map,toneMapped:false});
      };
      const arrows=[arrow(-1),arrow(1)];
      for(let z=42;z<length;z+=6){
        const bend=getRoadCurveSlope(z+27)-getRoadCurveSlope(z-27);
        const side=-Math.sign(bend);
        if(Math.abs(bend)<.179)continue;
        solid(arrows[side<0?1:0],coord(12.36*side,2.74,z),2.39,2.66,1,-side*.79-Math.atan(getRoadCurveSlope(z)),flat);
        solid(trim,coord(12.36*side,1,z),.13,1.73,.13);
      }
      const banner=document.createElement('canvas');banner.width=1024;banner.height=128;
      const g=banner.getContext('2d');g.fillStyle='#111b2b';g.fillRect(0,0,1024,128);
      g.font='italic 900 94px Arial';g.fillStyle='#ffffff';g.textAlign='center';g.fillText('F I N I S H',512,96);
      solid(new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(banner)}),coord(0,12,length),26,3.25,1,0,flat);
      for(const side of [-1,1]) solid(trim,coord(side*12.5,5.5,length),.81,12,.81);
    }else{
    // Segmented concrete barriers, steel caps, alternating amber marker lamps.
    for(let z=-36;z<length;z+=6)for(const side of [-1,1]){
      const at=(x,y,dz)=>coord(x*side,y,z+dz);
      beam(steel,at(11.17,.36,0),at(11.17,.36,6.03),.48,.48,mast);
      beam(stone,at(11.27,1.06,0),at(11.27,1.06,6.03),.23,.23,mast);
      beam(ice,at(11.08,.88,.09),at(11.08,.88,5.94),.053,.053,mast);
      solid(ink,at(11.26,.63,0),.41,1.22,.19);
      solid(amber,at(11.01,.78,0),.077,.32,.12);
      if(z%24===0){
        beam(ink,at(11.98,-1,0),at(12.9,7.4,0),.19);
        beam(steel,at(12.9,7.4,0),at(9.28,8.85,0),.22);
        beam(white,at(11,8.03,0),at(9.22,8.75,0),.121);
      }
    }
    // Two cantilevered bridge pylons with a fan of stay cables. The cables
    // interpolate along the curve so they never cut across the racing line.
    for(let base=-district;base<length;base+=1000){
      for(const z of [base+85,base+252]){
        if(z<0)continue;
        for(const side of [-1,1]){
          const at=(x,y,dz=0)=>coord(side*x,y,z+dz);
          const foot=at(15,-21), joint=at(15,14), crown=at(4.5,50);
          beam(stone,foot,joint,3.2,4);
          beam(pearl,joint,crown,2.18,3.35);
          beam(ink,at(14,14,1.72),at(3.6,49.5,1.72),.66,.84);
          beam(amber,at(13.95,14,2.17),at(3.54,49.5,2.17),.15);
          beam(ice,at(13.36,1,2.02),at(13.36,13,2.02),.2);
          solid(scarlet,at(4.5,50.7),.69,.72,.69);
          for(const dir of [-1,1])for(let k=0;k<11;k++){
            const h=20+k*2.74, x=15-(h-14)*10.5/36, end=dir*(12+k*6);
            let prev=at(x,h);
            for(let j=1;j<=3;j++){
              const t=j/3;
              const next=at(x+(12.9-x)*t,h+(1-h)*t,end*t);
              beam(k%4===0?white:stone,prev,next,.113,.113,mast);
              prev=next;
            }
          }
        }
        beam(stone,coord(-6.5,44,z),coord(6.5,44,z),1.4,2);
      }
      // Slotted expressway roof, bevelled steel ribs and inset lighting.
      for(let z=base+384;z<base+575;z+=8){
        if(z<0)continue;
        const turn=-Math.atan(getRoadCurveSlope(z));
        const span=Math.hypot(8,8*getRoadCurveSlope(z));
        const half=11.8*Math.cos(turn);
        solid(ink,coord(0,19.5,z),2*half+3,1.4,span+1.45,turn);
        for(const sign of [-1,1]){
          const at=(x,y)=>coord(sign*x,y,z);
          beam(steel,at(11.94,0),at(11.94,14),.84,1.48);
          beam(steel,at(11.94,14),at(7,19),1.1,1.34);
          beam(ice,at(11.39,13.7),at(6.7,18.39),.163);
          beam(z%24===0?amber:white,at(11.44,2),at(11.44,12.98),.123);
          beam(white,at(5,18.53),coord(sign*5,18.53,z+8),.27);
          if(sign===-1)solid(steel,at(13.9,8),.6,19,span+2,turn);
        }
      }
    }

    const facades=Array.from({length:5},(_,style)=>facadeMaterial(game,style));
    const rand=k=>{const n=Math.sin(k*134.268+38.43)*12658.19;return n-Math.floor(n)};
    for(let i=-3;i<length/38+5;i++){
      const z=i*38, phase=(z+district+1000)%1000;
      for(let layer=0;layer<4;layer++){
        const right=layer>=2;
        if(phase<338&&layer!==1&&layer!==3)continue;
        if(phase<338&&right)continue;
        if(phase<338&&i%4!==1)continue;
        if(layer===2&&phase<600)continue;
        if(layer===3&&phase<340&&i%3)continue;
        if(course==='sunset'&&layer===2)continue;
        const seed=i*17+layer*219+district;
        const dir=right?1:-1;
        const offset=[48,106,57,161][layer]+rand(seed)*[10,45,24,59][layer];
        const x=getRoadCurveX(z)+dir*offset;
        const H=(42+rand(seed+5)*97)*(phase<338?.62:1)*(course==='marina'?1.34:1);
        const W=16+rand(seed+2)*14, D=17+rand(seed+3)*12;
        const type=(Math.floor(rand(seed+1)*5)+i+layer+5)%5;
        const material=facades[type], neon=[ice,amber,ice,white,amber][type];
        const yaw=rand(seed+8)*.75-.38;
        const pos=(dx,y,dz)=>V(x+dx*Math.cos(yaw)+dz*Math.sin(yaw),y-11,-z+dz*Math.cos(yaw)-dx*Math.sin(yaw));
        const tower=(mat,dx,y,dz,w,h,d,geo)=>solid(mat,pos(dx,y,dz),w,h,d,yaw,geo);
        // Podium, core and spire. Vary the silhouette between tiers, oval
        // curtain wall towers, paired slabs and external structural braces.
        const shape=type===2?round:block;
        if(type===3){
          // Stepped roofline, lift core and a pair of antennae.
          tower(ink,0,H+12,0,W*.58,7,D*.69);
          for(const k of [-1,1]){
            tower(steel,k*W*.17,H+18,0,.46,13,.46);
            tower(scarlet,k*W*.17,H+24.6,0,.68,.51,.68);
          }
        }
        if(type===1 && layer%2===0){
          for(let y=18;y<H;y+=3.45){
            tower(steel,0,y,0,W+.91,.23,D+.91);
          }
        }
        tower(ink,0,2,0,W+7,4,D+6);
        tower(material,0,10,0,W+4,12,D+3);
        for(let y=4;y<=16;y+=4){
          tower(steel,0,y,0,W+5,.59,D+4);
          tower(y===16?neon:ink,0,y+.29,0,W+5.1,.12,D+4.1);
        }
        for(let j=-2;j<=2;j++){
          tower(steel,-dir*(W*.5+2.32),10,j*D*.225,.79,12,.69);
          tower(steel,j*W*.225,10,D*.5+1.81,.58,12,.71);
        }

        tower(material,0,H*.5,0,W,H,D,shape);
        tower(neon,0,H-.8,0,W+.41,.32,D+.41,shape);
        tower(steel,0,H+.49,0,W+.16,.98,D+.16,shape);
        if(type===0||type===3){
          tower(material,0,H+7,0,W*.68,14,D*.75);
          tower(neon,0,H+14,0,W*.69,.42,D*.76);
          tower(ink,0,H+20,0,.38,13,.38);
          tower(scarlet,0,H+26.6,0,.7,.68,.7);
        }
        if(type===1){
          tower(material,-dir*W*.51,H*.36,0,W*.36,H*.72,D*.68);
          tower(neon,-dir*W*.51,H*.72,0,W*.37,.44,D*.69);
        }
        if(layer%2===1)continue;
        for(let j=17;j<H-2;j+=type===2?5.6:14.8){
          tower(ink,0,j,0,W+.52,.81,D+.5,shape);
          if(type===2) tower(ice,0,j-.41,0,W+.65,.094,D+.63,shape);
          if(type===4&&j+14.8<H){
            const a=pos(-dir*(W/2+.48),j,-D*.49),b=pos(-dir*(W/2+.48),j+14.8,D*.49);
            beam(stone,a,b,.55);beam(stone,pos(-dir*(W/2+.48),j,D*.49),pos(-dir*(W/2+.48),j+14.8,-D*.49),.55);
          }
        }
        if(type!==2)for(const corner of [-1,1]){
          tower(steel,-dir*W*.5,H/2,D*.49*corner,1.36,H,1.38);
          tower(neon,-dir*(W*.5+.72),H/2,D*.49*corner,.17,H,.38);
        }
      }
    }
    // Quays and a raised monorail concourse connect the towers.
    const pavement=light(0x101623);
    const fronds=frondGeo=new THREE.BufferGeometry(), leaves=[];
    const leafMat=matte(0x183b34);
    leafMat.side=THREE.DoubleSide;
    for(let i=0;i<13;i++){
      const a=i*2.399,r=2.56+Math.sin(i),rise=2.95-i*.266;
      const point=(t,w)=>{
        const x=t*r;
        return [Math.cos(a)*x+Math.sin(a)*w,Math.sin(t*2.06)*1.19+rise*t-1.28*t*t,Math.sin(a)*x-Math.cos(a)*w];
      };
      for(let j=0;j<7;j++){
        const t=j/7,w=.34*Math.sin(Math.PI*t);
        for(const s of [1,-1]){
          const f=point(t,s*w);f[1]-=.21;
          leaves.push(...point(t,0),...point(t+.157,0),...f,...f,...point(t+.157,0),...point(t+.118,s*w*.63));
        }
      }
    }
    fronds.setAttribute('position',new THREE.Float32BufferAttribute(leaves,3));fronds.computeVertexNormals();
    for(let z=-36;z<length;z+=12){
      const phase=(z+district+1000)%1000;
      for(const side of [-1,1]){
        if(phase<339 || (side>0&&(phase<600||course==='sunset')))continue;
        const at=(x,y,dz=0)=>coord(x*side,y,z+dz);
        solid(ink,at(42,-8),47,14,14);
        solid(pavement,at(42,-.89),47,.68,14);
        solid(ink,at(23,-.36),4,.59,13);
        beam(ice,at(21,-.09),at(21,-.09,12),.087);
        solid(steel,at(26,2.05),.21,5.1,.21);
        solid(white,at(26,4.67),.41,.64,.41);
        solid(ink,at(26,5),.69,.14,.69);
        beam(stone,at(19,-.28),at(19,-.28,12),.68);
        beam(amber,at(18.57,-.25),at(18.57,-.25,12),.08);
        const top=at(21+rand(z)*1.25,6+rand(z+1)*4,1);
        beam(ink,at(21,-1),top,.31,.31,mast);
        solid(leafMat,top,1,1,1,rand(z)*6,fronds);
      }
    }
    for(let z=755-district;z<length;z+=1000){
      for(const offset of [0,105]){
        const at=(x,y,dz=0)=>V(getRoadCurveX(z+offset)+x,getRoadHeightY(z+offset)+y,-z-offset+dz);
        solid(ink,at(0,29),88,7,9);
        for(const dy of [27,30.5])solid(amber,at(0,dy,4.6),87,.15,.2);
        solid(steel,at(0,25.5),89,1,10);
        solid(ink,at(0,32.5),89,1,10);
        solid(ice,at(0,25.5,5.1),89,.19,.2);
        for(let i=-42;i<42;i+=6){
          beam(steel,at(i,25.8,4.7),at(i+3,32,4.7),.36);
          beam(steel,at(i+3,32,4.7),at(i+6,25.8,4.7),.36);
        }
        for(const side of [-1,1]){
          solid(steel,at(23*side,10),2.8,32,4.6);
          solid(white,at(22*side,11,2.32),.21,24,.19);
        }
      }
    }
    // Signs use an atlas-like canvas so the same artwork can be instanced.
    function signFace(text,finish=false){
      const c=document.createElement('canvas');c.width=1024;c.height=192;
      const g=c.getContext('2d');
      g.fillStyle='#07111e';g.fillRect(0,0,1024,192);
      g.fillStyle=finish?'#ff5415':'#10ccfa';g.fillRect(0,180,1024,12);
      for(let i=0;i<2;i++)for(let j=0;j<3;j++){
        const x=i?954-j*58:70+j*58;
        g.strokeStyle=j===1?'#fff':'#ff6319';g.lineWidth=19;
        g.beginPath();g.moveTo(x,37);g.lineTo(x+(i?-36:36),89);g.lineTo(x,141);g.stroke();
      }
      g.fillStyle='white';g.font='italic 900 96px Arial';g.textAlign='center';g.fillText(text,512,126,540);
      const map=new THREE.CanvasTexture(c);map.anisotropy=4;
      return new THREE.MeshBasicMaterial({map,toneMapped:false});
    }
    const panel=new THREE.PlaneGeometry(), sponsor=signFace('V E L A   R'), marque=signFace('A P E X');
    for(let z=50;z<length;z+=148){
      const side=z%296===50?-1:1;
      const sign=coord(17.7*side,4.56,z);
      solid(ink,coord(17.7*side,2,z),.46,5,.47);
      solid(z%296===50?sponsor:marque,sign,11.45,2.18,1,-side*.62,panel);
    }
    const finish=signFace('F I N I S H',true);
    solid(finish,coord(0,16,length),25,4.7,1,0,panel);
    for(const s of [-1,1])solid(steel,coord(s*12,7,length),.92,17,.94);

    }
    game.sections=[];
    for(const [index,batches] of sections){
      const group=new THREE.Group();
      for(const {geo,mat,detail,transforms,colors} of batches.values()){
        const batch=new THREE.InstancedMesh(geo,mat,transforms.length);
        transforms.forEach((m,i)=>batch.setMatrixAt(i,m));
        colors.forEach((color,i)=>batch.setColorAt(i,color));
        batch.frustumCulled=false;
        batch.userData.detail=detail;
        group.add(batch);
      }
      world.add(group);
      game.sections.push({group,z:index*150});
    }
  }

  class ApexNitroGame {
    constructor() {
      this.container = document.getElementById('game-container');
      this.sound = new SoundEngine();

      this.state = 'GARAGE';
      this.selectedLivery = 'cyan';
      this.selectedTrack = 'drive';
      this.raceLength = TRACKS.drive.length;
      this.autoAccel = false;
      this.cameraMode = 0;

      this.keys = {};
      this.touch={};
      this.hasTouch=navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches;
      document.body.classList.toggle('touch-device',this.hasTouch);
      this.ramps = []; this.pickups = []; this.rivals = []; this.particles = [];
      this.garageGroup = null;
      this.garageMirrorCar = null;

      this.player = {
        z: 0, x: 0, y: 0, vy: 0, speed: 0, steerVel: 0, yaw: 0, pitch: 0, roll: 0,
        nitro: 42, isNitro: false, isShockwave: false, shockwaveTimer: 0,
        isDrifting: false, driftDir: 0, airborne: false, airTimeCurrent: 0,
        totalAirTime: 0, jumpCount: 0, knockdowns: 0, topSpeedKmh: 0, raceTime: 0, rank: 6
      };

      this.nitroSegFills = Array.from(document.querySelectorAll('#nitro-segments .n-seg-fill'));
      this.rpmArcEl = document.getElementById('rpm-arc');
      this.radar=document.getElementById('radar').getContext('2d');

      this.initThree();
      this.buildWorld();
      this.buildGarageShowroom();
      this.buildPlayer();
      this.buildRivals();
      this.buildRainAndSpray();
      this.bindUI();
      this.applyPlayerLivery('cyan');
      this.applyTrack('drive');
      this.resetRace();

      this.clock = new THREE.Clock();
      this.animate();
    }

    initThree() {
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x070e20);
      this.scene.fog = new THREE.FogExp2(0x0f1930, 0.0028);

      this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 900);
      this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.autoScale=1;this.frameWindow=[];this.cooldown=1;
      this.quality=document.getElementById('quality');
      try{this.quality.value=localStorage.getItem('apex.render')||'auto';}catch{}
      if(!this.quality.value)this.quality.value='auto';
      this.setResolution();
      this.quality.onchange=()=>{
        this.autoScale=1;this.cooldown=1;this.frameWindow.length=0;
        this.setResolution();
        try{localStorage.setItem('apex.render',this.quality.value);}catch{}
      };
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.68;
      this.renderer.outputEncoding = THREE.LinearEncoding;
      this.container.appendChild(this.renderer.domElement);

      // Procedural HDR Studio + Neon Environment Map (the secret to photorealistic paint & glass!)
      this.scene.environment = createNeonStudioEnvMap(this.renderer);

      // Atmospheric Twilight Sky Dome
      this.skyDome = createSkyDome();
      const loader=new THREE.TextureLoader();
      this.facadeAtlas=loader.load(window.facades);
      this.facadeAtlas.anisotropy=Math.min(4,this.renderer.capabilities.getMaxAnisotropy());
      this.sunsetMap=this.skyDome.mat.uniforms.panorama.value;
      this.cityMap=loader.load(window.harbor);
      this.dayAtlas=loader.load(window.daylight);
      this.shopAtlas=loader.load(window.shops);
      this.dayAtlas.anisotropy=this.shopAtlas.anisotropy=4;
      this.scene.add(this.skyDome.mesh);

      // Cinematic 3-point Twilight + Neon Lighting
      this.scene.add(new THREE.HemisphereLight(0x7aa8ff, 0x1a142c, 1.15));
      const keyLight = new THREE.DirectionalLight(0xd8ecff, 1.85);
      keyLight.position.set(40, 75, 35);
      this.scene.add(keyLight);
      this.sun=keyLight;

      const magentaRim = new THREE.DirectionalLight(0xff8450, 1.72);
      magentaRim.position.set(-55, 22, -35);
      this.scene.add(magentaRim);
      this.rim=magentaRim;

      const cyanRim = new THREE.DirectionalLight(0x89caff, 1.14);
      cyanRim.position.set(50, 18, -45);
      this.scene.add(cyanRim);
      this.roofLight=new THREE.PointLight(0x8bdaff,0,11,2);
      this.scene.add(this.roofLight);

      // Post-Processing UnrealBloomPass (with automatic fallback if offline)
      this.composer = null;
      if (THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass) {
        this.composer = new THREE.EffectComposer(this.renderer);
        this.composer.addPass(new THREE.RenderPass(this.scene, this.camera));
        this.bloomPass = new THREE.UnrealBloomPass(
          new THREE.Vector2(window.innerWidth, window.innerHeight),
          0.34, // strength
          0.35, // radius
          0.82  // threshold
        );
        this.composer.addPass(this.bloomPass);
        this.fxaa = new THREE.ShaderPass(THREE.FXAAShader);
        this.composer.addPass(this.fxaa);
        this.updateAA();
        // Grade once after bloom, retaining dark paint and highlights.
        this.grade=new THREE.ShaderPass({
          uniforms: { tDiffuse: { value: null }, thrust:{value:0} },
          vertexShader: 'varying vec2 uv0; void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: `
            uniform sampler2D tDiffuse;
            uniform float thrust;
            varying vec2 uv0;
            void main(){
              vec3 rgb=texture2D(tDiffuse,uv0).rgb;
              vec2 p=uv0-.5;
              float edge=smoothstep(.17,.55,length(p*vec2(1.32,.91)));
              if(thrust>.24 && edge>.02){
                vec2 stepUV=p*edge*thrust*.016;
                vec3 sum=rgb;
                for(int i=1;i<=5;i++)sum+=texture2D(tDiffuse,uv0-stepUV*float(i)).rgb;
                rgb=mix(rgb,sum/6.,edge*.89);
              }
              rgb *= 1.03-.72*dot(p,p);
              gl_FragColor=vec4(pow(max(rgb-.009,vec3(0.)),vec3(.75)),1.);
            }`
        });
        this.composer.addPass(this.grade);
      }

      window.addEventListener('resize', () => {
        const w = window.innerWidth, h = window.innerHeight;
        this.lastState=null;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.setResolution();
      });
    }

    setResolution(){
      const preset=this.quality.value;
      const adaptive=preset==='auto';
      const scale={auto:this.autoScale,fast:.70,native:1,high:1.33,ultra:2}[preset];
      this.economy=adaptive||preset==='fast'||preset==='native';
      this.viewDistance=preset==='fast'||(adaptive&&scale<.85)?228:this.economy?310:490;
      const limit=this.renderer.capabilities.maxTextureSize;
      const adaptivePixels=this.hasTouch?1120000:2304000;
      const maxPixels=this.hasTouch?4000000:16777216;
      const dpr=Math.min((adaptive||preset==='fast'?Math.min(window.devicePixelRatio,Math.sqrt(adaptivePixels/(innerWidth*innerHeight))):window.devicePixelRatio)*scale,limit/innerWidth,limit/innerHeight,Math.sqrt(maxPixels/(innerWidth*innerHeight)));
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(innerWidth,innerHeight);
      if(this.composer){
        this.composer.setPixelRatio(dpr);
        this.composer.setSize(innerWidth,innerHeight);
        this.updateAA();
      }
      const canvas=this.renderer.domElement;
      document.getElementById('render-size').textContent=canvas.width+' × '+canvas.height;
    }

    updateAA() {
      if (!this.fxaa) return;
      const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
      this.bloomPass.enabled=!this.economy;
      this.fxaa.enabled=!this.economy&&this.renderer.getPixelRatio()<1.25;
      this.fxaa.uniforms.resolution.value.set(1 / size.x, 1 / size.y);
    }

    buildGarageShowroom() {
      // Garage viewport and lights
      this.garageGroup = new THREE.Group();
      this.garageFrame=new THREE.Group();
      this.garageGroup.add(this.garageFrame);
      const baseY = getRoadHeightY(0);
      this.garageGroup.position.set(getRoadCurveX(0), baseY, 0);

      // Glossy tiled dark-slate floor with subtle transparency to show car reflection beneath!
      const tileTex = createGarageTileTexture();
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 30),
        new THREE.MeshPhysicalMaterial({
          color: 0x141b28,
          map: tileTex,
          metalness: 0.82,
          roughness: 0.14,
          clearcoat: 1.0,
          clearcoatRoughness: 0.08,
          transparent: true,
          opacity: 0.76,
          envMapIntensity: 1.9
        })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.015;
      this.garageGroup.add(floor);

      // Dark backing under transparent glossy floor for crisp mirror depth
      const subFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(30, 30),
        new THREE.MeshBasicMaterial({ color: 0x05080f })
      );
      subFloor.rotation.x = -Math.PI / 2;
      subFloor.position.y = -2.2;
      this.garageGroup.add(subFloor);

      // Floor-to-ceiling dark steel architectural mullions overlooking the twilight city & neon arches
      const mullionMat = new THREE.MeshStandardMaterial({ color: 0x101622, metalness: 0.85, roughness: 0.25 });
      for (let x = -13; x <= 13; x += 3.8) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 8.2, 0.24), mullionMat);
        post.position.set(x, 4.1, -10.2);
        this.garageGroup.add(post);
      }
      const beamTop = new THREE.Mesh(new THREE.BoxGeometry(28, 0.42, 0.36), mullionMat);
      beamTop.position.set(0, 8.0, -10.2);
      const beamMid = new THREE.Mesh(new THREE.BoxGeometry(28, 0.12, 0.22), mullionMat);
      beamMid.position.set(0, 3.6, -10.2);
      this.garageGroup.add(beamTop, beamMid);

      // Overhead glowing HDR white LED ceiling light strips (Blooms!)
      const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.6, 3.0) });
      const ledCyanMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 2.0, 2.6) });
      [-3.4, 2.4].forEach((lx) => {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 8.5), ledMat);
        strip.position.set(lx, 6.2, -1.2);
        this.garageFrame.add(strip);
      });
      // Subtle floor accent LED runner along window base
      const floorLed = new THREE.Mesh(new THREE.BoxGeometry(24, 0.05, 0.08), ledCyanMat);
      floorLed.position.set(0, 0.08, -9.8);
      this.garageGroup.add(floorLed);
      for (const radius of [3.62,3.7,4.5]) {
        const rim = new THREE.Mesh(new THREE.RingGeometry(radius,radius+.022,144),
          new THREE.MeshBasicMaterial({color:radius===3.62 ? 0x29ceff : 0x284368}));
        rim.rotation.x=-Math.PI/2;
        rim.position.y=.048;
        this.garageGroup.add(rim);
      }
      for(let x=-12;x<=12;x+=4){
        const pillar=new THREE.Mesh(new THREE.BoxGeometry(.22,9,.28),mullionMat);
        pillar.position.set(x,4.5,10);
        const inset=new THREE.Mesh(new THREE.BoxGeometry(.035,9,.03),ledCyanMat);
        inset.position.set(x-.07,4.5,9.85);
        this.garageFrame.add(pillar,inset);
      }

      // Dedicated Automotive Showroom Studio Lights
      const keyStudio = new THREE.PointLight(0xffebe1, 1.8, 22);
      keyStudio.position.set(-4.5, 4.6, -4.5);
      const cyanStudio = new THREE.PointLight(0xffdaaa, 1.2, 18);
      cyanStudio.position.set(5.2, 2.2, 2.5);
      const warmRim = new THREE.PointLight(0xff9a54, 1.1, 16);
      warmRim.position.set(-5.0, 2.0, 4.5);
      this.garageGroup.add(keyStudio, cyanStudio, warmRim);

      this.scene.add(this.garageGroup);
    }

    buildWorld() {
      if(this.world){
        this.scene.remove(this.world);
        const resources=new Set();
        this.world.traverse(m=>{
          if(m.isInstancedMesh)resources.add(m);
          if(m.geometry)resources.add(m.geometry);
          if(m.material)resources.add(m.material);
          if(m.material?.map&&m.material.map!==getSharedAssets().blueGlowTex)resources.add(m.material.map);
        });
        resources.add(this.wetRoadMat.uniforms.surface.value);
        resources.forEach(r=>r.dispose?.());
      }
      this.ramps.length=0;
      this.pickups.length=0;
      this.skyDome.mat.uniforms.panorama.value=course==='drive'?this.shopAtlas:course==='sunset'?this.sunsetMap:this.cityMap;
      const world=this.world=new THREE.Group();
      this.scene.add(world);
      const MAX_TRACK=TRACKS[course].length+330;
      const district=this.district={drive:900,sunset:235,neonbay:0,marina:615}[course];
      this.rampTex = createRampChevronTexture();
      const sideGridTex = createRampSideGridTexture();

      // 1. Custom GLSL Mirror-Wet Rain-Slicked Highway
      const segStep = 3;
      const numSegs = Math.ceil(MAX_TRACK / segStep) + 12;
      const roadPositions = [], roadUVs = [], roadIndices = [];
      const railPositionsL = [], railPositionsR = [], railIndices = [];

      for (let i = 0; i <= numSegs; i++) {
        const z = (i - 12) * segStep;
        const cx = getRoadCurveX(z);
        const cy = getRoadHeightY(z);
        const wz = -z;

        roadPositions.push(cx - HALF_ROAD, cy, wz, cx + HALF_ROAD, cy, wz);
        roadUVs.push(0, z / MAX_TRACK, 1, z / MAX_TRACK);
        railPositionsL.push(cx - HALF_ROAD - 0.23, cy, wz, cx - HALF_ROAD - 0.23, cy + .85, wz);
        railPositionsR.push(cx + HALF_ROAD + 0.23, cy, wz, cx + HALF_ROAD + 0.23, cy + .85, wz);

        if (i < numSegs) {
          const idx = i * 2;
          roadIndices.push(idx, idx + 1, idx + 2, idx + 1, idx + 3, idx + 2);
          railIndices.push(idx, idx + 2, idx + 1, idx + 1, idx + 2, idx + 3);
        }
      }

      const roadGeo = new THREE.BufferGeometry();
      roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPositions, 3));
      roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUVs, 2));
      roadGeo.setIndex(roadIndices); roadGeo.computeVertexNormals();
      this.wetRoadMat = createWetHighwayMaterial(this.skyDome.mat.uniforms.panorama.value,district,TRACKS[course].length);
      this.highway = new THREE.Mesh(roadGeo, this.wetRoadMat);
      world.add(this.highway);

      // Concrete Highway Guardrails + Top Metallic Bar
      const railMat = new THREE.MeshLambertMaterial({color:0x26334a,side:THREE.DoubleSide});
      const railGeoL = new THREE.BufferGeometry();
      railGeoL.setAttribute('position', new THREE.Float32BufferAttribute(railPositionsL, 3));
      railGeoL.setIndex(railIndices); railGeoL.computeVertexNormals();
      this.roadSections=[roadGeo,railGeoL];
      if(course!=='drive')world.add(new THREE.Mesh(railGeoL, railMat));

      const railGeoR = new THREE.BufferGeometry();
      railGeoR.setAttribute('position', new THREE.Float32BufferAttribute(railPositionsR, 3));
      railGeoR.setIndex(railIndices); railGeoR.computeVertexNormals();
      this.roadSections.push(railGeoR);
      if(course!=='drive')world.add(new THREE.Mesh(railGeoR, railMat));

      // 2. Animated Shimmering Twilight Bay Ocean
      const waterGeo = new THREE.PlaneGeometry(1800, MAX_TRACK + 900);
      waterGeo.rotateX(-Math.PI / 2);
      this.waterMat = createBayWaterMaterial(this.wetRoadMat);
      const water = new THREE.Mesh(waterGeo, this.waterMat);
      water.position.set(160, -10.5, -MAX_TRACK / 2);
      water.renderOrder=40;
      world.add(water);water.visible=course!=='drive';

      buildDistricts(this, world, TRACKS[course].length, district);

      // 8. Curved 3D Parabolic Holographic Stunt Ramps
      [218, 711, 1170, 1630, 2040, 2610, 3090, 3570, 3930, 4580, 5090, 5600].forEach((rz, idx) => {
        if(rz+180>TRACKS[course].length)return;
        const laneOffset = idx % 3 === 0 ? 0 : idx % 3 === 1 ? -4.8 : 4.8;
        const rampObj = createCurvedHologramRamp(this.rampTex, sideGridTex);
        rampObj.position.set(getRoadCurveX(rz) + laneOffset, getRoadHeightY(rz) + 0.04, -rz);
        // Conform the ramp and its sides to the local curve and elevation.
        for(const child of rampObj.children){
          const pos=child.geometry.attributes.position;
          for(let j=0;j<pos.count;j++){
            const z=rz-child.position.z-pos.getZ(j);
            pos.setX(j,pos.getX(j)+getRoadCurveX(z)-getRoadCurveX(rz));
            pos.setY(j,pos.getY(j)+getRoadHeightY(z)-getRoadHeightY(rz));
          }
        }
        world.add(rampObj);
        this.ramps.push({ z: rz, laneX: laneOffset, halfWidth: 3.3, length: RAMP_LENGTH, triggered: false });
      });

      // 9. HDR Glowing Nitro Pickups
      const pickupGeo = new THREE.OctahedronGeometry(0.95, 0);
      const cyanPickupMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 2.4, 3.0) });
      const goldPickupMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.0, 0.2) });
      for (let z = 190; z < MAX_TRACK - 200; z += 185) {
        const laneOffset = ((z * 13) % 14) - 7;
        const isGold = (z-190) % 370 === 0;
        const mesh = new THREE.Mesh(pickupGeo, isGold ? goldPickupMat : cyanPickupMat);
        mesh.position.set(getRoadCurveX(z) + laneOffset, getRoadHeightY(z) + 1.35, -z);
        world.add(mesh);
        this.pickups.push({ mesh, z, laneX: laneOffset, value: isGold ? 40 : 22, collected: false });
      }

    }

    buildPlayer() {
      const liv = LIVERIES[this.selectedLivery];
      this.playerMesh = createHypercar(liv.body, liv.accent, true);
      // A moving clearcoat reflection follows the camera, road and body normals.
      const driveReflection=this.driveReflection={value:1};
      const progress=this.progress={value:0};
      this.playerMesh.bodyMat.onBeforeCompile=shader=>{
        shader.uniforms.cityGlass={value:this.dayAtlas};
        shader.uniforms.driveReflection=driveReflection;
        shader.uniforms.progress=progress;
        shader.fragmentShader='uniform sampler2D cityGlass; uniform float driveReflection,progress;\n'+shader.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
          if(driveReflection>.5){
            vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
            vec2 tile=vec2(.257+.236*fract(reflected.x*.61+progress),.12+.73*abs(reflected.y));
            vec3 building=texture2D(cityGlass,tile).rgb;
            float grazing=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
            outgoingLight*=.66+building*.48;
            outgoingLight+=building*building*(.12+grazing*.52);
          }
          gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);
      };
      this.scene.add(this.playerMesh.group);

      // Mirrored garage floor reflection car (inverted beneath glossy showroom floor!)
      this.garageMirrorCar = createHypercar(liv.body, liv.accent, true);
      this.garageMirrorCar.underglow.visible=false;
      this.garageMirrorCar.group.scale.set(1, -1, 1);
      this.garageGroup.add(this.garageMirrorCar.group);
    }

    applyPlayerLivery(key) {
      this.selectedLivery = key;
      const liv = LIVERIES[key];
      [this.playerMesh, this.garageMirrorCar].forEach((m) => {
        if (!m) return;
        m.bodyMat.color.setHex(liv.body);
        m.accentMat.color.setHex(liv.accent);
        m.accentMat.emissive.setHex(liv.accent);
        m.neon.color.setHex(liv.accent);
        m.caliperMat.color.setHex(liv.accent);
        m.caliperMat.emissive.setHex(liv.accent);
        if (m.underglow) m.underglow.color.setHex(liv.accent);
      });
      document.getElementById('spec-class').textContent = liv.cls;
      document.getElementById('spec-rank').textContent = liv.rank;
      document.getElementById('val-speed').textContent = liv.speedLabel;
      document.getElementById('val-accel').textContent = liv.accelLabel;
      document.getElementById('val-hand').textContent = liv.handLabel;
      document.getElementById('val-nitro').textContent = liv.nitroLabel;
      document.getElementById('bar-speed').style.width = `${liv.speedPct}%`;
      document.getElementById('bar-accel').style.width = `${liv.accelPct}%`;
      document.getElementById('bar-hand').style.width = `${liv.handPct}%`;
      document.getElementById('bar-nitro').style.width = `${liv.nitroPct}%`;
    }

    applyTrack(key) {
      if(course!==key){course=key;this.buildWorld();}
      this.selectedTrack = key;
      const tr = TRACKS[key];
      document.querySelector('.minimap-stage').dataset.track=key;
      document.body.classList.toggle('daylight',key==='drive');
      document.getElementById('hud').classList.toggle('day',key==='drive');
      this.raceLength = tr.length;
      this.scene.background.setHex(tr.skyTop);
      this.scene.fog.color.setHex(tr.fogHex);

      if (this.skyDome) {
        const tint=this.skyDome.mat.uniforms.tint.value;
        this.skyDome.mat.uniforms.horizon.value=key==='drive'?.508:key==='sunset'?.07:.118;
        if(key==='marina') tint.set(.68,.88,1.21);
        else if(key==='sunset') tint.set(1.44,1.04,.76);
        else tint.set(1.08,1.035,1.11);
      }
      if (this.wetRoadMat) this.wetRoadMat.uniforms.uFogColor.value.setHex(tr.fogHex);
      if (this.waterMat) this.waterMat.uniforms.uFogColor.value.setHex(tr.fogHex);
      if (this.rain) this.rain.material.opacity = tr.rainOpacity*.46;


      document.getElementById('garage-event-name').textContent = tr.title;
      document.getElementById('detail-title').textContent = tr.title;
      document.getElementById('detail-sub').textContent = tr.sub;
      document.getElementById('map-dist-label').textContent = tr.distLabel;
      document.getElementById('spec-dist').textContent = tr.distLabel;
      document.getElementById('spec-cond').textContent = tr.cond;
      document.getElementById('spec-diff').textContent = tr.diff;
      document.getElementById('rec-rank-val').textContent = tr.recRank;

      const dots = document.getElementById('diff-dots');
      dots.innerHTML = [1, 2, 3].map((i) => `<i class="${i <= tr.diffLevel ? '' : 'dim'}"></i>`).join('');

      document.getElementById('circuit-path-glow').setAttribute('d', tr.svgPath);
      document.getElementById('circuit-path-mid').setAttribute('d', tr.svgPath);
      document.getElementById('circuit-path-core').setAttribute('d', tr.svgPath);
    }

    buildRivals() {
      AI_CONFIGS.forEach((cfg) => {
        const carObj = createHypercar(cfg.body, cfg.accent, false);
        const distant=distantCar(cfg.body);
        carObj.distant=distant;
        this.scene.add(carObj.group,distant);
        this.rivals.push({ cfg, carObj, z: cfg.startZ, laneX: cfg.lane, targetLaneX: cfg.lane, speed: 0, spinTimer: 0, nearMissCooldown: 0 });
      });
    }

    buildRainAndSpray() {
      // Slanted Velocity-Stretched Rain Streaks (LineSegments instead of blocky dots!)
      const count = 455;
      const positions = new Float32Array(count * 6);
      for (let i = 0; i < count; i++) {
        const x = (Math.random() - 0.5) * 90;
        const y = Math.random() * 36;
        const z = (Math.random() - 0.5) * 110;
        positions[i * 6 + 0] = x;
        positions[i * 6 + 1] = y;
        positions[i * 6 + 2] = z;
        positions[i * 6 + 3] = x - 0.12;
        positions[i * 6 + 4] = y - 1.35;
        positions[i * 6 + 5] = z + 0.55;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      this.rain = new THREE.LineSegments(
        geo,
        new THREE.LineBasicMaterial({ color: 0xaad8ff, transparent: true, opacity: 0.62 })
      );
      this.scene.add(this.rain);

      // Rear-Tire Wet Asphalt Spray Mist Pool
      this.spraySprites = [];
      const sprayMat = new THREE.SpriteMaterial({
        map: getSharedAssets().sprayTex,
        transparent: true, opacity: 0.45,
        blending: THREE.AdditiveBlending, depthWrite: false
      });
      for (let i = 0; i < 28; i++) {
        const sp = new THREE.Sprite(sprayMat.clone());
        sp.visible = false;
        this.scene.add(sp);
        this.spraySprites.push({ sp, vel: new THREE.Vector3(), life: 0 });
      }
      this.sprayCursor = 0;
    }

    emitTireSpray(worldPos, speed) {
      const item = this.spraySprites[this.sprayCursor];
      this.sprayCursor = (this.sprayCursor + 1) % this.spraySprites.length;
      item.sp.visible = true;
      item.sp.position.copy(worldPos);
      item.sp.scale.set(0.6, 0.5, 1);
      item.sp.material.opacity = Math.min(0.45, speed * 0.0045);
      item.vel.set((Math.random() - 0.5) * 2.4, 1.4 + Math.random() * 1.6, 5 + Math.random() * 4);
      item.life = 0.42;
    }

    spawnSparkBurst(worldPos, colorHex, count = 16) {
      if(!this.sparkBatch){
        this.sparkBatch=new THREE.InstancedMesh(new THREE.BoxGeometry(.07,.07,.76),new THREE.MeshBasicMaterial(),96);
        this.sparkBatch.frustumCulled=false;this.scene.add(this.sparkBatch);
        this.sparkPose=new THREE.Object3D();
      }
      const color=new THREE.Color(colorHex);
      for(let i=0;i<count && this.particles.length<96;i++){
        this.particles.push({pos:worldPos.clone(),color,
          vel:new THREE.Vector3((Math.random()-.5)*18,4+Math.random()*11,6+Math.random()*16),
          life:.45+Math.random()*.35});
      }
    }

    showBanner(text, style = '', sub = '+500 XP  |  BONUS') {
      const feed = document.getElementById('event-feed');
      const wrap = document.createElement('div');
      wrap.className = 'feed-wrap';
      wrap.innerHTML = `<div class="feed-banner ${style}"><span>${text}</span></div><div class="feed-sub"><span>${sub}</span></div>`;
      feed.appendChild(wrap);
      setTimeout(() => wrap.remove(), 1550);
    }

    showScreen(name) {
      const active=name==='RACING'||name==='COUNTDOWN';
      this.pad.hidden=!active||!this.hasTouch;
      this.pad.classList.toggle('manual',!this.autoAccel);
      if(!active)this.releaseDrivingPad();
      if(name==='PAUSED')document.querySelector('#pause-screen h2').textContent=TRACKS[this.selectedTrack].title;
      if(name!=='GARAGE')document.getElementById('controls-modal').classList.add('hidden');
      const map = { GARAGE: 'garage-screen', TRACK_SELECT: 'track-screen', PAUSED: 'pause-screen', FINISHED: 'finish-screen' };
      ['garage-screen', 'track-screen', 'pause-screen', 'finish-screen'].forEach((id) => document.getElementById(id).classList.add('hidden'));
      if (map[name]) document.getElementById(map[name]).classList.remove('hidden');
      document.getElementById('hud').classList.toggle('hidden', !(name === 'RACING' || name === 'COUNTDOWN' || name === 'PAUSED'));
      if(name==='GARAGE'||name==='FINISHED'){
        document.getElementById('speed-lines').style.opacity=0;
        document.getElementById('shockwave-aura').classList.remove('active');
      }
      if (this.garageGroup) this.garageGroup.visible = (name === 'GARAGE');
    }

    resetRace() {
      const p = this.player;
      Object.assign(p,{lift:0,onRamp:false,impact:0,trick:'',flight:1,driftDir:0,draft:0});
      document.getElementById('event-feed').replaceChildren();
      p.z = 0; p.x = 0; p.y = getRoadHeightY(0); p.vy = 0;
      p.speed = 0; p.steerVel = 0; p.yaw = 0; p.pitch = 0; p.roll = 0;
      p.nitro = 42; p.isNitro = false; p.isShockwave = false; p.shockwaveTimer = 0;
      p.isDrifting = false; p.airborne = false; p.airTimeCurrent = 0;
      p.totalAirTime = 0; p.jumpCount = 0; p.knockdowns = 0; p.topSpeedKmh = 0; p.raceTime = 0; p.rank = 6;

      this.ramps.forEach((r) => (r.triggered = false));
      this.pickups.forEach((pk) => { pk.collected = false; pk.mesh.visible = true; });
      this.rivals.forEach((r) => { r.finishTime=0; r.z = r.cfg.startZ; r.laneX = r.cfg.lane; r.targetLaneX = r.cfg.lane; r.speed = 0; r.spinTimer = 0; r.nearMissCooldown = 0; });
      for(const item of this.spraySprites){item.sp.visible=false;item.life=0;}
      if(this.sparkBatch)this.sparkBatch.count=0;
      this.particles.length=0;
      this.updateCarTransforms(0.016);
    }

    startRace() {
      this.sound.init();
      this.autoAccel = document.getElementById('auto-accel-toggle').checked;
      this.sound.enabled = document.getElementById('sound-toggle-menu').checked;

      this.resetRace();
      this.frameWindow.length=0;
      document.getElementById('frame-meter').textContent='';
      this.state = 'COUNTDOWN';
      this.showScreen('COUNTDOWN');
      this.updateHUD();

      const cdOverlay = document.getElementById('countdown-overlay');
      const cdText = document.getElementById('countdown-text');
      cdOverlay.classList.remove('hidden');

      const steps = ['3', '2', '1', 'GO!'];
      let idx = 0;
      const tick = () => {
        if (this.state !== 'COUNTDOWN') return;
        cdText.textContent = steps[idx];
        cdText.style.animation = 'none'; void cdText.offsetWidth; cdText.style.animation = '';
        this.sound.playCountdown(idx === 3);
        if (idx === 3) {
          this.state = 'RACING';
          this.showScreen('RACING');
          if(document.hidden)this.togglePause();
          setTimeout(() => cdOverlay.classList.add('hidden'), 600);
          return;
        }
        idx++;
        setTimeout(tick, 820);
      };
      tick();
    }

    togglePause() {
      if (this.state === 'RACING') { this.state = 'PAUSED'; this.showScreen('PAUSED'); }
      else if (this.state === 'PAUSED') { this.sound.init(); this.state = 'RACING'; this.showScreen('RACING'); }
    }

    finishRace() {
      this.state = 'FINISHED';
      document.getElementById('shockwave-aura').classList.remove('active');
      document.getElementById('speed-lines').style.opacity = '0';

      const p = this.player;
      const tr = TRACKS[this.selectedTrack];
      const ordinals = ['1ST', '2ND', '3RD', '4TH', '5TH', '6TH'];
      document.getElementById('finish-title').textContent = `${ordinals[p.rank - 1]} PLACE`;
      document.getElementById('finish-badge').textContent = p.rank === 1 ? 'VICTORY // SOLO CHAMPIONSHIP' : p.rank <= 3 ? 'PODIUM // SOLO CHAMPIONSHIP' : 'RACE COMPLETE';
      document.getElementById('finish-circuit-sub').textContent = `${tr.title} COMPLETE`;
      document.getElementById('res-time').textContent = this.formatTime(p.raceTime);
      document.getElementById('res-speed').textContent = `${Math.round(p.topSpeedKmh)} KM/H`;
      document.getElementById('res-kd').textContent = `${p.knockdowns}`;
      document.getElementById('res-kd-sub').textContent = `${p.knockdowns} / 5 TARGETS`;
      document.getElementById('res-air').textContent = `${p.totalAirTime.toFixed(2)} s`;
      document.getElementById('res-jumps-sub').textContent = `${p.jumpCount} JUMPS`;

      const entries = [{ name: '★ PLAYER (YOU)', isPlayer: true, time: p.raceTime }];
      this.rivals.forEach((r) => {
        const remaining = this.raceLength - r.z;
        entries.push({ name: r.cfg.name, isPlayer: false, time: r.finishTime || p.raceTime + remaining / Math.max(r.speed, 65) });
      });
      entries.sort((a, b) => a.time - b.time);

      const bestTime = entries[0].time;
      const lbEl = document.getElementById('leaderboard-rows');
      lbEl.innerHTML = '';
      entries.forEach((e, i) => {
        const row = document.createElement('div');
        row.className = `lb-row ${e.isPlayer ? 'is-player' : ''}`;
        const delta = i === 0 ? (e.isPlayer ? '1ST WINNER' : 'LEADER') : `+${(e.time - bestTime).toFixed(3)}s`;
        row.innerHTML = `<span class="lb-pos">${i + 1}</span><span class="lb-name">${e.name}</span><span class="lb-time">${this.formatTime(e.time)}</span><span class="lb-delta">${delta}</span>`;
        lbEl.appendChild(row);
      });

      this.showScreen('FINISHED');
    }

    formatTime(sec) {
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      const cs = Math.floor((sec % 1) * 100);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
    }

    activateShockwave(){
      if(this.state!=='RACING'||this.player.nitro<95||this.player.isShockwave)return;
      this.player.isShockwave=true;
      this.player.shockwaveTimer=4.5;
      this.sound.playShockwave();
      this.showBanner('NITRO SHOCKWAVE','magenta','OVERDRIVE');
      const flash=document.getElementById('shockwave-flash');
      flash.style.opacity='0.92';
      setTimeout(()=>flash.style.opacity='0',280);
    }

    bindDrivingPad(){
      const pad=this.pad=document.getElementById('touch-pad');
      const buttons=Array.from(pad.querySelectorAll('button'));
      const pointers=new Map();
      const sync=()=>{
        for(const button of buttons){
          const action=button.dataset.drive;
          const down=Array.from(pointers.values()).includes(button);
          this.touch[action]=down;
          button.classList.toggle('pressed',down);
        }
      };
      this.releaseDrivingPad=()=>{
        pointers.clear();
        sync();
      };
      const press=(id,button)=>{
        if(pointers.get(id)===button)return;
        pointers.set(id,button);
        if(button?.dataset.drive==='boost'&&!this.touch.boost)this.activateShockwave();
        sync();
      };
      const release=e=>{
        if(pointers.delete(e.pointerId))sync();
      };
      pad.addEventListener('pointerdown',e=>{
        const button=e.target.closest('[data-drive]');
        if(!button||e.button!==0||pad.hidden)return;
        e.preventDefault();
        pad.setPointerCapture(e.pointerId);
        press(e.pointerId,button);
      });
      pad.addEventListener('pointermove',e=>{
        if(!pointers.has(e.pointerId))return;
        const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drive]');
        press(e.pointerId,hit||null);
      });
      for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,release);
      pad.addEventListener('contextmenu',e=>e.preventDefault());
      const suspend=()=>{
        this.keys={};
        this.releaseDrivingPad();
        if(this.state==='RACING')this.togglePause();
      };
      window.addEventListener('blur',suspend);
      window.addEventListener('pagehide',suspend);
      document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
      window.addEventListener('orientationchange',this.releaseDrivingPad);
    }

    bindUI() {
      this.bindDrivingPad();
      window.addEventListener('keydown', (e) => {
        this.keys[e.code] = true;
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
          if (this.state === 'RACING' || this.state === 'COUNTDOWN') e.preventDefault();
        }
        if (e.code === 'KeyC' && (this.state === 'RACING' || this.state === 'COUNTDOWN')) {
          this.cameraMode = (this.cameraMode + 1) % 3;
          this.showBanner(['CHASE CAM', 'BUMPER CAM', 'ARCADE CAM'][this.cameraMode], '', 'CAMERA VIEW');
        }
        if (e.code === 'Escape' || e.code === 'KeyP') this.togglePause();
        if (e.code === 'KeyM') this.sound.enabled = !this.sound.enabled;
        if(e.code==='Space'&&!e.repeat)this.activateShockwave();
      });

      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

      document.querySelectorAll('#livery-swatches .swatch-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#livery-swatches .swatch-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.applyPlayerLivery(btn.dataset.livery);
        });
      });

      document.getElementById('garage-sound-btn').addEventListener('click', () => {
        this.sound.enabled = !this.sound.enabled;
        document.getElementById('sound-toggle-menu').checked = this.sound.enabled;
      });
      document.getElementById('garage-controls-btn').addEventListener('click', () => document.getElementById('controls-modal').classList.toggle('hidden'));
      document.getElementById('close-controls-btn').addEventListener('click', () => document.getElementById('controls-modal').classList.add('hidden'));

      document.getElementById('open-track-select-btn').addEventListener('click', () => { this.state = 'TRACK_SELECT'; this.showScreen('TRACK_SELECT'); });
      document.getElementById('back-to-garage-btn').addEventListener('click', () => { this.state = 'GARAGE'; this.showScreen('GARAGE'); });

      document.querySelectorAll('#track-list .track-card').forEach((card) => {
        card.addEventListener('click', () => {
          document.querySelectorAll('#track-list .track-card').forEach((c) => c.classList.remove('active'));
          card.classList.add('active');
          this.applyTrack(card.dataset.track);
        });
      });

      document.getElementById('start-race-btn').addEventListener('click', () => this.startRace());
      document.getElementById('resume-btn').addEventListener('click', () => this.togglePause());
      document.getElementById('restart-pause-btn').addEventListener('click', () => this.startRace());
      document.getElementById('race-again-btn').addEventListener('click', () => this.startRace());

      const goGarage = () => { this.state = 'GARAGE'; this.resetRace(); this.showScreen('GARAGE'); };
      document.getElementById('menu-pause-btn').addEventListener('click', goGarage);
      document.getElementById('finish-menu-btn').addEventListener('click', goGarage);

      document.getElementById('pause-btn').addEventListener('click', () => this.togglePause());
      document.getElementById('cam-btn').addEventListener('click', () => { this.cameraMode = (this.cameraMode + 1) % 3; });
      document.getElementById('mute-btn').addEventListener('click', () => { this.sound.enabled = !this.sound.enabled; });
    }

    updatePhysics(dt) {
      const p = this.player;
      const tr = TRACKS[this.selectedTrack];
      p.raceTime += dt;

      const gas = this.autoAccel || this.touch.gas || this.keys.KeyW || this.keys.ArrowUp;
      const brake = this.touch.brake || this.keys.KeyS || this.keys.ArrowDown;
      const driftKey = this.keys.ShiftLeft || this.keys.ShiftRight || brake;
      const left = this.touch.left || this.keys.KeyA || this.keys.ArrowLeft;
      const right = this.touch.right || this.keys.KeyD || this.keys.ArrowRight;
      const nitroKey = this.touch.boost || this.keys.Space;
      const steerInput = (right ? 1 : 0) - (left ? 1 : 0);

      if (p.isShockwave) {
        p.shockwaveTimer -= dt;
        p.nitro = Math.max(0, p.nitro - 23 * dt);
        if (p.shockwaveTimer <= 0 || p.nitro <= 0) p.isShockwave = false;
      }

      p.isNitro = p.isShockwave || (nitroKey && p.nitro > 1 && p.speed > 12);
      if (p.isNitro && !p.isShockwave) p.nitro = Math.max(0, p.nitro - 19 * dt);

      p.isDrifting = !p.airborne && driftKey && Math.abs(steerInput) > 0 && p.speed > 28;
      if (p.isDrifting) { p.driftDir = steerInput; p.nitro = Math.min(100, p.nitro + 24 * dt); }
      else p.driftDir *= 0.85;

      const slipstream=!p.airborne&&p.speed>36&&this.rivals.some(r=>r.z-p.z>6&&r.z-p.z<33&&Math.abs(p.x-r.laneX)<1.87&&r.spinTimer<=0);
      p.draft=THREE.MathUtils.clamp(p.draft+(slipstream?dt:-dt*2.6),0,1);
      if(slipstream)p.nitro=Math.min(100,p.nitro+dt*10);
      const maxSpeed=p.isShockwave?124:p.isNitro?109:83+8*p.draft;
      const accel = p.isShockwave ? 58 : p.isNitro ? 42 : 28;
      if (gas || p.isNitro) p.speed += accel * dt;
      else p.speed -= 14 * dt;
      if (brake && !p.isDrifting) p.speed -= 42 * dt;
      if (p.isDrifting) p.speed -= 5.5 * dt;
      p.speed = THREE.MathUtils.clamp(p.speed, 0, Math.max(maxSpeed,p.speed-(accel+33)*dt));

      const steerStrength=p.airborne?8:p.isDrifting?17:13.2;
      const speedFactor = THREE.MathUtils.clamp(p.speed / 24, 0.25, 1.15);
      p.steerVel = THREE.MathUtils.lerp(p.steerVel, steerInput * steerStrength * speedFactor, dt * 8.5);
      p.x += p.steerVel * dt;

      const maxLane = HALF_ROAD - 1.65;
      if (Math.abs(p.x) > maxLane) { p.x = Math.sign(p.x) * maxLane; p.steerVel *= -0.35; p.speed *= 0.985; }
      p.z += p.speed * dt;

      const groundY = getRoadHeightY(p.z);
      p.impact *= Math.exp(-dt*8);
      // Follow the exact mesh until the front of the car clears the lip.
      const ramp=this.ramps.find(r=>!r.triggered && Math.abs(p.x-r.laneX)<r.halfWidth &&
        p.z>=r.z-RAMP_LENGTH/2 && p.z-p.speed*dt<=r.z+RAMP_LENGTH/2);
      if(!p.airborne){
        const u=ramp?Math.min(1,(p.z-ramp.z)/RAMP_LENGTH+.5):0;
        const lift=RAMP_HEIGHT*Math.pow(u,1.85);
        if(!ramp && p.onRamp && p.y-groundY>.46){
          p.airborne=true;p.lift=p.y-groundY;p.vy=0;p.airTimeCurrent=0;p.trick='';
        }else{
          p.y=groundY+lift;
          p.pitch=gradeAt(p.z)+Math.atan(1.85*RAMP_HEIGHT/RAMP_LENGTH*Math.pow(u,.85));
          if(ramp&&u>=1){
            ramp.triggered=true;
            p.airborne=true;p.lift=RAMP_HEIGHT;p.airTimeCurrent=0;
            p.vy=Math.min(25,p.speed*.285);
            p.trick=p.speed>36?(driftKey?'FLAT SPIN':'BARREL ROLL'):'';
            p.trickDir=steerInput||Math.sign(ramp.laneX)||1;
            p.flight=(p.vy+Math.sqrt(p.vy*p.vy+2*GRAVITY*RAMP_HEIGHT))/GRAVITY;
            p.jumpCount++;
            this.sound.playRamp();
            this.spawnSparkBurst(new THREE.Vector3(getRoadCurveX(p.z)+p.x,p.y+.32,-p.z),0x68ecff,16);
          }
        }
      }
      p.onRamp=!!ramp;
      if(p.airborne){
        p.lift+=p.vy*dt-.5*GRAVITY*dt*dt;
        p.vy-=GRAVITY*dt;
        p.y=groundY+p.lift;
        p.airTimeCurrent+=dt;p.totalAirTime+=dt;
        p.pitch=gradeAt(p.z)+THREE.MathUtils.clamp(p.vy*.012,-.235,.29);
        if(p.lift<=0){
          p.y=groundY;p.lift=0;p.vy=0;p.airborne=false;p.pitch=gradeAt(p.z);
          p.impact=.31;
          if(p.trick){
            const reward=p.trick==='FLAT SPIN'?40:32;
            p.nitro=Math.min(100,p.nitro+reward);
            this.showBanner(p.trick,'amber',p.airTimeCurrent.toFixed(2)+' S  /  +'+reward+'% NITRO');
            this.spawnSparkBurst(new THREE.Vector3(getRoadCurveX(p.z)+p.x,p.y+.13,-p.z+1.8),0xff9635,14);
          }
          p.trick='';
        }
      }

      p.yaw = THREE.MathUtils.lerp(p.yaw, p.isDrifting ? -p.driftDir * 0.38 : -steerInput * 0.08, dt * 9);
      p.roll = THREE.MathUtils.lerp(p.roll, -steerInput * 0.065, dt * 8);

      // Wet tire water spray plumes & plasma exhaust sparks!
      if (course!=='drive' && !p.airborne && p.speed > 28) {
        const cx = getRoadCurveX(p.z) + p.x;
        if (Math.random() < 0.65) {
          this.emitTireSpray(new THREE.Vector3(cx - 1.15, p.y + 0.3, -p.z + 2.1), p.speed);
          this.emitTireSpray(new THREE.Vector3(cx + 1.15, p.y + 0.3, -p.z + 2.1), p.speed);
        }
      }
      if (p.isNitro && Math.random() < 0.55) {
        this.spawnSparkBurst(
          new THREE.Vector3(getRoadCurveX(p.z) + p.x, p.y + 0.5, -p.z + 2.7),
          p.isShockwave ? 0xff4de0 : 0x4df5ff,
          2
        );
      }
      if (p.isDrifting && Math.random() < 0.48) {
        this.spawnSparkBurst(new THREE.Vector3(getRoadCurveX(p.z) + p.x, p.y + 0.25, -p.z + 1.8), 0xffb700, 2);
      }

      for (const pk of this.pickups) {
        if (!pk.collected && Math.abs(p.z - pk.z) < 4.5 && Math.abs(p.x - pk.laneX) < 2.6) {
          pk.collected = true; pk.mesh.visible = false;
          p.nitro = Math.min(100, p.nitro + pk.value);
          this.sound.playPickup();
          this.showBanner(`+${pk.value}% NITRO`, '', 'NITRO PICKUP');
        }
      }

      let aheadCount = 0;
      for (const r of this.rivals) {
        if (r.nearMissCooldown > 0) r.nearMissCooldown -= dt;
        if (r.spinTimer > 0) { r.spinTimer -= dt; r.speed = THREE.MathUtils.lerp(r.speed, 18, dt * 4); }
        else {
          const rubber = THREE.MathUtils.clamp((p.z - r.z) * 0.09, -8, 12);
          r.speed = Math.min(r.speed+dt*(24+r.cfg.baseSpeed*.042), THREE.MathUtils.lerp(r.speed, r.cfg.baseSpeed+tr.aiBoost+rubber,dt*1.8));
          if (Math.random() < dt*.47) r.targetLaneX = THREE.MathUtils.clamp((Math.random() - 0.5) * (ROAD_WIDTH - 5), -HALF_ROAD + 2.5, HALF_ROAD - 2.5);
          r.laneX = THREE.MathUtils.lerp(r.laneX, r.targetLaneX, dt * 1.4);
        }
        r.z += r.speed * dt;
        if(!r.finishTime&&r.z>=this.raceLength)r.finishTime=p.raceTime-(r.z-this.raceLength)/Math.max(1,r.speed);
        if (r.z > p.z) aheadCount++;

        const dz = Math.abs(p.z - r.z);
        const dx = Math.abs(p.x - r.laneX);
        if (!p.airborne && dz < 4.4 && dx < 2.15 && r.spinTimer <= 0) {
          if (p.isShockwave || p.isNitro) {
            r.spinTimer = 2.4; p.knockdowns++; p.nitro = Math.min(100, p.nitro + 35);
            this.sound.playKnockdown();
            this.showBanner(`KNOCKDOWN! ${r.cfg.name}`, 'amber', '+1,200 XP  |  +35% NITRO');
            this.spawnSparkBurst(new THREE.Vector3(getRoadCurveX(r.z) + r.laneX, getRoadHeightY(r.z) + 0.9, -r.z), 0xff5500, 28);
          } else { p.x += (p.x < r.laneX ? -1 : 1) * 1.2; p.speed *= 0.90; }
        } else if (!p.airborne && dz < 3.0 && dx >= 2.15 && dx < 3.6 && p.speed > 55 && r.nearMissCooldown <= 0) {
          r.nearMissCooldown = 3.0; p.nitro = Math.min(100, p.nitro + 12);
          this.showBanner('NEAR MISS', '', '+400 XP  |  +12% NITRO');
        }
      }

      p.rank = aheadCount + 1;
      const kmh = p.speed * 3.6;
      if (kmh > p.topSpeedKmh) p.topSpeedKmh = kmh;
      if (p.z >= this.raceLength) this.finishRace();
    }

    updateCarTransforms(dt) {
      const p = this.player;
      const curveX = getRoadCurveX(p.z);
      const slopeAngle = -Math.atan(getRoadCurveSlope(p.z));

      this.playerMesh.group.position.set(curveX + p.x, p.y, -p.z);
      const u=p.trick?Math.min(1,p.airTimeCurrent/p.flight):0;
      const spin=p.trick?p.trickDir*Math.PI*2*u*u*(3-2*u):0;
      const roll=p.trick==='BARREL ROLL'?spin:0;
      const yaw=p.trick==='FLAT SPIN'?spin:0;
      this.playerMesh.group.position.y+=.62*(1-Math.cos(roll));
      this.playerMesh.group.rotation.set(p.pitch,slopeAngle+p.yaw+yaw,p.roll+roll,'YXZ');
      this.playerMesh.shadowPlane.visible=!p.airborne;
      this.playerMesh.tailMat.color.setRGB(p.isDrifting||this.touch.brake||this.keys.KeyS?4:1.9,.012,.008);

      if (this.garageMirrorCar) {
        this.garageMirrorCar.group.position.set(0, 0.06, 0);
        this.garageMirrorCar.group.rotation.set(0, slopeAngle, 0);
      }

      const wheelSpin = p.speed * dt / .424;
      this.playerMesh.wheels.forEach((w) => (w.rotation.x -= wheelSpin));

      const flameScale = p.isShockwave ? 1.74 + Math.random() * 0.36 : p.isNitro ? 1.16 + Math.random() * 0.28 : p.speed > 50 ? 0.35 + Math.random() * 0.16 : 0.01;
      this.playerMesh.flameMat.color.setRGB(p.isShockwave ? 2.6 : 0.1, p.isShockwave ? 0.25 : 1.85, p.isShockwave ? 2.4 : 2.85);
      this.playerMesh.flameL.visible = this.playerMesh.flameR.visible = p.isNitro || p.isShockwave;
      this.playerMesh.flameL.scale.set(p.isShockwave ? 1.45 : 1, p.isShockwave ? 1.45 : 1, flameScale);
      this.playerMesh.flameR.scale.set(p.isShockwave ? 1.45 : 1, p.isShockwave ? 1.45 : 1, flameScale);

      // Update Wet Road & Sky/Water shader uniforms
      const nowSec = performance.now() * 0.001;
      if (this.skyDome) {
        this.skyDome.mat.uniforms.uTime.value = nowSec;
        this.skyDome.mesh.position.copy(this.camera.position);
      }
      if (this.wetRoadMat) {
        this.wetRoadMat.uniforms.uTime.value = nowSec;
        this.wetRoadMat.uniforms.uPlayerPos.value.copy(this.playerMesh.group.position);
        this.wetRoadMat.uniforms.uNitroColor.value.setHex(p.isShockwave ? 0xff2bd6 : 0x00e5ff);
        this.wetRoadMat.uniforms.uNitroIntensity.value = p.isShockwave ? 1.4 : p.isNitro ? 0.95 : 0.18;
      }
      if (this.waterMat) this.waterMat.uniforms.uTime.value = nowSec;

      for (const r of this.rivals) {
        const jump=this.ramps.find(item=>Math.abs(item.laneX-r.laneX)<3.3 && r.z>item.z-RAMP_LENGTH/2 && r.z<item.z+135);
        let lift=0;
        if(jump){
          const t=(r.z-jump.z)/RAMP_LENGTH+.5;
          const air=(t-1)*RAMP_LENGTH/Math.max(1,r.speed);
          lift=t<1?RAMP_HEIGHT*Math.pow(t,1.85):Math.max(0,RAMP_HEIGHT+air*(Math.min(25,r.speed*.285)-.5*GRAVITY*air));
        }
        r.carObj.shadowPlane.visible=lift<.1;
        r.carObj.group.position.set(getRoadCurveX(r.z)+r.laneX,getRoadHeightY(r.z)+lift,-r.z);
        if (r.spinTimer > 0) r.carObj.group.rotation.y += dt * 11;
        else r.carObj.group.rotation.set(gradeAt(r.z), -Math.atan(getRoadCurveSlope(r.z)), 0,'YXZ');
        r.carObj.wheels.forEach((w) => (w.rotation.x -= r.speed * dt * 2.4));
      }

      this.rampTex.offset.y -= dt * .46;
      for (const pk of this.pickups) { if (!pk.collected) pk.mesh.rotation.y += dt * 2.6; }

      // Update spark bursts
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt; pt.vel.y -= 28 * dt;
        pt.pos.addScaledVector(pt.vel,dt);
        if(pt.life<=0||pt.pos.z>-p.z+12)this.particles.splice(i,1);
      }
      if(this.sparkBatch){
        this.sparkBatch.count=this.particles.length;
        for(let i=0;i<this.particles.length;i++){
          const pt=this.particles[i];
          const pose=this.sparkPose;
          pose.position.copy(pt.pos);pose.scale.setScalar(pt.life);
          pose.updateMatrix();
          this.sparkBatch.setMatrixAt(i,pose.matrix);
          this.sparkBatch.setColorAt(i,pt.color);
        }
        this.sparkBatch.instanceMatrix.needsUpdate=true;
        if(this.sparkBatch.instanceColor)this.sparkBatch.instanceColor.needsUpdate=true;
      }

      // Update rear-tire wet mist spray
      for (const item of this.spraySprites) {
        if (item.life > 0) {
          item.life -= dt;
          item.sp.position.addScaledVector(item.vel, dt);
          item.sp.scale.multiplyScalar(1 + dt * 3.8);
          item.sp.material.opacity *= 0.91;
          if(item.life<=0||item.sp.position.z>-p.z+12){item.sp.visible=false;item.life=0;}
        }
      }

      // Update slanted high-speed rain streaks
      if (this.rain) {
        const district=(p.z+this.district)%1000;
        this.rain.visible = course!=='drive'&&this.state !== "GARAGE" && !(district>378&&district<572);
        this.rain.position.set(curveX + p.x, p.y, -p.z - 22);
        const posArr = this.rain.geometry.attributes.position.array;
        const dropSpeed = 42 * dt;
        for (let i = 0; i < posArr.length; i += 6) {
          posArr[i + 1] -= dropSpeed;
          posArr[i + 4] -= dropSpeed;
          if (posArr[i + 1] < -2) {
            posArr[i + 1] = 34;
            posArr[i + 4] = 32.65;
          }
        }
        this.rain.geometry.attributes.position.needsUpdate = true;
      }
    }

    updateCamera(dt) {
      const p = this.player;
      const carPos = this.playerMesh.group.position;

      if (this.state === 'GARAGE') {
        const sway = Math.sin(performance.now() * 0.00032) * 0.55;
        this.camera.position.set(carPos.x - 4.48 + sway*.65, carPos.y + 1.44, carPos.z - 5.42);
        this.garageFrame.visible=this.camera.aspect>=1.12;
        if(this.camera.aspect<1.12)this.camera.lookAt(carPos.x+.23,carPos.y+.77,carPos.z-.15);
        else this.camera.lookAt(carPos.x + .94, carPos.y + .85, carPos.z - .82);
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, this.camera.aspect<1.12?THREE.MathUtils.radToDeg(2*Math.atan(.445/this.camera.aspect)):Math.max(43,67/this.camera.aspect), dt * 4);
        this.camera.updateProjectionMatrix();
        return;
      }

      if (this.state === 'TRACK_SELECT' || this.state === 'FINISHED') {
        const t = performance.now() * 0.00035;
        this.camera.position.set(carPos.x + Math.sin(t) * 6.2, carPos.y + 2.15, carPos.z + Math.cos(t) * 6.2);
        this.camera.lookAt(carPos.x, carPos.y + 0.82, carPos.z);
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, 50, dt * 4);
        this.camera.updateProjectionMatrix();
        return;
      }

      const narrow=THREE.MathUtils.clamp((1-this.camera.aspect)*1.85,0,1);
      const targetFov=(p.isShockwave ? 82 : p.isNitro ? 76 : 59 + p.speed*.083)+narrow*12;
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, 1-Math.exp(-dt*6));
      this.camera.updateProjectionMatrix();

      const pitch=gradeAt(p.z),slope=getRoadCurveSlope(p.z);
      const angle=Math.atan(slope),ahead=24;
      const bend=(getRoadCurveSlope(p.z+ahead)-slope);
      const bumper=this.cameraMode===1, high=this.cameraMode===2;
      const lift=THREE.MathUtils.clamp(p.lift/5,0,1);
      const dist=bumper?-2.65:high?10.2+narrow:6.85+1.65*narrow+lift*1.7+(p.isNitro?.34:0);
      const height=bumper?1.02:high?4.9:2.31+lift*.64+narrow*.52;
      const slide=bumper?0:p.steerVel*.036;
      const shake=p.isShockwave?.036:p.speed>75?.008:0;
      const dz=dist*Math.cos(angle);
      this.camera.position.set(carPos.x-dist*Math.sin(angle)-slide,
        carPos.y+height-dz*Math.tan(pitch)-p.impact+shake*Math.sin(p.raceTime*126),
        carPos.z+dz);
      const camX=carPos.x+ahead*slope+bend*3+slide*.5;
      this.camera.lookAt(camX,carPos.y+(bumper?.8:high?.3:1.24)+ahead*Math.tan(pitch)-lift*1.68,-p.z-ahead);
      this.camera.rotateZ(THREE.MathUtils.clamp(-bend*.12-p.steerVel*.0016,-.073,.073));
    }

    updateRadar(){
      const p=this.player,ctx=this.radar;
      ctx.clearRect(0,0,300,310);
      const point=(z,x=0)=>[150+.93*(getRoadCurveX(z)-getRoadCurveX(p.z))+1.1*x,251-(z-p.z)*.82];
      ctx.beginPath();
      for(let i=-56;i<=290;i+=4)ctx.lineTo(...point(p.z+i));
      ctx.lineCap='round';ctx.strokeStyle='#050916bb';ctx.lineWidth=30;ctx.stroke();
      ctx.strokeStyle='#c8e0fc99';ctx.lineWidth=19;ctx.stroke();
      for(const r of this.rivals){
        const [x,y]=point(r.z,r.laneX);
        ctx.fillStyle='#ff923b';ctx.strokeStyle='#341903';ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();ctx.stroke();
      }
      for(const ramp of this.ramps){
        const [x,y]=point(ramp.z,ramp.laneX);ctx.fillStyle='#00ebff';ctx.fillRect(x-11,y-3,22,6);
      }
      const [x,y]=point(p.z,p.x);
      ctx.fillStyle='white';ctx.strokeStyle='#008eca';ctx.lineWidth=4;
      ctx.beginPath();ctx.moveTo(x,y-18);ctx.lineTo(x+13,y+13);ctx.lineTo(x,y+7);ctx.lineTo(x-13,y+13);ctx.closePath();ctx.fill();ctx.stroke();
    }

    updateHUD() {
      const p = this.player;
      this.pad.classList.toggle('charged',p.nitro>=95||p.isShockwave);
      const kmh = Math.round(p.speed * 3.6);
      document.getElementById('hud-speed').textContent = kmh;
      document.getElementById('hud-gear').textContent = Math.min(7, Math.max(1, Math.floor(kmh / 58) + 1));
      document.getElementById('hud-pos').textContent = p.rank;

      const rpmNorm = THREE.MathUtils.clamp((kmh % 65) / 65 * 0.42 + (kmh / 445) * 0.68, 0, 1);
      this.rpmArcEl.style.strokeDashoffset = (RPM_ARC_LENGTH * (1 - rpmNorm)).toFixed(1);

      const prog = Math.min(1, p.z / this.raceLength);
      const pct = Math.floor(prog * 100);
      document.getElementById('hud-dist').textContent = `${pct}%`;
      document.getElementById('hud-progress-fill').style.width = `${pct}%`;
      document.getElementById('hud-timer').textContent = this.formatTime(p.raceTime);
      if(!this.lastRadar||p.raceTime-this.lastRadar>.05||p.raceTime<this.lastRadar){
        this.updateRadar();this.lastRadar=p.raceTime;
      }
      document.getElementById('draft-badge').classList.toggle('hidden',p.draft<.28);

      const segSize = 100 / 6;
      this.nitroSegFills.forEach((fill, idx) => {
        fill.style.width = `${THREE.MathUtils.clamp(((p.nitro - idx * segSize) / segSize) * 100, 0, 100)}%`;
      });

      document.getElementById('nitro-hud-wrap').classList.toggle('shockwave-active', p.isShockwave);
      document.getElementById('speed-hud-wrap').classList.toggle('shockwave-active', p.isShockwave);
      document.getElementById('nitro-mode-label').textContent = p.isShockwave ? 'SHOCKWAVE' : 'NITRO';
      if(this.hasTouch)document.getElementById('shockwave-prompt').textContent='TAP NITRO FOR SHOCKWAVE';
      document.getElementById('shockwave-prompt').classList.toggle('hidden', !(p.nitro >= 95 && !p.isShockwave));

      document.getElementById('drift-badge').classList.toggle('hidden', !p.isDrifting);
      document.getElementById('air-badge').textContent=(p.trick||'AIRTIME')+'  '+p.airTimeCurrent.toFixed(2)+' S';
      document.getElementById('air-badge').classList.toggle('hidden', !p.airborne);

      document.getElementById('shockwave-aura').classList.toggle('active', p.isShockwave);
      const lines = document.getElementById('speed-lines');
      lines.classList.toggle('shockwave', p.isShockwave);
      lines.style.opacity = p.isShockwave ? '.49' : p.isNitro ? '.24' : '0';
    }

    sampleFrame(elapsed){
      if(elapsed<=0||elapsed>.35)return;
      this.cooldown-=elapsed;
      const frames=this.frameWindow;
      frames.push(elapsed);
      if(frames.length<24)return;
      const mean=frames.reduce((a,b)=>a+b,0)/frames.length;
      frames.length=0;
      document.getElementById('frame-meter').textContent=Math.round(1/mean)+' FPS';
      if(this.quality.value!=='auto'||this.cooldown>0)return;
      // Hysteresis prevents frequent reallocations around the target cadence.
      const next=mean>.0205?Math.max(.63,this.autoScale-(mean>.032?.18:.09)):
        mean<.0173?Math.min(1,this.autoScale+.09):this.autoScale;
      if(Math.abs(next-this.autoScale)>.005){
        this.autoScale=next;
        this.setResolution();
        this.cooldown=mean>.0205?1.7:5;
      }
    }

    animate() {
      requestAnimationFrame(() => this.animate());
      const elapsed=this.clock.getDelta();
      const dt=Math.min(elapsed,.1);
      if(document.hidden)return;
      if(this.state==='PAUSED'&&this.lastState==='PAUSED')return;
      this.lastState=this.state;
      if(this.state==='RACING')this.sampleFrame(elapsed);

      if (this.state === 'RACING') {
        // Bound each physics step even if a frame takes longer than usual.
        const steps=Math.max(1,Math.ceil(dt*60));
        for(let i=0;i<steps&&this.state==='RACING';i++)this.updatePhysics(dt/steps);
        this.updateCarTransforms(dt);
        this.updateHUD();
        this.sound.update(this.player.speed * 3.6, this.player.isNitro, this.player.isShockwave, this.player.isDrifting, true);
      } else {
        this.sound.update(0, false, false, false, false);
        if (this.state === 'GARAGE' || this.state === 'TRACK_SELECT' || this.state === 'FINISHED') {
          this.updateCarTransforms(dt);
        }
      }

      const p=this.player;
      const phase=(p.z+this.district)%1000;
      const tunnel=this.state==='GARAGE'||course==='drive'?0:THREE.MathUtils.smoothstep(phase,374,390)*(1-THREE.MathUtils.smoothstep(phase,560,578));
      this.driveReflection.value=course==='drive'?1:0;
      this.progress.value=p.z*.0021;
      this.sun.intensity=(this.state==='GARAGE'||course==='sunset'?1.48:course==='neonbay'?.84:.57)*(1-tunnel*.78);
      this.rim.intensity=1.62-tunnel*1.37;
      if(course==='drive'){
        this.sun.intensity=2.38;
        this.rim.intensity=.42;
      }
      this.roofLight.position.copy(this.playerMesh.group.position);
      this.roofLight.position.y+=4.6;
      this.roofLight.intensity=tunnel*(3.6+1.5*Math.cos(p.z*Math.PI/4));
      if(this.grade){
        const amount=this.state!=='RACING'?0:p.isShockwave?1:p.isNitro?.67:Math.max(0,(p.speed-54)/140);
        this.grade.uniforms.thrust.value=THREE.MathUtils.lerp(this.grade.uniforms.thrust.value,amount,1-Math.exp(-dt*10));
      }
      this.world.visible = this.state !== "GARAGE";
      const start=Math.max(0,Math.floor((p.z-85)/3)+12)*6;
      for(const geo of this.roadSections)geo.setDrawRange(start,1140);
      for(const s of this.sections){
        s.group.visible=s.z+150>p.z-30 && s.z<p.z+this.viewDistance;
        if(!s.group.visible)continue;
        for(const batch of s.group.children)batch.visible=!batch.userData.detail||s.z<p.z+(this.economy?113:280);
      }
      for(const r of this.rivals){
        const {group,distant,shadowPlane}=r.carObj;
        const gap=r.z-p.z;
        const visible=this.world.visible && gap>-10 && gap<260;
        group.visible=visible&&gap<(this.economy?28:49);
        distant.visible=visible&&!group.visible;
        if(distant.visible){
          distant.position.copy(group.position);distant.rotation.copy(group.rotation);
          distant.children[0].visible=shadowPlane.visible;
        }
      }
      this.skyDome.mat.uniforms.uYaw.value=this.state==="GARAGE"?-2.51:course==='marina'?-.56:0;
      this.updateCamera(dt);
      this.skyDome.mesh.position.copy(this.camera.position);
      if (this.composer) this.composer.render();
      else this.renderer.render(this.scene, this.camera);
    }
  }

  window.addEventListener('DOMContentLoaded', () => new ApexNitroGame());
})();
