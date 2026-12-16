/* 공용 사주 계산 엔진. DOM·원고 조립 없이 브라우저 전역과 CommonJS에서 같은 구현을 쓴다. */
(function(root,factory){
  var api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  else for(var name in api)if(Object.prototype.hasOwnProperty.call(api,name))root[name]=api[name];
})(typeof window!=="undefined"?window:this,function(){
  // ---------- 만세력 엔진 (태양황경 기반: 절기·연/월/일/시주) ----------
  var SJ_S=["갑","을","병","정","무","기","경","신","임","계"],SJ_SH="甲乙丙丁戊己庚辛壬癸";
  var SJ_B=["자","축","인","묘","진","사","오","미","신","유","술","해"],SJ_BH="子丑寅卯辰巳午未申酉戌亥";
  var SJ_TTI=["쥐","소","호랑이","토끼","용","뱀","말","양","원숭이","닭","개","돼지"];
  var SJ_ES=[0,0,1,1,2,2,3,3,4,4]; // 천간 오행(목화토금수=01234)
  var SJ_EB=[4,2,0,0,2,1,1,2,3,3,2,4]; // 지지 오행
  var SJ_BMAIN=[9,5,0,1,4,2,3,5,6,7,4,8]; // 지지 본기 천간 idx
  var SJ_EL=["목","화","토","금","수"];
  // 오행별 전통 상징 — [행운색, 방위, 행운숫자]
  var SJ_LUCK=[["청록·초록","동쪽","3·8"],["빨강·자주","남쪽","2·7"],["노랑·베이에요","중앙","5·10"],["흰색·은색","서쪽","4·9"],["검정·남색","북쪽","1·6"]];
  var SJ_HOUR=["23~01시","01~03시","03~05시","05~07시","07~09시","09~11시","11~13시","13~15시","15~17시","17~19시","19~21시","21~23시"];
  function sjYukhap(b){return (b===0)?1:(b===1)?0:13-b;} // 육합 짝 지지(자축·인해·묘술·진유·사신·오미)
  function sjJdn(y,m,d){var a=Math.floor((14-m)/12),Y=y+4800-a,M=m+12*a-3;
    return d+Math.floor((153*M+2)/5)+365*Y+Math.floor(Y/4)-Math.floor(Y/100)+Math.floor(Y/400)-32045;}
  function sjSunLong(jd){ // 태양 겉보기 황경(도) — VSOP87 절단(Meeus 32.A)+장동+광행차+ΔT. 공식 절기표와 1분 안팎
    var yr=2000+(jd-2451545)/365.25,u,dt;
    if(yr<1941){u=yr-1920;dt=21.2+0.84493*u-0.0761*u*u+0.0020936*u*u*u;}
    else if(yr<1961){u=yr-1950;dt=29.07+0.407*u-u*u/233+u*u*u/2547;}
    else if(yr<1986){u=yr-1975;dt=45.45+1.067*u-u*u/260-u*u*u/718;}
    else if(yr<2005){u=yr-2000;dt=63.86+0.3345*u-0.060374*u*u+0.0017275*u*u*u+0.000651814*u*u*u*u+0.00002373599*u*u*u*u*u;}
    else if(yr<2050){u=yr-2000;dt=62.92+0.32217*u+0.005589*u*u;}
    else{u=(yr-1820)/100;dt=-20+32*u*u-0.5628*(2150-yr);}
    var t=(jd+dt/86400-2451545)/365250,T=t*10,S=SJ_VSOP,L=0,tp=1;
    for(var i=0;i<S.length;i++){var s=0,a=S[i];for(var k=0;k<a.length;k+=3)s+=a[k]*Math.cos(a[k+1]+a[k+2]*t);L+=s*tp;tp*=t;}
    var r=Math.PI/180,Om=(125.04452-1934.136261*T)*r,Ls=(280.4665+36000.7698*T)*r,Lm=(218.3165+481267.8813*T)*r;
    var dpsi=-17.2*Math.sin(Om)-1.32*Math.sin(2*Ls)-0.23*Math.sin(2*Lm)+0.21*Math.sin(2*Om);
    return ((L/1e8/r+180+(-0.09033+dpsi-20.4898)/3600)%360+360)%360;}
  var SJ_VSOP=[[175347046,0,0,3341656,4.6692568,6283.07585,34894,4.6261,12566.1517,3497,2.7441,5753.3849,3418,2.8289,3.5231,3136,3.6277,77713.7715,2676,4.4181,7860.4194,2343,6.1352,3930.2097,1324,0.7425,11506.7698,1273,2.0371,529.691,1199,1.1096,1577.3435,990,5.233,5884.927,902,2.045,26.298,857,3.508,398.149,780,1.179,5223.694,753,2.533,5507.553,505,4.583,18849.228,492,4.205,775.523,357,2.92,0.067,317,5.849,11790.629,284,1.899,796.298,271,0.315,10977.079,243,0.345,5486.778,206,4.806,2544.314,205,1.869,5573.143,202,2.458,6069.777,156,0.833,213.299,132,3.411,2942.463,126,1.083,20.775,115,0.645,0.98,103,0.636,4694.003,102,0.976,15720.839,102,4.267,7.114,99,6.21,2146.17,98,0.68,155.42,86,5.98,161000.69,85,1.3,6275.96,85,3.67,71430.7,80,1.81,17260.15,79,3.04,12036.46,75,1.76,5088.63,74,3.5,3154.69,74,4.68,801.82,70,0.83,9437.76,62,3.98,8827.39,61,1.82,7084.9,57,2.78,6286.6,56,4.39,14143.5,56,3.47,6279.55,52,0.19,12139.55,52,1.33,1748.02,51,0.28,5856.48,49,0.49,1194.45,41,5.37,8429.24,41,2.4,19651.05,39,6.17,10447.39,37,6.04,10213.29,37,2.57,1059.38,36,1.71,2352.87,36,1.78,6812.77,33,0.59,17789.85,30,0.44,83996.85,30,2.74,1349.87,25,3.16,4690.48],
    [628331966747,0,0,206059,2.678235,6283.07585,4303,2.6351,12566.1517,425,1.59,3.523,119,5.796,26.298,109,2.966,1577.344,93,2.59,18849.23,72,1.14,529.69,68,1.87,398.15,67,4.41,5507.55,59,2.89,5223.69,56,2.17,155.42,45,0.4,796.3,36,0.47,775.52,29,2.65,7.11,21,5.34,0.98,19,1.85,5486.78,19,4.97,213.3,17,2.99,6275.96,16,0.03,2544.31,16,1.43,2146.17,15,1.21,10977.08,12,2.83,1748.02,12,3.26,5088.63,12,5.27,1194.45,12,2.08,4694,11,0.77,553.57,10,1.3,6286.6,10,4.24,1349.87,9,2.7,242.73,9,5.64,951.72,8,5.3,2352.87,6,2.65,9437.76,6,4.67,4690.48],
    [52919,0,0,8720,1.0721,6283.0758,309,0.867,12566.152,27,0.05,3.52,16,5.19,26.3,16,3.68,155.42,10,0.76,18849.23,9,2.06,77713.77,7,0.83,775.52,5,4.66,1577.34,4,1.03,7.11,4,3.44,5573.14,3,5.14,796.3,3,6.05,5507.55,3,1.19,242.73,3,6.12,529.69,3,0.31,398.15,3,2.28,553.57,2,4.38,5223.69,2,3.75,0.98],
    [289,5.844,6283.076,35,0,0,17,5.49,12566.15,3,5.2,155.42,1,4.72,3.52,1,5.3,18849.23,1,5.97,242.73],
    [114,3.142,0,8,4.13,6283.08,1,3.84,12566.15],[1,3.14,0]];
  function sjJdKST(y,mo,d,h,mi){return sjJdn(y,mo,d)-0.5+((h||0)+(mi||0)/60-9)/24;} // KST→UT 포함 JD
  // 같은 해·황경의 순수 계산은 재사용한다. 두 탐색의 반복 횟수와 정밀도는 그대로 둔다.
  var SJ_TERM_CACHE={},SJ_IPCHUN_CACHE={};
  function sjIpchun(y){ // y년 입춘(황경 315°) KST JD
    if(y in SJ_IPCHUN_CACHE)return SJ_IPCHUN_CACHE[y];
    var lo=sjJdKST(y,2,2,0,0),hi=sjJdKST(y,2,7,0,0);
    for(var i=0;i<40;i++){var mid=(lo+hi)/2,L=sjSunLong(mid);
      (L>=315&&L<330)?hi=mid:lo=mid;}
    return SJ_IPCHUN_CACHE[y]=(lo+hi)/2;}
  // 24절기 일반형 — 황경 deg 에 태양이 닿는 순간(KST JD). sjIpchun(315°)의 일반화.
  // 315°(입춘)처럼 연초 근사일이 한 해를 넘기는 값은 한 해 빼준다.
  function sjTermJd(y,deg){
    var key=y+","+deg;if(key in SJ_TERM_CACHE)return SJ_TERM_CACHE[key];
    var approx=79+deg*365.2422/360; if(approx>365.2422)approx-=365.2422;
    var lo=sjJdKST(y,1,1,0,0)+approx-5, hi=lo+10;
    var norm=function(x){return ((x%360)+360)%360;};
    for(var i=0;i<60;i++){var mid=(lo+hi)/2;
      (norm(sjSunLong(mid)-deg)<180)?hi=mid:lo=mid;}
    return SJ_TERM_CACHE[key]=(lo+hi)/2;}
  // 절기 24개 — [이름, 황경]. 입춘(315°)부터 한 해가 시작한다.
  var SJ_TERM=[["입춘",315],["우수",330],["경칩",345],["춘분",0],["청명",15],["곡우",30],
    ["입하",45],["소만",60],["망종",75],["하지",90],["소서",105],["대서",120],
    ["입추",135],["처서",150],["백로",165],["추분",180],["한로",195],["상강",210],
    ["입동",225],["소설",240],["대설",255],["동지",270],["소한",285],["대한",300]];
  // 시·도 대표 도시의 시청 경도(동경, 소수 둘째 자리). 도 전체의 출생지를 대신하는 근삿값이다.
  var SJ_REGIONS=[["서울","서울",126.98],["부산","부산",129.08],["대구","대구 동인청사",128.60],["인천","인천",126.71],
    ["광주","광주",126.85],["대전","대전",127.38],["울산","울산",129.31],["세종","세종",127.29],
    ["경기","수원",127.03],["강원","춘천",127.73],["충북","청주",127.49],["충남","천안",127.11],
    ["전북","전주",127.15],["전남","목포",126.39],["경북","안동",128.73],["경남","창원",128.68],["제주","제주",126.53]];
  function sjRegion(key){
    if(key==="unknown")return {name:"해외/모름",city:"",longitude:null,min:-30};
    var r=SJ_REGIONS[0];for(var i=0;i<SJ_REGIONS.length;i++)if(SJ_REGIONS[i][0]===key){r=SJ_REGIONS[i];break;}
    return {name:r[0],city:r[1],longitude:r[2],min:Math.round((r[2]-135)*400)/100};}
  function sjPillars(y,mo,d,h,mi,tCorr){
    var jd=sjJdKST(y,mo,d,h,mi);
    var yy=(jd<sjIpchun(y))?y-1:y;
    var ys=((yy-4)%10+10)%10,yb=((yy-4)%12+12)%12;
    var L=sjSunLong(jd),mIdx=Math.floor((((L-315)%360)+360)%360/30); // 0=인월
    var ms=((ys%5)*2+2+mIdx)%10,mb=(mIdx+2)%12;
    var dayN=sjJdn(y,mo,d),di=(((dayN-2451545)+54)%60+60)%60,ds=di%10,db=di%12;
    var hp=null;
    // 숫자는 경도 보정 분(부호 포함), 기존 도구의 true/false는 종전 −30/0분을 유지한다.
    if(h!=null&&h!==""){var t=(+h)*60+(+mi||0)+(typeof tCorr==="number"?tCorr:tCorr?-30:0),t2=((t%1440)+1440)%1440;
      var hIdx=Math.floor(((t2+60)%1440)/120);
      // 밤 23시 이후(야자시): 일주는 당일 유지, 시 천간은 다음 날 자시의 것(야자시·정자시 어느 쪽이든 시주는 같다)
      var hd=(ds+Math.floor((t+60)/1440))%10;
      hp={s:((hd%5)*2+hIdx)%10,b:hIdx};}
    return {y:{s:ys,b:yb},m:{s:ms,b:mb},d:{s:ds,b:db},h:hp,tti:SJ_TTI[yb]};}
  // 신강·신약 판정 (월령·득지 가중) → 억부용신 추출
  function sjStrength(p){
    var de=SJ_ES[p.d.s],sup=0,drain=0;
    function add(el,w){ // 나를 돕는 힘: 같은 오행(비겁) + 나를 생하는 오행(인성)
      if(el===de||(el+1)%5===de)sup+=w; else drain+=w;}
    add(SJ_EB[p.m.b],3);            // 월지 = 월령, 가장 큼
    add(SJ_EB[p.d.b],2);            // 일지 = 득지
    add(SJ_ES[p.m.s],1.5);
    add(SJ_ES[p.y.s],1); add(SJ_EB[p.y.b],1);
    if(p.h){add(SJ_ES[p.h.s],1); add(SJ_EB[p.h.b],1);}
    var tot=sup+drain,ratio=tot?sup/tot:0.5;
    var strong=ratio>=0.5;
    // 억부용신: 신강이면 덜어내는 오행(식상·재성·관성), 신약이면 돕는 오행(인성·비겁)
    var yong = strong ? (de+1)%5 : (de+4)%5;   // 신강→식상(내가 생하는) / 신약→인성(나를 생하는)
    var yong2= strong ? (de+2)%5 : de;          // 보조: 신강→재성 / 신약→비겁
    return {strong:strong,ratio:ratio,yong:yong,yong2:yong2,de:de};
  }
  // 십이운성 — 일간이 각 지지에서 갖는 기운의 단계 (양간 순행 / 음간 역행)
  var SJ_UN=["장생","목욕","관대","건록","제왕","쇠","병","사","묘","절","태","양"];
  var SJ_JS=[11,6,2,9,2,9,5,0,8,3]; // 천간별 장생 지지
  function sjUnseong(s,b){var js=SJ_JS[s];return SJ_UN[(s%2===0)?((b-js+12)%12):((js-b+12)%12)];}
  // 신살 — 룩업 테이블 (일간·삼합 기준)
  var SJ_CHEONEUL={0:[1,7],4:[1,7],6:[1,7],1:[0,8],5:[0,8],2:[11,9],3:[11,9],8:[5,3],9:[5,3],7:[6,2]};
  var SJ_MUNCHANG=[5,6,8,9,8,9,11,0,2,3];
  // 공망(空亡): 일주가 속한 순(旬)에서 짝을 얻지 못한 두 지지. start=순의 첫 지지(갑과 짝인 지지)
  var SJ_SUN={0:"갑자순",10:"갑술순",8:"갑신순",6:"갑오순",4:"갑진순",2:"갑인순"};
  function sjGongmang(s,b){var st=(b-s+12)%12;return {sun:SJ_SUN[st],start:st,empty:[(st+10)%12,(st+11)%12]};}
  // 종합 점수와 네 항목 점수의 평균이 어긋나 보이지 않게: 항목 사이 벌어진 폭은 두고 평균만 종합 점수에 맞춘다(각 30~99 안에서)
  function subBal(score,vals){var n=vals.length,m=vals.reduce(function(a,b){return a+b;},0)/n,
    raw=vals.map(function(v){return score+v-m;}),
    out=raw.map(function(v){return Math.max(30,Math.min(99,Math.round(v)));}),
    diff=score*n-out.reduce(function(a,b){return a+b;},0),k=0,
    ord=raw.map(function(v,i){return i;}).sort(function(a,b){return diff>0?(raw[b]-out[b])-(raw[a]-out[a]):(out[b]-raw[b])-(out[a]-raw[a]);});
    while(diff!==0&&k++<500){for(var j=0;j<n&&diff!==0;j++){var i=ord[j],s=diff>0?1:-1;if(out[i]+s>=30&&out[i]+s<=99){out[i]+=s;diff-=s;}}}
    return out;}
  var GH_GRP={비견:"비",겁재:"비",식신:"식",상관:"식",편재:"재",정재:"재",편관:"관",정관:"관",편인:"인",정인:"인"};
  function ghTg(p){var ds=p.d.s,c={재:0,관:0,식:0,인:0,비:0}; // 일간을 뺀 천간과 지지 본기의 십성 무리별 개수
    [p.y.s,p.m.s].concat(p.h?[p.h.s]:[]).forEach(function(s){c[GH_GRP[sjTenGod(ds,s)]]++;});
    [p.y.b,p.m.b,p.d.b].concat(p.h?[p.h.b]:[]).forEach(function(b){c[GH_GRP[sjTenGod(ds,SJ_BMAIN[b])]]++;});
    return c;}
  function ghEl(p){var c=[0,0,0,0,0];[p.y,p.m,p.d].concat(p.h?[p.h]:[]).forEach(function(x){c[SJ_ES[x.s]]++;c[SJ_EB[x.b]]++;});return c;}
  var GH_YB={비견:74,겁재:62,식신:88,상관:70,편재:80,정재:85,편관:60,정관:86,편인:68,정인:84};
  // 그해 점수 — 신년운세 도구와 같은 식: 십성 기본점수 + 띠·일지와 태세의 삼합·육합 +5 / 충 -6, 40~97
  function ghYear(p,Y){var ys=((Y-4)%10+10)%10,yb=((Y-4)%12+12)%12,rel=sjTenGod(p.d.s,ys),sc=GH_YB[rel];
    [p.y.b,p.d.b].forEach(function(b){if(b%4===yb%4&&b!==yb)sc+=5;else if(sjYukhap(b)===yb)sc+=5;else if(Math.abs(b-yb)===6)sc-=6;});
    return {rel:rel,score:Math.max(40,Math.min(97,sc))};}
  var SJ_YANGIN={0:3,2:6,4:6,6:9,8:0};
  function sjSamhap(b){return b%4;} // 0:신자진 1:사유축 2:인오술 3:해묘미 (지지 index%4 그룹)
  var SJ_DOHWA={2:3,0:9,1:6,3:0},SJ_YEOKMA={2:8,0:2,1:11,3:5},SJ_HWAGAE={2:10,0:4,1:1,3:7};
  var SJ_BAEKHO=["갑진","을미","병술","정축","무진","임술","계축"],SJ_GWAEGANG=["경진","경술","임진","무술"];
  function sjSeason(b){return [3,3,0,0,0,1,1,1,2,2,2,3][b];}
  function sjCelebFeat(p){var c=[0,0,0,0,0];[p.y,p.m,p.d].forEach(function(x){c[SJ_ES[x.s]]++;c[SJ_EB[x.b]]++;});return {ds:p.d.s,db:p.d.b,mb:p.m.b,el:c};}
  // 분야별 대운 그래프(2026-10-09, 경쟁 서비스 벤치마킹) — 대운마다 0~100 참고 점수.
  // 기본 50 + 대운 천간이 용신 15(보조 8)·지지가 용신 10(보조 5). 분야 별: 재물=재성+20·식상+10·비겁-10 / 애정=배우자 별(남 재성·여 관성)+20·일지와 합+10·충-10 /
  // 건강=인성+10·비겁+5·일지와 충-15·편관-10 / 학업·일=인성+15·관성+15·식상+5. 지지는 본기 십성으로 절반만 센다. 종합=네 분야 평균
  function sjDuScores(du,ds,dbr,yEl,y2El,male){
    var G={비견:"비겁",겁재:"비겁",식신:"식상",상관:"식상",편재:"재성",정재:"재성",편관:"관성",정관:"관성",편인:"인성",정인:"인성"},S={all:[],money:[],love:[],health:[],work:[]};
    var cl=function(v){return Math.max(5,Math.min(95,Math.round(v)));};
    du.forEach(function(d){var gs=G[d.tg],gb=G[sjTenGod(ds,SJ_BMAIN[d.b])],es=SJ_EL[SJ_ES[d.s]],eb=SJ_EL[SJ_EB[d.b]];
      var has=function(g){return (gs===g?1:0)+(gb===g?0.5:0);},base=50+(es===yEl?15:es===y2El?8:0)+(eb===yEl?10:eb===y2El?5:0);
      var ch=Math.abs(d.b-dbr)===6,hp=sjYukhap(dbr)===d.b||(d.b%4===dbr%4&&d.b!==dbr);
      var m=cl(base+20*has("재성")+10*has("식상")-10*has("비겁")),l=cl(base+20*has(male?"재성":"관성")+(hp?10:0)-(ch?10:0)),
        h=cl(base+10*has("인성")+5*has("비겁")-(ch?15:0)-(d.tg==="편관"?10:0)),w=cl(base+15*has("인성")+15*has("관성")+5*has("식상"));
      S.money.push(m);S.love.push(l);S.health.push(h);S.work.push(w);S.all.push(Math.round((m+l+h+w)/4));});
    return S;}
  // 2026-10-09 신살 4종 추가(검색 많은 순 현침·홍염·귀문·원진). 유파마다 표가 달라 널리 쓰는 것을 따른다 — content_sinsal.js 와 같은 값(빌드가 대조)
  var SJ_HONGYEOM=[6,6,2,7,4,4,10,9,0,8];            // 일간별 홍염 지지(갑·을 오, 병 인, 정 미, 무·기 진, 경 술, 신 유, 임 자, 계 신)
  var SJ_HYEONCHIM_S=[0,7],SJ_HYEONCHIM_B=[3,6,8];   // 현침 글자: 천간 갑·신(辛), 지지 묘·오·신(申) — 사주에 2개 이상
  var SJ_GWIMUN=[[0,9],[1,6],[2,7],[3,8],[4,11],[5,10]],SJ_WONJIN=[[0,7],[1,6],[2,9],[3,8],[4,11],[5,10]];  // 일지와 다른 지지의 짝
  function sjSinsal(p){
    var ds=p.d.s,found=[],bs=[p.y.b,p.m.b,p.d.b];if(p.h)bs.push(p.h.b);
    var ce=SJ_CHEONEUL[ds]||[];if(bs.some(function(b){return ce.indexOf(b)>=0;}))found.push("천을귀인");
    if(bs.indexOf(SJ_MUNCHANG[ds])>=0)found.push("문창귀인");
    var base=sjSamhap(p.y.b),base2=sjSamhap(p.d.b);
    if(bs.indexOf(SJ_DOHWA[base])>=0||bs.indexOf(SJ_DOHWA[base2])>=0)found.push("도화살");
    if(bs.indexOf(SJ_YEOKMA[base])>=0||bs.indexOf(SJ_YEOKMA[base2])>=0)found.push("역마살");
    if(bs.indexOf(SJ_HWAGAE[base])>=0||bs.indexOf(SJ_HWAGAE[base2])>=0)found.push("화개살");
    if(SJ_YANGIN[ds]!==undefined&&bs.indexOf(SJ_YANGIN[ds])>=0)found.push("양인살");
    var dj=SJ_S[p.d.s]+SJ_B[p.d.b];
    if(SJ_BAEKHO.indexOf(dj)>=0)found.push("백호대살");
    if(SJ_GWAEGANG.indexOf(dj)>=0)found.push("괴강살");
    if(bs.indexOf(SJ_HONGYEOM[ds])>=0)found.push("홍염살");
    var ss=[p.y.s,p.m.s,p.d.s];if(p.h)ss.push(p.h.s);
    if(ss.filter(function(x){return SJ_HYEONCHIM_S.indexOf(x)>=0;}).length+bs.filter(function(x){return SJ_HYEONCHIM_B.indexOf(x)>=0;}).length>=2)found.push("현침살");
    var others=bs.slice();others.splice(2,1);   // 일지와 나머지 지지
    var pair=function(T){return others.some(function(o){return T.some(function(t){return (t[0]===p.d.b&&t[1]===o)||(t[1]===p.d.b&&t[0]===o);});});};
    if(pair(SJ_GWIMUN))found.push("귀문관살");
    if(pair(SJ_WONJIN))found.push("원진살");
    return found;
  }
  /* 2026-10-24 신살 25종 더(네이버 태극귀인 9,040·장성살 6,010·반안살 5,620 등). 기준표는 출처 3곳 대조(고란·상문·조객·탕화는 갈려 다수 쪽).
     사주 결과 목록(sjSinsal)에는 넣지 않는다 — 12신살은 누구 사주에나 몇 개씩 붙어 결과가 어수선해진다. 신살 페이지의 계산 칸에서만 쓴다.
     12신살(겁·재·천·지·월·망신·장성·반안·육해) 키 = 지지번호%4 묶음, 귀인 = 일간·월지 기준, 상문·조객·고신·과숙 = 연지, 탕화 = 일지, 고란·효신 = 일주 */
  var SJ_SIN_MORE={geopsal:{0:5,1:2,2:11,3:8},jaesal:{0:6,1:3,2:0,3:9},cheonsal:{0:7,1:4,2:1,3:10},jisal:{0:8,1:5,2:2,3:11},wolsal:{0:10,1:7,2:4,3:1},mangsin:{0:11,1:8,2:5,3:2},jangseong:{0:0,1:9,2:6,3:3},banan:{0:1,1:10,2:7,3:4},yukhae:{0:3,1:0,2:9,3:6},taegeuk:{0:[0,6],1:[0,6],2:[3,9],3:[3,9],4:[1,4,7,10],5:[1,4,7,10],6:[2,11],7:[2,11],8:[5,8],9:[5,8]},cheondeok:{0:{branch:5},1:{stem:6},2:{stem:3},3:{branch:8},4:{stem:8},5:{stem:7},6:{branch:11},7:{stem:0},8:{stem:9},9:{branch:2},10:{stem:2},11:{stem:1}},woldeok:{0:8,1:6,2:2,3:0},hakdang:{0:11,1:6,2:2,3:9,4:2,5:9,6:5,7:0,8:8,9:3},amnok:{0:11,1:10,2:8,3:7,4:8,5:7,6:5,7:4,8:2,9:1},geumyeo:{0:4,1:5,2:7,3:8,4:7,5:8,6:10,7:11,8:1,9:2},cheonui:{0:11,1:0,2:1,3:2,4:3,5:4,6:5,7:6,8:7,9:8,10:9,11:10},goran:["갑인","을사","정사","무신","신해"],nakjeong:{0:5,1:0,2:8,3:10,4:3,5:5,6:0,7:8,8:10,9:3},sangmun:{0:2,1:3,2:4,3:5,4:6,5:7,6:8,7:9,8:10,9:11,10:0,11:1},jogaek:{0:10,1:11,2:0,3:1,4:2,5:3,6:4,7:5,8:6,9:7,10:8,11:9},geupgak:{0:[1,4],1:[1,4],2:[11,0],3:[11,0],4:[11,0],5:[3,7],6:[3,7],7:[3,7],8:[2,10],9:[2,10],10:[2,10],11:[1,4]},gosin:{0:2,1:2,2:5,3:5,4:5,5:8,6:8,7:8,8:11,9:11,10:11,11:2},gwasuk:{0:10,1:10,2:1,3:1,4:1,5:4,6:4,7:4,8:7,9:7,10:7,11:10},tanghwa:{1:[6,7,10],2:[5,8],6:[1,4,6]},hyosin:["갑자","을해","병인","정묘","무오","기사","경진","경술","신축","신미","임신","계유"]};
  var SJ_SIN12=["geopsal","jaesal","cheonsal","jisal","wolsal","mangsin","jangseong","banan","yukhae"];
  function sjSinsalMore(p){
    var T=SJ_SIN_MORE,ds=p.d.s,yb=p.y.b,mb=p.m.b,db=p.d.b,bs=[yb,mb,db],ss=[p.y.s,p.m.s,ds],found=[];if(p.h){bs.push(p.h.b);ss.push(p.h.s);}
    var has=function(list,v){return [].concat(v).some(function(x){return list.indexOf(x)>=0;});},but=function(skip){return bs.filter(function(b,i){return i!==skip;});};
    SJ_SIN12.forEach(function(en){if(has(bs,[T[en][yb%4],T[en][db%4]]))found.push(en);});
    ["taegeuk","hakdang","amnok","geumyeo","nakjeong"].forEach(function(en){if(has(bs,T[en][ds]))found.push(en);});
    var cd=T.cheondeok[mb];if(cd.stem!==undefined?ss.indexOf(cd.stem)>=0:bs.indexOf(cd.branch)>=0)found.push("cheondeok");
    if(ss.indexOf(T.woldeok[mb%4])>=0)found.push("woldeok");
    if(has(but(1),T.cheonui[mb]))found.push("cheonui");
    if(has([db].concat(p.h?[p.h.b]:[]),T.geupgak[mb]))found.push("geupgak");
    ["sangmun","jogaek","gosin","gwasuk"].forEach(function(en){if(has(but(0),T[en][yb]))found.push(en);});
    if(T.tanghwa[db]&&has(but(2),T.tanghwa[db]))found.push("tanghwa");
    var dj=SJ_S[ds]+SJ_B[db];["goran","hyosin"].forEach(function(en){if(T[en].indexOf(dj)>=0)found.push(en);});
    return found;}
  /* 지장간 — 지지 속에 숨은 천간. 지지마다 [천간 번호, 일수] 를 여기·중기·정기 순으로 둔다(일수 합 30).
     마지막이 정기(본기)라 SJ_BMAIN 과 같다(verify 가 대조). 자·오·해 등 일부는 학파에 따라 적는 방식이 달라 동네보살은 널리 쓰는 표를 따른다 */
  var SJ_JJG=[[[8,10],[9,20]],[[9,9],[7,3],[5,18]],[[4,7],[2,7],[0,16]],[[0,10],[1,20]],[[1,9],[9,3],[4,18]],[[4,7],[6,7],[2,16]],
    [[2,10],[5,9],[3,11]],[[3,9],[1,3],[5,18]],[[4,7],[8,7],[6,16]],[[6,10],[7,20]],[[7,9],[3,3],[4,18]],[[4,7],[0,7],[8,16]]];
  /* 대운 시작 — 남자·양년(연간이 짝수 번호) 또는 여자·음년은 순행, 그 반대는 역행.
     월이 바뀌는 절입 순간까지 분 단위로 센다. 3일=1년, 1일=4개월, 2시간=10일(환산 한 달=30일).
     su는 종전 반올림·1~10 제한을 유지한 대운수이며 실제 세는나이와 구분한다.
     m60 은 월주가 60갑자에서 몇 번째인지(대운 간지는 여기서 한 칸씩 앞뒤로 간다) */
  function sjDaeunStart(p,male,jd0){
    var fwd=(p.y.s%2===0)===male;
    var birth=new Date(Math.round((jd0-2440587.5)*86400000)+9*3600000),y=birth.getUTCFullYear(),termJd=null,gap=Infinity;
    for(var yy=y-1;yy<=y+1;yy++)for(var i=0;i<SJ_TERM.length;i+=2){
      var jd=sjTermJd(yy,SJ_TERM[i][1]),dt=(jd-jd0)*(fwd?1:-1);
      // 절입 순간과 정확히 같으면 양쪽 모두 0. 부동소수점 오차(1ms 미만)만 허용한다.
      if(dt>=-1e-8&&dt<gap){gap=Math.max(0,dt);termJd=jd;}}
    var minutes=Math.round(gap*1440),days=minutes/1440,years=Math.floor(minutes/4320),months=Math.floor(minutes%4320/360),spanDays=Math.floor(minutes%360/12),spanMinutes=minutes%12*120;
    var su=Math.max(1,Math.min(10,Math.round(days/3)));
    var m60=0;for(var k=0;k<60;k++)if(k%10===p.m.s&&k%12===p.m.b){m60=k;break;}
    return {fwd:fwd,days:days,su:su,m60:m60,termJd:termJd,years:years,months:months,spanDays:spanDays,spanMinutes:spanMinutes,
      start:sjDaeunDate(birth.getTime(),years*12+months,spanDays,spanMinutes)};}
  // 달력의 연·월을 먼저 더한다. 월말·윤일은 도착 월의 말일로 맞춘 뒤 일·분을 더한다(KST 달력을 UTC 슬롯에 담음).
  function sjDaeunDate(ms,months,days,minutes){var t=new Date(ms),d=t.getUTCDate();t.setUTCDate(1);t.setUTCMonth(t.getUTCMonth()+months);
    var last=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate();t.setUTCDate(Math.min(d,last));
    t.setUTCDate(t.getUTCDate()+(days||0));t.setUTCMinutes(t.getUTCMinutes()+(minutes||0));return t.getTime();}
  function sjDaeunYm(ms){var t=new Date(ms);return t.getUTCFullYear()+"년 "+(t.getUTCMonth()+1)+"월";}
  function sjDaeunIntro(da){return "첫 대운은 "+da.years+"년 "+da.months+"개월 뒤인 "+sjDaeunYm(da.start)+" 무렵부터 들어와요";}
  // 격국 — 월지 본기의 십성으로 판정
  var SJ_GYEOK={"비견":"건록격","겁재":"양인격","식신":"식신격","상관":"상관격","편재":"편재격","정재":"정재격","편관":"편관격","정관":"정관격","편인":"편인격","정인":"정인격"};
  function sjTenGod(dayS,otherS){ // 십성
    var de=SJ_ES[dayS],oe=SJ_ES[otherS],same=(dayS%2)===(otherS%2);
    if(de===oe)return same?"비견":"겁재";
    if((de+1)%5===oe)return same?"식신":"상관";
    if((de+2)%5===oe)return same?"편재":"정재";
    if((oe+2)%5===de)return same?"편관":"정관";
    return same?"편인":"정인";}
  /* 사주 결과 '상위 N%' — 1950~2009년생 모든 날짜 × 12시진(262,980건; 시각 모름은 날짜 21,915건)을 이 엔진으로 돌려 센
     십성 무리(비겁·식상·재성·관성·인성)별 칸 수 분포(h: 시각 있음 7칸, n: 시각 모름 5칸). 지어낸 순위가 아니다.
     tools/sajupct/make_pct.js 가 만들고 verify.js 가 표본으로 다시 재서 맞춰 본다 */
  var SJ_PCT={h:[[57009,95468,70369,30390,8131,1435,167,11],[58711,93694,69691,30357,8735,1601,181,10],[57355,94854,70340,30761,8187,1335,142,6],[55827,96037,71867,30102,7775,1262,106,4],[57820,94638,70081,30290,8436,1540,166,9]],
    n:[[7334,8778,4449,1185,157,12,0,0],[7324,8790,4451,1176,163,11,0,0],[7335,8786,4451,1168,165,10,0,0],[7325,8801,4439,1169,171,10,0,0],[7328,8787,4465,1161,163,11,0,0]]};
  var SJ_GRP5=["비겁","식상","재성","관성","인성"];
  // 칸 수가 c 이상인 사람의 비율(%) = "상위 N%". 1 아래는 1로 둔다
  function sjPct(gi,c,hasH){var a=SJ_PCT[hasH?"h":"n"][gi],t=0,s=0;for(var i=0;i<a.length;i++){t+=a[i];if(i>=c)s+=a[i];}return Math.max(1,Math.round(s/t*100));}
  // 칸이 하나 이상인 무리 가운데 드문 순서로 셋. 평범한 값(상위 60% 밖)은 빼되, 하나도 없으면 가장 드문 하나는 보여 준다
  function sjPcList(G,hasH){
    return SJ_GRP5.map(function(k,i){return {k:k,c:G[k],v:sjPct(i,G[k],hasH)};}).filter(function(x){return x.c>0;}).sort(function(a,b){return a.v-b.v||b.c-a.c;})
      .filter(function(x,i){return x.v<=60||i===0;}).slice(0,3);}
  /* 열두 달 가운데 힘이 실리는 달(점수 3 이상 가운데 높은 셋)·아낄 달(0 아래 가운데 낮은 둘) — 한 장 요약과 '달마다 흐름'이 같은 달을 말하게(2026-10-12 검수: 둘이 달랐음). 보여 줄 땐 달 순서 */
  function sjMonthPick(M){var byI=function(a,b){return a.i-b.i;};
    return {best:M.filter(function(x){return x.sc>=3&&!x.ch;}).sort(function(a,b){return b.sc-a.sc||a.i-b.i;}).slice(0,3).sort(byI),
      worst:M.filter(function(x){return x.sc<0;}).sort(function(a,b){return a.sc-b.sc||a.i-b.i;}).slice(0,2).sort(byI)};}
  // 궁합 점수 분포(35~99점 칸별 개수) — tools/sajupct/make_gh_pct.js 로 1950~2009년생 짝 20만 쌍(시각 모름)을 같은 점수 함수로 돌린 값
  var GH_PCT=[0,0,0,0,0,0,0,0,227,0,0,142,0,200,0,244,767,0,137,1155,2993,638,0,1865,1137,2806,355,2208,7071,1180,1881,9940,11236,5851,767,5895,9585,10310,3961,3874,8049,11389,7415,6244,4925,6630,7618,2893,5936,9139,2851,4699,2301,5319,6481,1486,1381,2029,2099,4092,965,1938,1146,1106,5444];
  function ghPct(sc){var t=0,c=0;for(var i=0;i<GH_PCT.length;i++){t+=GH_PCT[i];if(i+35>=sc)c+=GH_PCT[i];}return Math.max(1,Math.round(c/t*100));}
  var TF_BASE={"비견":78,"겁재":62,"식신":85,"상관":68,"편재":80,"정재":83,"편관":58,"정관":82,"편인":65,"정인":84};
  function tfGrade(s){return s>=85?"대길":s>=75?"길":s>=60?"평온":"주의";}
  /* 오늘 점수 — (내 일간 ds, 내 일지 db, 필요한 기운 yong)과 오늘 일진 today 로 정해진다. tfToday 와 상위 %(tfPct)가 같이 쓴다 */
  function tfScore(ds,db,yong,today){
    var score=TF_BASE[sjTenGod(ds,today.d.s)],tB=today.d.b,art="";
    if(db%4===tB%4&&db!==tB){score+=8;art="삼합";}
    else if(Math.abs(db-tB)===6){score-=10;art="충";}
    else if(sjYukhap(db)===tB){score+=6;art="육합";}
    var todayEl=SJ_ES[today.d.s],yongHit=todayEl===yong,yongClash=(todayEl+2)%5===yong;
    if(yongHit)score+=5;else if(yongClash)score-=3;
    return {score:Math.max(35,Math.min(98,score)),art:art,todayEl:todayEl,yongHit:yongHit,yongClash:yongClash};}
  /* 2027 길일 — 절기 달마다 점수 높은 3일(일지 충·공망 날 제외). PDF(tools/pdf2027/lib.js)와 사이트 결과 화면이 같이 쓴다 */
  function sjGoodDays(ds,db,yong,gong,year){
    var W="일월화수목금토",GM5=["비겁","식상","재성","관성","인성"],out=[],kd=function(jd){return new Date(Math.round((jd-2440587.5)*86400000)+9*3600000);};
    for(var i=0;i<12;i++){
      var a=kd(sjTermJd(i>=11?year+1:year,(315+30*i)%360)),z=kd(sjTermJd(i>=10?year+1:year,(345+30*i)%360)),days=[];
      for(var t=Date.UTC(a.getUTCFullYear(),a.getUTCMonth(),a.getUTCDate())+86400000;t<Date.UTC(z.getUTCFullYear(),z.getUTCMonth(),z.getUTCDate());t+=86400000){
        var dd=new Date(t),td=sjPillars(dd.getUTCFullYear(),dd.getUTCMonth()+1,dd.getUTCDate(),null,0,false);
        if(Math.abs(db-td.d.b)===6||gong.indexOf(td.d.b)>=0)continue;
        var r=tfScore(ds,db,yong,td),t10=sjTenGod(ds,td.d.s),g=GM5[Math.floor(["비견","겁재","식신","상관","편재","정재","편관","정관","편인","정인"].indexOf(t10)/2)];
        days.push({t:t,md:(dd.getUTCMonth()+1)+"/"+dd.getUTCDate(),w:W[dd.getUTCDay()],ko:SJ_S[td.d.s]+SJ_B[td.d.b],tg:t10,sc:r.score,
          use:r.art==="육합"?"관계·약속":g==="인성"?"문서·공부·부탁":r.art==="삼합"?"사람·발표·만남":g==="재성"?"돈·정산":g==="관성"?"일·평가":g==="식상"?"발표·표현":"함께하는 일"});}
      out.push(days.sort(function(x,y){return y.sc-x.sc||x.t-y.t;}).slice(0,3).sort(function(x,y){return x.t-y.t;}).map(function(x){return {md:x.md,w:x.w,ko:x.ko,tg:x.tg,sc:x.sc,use:x.use};}));}
    return out;}
  function tfToday(y,m,d,now){
    now=now||new Date();
    var me=sjPillars(y,m,d,null,0,false),today=sjPillars(now.getFullYear(),now.getMonth()+1,now.getDate(),null,0,false);
    var st=sjStrength(me),r=tfScore(me.d.s,me.d.b,st.yong,today);
    return {me:me,today:today,rel:sjTenGod(me.d.s,today.d.s),score:r.score,grade:tfGrade(r.score),art:r.art,st:st,todayEl:r.todayEl,yongHit:r.yongHit,yongClash:r.yongClash};}
  // 1950~2009년생(시각 모름) 60일주 × 필요한 기운(목화토금수) 칸별 사람 수 — tools/sajupct/make_tf_pct.js 로 잰 값
  var TF_PCT=[[0,178,0,0,187],[0,56,0,0,309],[184,0,181,0,0],[186,0,179,0,0],[0,131,0,234,0],[0,132,0,233,0],[0,0,269,0,96],[0,0,128,0,237],[183,0,0,182,0],[182,0,0,183,0],[0,55,0,0,310],[0,178,0,0,187],[303,0,62,0,0],[305,0,60,0,0],[0,269,0,96,0],[0,269,0,96,0],[0,0,130,0,235],[0,0,269,0,96],[58,0,0,307,0],[59,0,0,306,0],[0,56,0,0,309],[0,55,0,0,310],[305,0,60,0,0],[305,0,60,0,0],[0,268,0,97,0],[0,133,0,232,0],[0,0,269,0,96],[0,0,269,0,96],[59,0,0,306,0],[59,0,0,306,0],[0,56,0,0,309],[0,56,0,0,309],[307,0,59,0,0],[306,0,60,0,0],[0,135,0,231,0],[0,271,0,95,0],[0,0,274,0,92],[0,0,131,0,235],[57,0,0,309,0],[59,0,0,307,0],[0,56,0,0,310],[0,55,0,0,311],[183,0,183,0,0],[307,0,59,0,0],[0,270,0,96,0],[0,271,0,95,0],[0,0,129,0,237],[0,0,268,0,97],[180,0,0,185,0],[58,0,0,307,0],[0,174,0,0,191],[0,174,0,0,191],[305,0,60,0,0],[186,0,179,0,0],[0,132,0,233,0],[0,133,0,232,0],[0,0,127,0,238],[0,0,129,0,236],[58,0,0,307,0],[180,0,0,185,0]];
  // 오늘 이 점수 이상인 사람의 비율(상위 N%) — 같은 날 모든 1950~2009년생을 같은 식으로 매긴 것
  function tfPct(score,today){var t=0,c=0;for(var i=0;i<60;i++)for(var e=0;e<5;e++){var n=TF_PCT[i][e];if(!n)continue;t+=n;if(tfScore(i%10,i%12,e,today).score>=score)c+=n;}return Math.max(1,Math.round(c/t*100));}
  /* 출생 당시 한국 시계가 지금 표준시(UTC+9)와 몇 분 달랐나.
     IANA tzdb Asia/Seoul·Rule ROK 기준: 1954-03-21~1961-08-10 표준시 UTC+8:30, 서머타임 +1시간.
     1987·88년 기간은 tzdb·국가기록원·언론 기록이 같다. 1948~60년 기간은 tzdb 날짜를 쓰되
     국가기록원은 "1949~1961년, 대개 5~9월"로만 적어 기록마다 조금 다르다.
     https://data.iana.org/time-zones/tzdb/asia — [시작 현지 시각, 종료 직전 현지 시각]. 24:00은 다음 날 00:00으로 적는다. */
  var KR_DST=[["1948-06-01T00:00","1948-09-13T00:00"],["1949-04-03T00:00","1949-09-11T00:00"],["1950-04-01T00:00","1950-09-10T00:00"],["1951-05-06T00:00","1951-09-09T00:00"],
    ["1955-05-05T00:00","1955-09-09T00:00"],["1956-05-20T00:00","1956-09-30T00:00"],["1957-05-05T00:00","1957-09-22T00:00"],["1958-05-04T00:00","1958-09-21T00:00"],
    ["1959-05-03T00:00","1959-09-20T00:00"],["1960-05-01T00:00","1960-09-18T00:00"],["1987-05-10T02:00","1987-10-11T03:00"],["1988-05-08T02:00","1988-10-09T03:00"]];
  function krClockShift(y,m,d,h,mi){
    var k=Date.UTC(y,m-1,d,h==null?12:h,mi||0),dst=false;
    // 1954년 자정에 23:30으로 되돌린 30분은 변경 후 UTC+8:30으로 해석한다. 1961년 전환도 현지 자정이다.
    var std830=k>=Date.UTC(1954,2,20,23,30)&&k<Date.UTC(1961,7,10);
    KR_DST.forEach(function(r){
      // 종료 때 반복되는 한 시간은 표준시로 해석하므로 종료 직전 시각에서 60분을 뺀다.
      if(k>=Date.parse(r[0]+"Z")&&k<Date.parse(r[1]+"Z")-3600000)dst=true;});
    return {min:(std830?-30:0)+(dst?60:0),dst:dst,std830:std830};}
  function sjKst(jd){var t=new Date(Math.round((jd-2440587.5)*86400000)+9*3600000);
    return t.getUTCFullYear()+"년 "+(t.getUTCMonth()+1)+"월 "+t.getUTCDate()+"일 "+("0"+t.getUTCHours()).slice(-2)+":"+("0"+t.getUTCMinutes()).slice(-2);}
  // 태어난 순간의 앞뒤 월 절기(황경 315+30k°) — 월주가 어느 절기부터 시작됐는지 보여 준다
  function sjMonthTerms(jd){
    var L=sjSunLong(jd),k=Math.floor((((L-315)%360)+360)%360/30),deg=(315+30*k)%360,y=new Date(Math.round((jd-2440587.5)*86400000)).getUTCFullYear();
    var prev=[y-1,y,y+1].map(function(Y){return sjTermJd(Y,deg);}).filter(function(j){return j<=jd;}).pop();
    var nd=(deg+30)%360,next=[y-1,y,y+1].map(function(Y){return sjTermJd(Y,nd);}).filter(function(j){return j>jd;})[0];
    var nm=function(g){for(var i=0;i<SJ_TERM.length;i++)if(SJ_TERM[i][1]===g)return SJ_TERM[i][0];};
    return {L:L,prev:prev,prevName:nm(deg),next:next,nextName:nm(nd)};}
  var ZF_BASE={"삼합":88,"육합":84,"복음":74,"평":72,"해":60,"형":56,"충":52};
  var ZF_TG={"식신":4,"정재":4,"정관":3,"정인":4,"편재":2,"비견":0,"상관":-3,"편인":-2,"겁재":-5,"편관":-5};
  function zfRel(b,t){
    if(Math.abs(b-t)===6)return"충";
    var H=[[0,3],[2,5],[5,8],[8,2],[1,10],[10,7],[7,1]],i;
    for(i=0;i<H.length;i++)if((H[i][0]===b&&H[i][1]===t)||(H[i][0]===t&&H[i][1]===b))return"형";
    var Y=[[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]];
    for(i=0;i<Y.length;i++)if((Y[i][0]===b&&Y[i][1]===t)||(Y[i][0]===t&&Y[i][1]===b))return"해";
    if(b===t)return"복음";
    if(b%4===t%4)return"삼합";
    if(sjYukhap(b)===t)return"육합";
    return"평";}
  function zfScore(b,today){var rel=zfRel(b,today.d.b),tg=sjTenGod(SJ_BMAIN[b],today.d.s);
    return {rel:rel,tg:tg,score:Math.max(35,Math.min(98,ZF_BASE[rel]+(ZF_TG[tg]||0)))};}
  /* 띠별 운세 깊이 풀이 — 원고 D(content_zodiac_fortune.js → zf/deep.json)에서 오늘 일진과 내 띠의 관계(7)·오늘 하늘 글자의 역할(10)·띠(12)에 맞는 문장을 고른다.
     순수 함수 — verify 가 12띠 × 60일진으로 검사한다. art 는 관계 그림(있으면 총운 첫 문단 앞에 붙는다) */
  // 12띠를 오늘 점수순으로 — 같은 점수면 자·축·인… 순서
  function zfRank(now){now=now||new Date();var t=sjPillars(now.getFullYear(),now.getMonth()+1,now.getDate(),null,0,false);
    return SJ_TTI.map(function(n,b){var z=zfScore(b,t);z.b=b;return z;}).sort(function(x,y){return y.score-x.score||x.b-y.b;});}
    /* 신년운세 점수 — 그 해 하늘 글자와 나(일간)의 관계 + 내 띠·일지가 그 해 땅 글자와 삼합·육합(+5)·충(-6). go 와 상위 %가 같이 쓴다 */
    function nyScore(ds,yb,db,YS,YB){
      var sc={비견:74,겁재:62,식신:88,상관:70,편재:80,정재:85,편관:60,정관:86,편인:68,정인:84}[sjTenGod(ds,YS)];
      [yb,db].forEach(function(b){if(b%4===YB%4&&b!==YB||sjYukhap(b)===YB)sc+=5;else if(Math.abs(b-YB)===6)sc-=6;});
      return Math.max(40,Math.min(97,sc));}
    // 상위 N%: 60갑자 일주 × 12띠(720가지, 같은 무게) 가운데 이 해 점수가 내 점수 이상인 비율
    function nyPct(score,YS,YB){var t=0,c=0;for(var d=0;d<60;d++)for(var y=0;y<12;y++){t++;if(nyScore(d%10,y,d%12,YS,YB)>=score)c++;}return Math.max(1,Math.round(c/t*100));}
    function tjCalc(ly, lm, ld, Y, K, gz) {
      var SS = [9, 8, 7, 6, 5, 9, 8, 7, 6, 5], SB = [9, 8, 7, 6, 5, 4, 9, 8, 7, 6, 5, 4];          // 선천수
      var JS = [11, 10, 9, 8, 7, 11, 10, 9, 8, 7], JB = [9, 11, 8, 8, 11, 7, 7, 11, 10, 10, 11, 9]; // 중천수
      var ys = ((Y - 4) % 10 + 10) % 10, yb = ((Y - 4) % 12 + 12) % 12;
      var age = Y - ly + 1, taese = JS[ys] + JB[yb];
      var cal = new K(), days = cal.getLunarMonthDays(Y, lm, false);
      var ms = ((ys % 5) * 2 + 2 + lm - 1) % 10, mb = (lm + 1) % 12, wolgeon = SS[ms] + SB[mb];
      var d = Math.min(ld, days); cal.setLunarDate(Y, lm, d, false);
      var s = cal.getSolarCalendar(), g = gz(s.year, s.month, s.day), iljin = SS[g[0]] + JB[g[1]];
      var up = (age + taese) % 8 || 8, mid = (days + wolgeon) % 6 || 6, low = (d + iljin) % 3 || 3;
      return { code: "" + up + mid + low, age: age, ys: ys, yb: yb, taese: taese, days: days, ms: ms, mb: mb, wolgeon: wolgeon,
        ds: g[0], db: g[1], iljin: iljin, clamp: d !== ld, solar: s };
    }
  return {
    SJ_S:SJ_S,
    SJ_SH:SJ_SH,
    SJ_B:SJ_B,
    SJ_BH:SJ_BH,
    SJ_TTI:SJ_TTI,
    SJ_ES:SJ_ES,
    SJ_EB:SJ_EB,
    SJ_BMAIN:SJ_BMAIN,
    SJ_EL:SJ_EL,
    SJ_LUCK:SJ_LUCK,
    SJ_HOUR:SJ_HOUR,
    sjYukhap:sjYukhap,
    sjJdn:sjJdn,
    sjSunLong:sjSunLong,
    SJ_VSOP:SJ_VSOP,
    sjJdKST:sjJdKST,
    SJ_TERM_CACHE:SJ_TERM_CACHE,
    SJ_IPCHUN_CACHE:SJ_IPCHUN_CACHE,
    sjIpchun:sjIpchun,
    sjTermJd:sjTermJd,
    SJ_TERM:SJ_TERM,
    SJ_REGIONS:SJ_REGIONS,
    sjRegion:sjRegion,
    sjPillars:sjPillars,
    sjStrength:sjStrength,
    SJ_UN:SJ_UN,
    SJ_JS:SJ_JS,
    sjUnseong:sjUnseong,
    SJ_CHEONEUL:SJ_CHEONEUL,
    SJ_MUNCHANG:SJ_MUNCHANG,
    SJ_SUN:SJ_SUN,
    sjGongmang:sjGongmang,
    subBal:subBal,
    GH_GRP:GH_GRP,
    ghTg:ghTg,
    ghEl:ghEl,
    GH_YB:GH_YB,
    ghYear:ghYear,
    SJ_YANGIN:SJ_YANGIN,
    sjSamhap:sjSamhap,
    SJ_DOHWA:SJ_DOHWA,
    SJ_YEOKMA:SJ_YEOKMA,
    SJ_HWAGAE:SJ_HWAGAE,
    SJ_BAEKHO:SJ_BAEKHO,
    SJ_GWAEGANG:SJ_GWAEGANG,
    sjSeason:sjSeason,
    sjCelebFeat:sjCelebFeat,
    sjDuScores:sjDuScores,
    SJ_HONGYEOM:SJ_HONGYEOM,
    SJ_HYEONCHIM_S:SJ_HYEONCHIM_S,
    SJ_HYEONCHIM_B:SJ_HYEONCHIM_B,
    SJ_GWIMUN:SJ_GWIMUN,
    SJ_WONJIN:SJ_WONJIN,
    sjSinsal:sjSinsal,
    SJ_JJG:SJ_JJG,
    sjDaeunStart:sjDaeunStart,
    sjDaeunDate:sjDaeunDate,
    sjDaeunYm:sjDaeunYm,
    sjDaeunIntro:sjDaeunIntro,
    SJ_GYEOK:SJ_GYEOK,
    sjTenGod:sjTenGod,
    SJ_PCT:SJ_PCT,
    SJ_GRP5:SJ_GRP5,
    sjPct:sjPct,
    sjPcList:sjPcList,
    sjMonthPick:sjMonthPick,
    GH_PCT:GH_PCT,
    ghPct:ghPct,
    TF_BASE:TF_BASE,
    tfGrade:tfGrade,
    tfScore:tfScore,
    sjGoodDays:sjGoodDays,
    tfToday:tfToday,
    TF_PCT:TF_PCT,
    tfPct:tfPct,
    KR_DST:KR_DST,
    krClockShift:krClockShift,
    sjKst:sjKst,
    sjMonthTerms:sjMonthTerms,
    ZF_BASE:ZF_BASE,
    ZF_TG:ZF_TG,
    zfRel:zfRel,
    zfScore:zfScore,
    zfRank:zfRank,
    nyScore:nyScore,
    nyPct:nyPct,
    tjCalc:tjCalc,
    SJ_SIN_MORE:SJ_SIN_MORE,
    sjSinsalMore:sjSinsalMore
  };
});

var num=function(s){return Number(String(s).replace(/[^0-9.]/g,""))||0;};
  var won=function(n){return Math.round(n).toLocaleString("ko-KR");};
  var comma=function(n){return num(n).toLocaleString("ko-KR");};
  function bindMoney(root){root.querySelectorAll("input.money").forEach(function(el){
    el.addEventListener("input",function(){var v=num(this.value);this.value=v?v.toLocaleString("ko-KR"):"";if(this._cb)this._cb();});});}

  var ZO_EN=["rat","ox","tiger","rabbit","dragon","snake","horse","goat","monkey","rooster","dog","pig"];
  var ZO_TRAIT=["재치와 기민함으로 기회를 먼저 잡는 기질","묵묵히 쌓아 끝내 이루는 뚝심","두려움 없이 앞장서는 용기와 카리스마","섬세한 배려와 부드러운 지혜","큰 그림을 그리는 스케일과 존재감","깊이 통찰하고 조용히 움직이는 영민함","자유롭고 활동적인 추진력","온화한 감성과 예술적 감각","영리한 임기응변과 재주","분명한 기준과 성실한 자기관리","의리와 신의로 사람을 얻는 힘","넉넉한 인심과 복을 부르는 여유"];
  function zoCard(b,label){return '<div class="sj-char"><img width="520" height="520" src="img/char/zo-'+ZO_EN[b]+'.webp" alt="'+SJ_TTI[b]+'띠" loading="lazy" onerror="this.closest(\'.sj-char\').remove()">'+
    '<div class="cap"><div class="t">'+(label||"나의 띠")+'</div><div class="n">'+SJ_TTI[b]+'띠</div><p>'+ZO_TRAIT[b]+'</p></div></div>';}
  // ── 서양 점성술(태양 별자리) ──
  var ST_KO=["양자리","황소자리","쌍둥이자리","게자리","사자자리","처녀자리","천칭자리","전갈자리","궁수자리","염소자리","물병자리","물고기자리"];
  var ST_EN=["aries","taurus","gemini","cancer","leo","virgo","libra","scorpio","sagittarius","capricorn","aquarius","pisces"];
  var ST_SYM=["♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓"];
  var ST_RANGE=["3.21~4.19","4.20~5.20","5.21~6.21","6.22~7.22","7.23~8.22","8.23~9.22","9.23~10.22","10.23~11.21","11.22~12.21","12.22~1.19","1.20~2.18","2.19~3.20"];
  var ST_ELE=["불","흙","공기","물"]; // 별자리 index%4
  var ST_RULER=["화성","금성","수성","달","태양","수성","금성","화성","목성","토성","토성","목성"]; // 전통 지배성
  var ST_TRAIT=["망설임 없이 먼저 뛰어드는 개척자예요. 속도가 곧 무기예요.","한번 정하면 끝까지 지키는 뚝심이 있어요. 감각과 실속을 함께 챙겨요.","호기심과 말솜씨가 살아 있는 전달자예요. 사람과 정보가 늘 모여들어요.","마음의 온도를 먼저 읽는 보호자예요. 내 사람에게는 한없이 깊어요.","존재만으로 무대를 만드는 사람이에요. 인정받을 때 가장 빛나요.","작은 어긋남을 먼저 알아보는 정밀한 눈을 가졌어요. 완성도가 곧 자존심이에요.","균형과 관계를 조율하는 사람이에요. 아름다움과 공정함을 함께 봐요.","한 번 파고들면 끝을 보는 집중력이 있어요. 겉과 속의 깊이가 남달라요.","시야가 넓고 낙천적인 탐험가예요. 자유로울 때 가장 신나요.","시간을 자기 편으로 만드는 전략가예요. 늦어도 결국 올라서요.","남과 다른 각도로 보는 혁신가예요. 규칙보다 이유를 먼저 물어요.","경계 없이 스며드는 공감력이 있어요. 예술과 직관이 강점이에요."];
  var ST_ELE_RULERS={"불":["태양","화성","목성"],"흙":["금성","수성","토성"],"공기":["수성","금성","토성"],"물":["달","화성","목성"]};
  var WD_KO=["일","월","화","수","목","금","토"];
  var WD_RULER=["태양","달","화성","수성","목성","금성","토성"]; // 요일 지배성(칠요)
  function stOf(y,m,d){return Math.floor(sjSunLong(sjJdKST(y,m,d,12,0))/30);} // 태양황경으로 별자리 판정
  /* 달의 자리 — 하루 낮 12시(KST) 기준. 황경은 Meeus(Astronomical Algorithms 47장)의 큰 항 30여 개로 구하고,
     미국 해군천문대의 삭·상현·보름·하현 99개(2026~27)와 0.04° 안(위상 시각으로 5분 안)으로 맞는다.
     하루의 결이 태양(한 달에 한 번 별자리를 옮긴다)이 아니라 달(2~3일마다 옮긴다)에서 나오게 하려는 것 */
  var ST_MASP=[[86,[4,2,4,-2]],[72,[0,2,4,2]],[84,[8,6,6,0]],[60,[-8,-6,-4,-6]],[90,[8,6,8,4]],[64,[-4,0,-4,-6]],[70,[4,2,2,0]]]; // 달과 내 별자리의 각도(0~6) → [기본점수,[애정·재물·일·건강 보정]]
  function hsMoonLong(jd){var T=(jd-2451545)/36525,T2=T*T,R=Math.PI/180,
      Lp=218.3164477+481267.88123421*T-0.0015786*T2,D=297.8501921+445267.1114034*T-0.0018819*T2,M=357.5291092+35999.0502909*T-0.0001536*T2,
      Mp=134.9633964+477198.8675055*T+0.0087414*T2,F=93.2720950+483202.0175233*T-0.0036539*T2,E=1-0.002516*T-0.0000074*T2,A1=119.75+131.849*T,A2=53.09+479264.290*T;
    function S(x){return Math.sin(x*R);}
    var s=6.288774*S(Mp)+1.274027*S(2*D-Mp)+0.658314*S(2*D)+0.213618*S(2*Mp)-0.185116*E*S(M)-0.114332*S(2*F)+0.058793*S(2*D-2*Mp)+0.057066*E*S(2*D-M-Mp)+0.053322*S(2*D+Mp)
      +0.045758*E*S(2*D-M)-0.040923*E*S(M-Mp)-0.034720*S(D)-0.030383*E*S(M+Mp)+0.015327*S(2*D-2*F)-0.012528*S(Mp+2*F)+0.010980*S(Mp-2*F)+0.010675*S(4*D-Mp)+0.010034*S(3*Mp)
      +0.008548*S(4*D-2*Mp)-0.007888*E*S(2*D+M-Mp)-0.006766*E*S(2*D+M)-0.005163*S(D-Mp)+0.004987*E*S(D+M)+0.004036*E*S(2*D-M+Mp)+0.003994*S(2*Mp+2*D)+0.003861*S(4*D)
      +0.003665*S(2*D-3*Mp)+0.003958*S(A1)+0.001962*S(Lp-F)+0.000318*S(A2);
    return ((Lp+s)%360+360)%360;}
  // 달의 별자리(sign 0~11)·태양과의 각(el)·모양(phase 0 삭 … 4 보름 … 7 그믐)·밝기(illum %)
  function hsMoon(y,m,d){var jd=sjJdKST(y,m,d,12,0),ml=hsMoonLong(jd),el=((ml-sjSunLong(jd))%360+360)%360;
    return {sign:Math.floor(ml/30),el:el,phase:Math.floor(((el+22.5)%360)/45),illum:Math.round((1-Math.cos(el*Math.PI/180))/2*100)};}
  function stCard(i,label){return '<div class="sj-char"><img width="520" height="520" src="img/char/st-'+ST_EN[i]+'.webp" alt="'+ST_KO[i]+'" loading="lazy" onerror="this.closest(\'.sj-char\').remove()">'+
    '<div class="cap"><div class="t">'+(label||"나의 별자리")+'</div><div class="n">'+ST_SYM[i]+' '+ST_KO[i]+'</div><p>'+ST_TRAIT[i]+'</p></div></div>';}
  // 태양의 각도 관계(어스펙트) — 거리 0~6, [기본점수, 이름, 총운, 애정, 재물·일, 조언, [애정·재물·일·건강 보정]]
  var ST_ASP=[
   [88,"합(0°)","태양이 내 별자리 위를 지나는 시기입니다. 존재감이 커지고, 내가 먼저 움직일수록 일이 풀립니다.","먼저 다가가는 쪽이 유리합니다. 표현을 아끼면 기회가 지나갑니다.","새로 시작하는 일에 힘이 실립니다. 다만 혼자 다 하려다 지칠 수 있습니다.","올해의 방향을 다시 세우기 좋은 때입니다. 하고 싶은 것을 문장으로 적어두세요.",[6,2,4,-2]],
   [72,"세미섹스타일(30°)","크게 흔들리지 않는 잔잔한 흐름입니다. 무리하지 않으면 손해도 없습니다.","익숙한 사이에서 편안함을 느낍니다. 새 인연은 서두르지 마세요.","작은 정리와 마무리에 좋은 날입니다.","오늘은 확장보다 정돈입니다. 미뤄둔 일 하나만 끝내세요.",[0,2,4,2]],
   [84,"섹스타일(60°)","기회가 손 닿는 곳에 놓입니다. 다만 스스로 손을 뻗어야 잡히는 종류입니다.","소개·모임·연락에서 좋은 흐름이 옵니다.","제안·협업·부수입에 유리합니다. 연락을 미루지 마세요.","오늘 온 연락은 흘려보내지 마세요. 답장 하나가 흐름을 바꿉니다.",[8,6,6,0]],
   [58,"스퀘어(90°)","마찰이 있는 대신 성장이 있는 날입니다. 부딪히는 지점이 곧 더 크게 자랄 자리입니다.","말투 하나로 오해가 생기기 쉽습니다. 한 박자 늦게 답하세요.","일정이 밀리거나 예산이 어긋날 수 있습니다. 여유분을 두세요.","오늘의 짜증은 방향이 아니라 속도의 문제입니다. 잠시 멈추면 보입니다.",[-8,-6,-4,-6]],
   [90,"트라인(120°)","같은 원소끼리 흐르는 순풍입니다. 애쓰지 않아도 일이 매끄럽게 이어집니다.","자연스러운 만남과 화해에 좋습니다. 오래된 인연이 다시 닿습니다.","하던 일에서 결실이 보입니다. 큰 결정을 내리기에도 무난합니다.","순풍일수록 방심하기 쉽습니다. 오늘 얻은 것을 기록해두세요.",[8,6,8,4]],
   [62,"퀸컹스(150°)","서로 결이 다른 기운이 겹칩니다. 조정과 타협이 필요한 하루입니다.","상대의 방식이 낯설게 느껴집니다. 고치려 들지 마세요.","계획과 현실의 간격이 드러납니다. 일정부터 다시 짜세요.","오늘은 정답보다 조율입니다. 한 가지는 양보하세요.",[-4,0,-4,-6]],
   [66,"오포지션(180°)","태양이 정반대에 섭니다. 관계와 균형이 하루의 주제가 됩니다.","상대를 통해 나를 봅니다. 갈등이 있다면 오늘이 풀 기회입니다.","혼자보다 둘이 낫습니다. 계약·협상은 조건을 문서로 남기세요.","맞은편에 있는 사람이 오늘의 거울입니다. 반발보다 관찰을.",[4,2,2,0]]];
  // 일간 정체성 1줄 압축판 — 오늘의 운세 첫 화면용 (saju ILGAN 장문과 별개)
  var SJ_ILGAN_ID=[
   "甲(갑) — 하늘로 곧게 크는 큰 나무.",
   "乙(을) — 바위를 감아 오르는 덩굴의 유연함.",
   "丙(병) — 숨김없이 내리쬐는 태양.",
   "丁(정) — 어둠을 밝히는 촛불의 온기.",
   "戊(무) — 흔들리지 않는 큰 산의 흙.",
   "己(기) — 곡식을 기르는 밭의 흙.",
   "庚(경) — 벼려서 날을 세우는 무쇠.",
   "辛(신) — 다듬어 빛나는 보석의 금.",
   "壬(임) — 바다처럼 깊고 넓게 흐르는 물.",
   "癸(계) — 스며들어 적시는 빗물과 이슬."];
  var SJ_YONG={
   목:{color:"초록·청색",dir:"동쪽",season:"봄",job:"교육·기획·의료·목재·출판 등 자라나게 하는 일",act:"새로운 것을 배우고 시작하는 활동"},
   화:{color:"빨강·주황",dir:"남쪽",season:"여름",job:"방송·디자인·요식·에너지·마케팅 등 드러내는 일",act:"사람 앞에 나서고 표현하는 활동"},
   토:{color:"노랑·갈색",dir:"중앙",season:"환절기",job:"부동산·건축·중개·관리·농업 등 중심을 잡는 일",act:"신뢰를 쌓고 관계를 중재하는 활동"},
   금:{color:"흰색·금색",dir:"서쪽",season:"가을",job:"금융·법률·기계·의료기기·군경 등 정리하는 일",act:"규칙을 세우고 결단하는 활동"},
   수:{color:"검정·남색",dir:"북쪽",season:"겨울",job:"연구·유통·무역·수산·IT 등 흐르게 하는 일",act:"정보를 모으고 유연하게 움직이는 활동"}};
  var SJ_UN_DESC={
   "장생":"갓 태어난 아기처럼 새로 시작하는 맑은 기운이에요. 순수하고 앞으로 자랄 힘이 크며, 주변 사람들의 도움을 자연스럽게 받는 자리예요.",
   "목욕":"멋을 내고 감정이 풍부해지는 자리예요. 사람을 끄는 매력이 큰 만큼 기분에 따라 마음이 잘 흔들리기도 하니, 결정은 차분할 때 하면 좋아요.",
   "관대":"이제 막 세상에 나선 씩씩한 청년의 기운이에요. 자신감과 의욕이 넘치는 대신 조금 성급해질 수 있으니, 한 박자만 쉬어 가면 돼요.",
   "건록":"제 힘으로 벌어 제 발로 서는, 열두 단계 가운데서도 손꼽히게 단단한 자리예요. 실속이 있고 책임감이 강해서 곁의 사람들에게 믿음을 줘요.",
   "제왕":"기운이 가장 왕성한 맨 꼭대기 자리예요. 앞장서는 힘이 뛰어난 만큼, 고집으로 흐르지 않게 남의 말도 한 번 들어 주면 그 힘이 더 크게 빛나요.",
   "쇠":"가장 높은 때를 지나 안정으로 접어든 자리예요. 무리하지 않고 안을 다지는 데 강해서, 오래 가는 힘을 가졌어요.",
   "병":"기운이 섬세하고 예민해지는 자리예요. 대신 마음결이 깊고 배려심이 커서 사람을 잘 살피니, 몸만 잘 돌보면 그 따뜻함이 오래가요.",
   "사":"움직이는 것보다 생각이 깊어지는 자리예요. 연구나 기획처럼 안으로 파고드는 일에 잘 어울려서 조용한 집중력이 빛나요.",
   "묘":"거두어서 차곡차곡 챙기는 자리예요. 모으고 지키는 힘이 있어서 살림을 관리하고 하나씩 쌓아 가는 데 특히 강해요.",
   "절":"한 번 멈췄다가 다시 이어지는 자리예요. 변화가 잦은 대신 새 출발의 기운도 함께 들어 있어서 다시 시작하는 힘이 커요.",
   "태":"새 생명이 막 생겨나는 자리예요. 아이디어와 가능성이 씨앗처럼 자리를 잡아서 앞으로 크게 자랄 힘이 있어요.",
   "양":"세상에 나오기 전에 품 안에서 자라는 자리예요. 보호받으며 준비하는 시기라서 성품이 온화하고 부드러워, 사람들과 잘 어울려요."};
  // 개념 삽화 파일명 매핑 — 한글 개념명을 이미지 파일명으로 연결한다
  var ART_UN={"장생":"un-jangsaeng","목욕":"un-mogyok","관대":"un-gwandae","건록":"un-geollok","제왕":"un-jewang","쇠":"un-soe","병":"un-byeong","사":"un-sa","묘":"un-myo","절":"un-jeol","태":"un-tae","양":"un-yang"};
  var ART_SINSAL={"천을귀인":"sinsal-cheoneul","문창귀인":"sinsal-munchang","도화살":"sinsal-dohwa","역마살":"sinsal-yeokma","화개살":"sinsal-hwagae","양인살":"sinsal-yangin","백호대살":"sinsal-baekho","괴강살":"sinsal-gwaegang"};
  var ART_GYEOK={"건록격":"gyeok-geollok","양인격":"gyeok-yangin","식신격":"gyeok-siksin","상관격":"gyeok-sanggwan","편재격":"gyeok-pyeonjae","정재격":"gyeok-jeongjae","편관격":"gyeok-pyeongwan","정관격":"gyeok-jeonggwan","편인격":"gyeok-pyeonin","정인격":"gyeok-jeongin"};
  var ART_ILGAN=["ilgan-gap","ilgan-eul","ilgan-byeong","ilgan-jeong","ilgan-mu","ilgan-gi","ilgan-gyeong","ilgan-sin","ilgan-im","ilgan-gye"];
  // 오행 상생·상극 삽화 — 인덱스는 SJ_EL 순서(목0 화1 토2 금3 수4). 상생은 i를 낳는 그림
  var ART_SAENG=["el-saeng-sumok","el-saeng-mokhwa","el-saeng-hwato","el-saeng-togeum","el-saeng-geumsu"];
  var ART_GEUK=["el-geuk-geummok","el-geuk-suhwa","el-geuk-mokto","el-geuk-hwageum","el-geuk-tosu"];
  // 지지·천간 관계 삽화
  var ART_HAP={"천간합":"hap-cheongan","삼합":"hap-samhap","육합":"hap-yukhap","충":"hap-chung","형":"hap-hyeong","해":"hap-hae"};
  // 개념 삽화 한 장. 파일이 없으면 스스로 사라져 레이아웃이 깨지지 않는다
  function conceptArt(file,alt){
    if(!file)return "";
    return '<img class="sj-art" width="520" height="520" src="img/char/'+file+'.webp" alt="'+escH(alt||"")+'" loading="lazy" onerror="this.remove()">';}
  // 십이운성 무드 — 하루의 '온도'를 총운에 접합 (오늘의 운세 총운 조립용, SJ_UN_DESC와 별개)
  var UN_MOOD={
   "장생":"몸이 가볍고 마음이 열리는 날이라 새로 시작하는 일에 힘이 붙어요. 첫걸음을 내딛기 좋은 하루예요.",
   "목욕":"감정이 풍부해져서 매력이 살아나는 날이에요. 다만 기분 따라 정하면 마음이 흔들리기 쉬우니 큰 결정은 한 번 더 생각해 보세요.",
   "관대":"의욕이 차오르고 자신감도 넘치는 날이에요. 다만 마음이 앞서 서두르면 마무리가 거칠어지니 끝맺음을 한 번 더 살펴보세요.",
   "건록":"발밑이 단단해서 마음이 놓이는 날이에요. 지금 손에 쥔 일부터 하나씩 끝내면 하루가 알차게 쌓여요.",
   "제왕":"기운이 가장 높이 오른 날이라 밀어붙이는 힘이 아주 좋아요. 속도만 조금 늦추면 더 멀리 가요.",
   "쇠":"속도를 줄이고 안을 차분히 다지기 좋은 날이에요. 새 일을 벌이기보다 정리하고 돌보는 일이 잘 어울려요.",
   "병":"마음결이 섬세하고 예민해지는 날이에요. 몸이 보내는 신호가 잘 느껴지니 컨디션부터 먼저 챙겨 주면 하루가 편안해요.",
   "사":"생각이 안으로 깊어지는 날이라 혼자 집중하는 일에서 좋은 성과가 나요. 조용한 시간을 만들어 보세요.",
   "묘":"모아 둔 것을 거두고 챙기는 날이에요. 새 판을 벌이기보다 가진 것을 지키고 정리하면 마음이 차분해져요.",
   "절":"흐름이 잠시 멈췄다가 새로 이어지는 날이에요. 변화가 와도 놀라지 말고 새 출발의 신호로 받아들이세요. 다시 시작하기 좋은 때예요.",
   "태":"새로운 생각이 씨앗처럼 자리를 잡는 날이에요. 바로 실행하기보다 적어 두고 키워 가기 좋은 때예요.",
   "양":"보호받으며 차분히 준비하는 날이에요. 서두르지 말고 배우고 쉬며 힘을 기르세요. 몸도 마음도 조금씩 자라는 하루예요."};
  /*NM-BEGIN*/
  /* 이름 궁합(획수) — 순수 함수. 한글 획수는 사이트마다 다르다. 이 도구는 선분수(ㄱ=2·ㅎ=3) 기준이고,
     쌍자음·겹받침·복합 모음은 구성 자모를 더한다. 안내글의 예시 숫자는 build_site.js 가 이 블록을 읽어 같은 함수로 만든다 */
  var NM_C={"ㄱ":2,"ㄴ":2,"ㄷ":3,"ㄹ":5,"ㅁ":4,"ㅂ":4,"ㅅ":2,"ㅇ":1,"ㅈ":3,"ㅊ":4,"ㅋ":3,"ㅌ":4,"ㅍ":4,"ㅎ":3};
  var NM_V={"ㅏ":2,"ㅑ":3,"ㅓ":2,"ㅕ":3,"ㅗ":2,"ㅛ":3,"ㅜ":2,"ㅠ":3,"ㅡ":1,"ㅣ":1};
  var NM_X={"ㄲ":"ㄱㄱ","ㄸ":"ㄷㄷ","ㅃ":"ㅂㅂ","ㅆ":"ㅅㅅ","ㅉ":"ㅈㅈ","ㄳ":"ㄱㅅ","ㄵ":"ㄴㅈ","ㄶ":"ㄴㅎ","ㄺ":"ㄹㄱ","ㄻ":"ㄹㅁ","ㄼ":"ㄹㅂ","ㄽ":"ㄹㅅ","ㄾ":"ㄹㅌ","ㄿ":"ㄹㅍ","ㅀ":"ㄹㅎ","ㅄ":"ㅂㅅ",
    "ㅐ":"ㅏㅣ","ㅒ":"ㅑㅣ","ㅔ":"ㅓㅣ","ㅖ":"ㅕㅣ","ㅘ":"ㅗㅏ","ㅙ":"ㅗㅏㅣ","ㅚ":"ㅗㅣ","ㅝ":"ㅜㅓ","ㅞ":"ㅜㅓㅣ","ㅟ":"ㅜㅣ","ㅢ":"ㅡㅣ"};
  var NM_CHO="ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ",NM_JUNG="ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ",
    NM_JONG=["","ㄱ","ㄲ","ㄳ","ㄴ","ㄵ","ㄶ","ㄷ","ㄹ","ㄺ","ㄻ","ㄼ","ㄽ","ㄾ","ㄿ","ㅀ","ㅁ","ㅂ","ㅄ","ㅅ","ㅆ","ㅇ","ㅈ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ"];
  function nmJ(j){var t=0,q,i;if(!j)return 0;if(NM_C[j])return NM_C[j];if(NM_V[j])return NM_V[j];q=NM_X[j]||"";for(i=0;i<q.length;i++)t+=nmJ(q.charAt(i));return t;}
  function nmChar(ch){var c=String(ch).charCodeAt(0),q,a,b,d;if(!(c>=0xAC00&&c<=0xD7A3))return null;q=c-0xAC00;a=NM_CHO.charAt(Math.floor(q/588));b=NM_JUNG.charAt(Math.floor((q%588)/28));d=NM_JONG[q%28];
    return {ch:String.fromCharCode(c),cho:a,jung:b,jong:d,n:nmJ(a)+nmJ(b)+nmJ(d)};}
  // 두 이름(한글 음절만 센다)을 번갈아 놓고 이웃한 수를 더해 일의 자리만 남기며 두 자리가 될 때까지 줄인다. 마지막 두 자리가 점수(00이면 100)
  function nmCalc(a,b){
    function syl(t){var r=[],i,x;t=String(t||"");for(i=0;i<t.length;i++){x=nmChar(t.charAt(i));if(x)r.push(x);}return r;}
    var A=syl(a),B=syl(b),mix=[],L,i,steps,cur,nx,j,score;
    if(!A.length||!B.length)return null;
    L=Math.max(A.length,B.length);
    for(i=0;i<L;i++){if(A[i])mix.push(A[i]);if(B[i])mix.push(B[i]);}
    steps=[mix.map(function(x){return x.n%10;})];cur=steps[0];
    while(cur.length>2){nx=[];for(j=0;j<cur.length-1;j++)nx.push((cur[j]+cur[j+1])%10);steps.push(nx);cur=nx;}
    score=cur[0]*10+cur[1];if(score===0)score=100;
    return {A:A,B:B,mix:mix,steps:steps,score:score};}
  // 점수대별 유형과 풀이 문장(90/75/55/35 — build_site.js 의 점수대별 표와 같아야 한다)
  function nmBand(s){
    return s>=90?{type:"운명형",msg:"운명이라 불러도 될 점수예요! 오늘 바로 연락해 보세요.",good:"서로의 리듬이 거의 같아요. 말하지 않아도 다음 행동이 짐작되니 함께 있는 시간이 참 편안해요.",care:"너무 닮아서 새로움이 줄 수 있으니, 둘 다 미뤄 두던 일을 함께 해 보면 새 기운이 생겨요.",tip:"이 정도로 잘 맞으면 표현을 아끼기 쉬워요. 당연한 것도 말로 확인하는 습관이 이 관계를 오래 지켜 줘요."}
    : s>=75?{type:"안정형",msg:"아주 잘 어울리는 짝이에요. 함께 있으면 웃음이 끊이지 않겠어요.",good:"기본 호흡이 잘 맞는 조합이에요. 큰 갈등 없이 오래 이어지는 사이에요.",care:"무난함에 익숙해지면 서로의 변화를 놓치기 쉬우니, 눈여겨보고 한마디 건네 보세요.",tip:"가끔 새로운 것을 함께 해 보세요. 이 조합은 자극이 조금만 더해져도 다시 반짝여요."}
    : s>=55?{type:"성장형",msg:"함께 무르익는 궁합이에요. 반은 하늘이, 반은 두 사람이 만들어 가요.",good:"처음엔 낯설어도 시간이 지날수록 서로에게 맞춰지는 조합이에요.",care:"맞춰 가는 동안 한쪽이 더 양보한다고 느낄 수 있으니 고마운 마음을 자주 말해 주세요.",tip:"서로 다른 점은 고치려 들지 말고 규칙으로 정해 보세요. 이 조합은 대화의 양이 좋은 결과를 만들어요."}
    : s>=35?{type:"밀당형",msg:"밀고 당기는 재미가 있는 사이에요. 다름이 매력이 될 거예요.",good:"끌리는 힘과 서로를 궁금해하는 힘이 함께 있어요. 지루할 틈이 없는 조합이에요.",care:"감정의 폭이 커서 뜨거울 때와 식을 때의 온도차가 있으니, 그럴 땐 잠깐 쉬었다 이야기해 보세요.",tip:"화가 난 상태에서는 결론을 내지 말고 마음이 가라앉은 뒤에 말해 보세요. 이 조합은 타이밍만 맞춰도 훨씬 좋아져요."}
    : {type:"도전형",msg:"불꽃이 튀는 짝이에요! 다른 만큼 더 끌리는 법이에요.",good:"서로 완전히 다른 결을 가진 조합이에요. 배울 것이 많은 만큼 함께 자라기 좋은 사이에요.",care:"기본 바탕이 달라 같은 말도 다르게 들릴 수 있으니, 뜻을 한 번 더 물어보는 습관이 도움이 돼요.",tip:"이 놀이의 점수는 낮아도 실제 관계와는 별개예요. 다른 만큼 서로에게 없는 것을 건네 줄 수 있어요."};}
  /*NM-END*/
  /* 궁합 깊이 있는 풀이 — 원고 D(content_gunghap.js → gh/deep.json)에서 두 사람의 명식에 맞는 문장을 골라 잇는 순수 함수.
     엔진에 둔 이유: verify.js 가 무작위 쌍으로 검사한다. 이름 토큰은 {B:이/가} 꼴(받침 있으면 앞, 없으면 뒤)로 조사를 맞춘다 */
  function ghJ(w,pair){var p=pair.split("/"),c=String(w).charCodeAt(String(w).length-1);return (c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28!==0)?p[0]:p[1];}
  function ghFill(s,map){return String(s).replace(/\{([A-Za-z]+)(?::([^}]+))?\}/g,function(m,k,j){var v=map[k];if(v==null)return m;var r=j?v+ghJ(v,j):v;return r==="나가"?"내가":r;});}   // '자네'→'나' 뒤로 '나가'가 생겼다
  // c: {nb:상대 이름(이미 이스케이프), grade:등급, axes:[[축이름,점수]×4], now:기준 연도}
  // 한 결과 안에서 같은 문장이 두 번 나오지 않게 — 뒤에 나온 같은 문장(14자 이상)을 뺀다. 정규식 뒷보기(lookbehind)는 옛 사파리에서 스크립트 전체를 깨뜨려 쓰지 않는다
  function noRepeat(secs){var seen={};function keep(s){var k=s.replace(/<[^>]+>/g,"").trim();if(k.length<14)return true;if(seen[k])return false;seen[k]=1;return true;}
    function dd(p){return (String(p).match(/[^.!?]+[.!?]*\s*/g)||[String(p)]).filter(keep).join("").trim();}
    secs.forEach(function(s){if(s.p)s.p=s.p.map(dd).filter(function(x){return x;});if(s.roles)s.roles.forEach(function(r){r.t=dd(r.t)||r.t;});});return secs;}
  function ghDeep(A,B,c,D){
    if(!(A.h&&B.h)){A={y:A.y,m:A.m,d:A.d,h:null};B={y:B.y,m:B.m,d:B.d,h:null};} // 시각은 두 사람 다 알 때만 쓴다(점수와 같은 규칙)
    var nb=c.nb||"상대",ea=SJ_ES[A.d.s],eb=SJ_ES[B.d.s],hap=Math.abs(A.d.s-B.d.s)===5,r1=hap?"합":sjTenGod(A.d.s,B.d.s),R=D.rel[r1],M={B:nb},secs=[],i;
    var axes=c.axes.slice().sort(function(x,y){return y[1]-x[1];}),low=axes[axes.length-1][0];
    var sum=ghFill(D.sum[c.grade],{top:axes[0][0],low:low,t:R.t});
    var pic=['<b>나</b> '+SJ_ILGAN_ID[A.d.s],'<b>'+nb+'</b> '+SJ_ILGAN_ID[B.d.s]];
    if(hap)pic.push(D.hap[Math.min(A.d.s,B.d.s)]);
    else{var lo=ea<=eb,pe=D.pairEl[lo?SJ_EL[ea]+SJ_EL[eb]:SJ_EL[eb]+SJ_EL[ea]];
      pic.push('두 글자를 한 장의 그림으로 그리면 「'+pe.img+'」이에요. '+ghFill(pe.body,{X:lo?"나":nb,Y:lo?nb:"나"}));}
    secs.push({k:"pic",h:"두 사람을 한 장의 그림으로",p:pic,n:D.note.pic});
    secs.push({k:"bond",h:"서로에게 어떻게 보이나 — "+R.t,p:['<b>끌리는 이유</b> '+ghFill(R.pull,M),'<b>부딪히는 지점</b> '+ghFill(R.clash,M),'<b>풀어 가는 법</b> '+ghFill(R.fix,M),ghFill(R.you,M)]});
    var Mo=D.mode[r1];
    secs.push({k:"mode",h:"연애일 때, 결혼일 때, 함께 일할 때",p:['<b>연애</b> '+Mo.love,'<b>결혼</b> '+Mo.marry,'<b>함께 일하기</b> '+Mo.work]});
    var cA=ghEl(A),cB=ghEl(B),el=[];
    function elLine(cx,co,pn,qn){var mx=0,z=[],out=[],k;for(k=0;k<5;k++){if(cx[k]>cx[mx])mx=k;if(cx[k]===0)z.push(k);}
      if(cx[mx]>=3)out.push(ghFill(D.elx.many[SJ_EL[mx]],{P:pn}));
      if(z.length){var zi=z[0];for(k=0;k<z.length;k++)if(co[z[k]]>=2){zi=z[k];break;}
        out.push(ghFill(D.elx.none[SJ_EL[zi]],{P:pn}));if(co[zi]>=2)out.push(ghFill(D.elx.fill,{P:pn,Q:qn,E:SJ_EL[zi]}));}
      return out;}
    el=elLine(cA,cB,"나",nb).concat(elLine(cB,cA,nb,"나"));
    var dl=0;for(i=0;i<5;i++)dl+=Math.abs(cA[i]-cB[i]);
    if(!el.length)el.push(dl<=3?D.elx.same:ghFill(D.elx.flat,M));
    secs.push({k:"el",h:"오행이 서로에게 하는 일",p:el,n:D.note.el});
    function seas(b){return b>=2&&b<=4?"봄":b>=5&&b<=7?"여름":b>=8&&b<=10?"가을":"겨울";}
    var SA=seas(A.m.b),SB=seas(B.m.b),SO=["봄","여름","가을","겨울"],pk=SO.indexOf(SA)<=SO.indexOf(SB)?SA+SB:SB+SA;
    secs.push({k:"season",h:"태어난 계절이 서로에게 하는 일",p:[ghFill(D.season[SA],{P:"나"}),ghFill(D.season[SB],{P:nb}),D.seasonPair[pk]],n:D.note.season});
    function rk(a,b){return a===b?"같음":(a%4===b%4)?"삼합":(a+b===13||(a===0&&b===1)||(a===1&&b===0))?"육합":Math.abs(a-b)===6?"충":"무난";}
    var tk=rk(A.y.b,B.y.b),ik=rk(A.d.b,B.d.b),tm={ta:SJ_TTI[A.y.b]+"띠",tb:SJ_TTI[B.y.b]+"띠"};
    secs.push({k:"home",h:"겉의 호흡(띠)과 속의 호흡(배우자 자리)",p:['<b>사람들 앞에서</b> '+ghFill(D.home.tti[tk],tm),'<b>집 안에서</b> '+D.home.ilji[ik]],n:D.note.home});
    var sa=sjStrength(A),sb=sjStrength(B);
    secs.push({k:"str",h:"힘의 균형 — 누가 앞서고 누가 받치나",p:[ghFill(D.str[(sa.strong?"강":"약")+(sb.strong?"강":"약")],M)],n:D.note.str+" (나 "+Math.round(sa.ratio*100)+"%, "+nb+" "+Math.round(sb.ratio*100)+"%)"});
    var gA=ghTg(A),gB=ghTg(B),roles=[];
    ["재","관","식","인","비"].forEach(function(g){var a=gA[g],b=gB[g],d=D.role[g],who,txt;
      if(a>=3&&b>=3){who="둘 다";txt=d.both;}
      else if(Math.abs(a-b)>=2){var pa=a>b;who=pa?"나":nb;txt=ghFill(d.lead,{P:who});}
      else if(a<=1&&b<=1){who="둘 다 적은 편";txt=d.none;}
      else{who="비슷";txt=d.even;}
      roles.push({k:d.t,w:who,t:txt});});
    secs.push({k:"role",h:"역할 나누기 — 누가 무엇을 맡으면 편한가",roles:roles,n:D.note.role});
    var YA=sa.yong,YB=sb.yong;
    secs.push({k:"work",h:"함께하면 잘 풀리는 일의 결",p:[ghFill(D.work.a,{P:"나",E:SJ_EL[YA],J:SJ_YONG[SJ_EL[YA]].job}),ghFill(D.work.a,{P:nb,E:SJ_EL[YB],J:SJ_YONG[SJ_EL[YB]].job}),YA===YB?D.work.same:((YA+1)%5===YB||(YB+1)%5===YA)?D.work.chain:D.work.other],n:D.note.work});
    var years=[],y0=c.now,best,worst,Y;
    for(Y=y0;Y<y0+6;Y++){var ya=ghYear(A,Y),yb=ghYear(B,Y),av=Math.round((ya.score+yb.score)/2),flag=Math.min(ya.score,yb.score)<=62?(ya.score<yb.score?D.yr.a:D.yr.b):"";
      years.push({y:Y,la:D.yt[ya.rel],lb:D.yt[yb.rel],a:ya.score,b:yb.score,s:av,v:av>=80?"좋은 해":av>=70?"무난":"차분히",j:av>=80?D.yr.good:av>=70?D.yr.ok:D.yr.care,flag:flag});}
    best=years[0];worst=years[0];years.forEach(function(r){if(r.s>best.s)best=r;if(r.s<worst.s)worst=r;});
    var yp=best.s-worst.s<=6?[D.yr.flat]:[ghFill(D.yr.best,{Y:best.y})].concat(worst.s<70?[ghFill(D.yr.worst,{Y:worst.y})]:[]);
    secs.push({k:"yr",h:"함께 나아가기 좋은 해 — 결혼·동거·큰 계약을 정한다면",p:yp,years:years,n:D.note.yr});
    secs.push({k:"tip",h:"마음 맞추는 약속 세 가지",list:D.tip[r1].slice(),p:[D.axis[low]]});
    noRepeat(secs);
    // 2026-10-11 '나가'(→내가)·한 글자 오행('목 기운'→'나무 기운') 손질 — 원고·연결 문장 어디서 와도 한 번에
    var ELW={목:"나무",화:"불",토:"흙",금:"쇠",수:"물"},fixT=function(t){return typeof t!=="string"?t:t.replace(/(^|[^가-힣])나가 /g,"$1내가 ").replace(/(^|[^가-힣(])([목화토금수]) 기운/g,function(m,a,e){return a+ELW[e]+" 기운";});};
    sum=fixT(sum);secs.forEach(function(x){if(x.p)x.p=x.p.map(fixT);if(x.h)x.h=fixT(x.h);});
    return {sum:sum,secs:secs,meta:{r1:r1,title:R.t,years:years,gA:gA,gB:gB,cA:cA,cB:cB,tk:tk,ik:ik,SA:SA,SB:SB,YA:YA,YB:YB,sa:sa.strong,sb:sb.strong}};}
  /* 사주 결과 '타고난 성격' — 일간·힘의 세기·태어난 계절·가장 두터운 십성 무리에서 네 조각을 골라 잇는 순수 함수.
     원고 D = content_saju_char.js(→ sj/char.json). 무리 개수가 같으면 비겁·식상·재성·관성·인성 차례로 앞의 것을 고른다 */
  function sjChar(p,D){
    var st=sjStrength(p),mb=p.m.b,sea=mb>=2&&mb<=4?"봄":mb>=5&&mb<=7?"여름":mb>=8&&mb<=10?"가을":"겨울",cnt=ghTg(p),ord=["비","식","재","관","인"],best="비",i;
    for(i=1;i<5;i++)if(cnt[ord[i]]>cnt[best])best=ord[i];
    // 무리 개수가 같은 갈래가 둘 이상이면 '큰 줄기' 문장을 뺀다(종합은 '고르게 많아요'라 하는데 성격 칸이 하나를 골라 어긋났음).
    // 계절 문장은 그 기운이 0칸이면 다른 문장(봄 '배우는 일' — 인성, 여름 '열정' — 불)
    var tie=ord.filter(function(k){return cnt[k]===cnt[best];}).length>1,el=[0,0,0,0,0];[p.y,p.m,p.d,p.h].forEach(function(c){if(c){el[SJ_ES[c.s]]++;el[SJ_EB[c.b]]++;}});
    var seaT=sea==="봄"&&!cnt.인&&D.season.봄2?D.season.봄2:sea==="여름"&&!el[1]&&D.season.여름2?D.season.여름2:D.season[sea];
    return [D.core[p.d.s],st.ratio>=0.45&&st.ratio<=0.55?"나를 돕는 힘과 덜어 내는 힘이 반반이라 혼자서도 잘 서고, 좋은 사람을 만나면 더 크게 자라요.":D.power[st.strong?"strong":"weak"][SJ_ES[p.d.s]],seaT,tie?"":D.group[best],D.love[p.d.s],D.work[p.d.s],D.rest[p.d.s]];}
  /* 신년운세 깊이 풀이 — 원고 D(content_newyear.js → ny/deep.json). 그 해(입춘~입춘)의 열두 달을 세워 달마다 십성·일지와의 합충·용신 적합을 보고,
     항목별(재물·일·사랑·건강)·곁에 둘 것·약속을 고른다. 해의 오행에 기대지 않고 십성 관계로만 써서 어느 해에 보아도 맞는다. 순수 함수 — verify 가 무작위 생일로 검사한다 */
  var NY_TERM=["입춘","경칩","청명","입하","망종","소서","입추","백로","한로","입동","대설","소한"];
  // 일 종류별로 십성이 얼마나 받쳐 주는가(-3~3). 그 달의 십성과 그 해의 십성을 같은 표로 읽는다
  var NY_EV=[
    ["job","이직·새 일 시작",{식신:3,상관:3,정관:2,편재:2,정재:1,정인:0,비견:0,편인:-1,겁재:-2,편관:-2}],
    ["deal","계약·큰 결제",{정재:3,정인:3,정관:2,식신:1,편재:0,비견:0,편인:0,상관:-2,겁재:-3,편관:-2}],
    ["study","시험·자격·공부",{정인:3,편인:3,정관:2,식신:1,정재:0,비견:0,편재:-1,상관:-1,겁재:-2,편관:-1}],
    ["meet","만남·인연",{식신:3,정재:2,정관:2,편재:1,정인:1,비견:0,상관:0,편인:-1,겁재:-2,편관:-1},4],
    ["biz","투자·사업 확장",{편재:3,식신:3,정재:2,정관:1,정인:0,비견:0,상관:0,편인:-1,겁재:-3,편관:-2}]],
    NY_GRP={비견:"비겁",겁재:"비겁",식신:"식상",상관:"식상",편재:"재성",정재:"재성",편관:"관성",정관:"관성",편인:"인성",정인:"인성"};
  function nyDeep(me,YR,YW,D){
    var ds=me.d.s,ys=((YR-4)%10+10)%10,rel=sjTenGod(ds,ys),st=sjStrength(me),yEl=SJ_EL[st.yong],y2El=SJ_EL[st.yong2],
      fit=SJ_EL[SJ_ES[ys]]===yEl?2:SJ_EL[SJ_ES[ys]]===y2El?1:0,M={Y:YW,E:yEl},R=D.rel[rel],months=[],i;
    var seenTg={},usedMid={},nFit=0,nCh=0,nHp=0,nSm=0;
    for(i=0;i<12;i++){var mm=i<11?i+2:1,yy=i<11?YR:YR+1,mp=sjPillars(yy,mm,20,12,0,false).m,tg=sjTenGod(ds,mp.s),el=SJ_EL[SJ_ES[mp.s]],
        mf=el===yEl?2:el===y2El?1:0,ch=Math.abs(mp.b-me.d.b)===6,hp=sjYukhap(me.d.b)===mp.b||(mp.b%4===me.d.b%4&&mp.b!==me.d.b),
        MT=D.month[tg],sc=GH_YB[tg]+(mf===2?6:mf===1?3:0)+(hp?5:0)-(ch?8:0),mid=mf===0?MT[2]:MT[1],
        fitN=mf===1?(nFit++?(D.monthMore.fit[nFit-2]||""):D.monthFit):"",noteN=ch?(nCh++?(D.monthMore.chung[nCh-2]||""):D.monthChung):hp?(nHp++?(D.monthMore.hap[nHp-2]||""):D.monthHap):"",
        prev=seenTg[tg],head=prev?"":MT[0];
      // 앞에서 이미 한 말은 되풀이하지 않는다: 같은 결의 달이면 그 달을 가리키고, 같은 문장이면 짧게 잇는다
      if(usedMid[mid])mid=D.monthSame[Math.min(nSm++,D.monthSame.length-1)];usedMid[mid]=1;
      var mo={i:i,m:mm,y:yy,tg:tg,pil:SJ_S[mp.s]+SJ_B[mp.b],han:SJ_SH[mp.s]+SJ_BH[mp.b],sc:sc,ch:ch,hp:hp,fit:mf,term:NY_TERM[i]};
      mo.t=(prev?ghFill(D.monthAgain,{prev:ml(prev)}):head)+" "+(fitN?fitN+" ":"")+mid+(noteN?" "+noteN:"");
      if(!prev)seenTg[tg]=mo;months.push(mo);}
    function ml(x){return (x.y>YR?"이듬해 ":"")+x.m+"월";}
    function nm(a){return a.map(ml).join("·");}
    function byI(a){return a.slice().sort(function(p,q){return p.i-q.i;});}
    var srt=months.slice().sort(function(a,b){return b.sc-a.sc||a.i-b.i;}),best=byI(srt.filter(function(x){return x.sc>=92;}).slice(0,3)),worst=byI(srt.filter(function(x){return x.sc<=60;}).reverse().slice(0,2));
    var mrows=months.map(function(x){var isB=best.indexOf(x)>=0,isW=worst.indexOf(x)>=0;
      return {h:ml(x),v:isB?"힘이 실리는 달":isW?"차분히 가는 달":"무난",c:isB?"g":isW?"c":"o",
        sub:x.pil+"("+x.han+")월 · "+x.tg+(x.ch?" · 일지와 충":x.hp?" · 일지와 합":"")+" · "+x.term+"부터",t:x.t};});
    var evRows=NY_EV.map(function(E){var k=E[0],w=E[2],ysc=w[rel]+(fit===2?1:0),
        sm=months.map(function(x){return {x:x,s:w[x.tg]+(x.fit===2?2:x.fit===1?1:0)+(k==="meet"&&x.hp?2:0)-(x.ch?2:0)};}).sort(function(a,b){return b.s-a.s||a.x.i-b.x.i;}),
        good=byI(sm.filter(function(o){return o.s>=(E[3]||3);}).slice(0,3).map(function(o){return o.x;})),bad=byI(sm.filter(function(o){return o.s<=-1;}).reverse().slice(0,2).map(function(o){return o.x;}));
      return {h:E[1],v:ysc>=3?"유리":ysc<=-1?"차분히":"무난",c:ysc>=3?"g":ysc<=-1?"c":"o",
        sub:(good.length?"좋은 달 "+nm(good):"뚜렷하게 좋은 달 없음")+(bad.length?" · 미뤄 두면 좋은 달 "+nm(bad):""),t:ghFill(D.ev[k][NY_GRP[rel]],M)};});
    var sm=best.length&&worst.length?D.sum.both:best.length?D.sum.bestOnly:worst.length?D.sum.worstOnly:D.sum.flat,Yo=SJ_YONG[yEl],secs=[];
    secs.push({k:"sum",h:"이 해 한눈에",p:[ghFill(D.fit[fit],M),ghFill(sm,{best:nm(best),worst:nm(worst)})]});
    secs.push({k:"money",h:"재물 — 돈이 오가는 모양",p:[ghFill(R.money,M)],n:D.note.money});
    secs.push({k:"work",h:"일과 자리",p:[ghFill(R.work,M)]});
    secs.push({k:"love",h:"사랑과 사람",p:[ghFill(R.love,M)]});
    secs.push({k:"health",h:"몸과 건강",p:[ghFill(R.health,M)]});
    secs.push({k:"months",h:"달마다 흐름 — "+YR+"년 입춘부터 열두 달",rows:mrows,n:D.note.months});
    secs.push({k:"events",h:"일마다 좋은 달 — 이직·계약·공부·인연·투자",rows:evRows,n:D.note.events});
    secs.push({k:"help",h:"곁에 둘 것 — 나를 받쳐 주는 기운",p:[ghFill(D.help,{Y:YW,E:yEl,color:Yo.color,dir:Yo.dir,season:Yo.season,job:Yo.job,act:Yo.act})],n:D.note.help});
    secs.push({k:"tip",h:"약속 세 가지",list:D.tip[rel].slice()});
    return {secs:secs,meta:{rel:rel,fit:fit,yong:yEl,months:months,best:best,worst:worst,events:evRows}};}
  // 결과의 신살 이름 → 신살 설명 쪽(sinsal-<en>.html, 2026-10-09)
  var SJ_SINSAL_EN={"천을귀인":"cheoneul","문창귀인":"munchang","도화살":"dohwa","역마살":"yeokma","화개살":"hwagae","양인살":"yangin","백호대살":"baekho","괴강살":"gwaegang","홍염살":"hongyeom","현침살":"hyeonchim","귀문관살":"gwimun","원진살":"wonjin"};
  // 사주가 닮은 유명인(2026-10-09) — 연·월·일 세 기둥으로만 비교(유명인 태어난 시각을 모름). 데이터 sj/celeb.json = 위키데이터(CC0)
  function sjCelebScore(a,b){var s=0,why=[],d=0,i;
    if(a.ds===b.ds){s+=30;why.push("같은 일간("+SJ_S[a.ds]+")");if(a.db===b.db){s+=20;why.push("일주까지 같음("+SJ_S[a.ds]+SJ_B[a.db]+")");}}
    else if(SJ_ES[a.ds]===SJ_ES[b.ds]){s+=15;why.push("같은 "+SJ_EL[SJ_ES[a.ds]]+" 일간");}
    if(sjSeason(a.mb)===sjSeason(b.mb)){s+=20;why.push(["봄","여름","가을","겨울"][sjSeason(a.mb)]+"에 태어남");}
    for(i=0;i<5;i++)d+=Math.abs(a.el[i]-b.el[i]);s+=Math.round(30*(1-d/12));if(d<=2)why.push("오행 구성이 비슷함");
    return {s:s,why:why};}
  var SJ_CELEB=null;
  function sjCelebFill(box,p,N,nmh){if(!box)return;var me=sjCelebFeat(p);N=N||3;
    function draw(){var rows=SJ_CELEB.map(function(r){var o=sjCelebScore(me,{ds:r[3],db:r[4],mb:r[5],el:r[6]});return {r:r,s:o.s,why:o.why};}).sort(function(a,b){return b.s-a.s;}).slice(0,N);
      box.innerHTML='<h3>'+(nmh?nmh+josa(nmh,"와/과"):'나와')+' 사주가 닮은 유명인</h3>'+rows.map(function(x){return '<div class="exbox" style="margin-top:8px"><b>'+x.r[0]+'</b> <span style="color:var(--muted);font-size:13px">'+x.r[2]+' · '+x.r[1]+'</span><span style="float:right;font-weight:700">닮은 정도 '+x.s+'점</span><p style="margin:6px 0 0;font-size:14px">'+(x.why.length?x.why.join(" · "):"전체 기운의 짜임이 비슷함")+'</p></div>';}).join("")+
        '<button type="button" class="ttibtn sj-celeb-share" style="margin-top:10px">닮은 유명인 친구한테 자랑하기</button>'+'<p style="color:var(--muted);font-size:12.5px;margin:8px 0 0">유명인은 태어난 시각을 모르는 경우가 많아 연·월·일 세 기둥만 비교했어요. 같은 일간 30점·일주 20점·태어난 계절 20점·오행 구성 30점으로 매겼고, 생일은 위키데이터 공개 자료예요. 재미로 봐 주세요.</p>';
      var sb=box.querySelector(".sj-celeb-share");if(sb&&rows[0]){var idle=sb.textContent;sb.addEventListener("click",function(){try{track("share_click",{tool:"celeb"});}catch(e){}
        shareOut(sb,"동네보살 — 사주 닮은 유명인","내 사주가 "+rows[0].r[0]+josa(rows[0].r[0],"랑/이랑")+" "+rows[0].s+"점 닮았대요! 너는 누구랑 닮았는지 봐 봐 → "+location.origin+"/saju.html?from=share",idle);});}}
    if(SJ_CELEB){draw();return;}
    if(typeof fetch==="function")fetch("sj/celeb.json").then(function(r){return r.ok?r.json():null;}).then(function(j){if(j){SJ_CELEB=j;draw();}}).catch(function(){});}
  var SJ_DU_K=[["all","종합"],["money","재물운"],["love","애정운"],["health","건강운"],["work","학업·일"]];
  function sjDuChart(du,S,nowI){
    var W=360,H=164,L=24,R=20,T=12,B=40,n=du.length,X=function(i){return L+(W-L-R)*i/(n-1);},Y=function(v){return T+(H-T-B)*(100-v)/100;};
    var band=nowI>=0?'<rect x="'+(X(nowI)-(W-L-R)/(n-1)/2).toFixed(1)+'" y="'+T+'" width="'+((W-L-R)/(n-1)).toFixed(1)+'" height="'+(H-T-B)+'" class="du-now"/>':"";
    var grid=[25,50,75].map(function(v){return '<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" class="du-g"/><text x="2" y="'+(Y(v)+4)+'" class="du-t">'+v+'</text>';}).join("");
    var lines=SJ_DU_K.map(function(k,ki){var pts=S[k[0]].map(function(v,i){return X(i).toFixed(1)+","+Y(v).toFixed(1);}).join(" ");
      return '<g class="du-s du-'+k[0]+(ki===0?' on':'')+'"><polygon points="'+X(0).toFixed(1)+','+Y(0)+' '+pts+' '+X(n-1).toFixed(1)+','+Y(0)+'" class="du-a"/><polyline points="'+pts+'" class="du-l"/>'+
        S[k[0]].map(function(v,i){return '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="3.2" class="du-d"/>';}).join("")+'</g>';}).join("");
    var xl=du.map(function(d,i){var dt=new Date(d.start);return '<text x="'+X(i).toFixed(1)+'" y="'+(H-22)+'" text-anchor="middle" class="du-t'+(i===nowI?' now':'')+'">'+d.age+'세<tspan x="'+X(i).toFixed(1)+'" dy="14" style="font-size:8px">'+dt.getUTCFullYear()+'.'+(dt.getUTCMonth()+1)+'</tspan></text>';}).join("");
    return '<style>.du-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}.du-wrap .du-tabs button{padding:7px 12px;border:1px solid var(--line)!important;border-radius:999px;background:var(--card,#fff)!important;color:var(--ink,#222)!important;font-size:13.5px;font-weight:600;box-shadow:none!important}.du-wrap .du-tabs button.on{background:#f0a020!important;border-color:#f0a020!important;color:#fff!important;font-weight:700}'+
      '.du-svg{width:100%;height:auto}.du-g{stroke:var(--line);stroke-width:1}.du-t{font-size:10px;fill:var(--muted)}.du-t.now{fill:#d07a00;font-weight:700}.du-now{fill:#7b6cf6;opacity:.09}.du-s{display:none}.du-s.on{display:inline}.du-l{fill:none;stroke:#f0a020;stroke-width:2.4;stroke-linejoin:round}.du-a{fill:#f0a020;opacity:.1}.du-d{fill:#f0a020}</style>'+
      '<div class="du-wrap"><div class="du-tabs">'+SJ_DU_K.map(function(k,ki){return '<button type="button"'+(ki===0?' class="on"':'')+' onclick="sjDuTab(this,\''+k[0]+'\')">'+k[1]+'</button>';}).join("")+'</div>'+
      '<svg class="du-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="분야별 대운 흐름">'+band+grid+lines+xl+'</svg></div>';}
  function sjDuTab(btn,k){var box=btn.closest(".du-wrap");[].forEach.call(box.querySelectorAll(".du-tabs button"),function(b){b.className=b===btn?"on":"";});
    [].forEach.call(box.querySelectorAll(".du-s"),function(g){g.classList.toggle("on",g.classList.contains("du-"+k));});}
  // 오행 오각형(2026-10-10, 경쟁 서비스 벤치마킹) — 나(일간 오행)를 맨 위, 시계 방향으로 상생 순서(식상→재성→관성→인성).
  // 바깥 초록 화살표 = 상생, 안쪽 빨간 점선 = 상극. 원 크기 = 개수, 용신에는 표시
  function sjOhaengSvg(cnt,me,yong,meLabel){
    var W=420,H=340,cx=210,cy=164,R=104,HN=["木","火","土","金","水"],CO=["#4f9d62","#e0574f","#b08a5a","#8c939a","#4a8fd8"],REL=[meLabel||"나","표현·재주","돈·재물","일·책임","배움·도움"],RD=["","내가 낳음","내가 다룸","나를 누름","나를 낳음"];   // 전문 용어를 쓰면 쉬운 말 변환이 그림 글자를 늘린다
    var pos=[],i,k,out="";
    for(k=0;k<5;k++){var a=(-90+72*k)*Math.PI/180;pos.push([cx+R*Math.cos(a),cy+R*Math.sin(a)]);}
    var el=function(k){return (me+k)%5;},rad=function(k){return 20+Math.min(cnt[el(k)],4)*5;};
    var arrow=function(a,b,ra,rb,cls,lab){var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.sqrt(dx*dx+dy*dy),ux=dx/L,uy=dy/L,x1=a[0]+ux*(ra+4),y1=a[1]+uy*(ra+4),x2=b[0]-ux*(rb+7),y2=b[1]-uy*(rb+7);
      return '<line x1="'+x1.toFixed(1)+'" y1="'+y1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)+'" class="'+cls+'" marker-end="url(#oh-'+cls+')"/>'+(lab?(function(){var mx=(x1+x2)/2,my=(y1+y2)/2,ox=mx-cx,oy=my-cy,ol=Math.sqrt(ox*ox+oy*oy)||1;return '<text x="'+(mx+ox/ol*14).toFixed(1)+'" y="'+(my+oy/ol*14+4).toFixed(1)+'" text-anchor="middle" class="oh-lab">'+lab+'</text>';})():'');};
    for(k=0;k<5;k++)out+=arrow(pos[k],pos[(k+2)%5],rad(k),rad((k+2)%5),"oh-k","");
    for(k=0;k<5;k++)out+=arrow(pos[k],pos[(k+1)%5],rad(k),rad((k+1)%5),"oh-s",SJ_EL[el(k)]+"생"+SJ_EL[el(k+1)]);
    for(k=0;k<5;k++){var e=el(k),x=pos[k][0],y=pos[k][1],r=rad(k),below=y>cy;
      out+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r+'" fill="'+CO[e]+'" class="oh-c'+(k===0?' me':'')+'"/>'+
        '<text x="'+x.toFixed(1)+'" y="'+(y-2).toFixed(1)+'" text-anchor="middle" class="oh-n">'+SJ_EL[e]+'('+HN[e]+')</text>'+
        '<text x="'+x.toFixed(1)+'" y="'+(y+13).toFixed(1)+'" text-anchor="middle" class="oh-n">'+cnt[e]+'개</text>'+
        (function(){   // 이름표는 원의 바깥 방향: 위(나)·오른쪽 위·왼쪽 위는 옆, 아래 둘은 아래
          var side=k===1?1:k===4?-1:0,tx=side?x+side*(r+8):x,ty=k===0?y-r-12:side?y-6:y+r+15,an=side>0?"start":side<0?"end":"middle",lines=[[REL[k],"800"]];
          if(k)lines.push([RD[k],""]);if(e===yong)lines.push(["필요한 기운","y"]);if(k===0)ty-=13*(lines.length-1);
          return '<text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'" text-anchor="'+an+'" class="oh-r">'+lines.map(function(L,j){return '<tspan x="'+tx.toFixed(1)+'"'+(j?' dy="13"':'')+(L[1]==="800"?' font-weight="800"':L[1]==="y"?' class="oh-y"':'')+'>'+L[0]+'</tspan>';}).join("")+'</text>';})();}
    return '<style>.oh-svg{width:100%;max-width:360px;display:block;margin:0 auto 6px;height:auto}.oh-s{stroke:#5aa86a;stroke-width:2}.oh-k{stroke:#e06b62;stroke-width:1.4;stroke-dasharray:5 4;opacity:.75}'+
      '.oh-c{stroke:#fff;stroke-width:3}.oh-c.me{stroke:#3b6fd8;stroke-width:4}.oh-n{font-size:12px;font-weight:800;fill:#fff}.oh-r{font-size:11px;fill:var(--muted)}.oh-y{fill:#2f8f5b;font-weight:800}.oh-lab{font-size:10px;fill:#5aa86a}</style>'+
      '<svg class="oh-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="오행 분포 오각형: '+SJ_EL.map(function(n,j){return n+" "+cnt[j]+"개";}).join(", ")+'">'+
      '<defs><marker id="oh-oh-s" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#5aa86a"/></marker><marker id="oh-oh-k" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#e06b62"/></marker></defs>'+
      out+'</svg><div class="oh-cap" style="text-align:center;color:var(--muted);font-size:12px;margin:0 0 8px">초록 화살표는 낳아 주는 관계(상생), 빨간 점선은 누르는 관계(상극)예요.</div>';}   // <p> 로 두면 접는 칸이 이 줄을 제목으로 가져간다
  // 사주 특징 칩(2026-10-10, 경쟁 서비스 벤치마킹) — 있는 특징만 좋은 쪽으로. 판정 규칙은 각 설명에 밝힌다
  function sjTraits(o){var t=[],c=o.tgc,n=function(a,b){return (c[a]||0)+(c[b]||0);},gw=n("편관","정관"),gi=n("편인","정인"),gs=n("식신","상관"),gj=n("편재","정재");
    if(o.gyeok)t.push(["타고난 큰 틀","태어난 달 글자가 이끄는 사주의 큰 틀이에요. 아래 ‘타고난 그릇 모양’에서 자세히 풀었어요."]);
    if(o.ratio>=0.45&&o.ratio<=0.55)t.push(["힘이 반반인 사주","나를 돕는 기운과 빼는 기운이 반반에 가까워(돕는 기운 "+Math.round(o.ratio*100)+"%) 힘이 한쪽으로 쏠리지 않아요. 오행 개수가 고른지와는 다른 이야기예요."]);
    if(gw&&gi)t.push(["인정받으며 크는 사주","일·책임의 기운이 배움·도움의 기운을 낳고, 그 기운이 다시 나를 받쳐 주는 짜임이에요. 조직 안에서 인정받으며 자라기 좋은 짜임이에요."]);
    if(gs&&gj)t.push(["재주가 돈이 되는 사주","재주와 표현의 기운이 돈의 기운으로 이어지는 짜임이에요. 잘하는 것을 일로 만들면 수입이 따라와요."]);
    if(gj&&gw)t.push(["모은 것이 자리가 되는 사주","돈의 기운이 자리·명예의 기운을 낳는 짜임이에요. 모은 것이 이름과 자리로 이어지기 쉬워요."]);
    if(o.cnt[o.yong]>=2)t.push(["필요한 기운을 품고 난 사주","나에게 필요한 기운("+({목:"나무",화:"불",토:"흙",금:"쇠",수:"물"})[SJ_EL[o.yong]]+")이 사주 글자 안에 "+o.cnt[o.yong]+"자리 들어 있어요. 밖에서 새로 찾기보다 이미 가진 그 기운을 키워 쓰면 되는 사주예요."]);   // 1자리면 '가장 먼저 챙길 건 필요한 기운'과 부딪혀 2자리부터(2026-10-12 검수)
    if(o.cnt.every(function(x){return x>0;}))t.push(["다섯 기운을 다 갖춘 사주","나무·불·흙·쇠·물 다섯 기운이 모두 사주에 있어요. 기운이 한 바퀴 돌며 서로 이어 주는 구조예요."]);
    function duCurrent(d){return o.duTime!=null?d.start<=o.duTime&&o.duTime<d.end:o.age&&d.age<=o.age&&o.age<=d.age+9;}
    var sw=o.du.filter(function(d){return (d.age>=20||duCurrent(d))&&d.age<=59&&d.el===o.yEl&&!(o.duTime!=null?d.end<=o.duTime:o.age&&d.age+9<o.age);});if(sw.length)t.push(["한창때 순풍이 부는 사주",sw.map(function(d){return "세는나이 "+d.age+"세부터";}).join("·")+" 필요한 기운("+({목:"나무",화:"불",토:"흙",금:"쇠",수:"물"})[o.yEl]+")의 10년 흐름(대운)이 들어와요. "+(sw.some(duCurrent)?"지금이 바로 바람이 등 뒤에서 부는 때예요.":"그때가 되면 바람이 등 뒤에서 부는 셈이에요.")]);
    if(o.ilUn==="건록"||o.ilUn==="제왕")t.push(["뚝심 있는 사주","나를 뜻하는 글자가 기운이 한창 오른 자리("+o.ilUn+")에 앉아, 마음먹은 일에 힘을 싣기 좋은 자리예요."]);
    // 칩 이름은 쉬운 말, 옛 용어는 풀이 끝에 작게(사용자 "설명이 너무 어렵다" 2026-10-10)
    var OLD={"타고난 큰 틀":o.gyeok,"힘이 반반인 사주":"중화","인정받으며 크는 사주":"관인상생","재주가 돈이 되는 사주":"식상생재","모은 것이 자리가 되는 사주":"재생관","필요한 기운을 품고 난 사주":"용신이 원국에 있음","다섯 기운을 다 갖춘 사주":"오행구족","한창때 순풍이 부는 사주":"용신 대운","뚝심 있는 사주":"건록·제왕"};
    return t.map(function(x){return [x[0],x[1]+' <small style="opacity:.6">옛 이름: '+OLD[x[0]]+'</small>'];});}
  function sjSinLink(name,label){var en=SJ_SINSAL_EN[name];return en?'<a href="sinsal-'+en+'.html">'+label+'</a>':label;}
  var SJ_SINSAL_DESC={
   "천을귀인":"사주에서 가장 좋은 길신이에요. 어려울 때 사람이 나타나 큰 고비를 넘기게 해주는 힘이 있어요.",
   "문창귀인":"학문과 글재주의 별이에요. 공부든 시험이든 글이든 기획이든, 머리 쓰는 자리에서 두각이 나요.",
   "도화살":"매력과 인기의 별이에요. 사람을 끄는 힘이 강해 예술·연예·서비스·영업 쪽에서 강점이 돼요.",
   "역마살":"이동과 변화의 별이에요. 해외든 출장이든 이사든 유통이든, 움직이는 일에서 기회가 열려요.",
   "화개살":"혼자 깊어지는 시간과 예술의 별이에요. 연구·종교·예술·전문 분야와 인연이 닿기 쉬워요.",
   "양인살":"승부처에서 힘이 붙는 별이에요. 그 힘을 차분히 벼려서 쓰면 남을 지키는 힘이 돼요.",
   "백호대살":"강렬한 기운의 별이에요. 승부처에서 힘을 내니 건강과 안전만 곁들여 챙기면 든든해요.",
   "괴강살":"우두머리의 기운이에요. 이끄는 자리가 자주 돌아오는 별이에요.",
   "홍염살":"은은한 매력과 감성의 별이에요. 말투와 분위기에 사람이 끌려 예술·연애·대인 관계에서 빛이 나요.",
   "현침살":"바늘처럼 섬세한 손끝과 날카로운 눈의 별이에요. 의료·디자인·기술처럼 정교함이 필요한 일에서 두각이 나요.",
   "귀문관살":"남다른 직관과 섬세한 감수성의 별이에요. 예술·상담·연구에서 남이 못 보는 걸 읽어 내니 쉴 때는 푹 쉬세요.",
   "원진살":"가까운 사이일수록 서로 결이 달라 맞춰 가는 기운이에요. 말로 한 번 더 확인하는 습관이 관계를 오히려 단단하게 해요."};
  var SJ_GYEOK_DESC={
   "건록격":"내 이름으로 일을 일구는 구조예요. 독립·전문직·자기 사업처럼 내 몫이 분명한 자리에서 기반이 쌓여요.",
   "양인격":"승부가 걸린 자리에서 힘이 붙는 구조예요. 평소엔 그 힘을 운동이나 전문 기술로 풀어 주면 좋아요.",
   "식신격":"먹을 복과 표현력의 구조예요. 만들고 창작하고 가르치는 일에서 결실이 나요.",
   "상관격":"재능이 밖으로 뻗는 구조예요. 틀을 새로 짜는 발상이 강점이라, 내가 정할 몫이 있는 자리에서 잘 풀려요.",
   "편재격":"큰 판을 보는 사업가의 구조예요. 돈의 흐름을 읽는 감이 뛰어나 유통·영업·투자처럼 규모가 움직이는 데가 어울려요.",
   "정재격":"성실하게 쌓아 올리는 구조예요. 정해진 수입을 꾸준히 굴려 자산을 만드는 데 강하고, 신용이 곧 재산이 돼요.",
   "편관격":"압박을 이겨내며 크는 구조예요. 경쟁이 치열한 자리, 위기를 관리해야 하는 자리에서 능력이 드러나요.",
   "정관격":"질서와 명예를 중히 여기는 구조예요. 원칙대로 갈 때 인정받으니 공직·대기업·전문 자격 쪽이 잘 맞아요.",
   "편인격":"독특한 관점과 직관의 구조예요. 남들이 안 보는 걸 보니 전문 연구·기술·예술처럼 깊이 파는 데서 빛나요.",
   "정인격":"배우고 품는 구조예요. 학문·교육·상담처럼 지식을 쌓아 나누는 일에서 인정받고 귀인의 도움도 따라요."};
  /* 사주 결과 맨 위 '한 장 요약' — 일주 별명(sj/ilju.json 의 t, 결과가 뜬 뒤 채운다)·큰 일간 글자·칩·오행 칸·십성 별 그림·상위 N%·풀이 한 스푼.
     o: {p, cnt(오행 5), G(십성 무리 {비겁..}), strong, yEl, nm(호칭, 없으면 ""), hasH}. 문장은 보살 말투, 근거 주석만 존댓말 */
  /* 한 장 요약을 그림 한 장(1080 폭)으로 — 화면 카드와 같은 어두운 금빛. 생년월일은 싣지 않는다(공유 카드 규칙)
     d={ttl,sub,arch,archd,glyph:{ch,el},chips:[],five:[[목..수 개수]],radar:{lab:[],val:[],top},pcts:[[v,설명]],line} */
  function sumCanvas(d){
    if(typeof document==="undefined")return null;
    var W=1080,F='"Noto Sans KR","Malgun Gothic",sans-serif',EH={목:"#5fbe84",화:"#e57468",토:"#d9a648",금:"#a9b0ba",수:"#5f9de0"},HJ={목:"木",화:"火",토:"土",금:"金",수:"水"};
    var H=570+(d.five?290:0)+610+(d.line?100:0)+(d.pcts&&d.pcts.length?190:0)+170,c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");
    var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,"#2a2219");g.addColorStop(1,"#17120d");x.fillStyle=g;x.fillRect(0,0,W,H);
    x.strokeStyle="rgba(230,178,90,.45)";x.lineWidth=2;x.strokeRect(40,40,W-80,H-80);
    function rr(px,py,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(px,py,w,h,r);else x.rect(px,py,w,h);}
    x.textAlign="left";x.fillStyle="#e6b25a";x.font="800 30px "+F;x.fillText("한눈에",90,120);
    x.fillStyle="#fff";x.font="900 58px "+F;x.fillText(d.ttl,90,192);
    x.fillStyle="#bba98a";x.font="500 30px "+F;x.fillText(d.sub,90,240);
    var y=280;rr(90,y,W-180,170,24);x.fillStyle="rgba(230,178,90,.10)";x.fill();x.strokeStyle="rgba(230,178,90,.45)";x.stroke();
    var gx=120;if(d.glyph){rr(120,y+25,120,120,18);x.strokeStyle="#e6b25a";x.lineWidth=3;x.stroke();x.lineWidth=2;x.textAlign="center";x.fillStyle=EH[d.glyph.el]||"#f0c46e";x.font="900 84px "+F;x.fillText(d.glyph.ch,180,y+116);gx=270;}
    x.textAlign="left";x.fillStyle="#f0c46e";x.font="900 46px "+F;var at=wrapText(x,d.arch,W-90-gx-40);x.fillText(at[0],gx,y+(at.length>1?72:88));if(at[1])x.fillText(at[1],gx,y+124);
    x.fillStyle="#efe3c9";x.font="500 27px "+F;if(at.length<2){var ad=wrapText(x,d.archd||"",W-90-gx-60);x.fillText((ad[0]||"")+(ad.length>1?"…":""),gx,y+136);}
    y+=200;
    // 칩
    x.font="800 26px "+F;var cx0=90;(d.chips||[]).forEach(function(t,i){var w=x.measureText(t).width+44;if(cx0+w>W-90)return;rr(cx0,y,w,50,25);
      x.fillStyle=i?"rgba(255,255,255,.04)":"rgba(230,178,90,.16)";x.fill();x.strokeStyle="rgba(230,178,90,.6)";x.stroke();x.fillStyle=i?"#efe3c9":"#f0c46e";x.fillText(t,cx0+22,y+34);cx0+=w+14;});
    y+=90;
    // 다섯 기운 칸
    if(d.five){x.fillStyle="#e6b25a";x.font="900 30px "+F;x.fillText("五行",90,y+10);x.fillStyle="#fff";x.font="800 30px "+F;x.fillText("타고난 다섯 기운",170,y+10);
      var mx=Math.max.apply(null,d.five)||1,tw=(W-180-4*24)/5;["목","화","토","금","수"].forEach(function(e,i){var tx=90+i*(tw+24),ty=y+36,th=110;
        rr(tx,ty,tw,th,18);x.fillStyle="rgba(255,255,255,.06)";x.fill();var fh=th*d.five[i]/mx;
        if(fh>0){x.save();rr(tx,ty,tw,th,18);x.clip();x.fillStyle=EH[e];x.fillRect(tx,ty+th-fh,tw,fh);x.restore();}
        x.textAlign="center";x.fillStyle=EH[e];x.font="900 40px "+F;x.fillText(HJ[e],tx+tw/2,ty+th+48);x.fillStyle="#efe3c9";x.font="800 26px "+F;x.fillText(String(d.five[i]),tx+tw/2,ty+th+82);x.textAlign="left";});
      y+=290;}
    // 별 그림
    var R=d.radar,N=R.lab.length,ccx=W/2,ccy=y+312,rad=200,top=R.top||Math.max.apply(null,R.val)||1;
    x.fillStyle="#e6b25a";x.font="900 30px "+F;x.fillText(d.five?"十星":"四軸",90,y+10);x.fillStyle="#fff";x.font="800 30px "+F;x.fillText(d.five?"무엇에 무게가 실렸나":"어디에 힘이 실렸나",170,y+10);
    function P(k,r){var a=(-90+360/N*k)*Math.PI/180;return [ccx+r*Math.cos(a),ccy+r*Math.sin(a)];}
    x.strokeStyle="#4a3d29";x.lineWidth=2;[1,2/3,1/3].forEach(function(f){x.beginPath();for(var k=0;k<N;k++){var q=P(k,rad*f);k?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);}x.closePath();x.stroke();});
    for(var k=0;k<N;k++){var q=P(k,rad);x.beginPath();x.moveTo(ccx,ccy);x.lineTo(q[0],q[1]);x.stroke();}
    x.beginPath();for(k=0;k<N;k++){q=P(k,rad*R.val[k]/top);k?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);}x.closePath();x.fillStyle="rgba(230,178,90,.28)";x.fill();x.strokeStyle="#e6b25a";x.lineWidth=4;x.stroke();
    var vmax=Math.max.apply(null,R.val);x.textAlign="center";
    for(k=0;k<N;k++){q=P(k,rad*R.val[k]/top);x.beginPath();x.arc(q[0],q[1],10,0,6.283);x.fillStyle=R.val[k]===vmax&&vmax?"#f08a7c":"#e6b25a";x.fill();
      var l=P(k,rad+52);x.fillStyle="#efe3c9";x.font="800 30px "+F;x.fillText(R.lab[k]+" "+R.val[k],l[0],l[1]+10);}
    y+=610;
    if(d.line){x.fillStyle="#fff";x.font="700 30px "+F;wrapText(x,d.line,W-200).slice(0,2).forEach(function(t,i){x.fillText(t,W/2,y+40+i*44);});y+=100;}
    // 상위 %
    if(d.pcts&&d.pcts.length){var pw=(W-180-(d.pcts.length-1)*24)/d.pcts.length;d.pcts.forEach(function(p,i){var px=90+i*(pw+24);rr(px,y,pw,150,22);x.fillStyle="rgba(230,178,90,.10)";x.fill();x.strokeStyle="rgba(230,178,90,.45)";x.stroke();
        x.fillStyle="#efe3c9";x.font="800 26px "+F;x.fillText("상위",px+pw/2,y+42);x.fillStyle="#f08a7c";x.font="900 56px "+F;x.fillText(p[0]+"%",px+pw/2,y+102);x.fillStyle="#bba98a";x.font="600 22px "+F;x.fillText(p[1],px+pw/2,y+136);});y+=190;}
    x.fillStyle="#e6b25a";x.font="800 40px "+F;x.fillText("동네보살",W/2,H-110);x.fillStyle="#bba98a";x.font="600 28px "+F;x.fillText(BRAND_URL,W/2,H-68);
    return c;}
  function sjSumHtml(o){
    var p=o.p,ds=p.d.s,cnt=o.cnt,H={목:"木",화:"火",토:"土",금:"金",수:"水"},myEl=SJ_EL[SJ_ES[ds]];
    var mxV=Math.max.apply(null,cnt),mxI=cnt.indexOf(mxV),tied=cnt.filter(function(c){return c===mxV;}).length;
    var mnV=Math.min.apply(null,cnt),line=tied>1?"가장 두꺼운 기운이 "+tied+"갈래로 나뉘어 있어요."+(mnV===0?" 비어 있는 칸은 채우면 좋은 자리예요.":""):H[SJ_EL[mxI]]+"("+({목:"나무",화:"불",토:"흙",금:"쇠",수:"물"})[SJ_EL[mxI]]+")"+josa(({목:"나무",화:"불",토:"흙",금:"쇠",수:"물"})[SJ_EL[mxI]],"가/이")+" 가장 두꺼워요("+mxV+"자)."+(mnV===0?" 비어 있는 칸은 채우면 좋은 자리예요.":mxV-mnV<=1?" 다섯 칸이 모두 들어 있어 고르게 퍼진 편이에요.":" 다섯 칸이 모두 들어 있어 비어 있는 기운은 없어요.");   // 3·1·1·1·1 을 '고르게'라 했던 오판(검수)
    var tiles=SJ_EL.map(function(e,i){var f=mxV?Math.round(cnt[i]/mxV*100):0;
      return '<div class="ss-t5"><div class="ss-box"><i class="bg-'+e+'" style="height:'+f+'%"></i></div><b class="el-'+e+'">'+H[e]+'</b><span>'+cnt[i]+'</span></div>';}).join("");
    // 십성 별 그림: 위부터 시계 방향 자아(비겁)·표현(식상)·재물(재성)·명예(관성)·학문(인성)
    var LBL=["자아","표현","재물","명예","학문"],cx=130,cy=116,R=78,vals=SJ_GRP5.map(function(k){return o.G[k];}),top=Math.max(3,Math.max.apply(null,vals));
    var pt=function(k,r){var a=(-90+72*k)*Math.PI/180;return [cx+r*Math.cos(a),cy+r*Math.sin(a)];};
    var poly=function(f){return [0,1,2,3,4].map(function(k){var q=pt(k,R*f(k));return q[0].toFixed(1)+","+q[1].toFixed(1);}).join(" ");};
    var svg='<svg class="ss-radar" viewBox="0 0 260 240" role="img" aria-label="십성 분포: '+LBL.map(function(l,k){return l+" "+vals[k];}).join(", ")+'">'+
      [1,2/3,1/3].map(function(s){return '<polygon points="'+poly(function(){return s;})+'" class="rg"/>';}).join("")+
      [0,1,2,3,4].map(function(k){var q=pt(k,R);return '<line x1="'+cx+'" y1="'+cy+'" x2="'+q[0].toFixed(1)+'" y2="'+q[1].toFixed(1)+'" class="rg"/>';}).join("")+
      '<polygon points="'+poly(function(k){return vals[k]/top;})+'" class="rv"/>'+
      [0,1,2,3,4].map(function(k){var q=pt(k,R*vals[k]/top),l=pt(k,R+20);return '<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="'+(vals[k]?4.5:2.5)+'" class="rd'+(vals[k]===Math.max.apply(null,vals)&&vals[k]?' on':'')+'"/>'+
        '<text x="'+l[0].toFixed(1)+'" y="'+(l[1]+4).toFixed(1)+'" text-anchor="middle" class="rl">'+LBL[k]+' '+vals[k]+'</text>';}).join("")+'</svg>';
    // 상위 N%: 칸이 하나 이상인 무리 가운데 드문 순서로 셋
    var PL={비겁:"자아·자립",식상:"표현·재주",재성:"재물",관성:"명예·자리",인성:"학문·도움"};
    var pc=sjPcList(o.G,o.hasH);
    var pcts=pc.map(function(x){return '<div class="ss-pc"><b>상위 <em>'+x.v+'</em>%</b><span>'+PL[x.k]+' 기운 '+x.c+'칸</span></div>';}).join("");
    var who=o.nm?o.nm.replace(/[&<>"']/g,""):"";
    return '<div class="sj-sum">'+
      '<div class="ss-k">한눈에</div><div class="ss-ttl">'+(who?who+' 한 장 요약':'한 장 요약')+'</div><div class="ss-sub">타고난 기운의 무게중심</div>'+
      '<div class="ss-arch"><b class="ss-arch-t">'+SJ_S[ds]+SJ_B[p.d.b]+'일주</b><span class="ss-arch-d"></span></div>'+
      '<div class="ss-id"><div class="ss-glyph el-'+myEl+'">'+SJ_SH[ds]+'</div><div><div class="ss-ilju">'+SJ_SH[ds]+SJ_BH[p.d.b]+' 일주 <small>'+SJ_S[ds]+SJ_B[p.d.b]+'</small></div>'+
      '<div class="ss-chips"><span class="on">'+H[myEl]+' · '+(o.strong?'힘이 넉넉한 편':'채워 가며 크는 편')+'</span><span>필요한 기운 '+H[o.yEl]+'</span><span>'+SJ_TTI[p.y.b]+'띠</span></div></div></div>'+
      (o.traits&&o.traits.length?'<div class="ss-traits"><style>.ss-traits{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px}.ss-tr{flex:0 1 auto}.ss-tr summary{list-style:none;cursor:pointer;padding:5px 11px;border-radius:999px;background:rgba(120,160,255,.16);border:1px solid rgba(140,170,255,.35);font-size:13px;font-weight:700}.ss-tr summary::-webkit-details-marker{display:none}.ss-tr summary:after{content:" ⓘ";opacity:.6;font-weight:400}.ss-tr[open]{flex-basis:100%}.ss-tr p{margin:6px 2px 2px;font-size:13px;line-height:1.6;opacity:.92}</style>'+
        o.traits.map(function(x){return '<details class="ss-tr"><summary>'+x[0]+'</summary><p>'+x[1]+'</p></details>';}).join("")+'</div>':'')+
      '<div class="ss-h"><b>五行</b> 타고난 다섯 기운</div><div class="ss-five">'+tiles+'</div><p class="ss-line">'+line+'</p>'+
      '<div class="ss-h"><b>十星</b> 무엇에 무게가 실렸나</div>'+svg+
      (pcts?'<div class="ss-pcs">'+pcts+'</div><p class="ss-note">‘상위 몇 %’는 1950~2009년생 '+(o.hasH?'26만여 명(생일×태어난 시각)':'2만 1천여 명의 생일')+'을 같은 방식으로 계산해, 그 기운이 나만큼 많은 사람이 얼마나 되는지로 매긴 거예요.</p>':'')+
      '<div class="ss-mo"></div>'+
      SUM_ACTS+
      '<div class="ss-spoon"><b>풀이 한 스푼</b>오행은 세상을 이루는 다섯 기운, 나무·불·흙·쇠·물이에요. 위 다섯 칸이 '+(who?who+josa(who,"가/이"):'내가')+' 타고난 기운의 균형이고, 별 모양 그림은 여덟 글자가 나·표현·재물·명예·학문 가운데 어디에 무게를 싣는지 보여 줘요.</div>'+
      '</div>';}
  /* 앞으로 열두 달 그래프 — 사주 '달마다 흐름'이 매긴 달 점수(MSC: [{y,m,sc}])를 꺾은선으로. 힘이 실리는 달(3점 이상) 금색, 아낄 달(0점 아래) 붉은 점 */
  function sjMonthSvg(M){
    if(!M||M.length<2)return "";
    var W=300,H=130,L=12,Rr=12,T=18,B=28,vs=M.map(function(x){return x.sc;}),hi=Math.max(4,Math.max.apply(null,vs)),lo=Math.min(-2,Math.min.apply(null,vs));
    var X=function(i){return L+(W-L-Rr)*i/(M.length-1);},Y=function(v){return T+(H-T-B)*(hi-v)/(hi-lo);};
    var line=M.map(function(x,i){return X(i).toFixed(1)+","+Y(x.sc).toFixed(1);}).join(" ");
    var PK=sjMonthPick(M),best=PK.best.map(function(x){return x.m+"월";}),bad=PK.worst.map(function(x){return x.m+"월";});
    return '<div class="ss-h"><b>月運</b> 앞으로 열두 달</div>'+
      '<svg class="ss-mchart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="앞으로 열두 달 흐름: '+M.map(function(x){return x.m+"월 "+x.sc;}).join(", ")+'">'+
      '<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(0).toFixed(1)+'" y2="'+Y(0).toFixed(1)+'" class="rg"/>'+
      '<polygon points="'+X(0).toFixed(1)+','+Y(lo).toFixed(1)+' '+line+' '+X(M.length-1).toFixed(1)+','+Y(lo).toFixed(1)+'" class="ma"/>'+
      '<polyline points="'+line+'" class="ml"/>'+
      M.map(function(x,i){return '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(x.sc).toFixed(1)+'" r="'+(x.sc>=3||x.sc<0?4.5:2.5)+'" class="'+(x.sc>=3?"mg":x.sc<0?"mb":"mn")+'"/>'+
        '<text x="'+X(i).toFixed(1)+'" y="'+(H-10)+'" text-anchor="middle" class="rl'+(i===0?" now":"")+'">'+x.m+'</text>';}).join("")+'</svg>'+
      '<p class="ss-line">'+(best.length?'힘이 실리는 달은 <b>'+best.join("·")+'</b>':'크게 튀는 달 없이 고르게 가요')+(bad.length?', 몸과 돈을 아낄 달은 <b>'+bad.join("·")+'</b>이에요.':best.length?'이에요.':'.')+' 자세한 풀이는 아래 ‘달마다 흐름’에 있어요.</p>';}
  /* 궁합·신년운세용 한 장 요약 — 사주 것(sjSumHtml)과 같은 어두운 금빛 카드. 점수 축(0~100)을 별 그림으로.
     o={ttl,sub,arch,archd,chips:[],axes:[[이름,점수]],spoon} — 상위 %는 실측 분포가 없어 싣지 않는다 */
  function sumCard(o){
    var A=o.axes,N=A.length,cx=130,cy=116,R=78,mx=A.reduce(function(m,x){return x[1]>m[1]?x:m;}),mn=A.reduce(function(m,x){return x[1]<m[1]?x:m;});
    var pt=function(k,r){var a=(-90+360/N*k)*Math.PI/180;return [cx+r*Math.cos(a),cy+r*Math.sin(a)];};
    var poly=function(f){return A.map(function(x,k){var q=pt(k,R*f(k));return q[0].toFixed(1)+","+q[1].toFixed(1);}).join(" ");};
    var svg='<svg class="ss-radar" viewBox="0 0 260 240" role="img" aria-label="'+escH(A.map(function(x){return x[0]+" "+x[1]+"점";}).join(", "))+'">'+
      [1,2/3,1/3].map(function(s){return '<polygon points="'+poly(function(){return s;})+'" class="rg"/>';}).join("")+
      A.map(function(x,k){var q=pt(k,R);return '<line x1="'+cx+'" y1="'+cy+'" x2="'+q[0].toFixed(1)+'" y2="'+q[1].toFixed(1)+'" class="rg"/>';}).join("")+
      '<polygon points="'+poly(function(k){return A[k][1]/100;})+'" class="rv"/>'+
      A.map(function(x,k){var q=pt(k,R*x[1]/100),l=pt(k,R+20);return '<circle cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="4.5" class="rd'+(x===mx?' on':'')+'"/>'+
        '<text x="'+l[0].toFixed(1)+'" y="'+(l[1]+4).toFixed(1)+'" text-anchor="middle" class="rl">'+escH(x[0])+' '+x[1]+'</text>';}).join("")+'</svg>';
    return '<div class="sj-sum">'+
      '<div class="ss-k">한눈에</div><div class="ss-ttl">'+escH(o.ttl)+'</div><div class="ss-sub">'+escH(o.sub)+'</div>'+
      '<div class="ss-arch"><b class="ss-arch-t">'+escH(o.arch)+'</b><span class="ss-arch-d">'+escH(o.archd)+'</span></div>'+
      (o.chips&&o.chips.length?'<div class="ss-chips">'+o.chips.map(function(c,i){return '<span'+(i?'':' class="on"')+'>'+escH(c)+'</span>';}).join("")+'</div>':'')+
      // 상위 %는 자랑할 만할 때만(60% 안). 평범한 값은 사주 한 장 요약처럼 싣지 않는다
      (o.pct&&o.pct.v<=60?'<div class="ss-pcs"><div class="ss-pc"><b>상위 <em>'+o.pct.v+'</em>%</b><span>'+escH(o.pct.t)+'</span></div></div><p class="ss-note">'+escH(o.pct.n)+'</p>':'')+
      '<div class="ss-h"><b>四軸</b> 어디에 힘이 실렸나</div>'+svg+
      '<p class="ss-line">가장 힘 있는 쪽은 '+escH(mx[0])+'('+mx[1]+'점)'+(mx!==mn?', 공을 들이면 좋은 쪽은 '+escH(mn[0])+'('+mn[1]+'점)':'')+'이에요.</p>'+
      '<div class="ss-spoon"><b>풀이 한 스푼</b>'+escH(o.spoon)+'</div>'+SUM_ACTS+'</div>';}
  /* 웹툰 칸 — 풀이 덩어리 사이에 아기보살이 말풍선으로 길을 잡아 준다. 라벨 첫머리로 자리를 찾고, 못 찾으면 그 칸은 건너뛴다 */
  function sjToonSaju(o){
    var QL={money:"재물",job:"일",love:"인연",health:"건강"},nm=o.nm||"보내 주신";
    return [["종합","magnifier",nm+" 사주를 펼쳐 봤어요. 먼저 큰 그림부터 짚어 볼게요."],
      ["한눈에 보기","crystal",(QL[o.q]?QL[o.q]+" 얘기가 제일 궁금하다고 하셨죠? ":"")+"이제 돈·일·인연·몸, 네 갈래로 나눠 볼게요."],
      ["타고난 그릇 모양","scroll","여기서부터는 왜 그렇게 읽었는지, 셈한 근거예요. "+(o.strong?"힘이 넉넉한 사주라":"채워 가며 크는 사주라")+" "+o.yEl+" 기운이 어디서 들어오는지가 열쇠예요."],
      ["달마다 흐름","diary","이제 시간 순서로 볼게요. 앞으로 열두 달, 그리고 10년씩 바뀌는 큰 흐름이에요."],
      ["맺는 말","bow","끝까지 읽어 주셨네요. 마지막으로 한마디만 더 할게요."]];}
  // P: [[라벨 첫머리, 포즈, 대사]] — 라벨은 접힌 칸(.fold-lab)이나 덩어리 제목(h3)에서 찾는다
  /* 결과를 장으로 나눈다 — 첫 장만 보이고, 버튼을 눌러야 다음 장이 열린다. C=[[경계 웹툰 칸 이름, 장 제목, 버튼 글]]
     경계는 sjToon 이 단 data-k. 못 찾은 경계는 건너뛴다. 다음 장 버튼은 앞 장 끝에 둬서 앞 장이 닫혀 있으면 같이 숨는다 */
  function sjToon(out,P){
    if(!out||!P||typeof document==="undefined")return;
    var labs=[].slice.call(out.querySelectorAll(".fold-lab,h3"));
    P.forEach(function(x){
      for(var i=0;i<labs.length;i++){if(labs[i].textContent.trim().replace(/^\S+ 님(의|을|를|과|와)? /,"").indexOf(x[0])!==0)continue;
        var box=labs[i].closest("details.fold,div.fold,.sj-sec")||labs[i];if(!box.parentNode)return;
        var d=document.createElement("div");d.className="sj-toon";d.setAttribute("data-k",x[0]);d.innerHTML=bosalSay(x[1],escH(x[2]));
        box.parentNode.insertBefore(d,box);return;}});
  }
  // ---------- shared: 소득세(간이 연 결정세액 근사) ----------
  function earnedDed(g){if(g<=5e6)return g*0.7;if(g<=15e6)return 3.5e6+(g-5e6)*0.4;if(g<=45e6)return 7.5e6+(g-15e6)*0.15;if(g<=1e8)return 12e6+(g-45e6)*0.05;return 14.75e6+(g-1e8)*0.02;}
  function progressive(b){if(b<=14e6)return b*0.06;if(b<=50e6)return .84e6+(b-14e6)*.15;if(b<=88e6)return 6.24e6+(b-50e6)*.24;if(b<=15e7)return 15.36e6+(b-88e6)*.35;if(b<=3e8)return 37.06e6+(b-15e7)*.38;if(b<=5e8)return 94.06e6+(b-3e8)*.4;if(b<=1e9)return 174.06e6+(b-5e8)*.42;return 384.06e6+(b-1e9)*.45;}
  function incomeTaxMonthly(taxableMonthly,family,np,hi,ltc,ei){
    var g=taxableMonthly*12,earned=g-earnedDed(g),base=Math.max(earned-np*12-(hi+ltc+ei)*12-family*15e5,0);
    var c=progressive(base),cr=c<=13e5?c*.55:715000+(c-13e5)*.3,lim=g<=33e6?74e4:g<=7e7?66e4:g<=12e7?5e5:2e5;
    return Math.max(c-Math.min(cr,lim),0)/12;}
  function escH(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  // 한글 조사 자동 선택 — 앞 글자의 받침 유무로 고른다. josa("불","와/과")="과"
  function josa(w,pair){
    var p=pair.split("/"),c=String(w).charCodeAt(String(w).length-1);
    var hasJong=(c>=0xAC00&&c<=0xD7A3)&&((c-0xAC00)%28!==0);
    return hasJong?p[1]:p[0];}
  function loadPrefs(){try{return JSON.parse(localStorage.getItem("dnbs")||"{}");}catch(e){return {};}}
  function savePrefs(p){try{var c=loadPrefs();for(var k in p)c[k]=p[k];localStorage.setItem("dnbs",JSON.stringify(c));}catch(e){}}
  // 생년월일·시각·성별·이름은 저장하지 않는다(2026-09 사용자 결정). 예전에 자동으로 남겨 둔 값은 여기서 지운다
  (function(){try{var c=loadPrefs(),ch=false;["birth","birthHour","birthTime","gender","name","partnerBirth","partnerGender"].forEach(function(k){if(k in c){delete c[k];ch=true;}});
    if(ch)localStorage.setItem("dnbs",JSON.stringify(c));}catch(e){}})();
  // 자체 통계(worker.js)에는 이벤트 이름만 보낸다. p 에 든 값은 서버로 보내지 않는다
  /* 한 사람의 오늘은 하나다. 오늘의 운세(일진 천간 × 내 일간 십성 + 일지 합충 + 억부용신)가 기준값이고,
     띠·별자리 운세는 같은 무리 모두의 공통 흐름이라 생일을 알면 이 값을 먼저 보여 준다.
     (2026-09 감사: 같은 날 오늘 62점 "지갑 잠가라", 띠 90점 "큰돈 움직인다"가 함께 나왔다) */
  // 12시진 — [이름, 표준시 기준 범위(진태양시 30분 보정 반영)]. 사주·궁합 시각 입력이 같이 쓴다
  var SIJIN=[["자시","23:30~01:29"],["축시","01:30~03:29"],["인시","03:30~05:29"],["묘시","05:30~07:29"],["진시","07:30~09:29"],["사시","09:30~11:29"],
    ["오시","11:30~13:29"],["미시","13:30~15:29"],["신시","15:30~17:29"],["유시","17:30~19:29"],["술시","19:30~21:29"],["해시","21:30~23:29"]];
  function sjHourOpts(sv){return SIJIN.map(function(x,i){return '<option value="'+(i*2)+'"'+(i*2===sv?' selected':'')+'>'+(i?x[0]+' ('+x[1]+')':'자시·새벽 (00:00~01:29)')+'</option>';}).join("")+
    '<option value="23"'+(sv===23?' selected':'')+'>자시·밤 (23:30~23:59)</option>';}
  // 명식 표(시·일·월·연 네 기둥, 십성·십이운성은 그 사람 일간 기준) — 사주·궁합 결과가 같이 쓴다
  function sjGridHtml(p,dayLabel){var ds=p.d.s;
    function cell(s,b){var tg1=sjTenGod(ds,s),tg2=sjTenGod(ds,SJ_BMAIN[b]);
      return '<div class="sj-cell"><div class="sj-han el-'+SJ_EL[SJ_ES[s]]+'">'+SJ_SH[s]+'</div><div class="sj-ko">'+SJ_S[s]+' · '+SJ_EL[SJ_ES[s]]+'</div><div class="sj-tg">'+tg1+'</div></div>'+
      '<div class="sj-cell"><div class="sj-han el-'+SJ_EL[SJ_EB[b]]+'">'+SJ_BH[b]+'</div><div class="sj-ko">'+SJ_B[b]+' · '+SJ_EL[SJ_EB[b]]+'</div><div class="sj-tg">'+tg2+'</div>'+
      '<div class="sj-tg" style="color:var(--muted)">'+sjUnseong(ds,b)+'</div></div>';}
    var cols=[["시각 자리",p.h?cell(p.h.s,p.h.b):'<div class="sj-cell"><div class="sj-han" style="opacity:.25">?</div><div class="sj-ko">시각 모름</div></div>'],
      [dayLabel,cell(p.d.s,p.d.b)],["달 자리",cell(p.m.s,p.m.b)],["해 자리",cell(p.y.s,p.y.b)]];
    return '<div class="sj-grid">'+cols.map(function(c){return '<div class="sj-col"><div class="h">'+c[0]+'</div>'+c[1]+'</div>';}).join("")+'</div>';}
  // 오늘의 운세 한 줄 요약(십성별) — 홈 오늘 카드와 오늘의 운세 결과가 같이 쓴다
  var TF_LINE={"비견":"내 걸음대로 가도 좋은 날. 돈은 각자 계산.","겁재":"마음 넉넉한 날. 쓸 한도만 정해 둘 것.","식신":"말도 복도 술술 풀리는 날. 담아 둔 말은 꺼낼 것.","상관":"아이디어 번뜩이는 날. 입만 한 박자 늦출 것.","편재":"큰돈과 기회가 오가는 날. 계산기부터 두드릴 것.","정재":"성실함이 돈이 되는 날. 확실한 쪽을 잡을 것.","편관":"도전이 오는 날. 정면으로 가되 몸은 아낄 것.","정관":"인정받는 날. 원칙대로 가는 게 지름길.","편인":"생각이 깊어지는 날. 결정은 내일로.","정인":"도움이 찾아오는 날. 혼자 애쓰지 말 것."};
  /* 계산 근거 — 결과가 어떤 계산에서 나왔는지 존댓말로 밝힌다(풀이는 보살 말투, 근거 고지는 존댓말).
     o: {y,mo,d,h,corr,male,p,su,days,fwd} */
  function sjBasisHtml(o){
    var p=o.p,jdB=sjJdKST(o.y,o.mo,o.d,o.h==null?12:o.h,o.h==null?0:o.mi),ip=sjIpchun(o.y),mt=sjMonthTerms(jdB),sh=o.clock||krClockShift(o.y,o.mo,o.d,o.h,o.mi);
    var G=function(x){return SJ_S[x.s]+SJ_B[x.b]+"("+SJ_SH[x.s]+SJ_BH[x.b]+")";};
    var li=[];
    li.push("<b>연주 "+G(p.y)+"</b> — 사주의 해는 1월 1일이 아니라 입춘에 바뀝니다. "+o.y+"년 입춘은 "+sjKst(ip)+"이고, 태어난 때가 그 "+(jdB<ip?"전이라 "+(o.y-1)+"년의 간지를 씁니다.":"뒤라 "+o.y+"년의 간지를 씁니다."));
    li.push("<b>월주 "+G(p.m)+"</b> — 태어난 순간 태양의 황경은 "+mt.L.toFixed(2)+"°입니다. 달은 절기로 바뀌므로 "+mt.prevName+"("+sjKst(mt.prev)+")부터 "+mt.nextName+"("+sjKst(mt.next)+") 전까지가 이 달입니다.");
    li.push("<b>일주 "+G(p.d)+"</b> — 날짜는 자정에 바뀝니다. 밤 11시 이후(야자시)에 태어나도 일주는 그날 것을 쓰고, 시주만 다음 날 자시로 잡습니다. 밤 자시에 일주까지 다음 날로 넘기는 만세력(정자시)도 있어, 그런 곳과는 일주가 다를 수 있습니다.");
    li.push(o.h==null?"<b>시주</b> — 태어난 시각을 모른다고 하셔서 시주를 빼고 여섯 글자로 봤습니다.":
      "<b>시주 "+G(p.h)+"</b> — "+(o.exact?"적어 주신 시각을 지금 한국 표준시로 맞추면 "+String(o.h).padStart(2,"0")+":"+String(o.mi).padStart(2,"0")+"예요.":"고르신 시진의 대표 시각으로 정했어요."));
    var region=o.region||sjRegion("");
    li.push("<b>진태양시 보정</b> — 태어난 지역은 "+region.name+(region.longitude==null?"(기존 기준)":"("+region.city+" 시청, 동경 "+region.longitude+"°)")+"이고, "+(o.corr?region.min+"분을 적용해요.":"보정을 꺼서 0분을 적용해요. 이 지역의 보정값은 "+region.min+"분이에요.")+(region.longitude==null?" 경도를 몰라 기존 −30분 기준을 유지해요.":" 표준시 기준 경도 135°와의 차이에 4분을 곱한 지역 평균 태양시예요.")+" 계절에 따른 해 시각 차이(균시차)는 더하지 않아요."+(o.h==null?" 시각을 몰라 시주는 계산하지 않았어요.":""));
    if(o.exact&&o.sh){
      li.push("<b>출생 당시 시계</b> — 이 날짜는 "+(sh.std830&&sh.dst?"표준시가 UTC+8:30이었고 서머타임도 시행 중이어서":sh.std830?"표준시가 UTC+8:30이어서":"서머타임 기간이어서")+" 적어 주신 "+o.exact+"에서 "+(o.sh>0?o.sh+"분을 빼":(-o.sh)+"분을 더해")+" 지금 한국 표준시로 바꿔 계산했습니다."+(sh.dst&&o.y<1962?" 1948~1960년 서머타임 기간은 기록마다 며칠씩 다릅니다.":""));
    }else if(sh.min!==0){
      var why=sh.std830&&sh.dst?"당시 표준시가 UTC+8:30이었고 서머타임(1시간 당김)도 시행 중이었습니다."
        :sh.std830?"당시 표준시가 지금보다 30분 늦은 UTC+8:30이었습니다.":"서머타임(시계를 1시간 당김)이 시행 중이었습니다.";
      li.push("<b>출생 당시 시계</b> — 이 날짜는 "+why+" 출생증명서에 적힌 시각은 지금 시계로 치면 "+(sh.min>0?sh.min+"분 앞선":(-sh.min)+"분 늦은")+" 시각입니다. 시진을 고를 때는 적힌 시각에서 "+(sh.min>0?sh.min+"분을 빼고":(-sh.min)+"분을 더해")+" 고르세요."+(sh.dst&&o.y<1962?" 1948~1960년 서머타임 기간은 기록마다 며칠씩 다릅니다.":"")+" 위의 정확한 시각 칸에 적힌 그대로 넣으시면 자동으로 맞춥니다.");}
    if(o.da){var da=o.da,dt=new Date(da.start);li.push("<b>대운</b> — "+(o.fwd?"앞으로 세는 순행":"뒤로 세는 역행")+"이에요. 태어난 때부터 "+(o.fwd?"다음":"이전")+" 달의 시작 절기("+sjKst(da.termJd)+")까지 "+Math.round(da.days*1440)+"분이에요. 3일은 1년, 1일은 4개월, 2시간은 10일로 바꿔 "+da.years+"년 "+da.months+"개월 "+da.spanDays+"일"+(da.spanMinutes?" "+(da.spanMinutes/60)+"시간":"")+"을 출생일에 더했어요. 첫 시작은 "+sjDaeunYm(da.start)+" "+dt.getUTCDate()+"일 무렵이에요. 기간을 반올림한 이름은 "+o.su+"세 대운이고, 실제 나이와는 구분해요."+(o.h==null?" 시각을 몰라 정오로 보고 셌어요.":""));}
    return '<div class="sj-sec sj-basis"><h3>이 결과는 이렇게 계산했습니다</h3><p>'+bosalImg("point","bs-side","계산을 짚어 주는 아기보살")+li.join("<br><br>")+
      '<br><br><span style="color:var(--muted);font-size:12.5px">절기 시각은 태양 황경을 VSOP87 행성 이론으로 직접 계산한 값이며, 영국·미국 천문력 자료로 만든 공식 절기표와 1분 안에서 맞습니다. 절기 바로 1~2분 안에 태어났다면 만세력마다 월주가 갈릴 수 있습니다. 이 계산을 한 단계씩 따라 해 보고 싶으시면 <a href="learn.html">명리학 배우기</a>로 가 보세요.</span></p></div>';}
  /* AI에게 물어보기 — 범용 AI는 만세력을 자주 틀린다. 계산이 끝난 값만 담은 질문문을 복사해 넘긴다.
     생년월일은 넣지 않는다. o: {p,male,h,st,gyeok,sinsal,cnt,G,duList,su,fwd} */
  function sjAiPrompt(o){
    var p=o.p,ds=p.d.s,H=function(x){return SJ_SH[x.s]+SJ_BH[x.b];},K=function(x){return SJ_S[x.s]+SJ_B[x.b];};
    var cols=[p.y,p.m,p.d].concat(p.h?[p.h]:[]),now=new Date(),yp=sjPillars(now.getFullYear(),7,1,null,0,false).y;
    return ["아래는 만세력(절기는 태양 황경으로 계산)으로 계산을 마친 내 사주입니다. 간지를 다시 계산하지 말고 이 값을 그대로 써서 풀이해 주세요.",
      "- 성별: "+(o.male?"남":"여"),
      "- 사주("+(p.h?"연·월·일·시":"연·월·일, 태어난 시각 모름")+"): "+cols.map(H).join(" ")+" ("+cols.map(K).join(" · ")+")",
      "- 일간: "+SJ_S[ds]+SJ_EL[SJ_ES[ds]]+" · "+(o.st.strong?"신강":"신약")+" · 억부용신 "+SJ_EL[o.st.yong]+", 보조 "+SJ_EL[o.st.yong2],
      "- 오행 개수: "+SJ_EL.map(function(e,i){return e+" "+o.cnt[i];}).join(", "),
      "- 십성 분포: 비겁 "+o.G.비겁+", 식상 "+o.G.식상+", 재성 "+o.G.재성+", 관성 "+o.G.관성+", 인성 "+o.G.인성,
      "- 격국: "+o.gyeok+(o.sinsal.length?" · 신살: "+o.sinsal.join(", "):""),
      "- 대운("+(o.fwd?"순행":"역행")+", 대운수 "+o.su+"): "+o.duList.map(function(x){return "세는나이 "+x.age+"세 "+x.g+"("+x.tg+")";}).join(" → "),
      "- 올해 "+now.getFullYear()+"년 세운: "+H(yp)+"("+sjTenGod(ds,yp.s)+")",
      "",
      "질문: [여기에 궁금한 것을 적으세요. 예) 올해 이직해도 될까요? 어떤 일이 잘 맞나요?]",
      "",
      "풀이할 때는 단정하지 말고, 어느 글자와 어느 글자의 관계에서 그렇게 보는지 근거를 함께 말해 주세요."].join("\n");}
  function sjAiHtml(){
    return '<div class="sj-sec sj-ai"><h3>AI에게 더 물어보기</h3><p>'+bosalImg("magnifier","bs-side","돋보기로 보는 아기보살")+'챗GPT 같은 AI는 사주 여덟 글자를 자주 틀리게 셉니다. 아래 버튼은 여기서 계산을 마친 여덟 글자·오행·대운을 담은 질문문을 복사합니다. AI 창에 붙여 넣고 궁금한 것을 이어서 물어보세요. 생년월일은 들어가지 않습니다.</p>'+
      '<div class="ai-row"><span class="ai-copy" role="button" tabindex="0">질문문 복사</span>'+
      '<a href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT</a><a href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a><a href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a></div>'+
      '<p class="ai-done" aria-live="polite"></p></div>';}
  // 인생 시기표의 "그해 어땠나" — localStorage 에만 둔다. key: 생년월일, 값: {해: 맞음|애매|다름}
  function bindYearFb(el,bkey){
    var box=el.querySelector(".yrs");if(!box)return;var all={};
    try{all=JSON.parse(localStorage.getItem("dnbs_yfb")||"{}");}catch(e){}
    var mine=all[bkey]||{},sum=el.querySelector(".yr-sum");
    function paint(){var c={맞음:0,애매:0,다름:0};
      box.querySelectorAll(".yr.past").forEach(function(r){var v=mine[r.dataset.y];
        r.querySelectorAll(".yr-fb span").forEach(function(s){s.classList.toggle("on",s.dataset.v===v);});if(v)c[v]++;});
      var n=c.맞음+c.애매+c.다름;sum.textContent=n?"적어 둔 "+n+"해 가운데 맞았다 "+c.맞음+" · 애매 "+c.애매+" · 달랐다 "+c.다름+". 이 기록은 이 기기에만 있어요.":"";}
    box.addEventListener("click",function(e){var s=e.target.closest(".yr-fb span");if(!s)return;var yy=s.closest(".yr").dataset.y;
      mine[yy]=mine[yy]===s.dataset.v?undefined:s.dataset.v;all[bkey]=mine;try{localStorage.setItem("dnbs_yfb",JSON.stringify(all));}catch(_){}paint();});
    paint();}
  // 궁합 초대 링크 만들기 — 사주 글자 6개와 성별·호칭만 보낸다(worker.js /api/invite, 7일 보관)
  function bindInvite(el,P,g){
    var b=el.querySelector(".gh-mk"),out=el.querySelector(".gh-link"),busy=false;if(!b)return;
    function make(){if(busy)return;busy=true;out.textContent="링크를 만드는 중이네…";
      var n=(el.querySelector(".gh-nick").value||"").trim().slice(0,10);
      fetch("/api/invite",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({p:[P.y.s,P.y.b,P.m.s,P.m.b,P.d.s,P.d.b],g:g,n:n})})
      .then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(j){busy=false;track("invite_make",{});
        var url=location.origin+"/gunghap.html?i="+j.id,msg=(n?n+josa(n,"가/이"):"친구가")+" 동네보살에서 우리 사주 궁합 보자고 보냈어요. 생일만 넣으면 돼요!";
        out.innerHTML='링크를 만들었어요. 7일 동안 열려요.<br><a href="'+url+'">'+url+'</a>';
        if(navigator.share)navigator.share({title:"우리 궁합 보자",text:msg,url:url}).catch(function(){});
        else if(navigator.clipboard)navigator.clipboard.writeText(msg+" "+url).then(function(){out.insertAdjacentHTML("beforeend","<br>주소를 복사했어요. 카톡에 붙여 넣으세요.");},function(){});})
      .catch(function(){busy=false;out.textContent="링크를 만들지 못했어요. 잠시 뒤 다시 눌러 보세요.";});}
    b.addEventListener("click",make);b.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();make();}});}
  function bindAiCopy(el,text){
    var b=el.querySelector(".ai-copy"),msg=el.querySelector(".ai-done");if(!b)return;
    function done(ok){msg.textContent=ok?"복사했습니다. AI 창에 붙여 넣고 질문 칸만 고쳐 쓰세요.":"복사가 막혔습니다. 아래 글을 길게 눌러 복사하세요.";
      if(!ok){var pre=document.createElement("pre");pre.className="ai-text";pre.textContent=text;msg.after(pre);}}
    function copy(){track("share_click",{tool:"saju_ai"});
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(function(){done(true);},function(){done(false);});else done(false);}
    b.addEventListener("click",copy);b.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();copy();}});}
  /* 띠 오늘 점수 — 띠별 운세와 홈 "오늘의 띠 순위"가 같이 쓴다.
     띠(연지)와 오늘 일지의 관계로 기본점수, 오늘 천간이 띠 본기 천간에 갖는 십성으로 보정한다. */
  var ZF_LINE={"삼합":"사람이 붙는 날","육합":"걸림 없이 맞물리는 날","복음":"좋고 나쁨이 진해지는 날","평":"평평하게 흘러가는 날",
    "해":"작은 어긋남을 조심할 날","형":"밀어붙이면 마찰이 나는 날","충":"변수가 튀어나오는 날"};
  // 오늘 천간이 띠 본기에 갖는 십성을 짧게 — 띠 운세 총운과 홈 순위(합충 없는 "평"인 띠)가 쓴다
  var ZF_TGW={"비견":"내 힘으로 밀고 가는","겁재":"지출이 새기 쉬운","식신":"표현과 먹을 복이 좋은","상관":"말이 앞서기 쉬운","편재":"큰돈이 움직이는","정재":"성실함이 돈이 되는","편관":"압박과 도전이 따르는","정관":"원칙이 통하는","편인":"생각이 깊어지는","정인":"귀인과 문서의"};
  function zfDeep(b,today,D,art){var zf=zfScore(b,today),rel=zf.rel,tg=zf.tg;
    return {rel:rel,tg:tg,secs:[
      {k:"gen",h:"오늘의 총운",p:[(art||"")+D.gen[b][rel],D.tg[tg]]},
      {k:"money",h:"재물·일",p:[D.money[rel]]},
      {k:"love",h:"애정운",p:[D.love[rel]]},
      {k:"body",h:"몸과 마음",p:[D.body[rel]]},
      {k:"tip",h:"조언",p:[D.tip[rel]]}]};}
  function zfYear(b,D){function y(Yb,YW,A,P){var r=zfRel(b,Yb);return {k:"year",h:YW+" 한 해",p:[P&&D.yearAgain?ghFill(D.yearAgain[r],{Y:YW,A:A,P:P}):ghFill(D.year[r],{Y:YW,A:A})]};}
    return [y(7,"2027 정미년","미(未)"),y(6,"2026 병오년","오(午)",zfRel(b,7)===zfRel(b,6)?"2027 정미년":"")];}
  /* 별자리 오늘 점수 — 하루의 결은 오늘 달이 내 별자리와 이루는 각도(ST_MASP)와 이달의 배경인 태양의 각도(ST_ASP)를 반씩 섞고,
     요일 지배성이 내 수호성(+7)·같은 원소 지배성(+3)·그 밖(−3)을 더한다. 별자리 운세와 홈 "오늘의 별자리 순위"가 같이 쓴다.
     rk: 2 수호성의 요일, 1 결이 맞는 요일, 0 결이 다른 요일 / md: 달과의 각 0~6 / dist: 태양과의 각 0~6 */
  var HS_LINE=["달이 내 별자리에 든 날","잔잔하게 흐르는 날","손 뻗으면 기회가 닿는 날","마찰 끝에 자라는 날","순풍이 부는 날","조정과 타협의 날","관계가 주제인 날"];
  var HS_PH=["삭","초승달","상현달","차오르는 달","보름달","기우는 달","하현달","그믐달"];
  function hsGrade(s){return s>=85?"대길":s>=75?"길":s>=60?"평온":"주의";}
  function hsScore(mine,now){now=now||new Date();var y=now.getFullYear(),m=now.getMonth()+1,d=now.getDate(),
      sun=stOf(y,m,d),k=(sun-mine+12)%12,dist=Math.min(k,12-k),A=ST_ASP[dist],
      mo=hsMoon(y,m,d),k2=(mo.sign-mine+12)%12,md=Math.min(k2,12-k2),MA=ST_MASP[md],
      wdr=WD_RULER[now.getDay()],rk=wdr===ST_RULER[mine]?2:ST_ELE_RULERS[ST_ELE[mine%4]].indexOf(wdr)>=0?1:0;
    return {sun:sun,dist:dist,A:A,moon:mo,md:md,MA:MA,wdr:wdr,rk:rk,score:Math.max(35,Math.min(98,Math.round((A[0]+MA[0])/2)+(rk===2?7:rk===1?3:-3)))};}
  function hsRank(now){return ST_KO.map(function(n,i){var h=hsScore(i,now);h.i=i;return h;}).sort(function(x,y){return y.score-x.score||x.i-y.i;});}
  // 이번주 흐름 — 오늘부터 이레, 날마다 그날 달이 든 별자리와 등급
  function hsWeekSec(mine,now){var days=[],i;
    for(i=0;i<7;i++){var dt=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i),h=hsScore(mine,dt),g=hsGrade(h.score);
      days.push({d:(dt.getMonth()+1)+"."+dt.getDate()+" "+WD_KO[dt.getDay()],g:g,c:g==="대길"?"var(--fun-ink)":g==="길"?"var(--accent)":g==="주의"?"var(--deduct)":"var(--muted)",m:ST_SYM[h.moon.sign]+" "+ST_KO[h.moon.sign].replace("자리","")});}
    return {k:"week",h:"이번주 흐름 — 달이 옮겨 가는 길",days:days,n:"칸마다 그날 낮 12시(한국 시각)에 달이 든 별자리와 요일의 별로 매긴 등급입니다. 달은 하루에 약 13도씩 옮겨 가 2~3일마다 별자리가 바뀝니다."};}
  /* 별자리 운세 깊이 풀이 — 원고 D(content_horoscope.js → hs/deep.json)에서 오늘 달의 자리·모양과 내 별자리의 각도에 맞는 문장을 골라 잇는 순수 함수.
     엔진 옆에 둔 이유: verify.js 가 무작위 별자리·날짜로 검사한다. 토큰: {wd} 요일 글자 {wdr} 요일의 별 {ele} 내 원소 {ruler} 내 수호성 {color} 색 */
  function hsDeep(mine,now,D){var hs=hsScore(mine,now),mo=hs.moon,MT=D.moon[hs.md],wd=WD_KO[now.getDay()],M={wd:wd,wdr:hs.wdr,ele:ST_ELE[mine%4],ruler:ST_RULER[mine],color:D.lucky.color[hs.wdr]},secs=[];
    secs.push({k:"sky",h:"오늘 하늘 한눈에",p:[D.sign[mo.sign],D.phase[mo.phase]]});
    secs.push({k:"gen",h:"오늘의 총운",p:[MT.gen,ghFill(D.rnote[hs.rk],M)]});
    secs.push({k:"love",h:"애정운",p:[MT.love]});
    secs.push({k:"work",h:"재물·일",p:[MT.work]});
    secs.push({k:"body",h:"몸과 마음",p:[MT.body]});
    secs.push({k:"tip",h:"조언",p:[MT.tip]});
    secs.push(hsWeekSec(mine,now));
    secs.push({k:"sun",h:"이 달의 큰 배경",p:[D.sun[hs.dist]]});
    secs.push({k:"lucky",h:"오늘 곁에 둘 색",p:[ghFill(D.lucky.line,M)],n:D.note});
    return {secs:secs,hs:hs};}
  /* 별자리 궁합 깊이 풀이 — 원고 D(content_stargunghap.js → sg/deep.json)에서 두 별자리 쌍·원소 조합·각도·수호성 결에 맞는 글을 골라 잇는 순수 함수.
     엔진 옆에 둔 이유: verify.js 가 12×12 모든 조합으로 검사한다. 토큰: {ra} {rb} 두 별자리의 수호성 */
  var SG_ANG=[["같은 자리","합"],["이웃한 자리","세미섹스타일"],["손을 맞잡는 자리","섹스타일"],["직각으로 마주 본 자리","스퀘어"],["순풍이 부는 자리","트라인"],["결이 다른 자리","퀸컹스"],["정반대 자리","오포지션"]];
  function sgAng(dist){return SG_ANG[dist][0]+"("+SG_ANG[dist][1]+" "+dist*30+"°)";}
  function sgDeep(a,b,D){var k=(b-a+12)%12,dist=Math.min(k,12-k),ea=Math.min(a%4,b%4),eb=Math.max(a%4,b%4),rA=ST_RULER[a],rB=ST_RULER[b],
      rFit=(ST_ELE_RULERS[ST_ELE[b%4]].indexOf(rA)>=0?1:0)+(ST_ELE_RULERS[ST_ELE[a%4]].indexOf(rB)>=0?1:0),P=D.pair[Math.min(a,b)+"-"+Math.max(a,b)];
    return {secs:[
      {k:"core",h:"두 사람은 이런 사이에요",p:[P.core]},
      {k:"good",h:"함께하면 더 빛나는 순간",p:[P.good]},
      {k:"el",h:"원소로 보면 — "+ST_ELE[a%4]+" × "+ST_ELE[b%4],p:[D.el[ST_ELE[ea]+"-"+ST_ELE[eb]]]},
      {k:"asp",h:"하늘에서의 거리 — "+sgAng(dist),p:[D.asp[dist]]},
      {k:"ruler",h:"수호성으로 보면",p:[ghFill(D.ruler[rFit],{ra:rA,rb:rB})],n:a===b?ST_KO[a]+"의 수호성은 "+rA+"입니다.":ST_KO[a]+"의 수호성은 "+rA+", "+ST_KO[b]+"의 수호성은 "+rB+"입니다."},
      {k:"tip",h:"이렇게 하면 더 좋아져요",p:[P.tip]}],dist:dist,rFit:rFit};}
  /* 공망 찾기 깊이 풀이 — 원고 D(content_gongmang.js → gm/deep.json)에서 내 순·남는 두 글자·비어 있는 자리·채워지는 해에 맞는 글을 골라 잇는 순수 함수.
     P 사주 기둥, G = sjGongmang(일주), Y = sjGongmang(연주), year 는 채워지는 해를 세기 시작할 양력 해. 엔진 옆에 둔 이유: verify.js 가 60일주 × 시각 유무로 검사한다 */
  function gmDeep(P,G,Y,year,D){
    function nm(b){return SJ_B[b]+"("+SJ_BH.charAt(b)+")";}
    var e1=nm(G.empty[0]),e2=nm(G.empty[1]),B1=D.branch[G.empty[0]],B2=D.branch[G.empty[1]],
      slots=[["y","연지",P.y.b],["m","월지",P.m.b]].concat(P.h?[["h","시지",P.h.b]]:[]),
      hit=slots.filter(function(x){return G.empty.indexOf(x[2])>=0;}),
      pos=hit.length?hit.map(function(x){return '<b>'+x[1]+' '+nm(x[2])+'</b> — '+D.pos[x[0]];}):[D.none],
      lines=[],i,y,br,st;
    pos.push(D.filled);
    for(i=0;i<12;i++){y=year+i;br=((y-4)%12+12)%12;st=((y-4)%10+10)%10;
      if(G.empty.indexOf(br)>=0)lines.push('<b>'+y+'년 '+SJ_S[st]+SJ_B[br]+'년('+SJ_SH.charAt(st)+SJ_BH.charAt(br)+')</b> — '+nm(br)+' 글자가 들어와요.');}
    var yh=[["월지",P.m.b],["일지",P.d.b]].concat(P.h?[["시지",P.h.b]]:[]).filter(function(x){return Y.empty.indexOf(x[1])>=0;}),
      yearNote='연주('+SJ_S[P.y.s]+SJ_B[P.y.b]+') 기준으로 보는 학파도 있어 참고로 적어요. 이쪽은 '+nm(Y.empty[0])+'·'+nm(Y.empty[1])+' 두 글자가 비는데, '+
        (yh.length?'내 사주 자리 중 거기 든 글자는 '+yh.map(function(x){return x[0]+" "+SJ_B[x[1]];}).join(", ")+'예요.':'내 사주 다른 자리 중에는 거기 드는 글자가 없어요.');
    return {secs:[
      {k:"intro",h:"공망이 뭐예요?",p:[ghFill(D.intro,{sun:G.sun,start:SJ_S[0]+SJ_B[G.start],end:SJ_S[9]+SJ_B[(G.start+9)%12],ea:e1,eb:e2})]},
      {k:"two",h:"내 공망 두 글자 — "+e1+" · "+e2,p:[B1.gist.replace(e1,'<b>'+e1+'</b>')+' '+B1.empty,B2.gist.replace(e2,'<b>'+e2+'</b>')+' '+B2.empty]},
      {k:"pos",h:"내 사주에서 비어 있는 자리",p:pos,n:P.h?"":D.nohour},
      {k:"years",h:"공망이 채워지는 해",p:[D.years.head,lines.join("<br>"),D.years.tail]},
      {k:"read",h:"공망은 이렇게 읽으면 편해요",p:D.read.slice()},
      {k:"year",h:"연주 기준으로도 보면(참고)",p:[yearNote]}]};}
  /* 토정비결 결과 구성 — 원고 g(content_tojeong.js → tj/<괘>.json)로 한눈에·총운·분야별·실천·달 표·달별 풀이를 만든다.
     Y 볼 해, cur 이번 달(음력, 없으면 0), starts[m] = [양력 월, 일] 그 음력 달이 시작하는 날. 순수 함수 — verify.js 가 144괘 전부로 검사한다 */
  var TJ_FLOW={g:"좋은 달",o:"무난한 달",c:"차분히 가는 달"},TJ_SHORT={g:"좋은 달",o:"무난한 달",c:"차분한 달"};
  function tjDeep(g,Y,cur,starts){var secs=[],cells=[],order=[],i,m;
    secs.push({k:"sum",h:"올해 한눈에",p:['<span class="tj-sum">'+g.sum+'</span>','<b class="tj-l">옛 그림 풀이</b>'+g.image]});
    secs.push({k:"gen",h:Y+"년 총운",p:[g.chongun]});
    secs.push({k:"area",h:"분야별로 보면",p:['<b class="tj-l">돈</b>'+g.money,'<b class="tj-l">일</b>'+g.work,'<b class="tj-l">사람·사랑</b>'+g.love,'<b class="tj-l">몸과 마음</b>'+g.health]});
    secs.push({k:"tips",h:"이렇게 하면 더 좋아져요",list:g.tips.slice()});
    for(m=1;m<=12;m++){var f=g.flow.charAt(m-1),st=starts&&starts[m];cells.push({m:m,f:f,lab:TJ_SHORT[f],d:st?st[0]+"."+st[1]+"~":"",cur:m===cur});}
    secs.push({k:"grid",h:"달마다 흐름 한눈에",grid:cells,n:"칸 아래 날짜는 그 음력 달이 시작하는 양력 날짜예요. 달마다 자세한 풀이는 아래에 있어요."});
    for(i=1;i<=12;i++)order.push(i);if(cur)order=[cur].concat(order.filter(function(x){return x!==cur;}));
    order.forEach(function(mo){var st=starts&&starts[mo],t=g.months[mo],sp=/^(.+?[.!?])\s+([\s\S]*)$/.exec(t);
      secs.push({k:"m"+mo,month:true,h:(mo===cur?"이번 달 — ":"")+"음력 "+mo+"월"+(st?" (양력 "+st[0]+"월 "+st[1]+"일부터)":"")+" · "+TJ_FLOW[g.flow.charAt(mo-1)],p:sp?[sp[1],sp[2]]:[t]});});
    return secs;}
  function tjSecHtml(s){if(s.month)return '<div class="sj-sec gh-deep fold-skip tj-m"><h3 class="tj-ml">'+s.h+'</h3><p class="tj-mh">'+s.p[0]+'</p>'+(s.p[1]?'<p>'+s.p[1]+'</p>':'')+'</div>';
    var h='<div class="sj-sec gh-deep fold-skip"><h3>'+s.h+'</h3>';
    (s.p||[]).forEach(function(x){h+='<p>'+x+'</p>';});
    if(s.list)h+='<ol class="gh-tips">'+s.list.map(function(x){return '<li>'+x+'</li>';}).join("")+'</ol>';
    if(s.grid)h+='<div class="tj-grid">'+s.grid.map(function(c){return '<div class="tj-c'+(c.cur?' cur':'')+'"><div class="a">음력 '+c.m+'월</div><div class="g '+c.f+'1">'+c.lab+'</div><div class="a">'+(c.d||"&nbsp;")+'</div></div>';}).join("")+'</div>';
    if(s.n)h+='<p class="gh-note">'+s.n+'</p>';return h+'</div>';}
  // 띠·별자리 운세 맨 위에 붙이는 "내 개인 오늘" — 생일을 모르면 빈 문자열
  function tfPersonalBox(birth){
    var p=(birth||"").split("-");if(p.length<3||!+p[0])return "";
    var t=tfToday(+p[0],+p[1],+p[2]);
    return '<div class="tf-me"><div class="tf-me-k">내 개인 오늘 운세 <span>오늘의 운세 기준</span></div>'+
      '<div class="tf-me-v">'+t.score+'<small>점 · '+t.grade+' · '+t.rel+'의 날</small></div>'+
      '<p>아래는 같은 무리로 태어난 사람 모두에게 똑같이 나오는 공통 흐름이에요. 내 하루의 기준은 개인 운세예요. 둘이 엇갈리면 개인 쪽을 따르세요. <a href="todayfortune.html">개인 운세 자세히 →</a></p></div>';}
  function track(ev,p){try{if(typeof gtag==="function")gtag("event",ev,p||{});}catch(e){}try{navigator.sendBeacon("/api/hit",JSON.stringify(ev==="js_error"&&p?{e:ev,m:p.m,f:p.f,p:location.pathname}:{e:ev}));}catch(e){}}
  // P2-4 최소 에러 모니터링 — 외부 서비스 없이 GA4 이벤트로만 수집
  if(typeof window!=="undefined"){
    window.addEventListener("error",function(e){
      track("js_error",{m:String(e.message||"").slice(0,100),f:String(e.filename||"").split("/").pop()});});
    window.addEventListener("unhandledrejection",function(e){
      track("js_error",{m:("promise: "+(e.reason&&e.reason.message||e.reason||"")).slice(0,100)});});}
  function rateBar(n,v){var c=v>=80?"var(--fun)":v>=65?"var(--accent)":"var(--deduct)";
    return '<div class="sj-bar"><span class="n">'+n+'</span><span class="t" role="meter" aria-valuenow="'+v+'" aria-valuemin="0" aria-valuemax="100" aria-label="'+n+' '+v+'점"><i style="width:'+v+'%;background:'+c+'"></i></span><span class="c">'+v+'</span></div>';}
  // ---------- 물어보기 게이트 ----------
  // 입력만 바꿔도 결과가 즉시 나오면 '물어본다'는 감각이 사라진다.
  // 답은 버튼을 눌러야 나오고, 나오기 직전에 보살이 짚어 보는 시간을 둔다.
  var ASK_LABEL="동네보살에게 물어보기";
  /* 점 일기 — 오늘의 운세·타로를 볼 때마다 날짜별로 기기 안(localStorage dnbs_diary)에 적는다.
     같은 날 같은 도구는 마지막 것만 남기고 120개까지. diary.html 이 읽어 "맞았나요?"를 묻는다 */
  function diaryAdd(e){try{var a=JSON.parse(localStorage.getItem("dnbs_diary")||"[]"),n=new Date(),k=n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0");
    var old=a.filter(function(x){return x.d===k&&x.t===e.t;})[0];e.d=k;if(old&&old.v)e.v=old.v;
    a=a.filter(function(x){return !(x.d===k&&x.t===e.t);});a.unshift(e);localStorage.setItem("dnbs_diary",JSON.stringify(a.slice(0,120)));}catch(_){}}
  function diaryNote(){return '<p class="diary-note">'+bosalImg("diary","dn-bosal","")+'<span>이 결과는 <a href="diary.html">운세 일기</a>에 적어 뒀어요. 며칠 뒤 맞았는지 눌러 보세요.</span></p>';}
  /* 아기보살 — 동네보살의 얼굴. 자세별 그림(img/bosal/<자세>.webp)을 자리마다 골라 쓴다.
     점수로 고를 때: 85 이상 만세(cheer), 60 이상 미소(smile), 그 아래 걱정하며 토닥(worry) */
  function bosalImg(pose,cls,alt){return '<img class="bosal'+(cls?" "+cls:"")+'" src="img/bosal/'+pose+'.webp" alt="'+(alt||"아기보살")+'" loading="lazy" decoding="async" onerror="this.remove()">';}
  function bosalPose(score){return score>=85?"cheer":score>=60?"smile":"worry";}
  function bosalSay(pose,html){return '<div class="bosal-say">'+bosalImg(pose,"bs-av")+'<div class="bs-b">'+html+'</div></div>';}
  var BOSAL_LINE=[[85,"좋은 날이에요! 오늘은 먼저 움직여도 돼요."],[75,"괜찮은 흐름이에요. 하던 일에 힘을 실어 보세요."],[60,"무난한 날이에요. 서두르지만 않으면 돼요."],[0,"천천히 가면 더 좋은 날이에요. 아래 '조언'부터 먼저 읽고 가세요."]];
  function askWait(msg){
    return '<div class="ask-wait">'+bosalImg("smile","aw-bosal","나를 기다리는 아기보살")+'<div class="ic">🔮</div><div class="t">'+(msg||"아직 안 물어봤어요.")+'</div>'+
      '<div class="d">생년월일을 맞춘 뒤 위 버튼을 누르세요.<br>같은 날 같은 생일이면 몇 번을 눌러도 같은 답이 나와요.</div></div>';}
  var ASK_GANJI="甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥";
  // 버튼을 누른 뒤 결과까지 약 1초. 릴이 돌고 짚는 순서가 한 줄씩 지나간다.
  function askThink(out,btn,steps,done){
    var reel="";for(var i=0;i<14;i++)reel+=ASK_GANJI.charAt(Math.floor(Math.random()*ASK_GANJI.length));
    out.innerHTML='<div class="ask-think">'+bosalImg("crystal","at-bosal","수정구를 들여다보는 아기보살")+'<div class="ask-reel"><i>'+reel.split("").join("<br>")+'</i></div>'+
      '<div class="ask-step"></div><div class="ask-dots">'+steps.map(function(){return "<span></span>";}).join("")+'</div></div>';
    var stepEl=out.querySelector(".ask-step"),dots=out.querySelectorAll(".ask-dots span");
    var was=btn?btn.textContent:"",n=0;
    if(btn){btn.disabled=true;btn.textContent="보살이 짚어 보는 중…";}
    (function tick(){
      if(n<steps.length){
        stepEl.textContent=steps[n];
        if(dots[n])dots[n].classList.add("on");
        n++;setTimeout(tick,340);return;}
      if(btn){btn.disabled=false;btn.textContent=was;}
      done();
    })();}
  // 결과 섹션을 위에서부터 차례로 띄운다. 지연은 12번째 이후로는 늘리지 않는다.
  // 애니메이션이 끝나면 클래스를 걷어낸다. 백그라운드 탭처럼 애니메이션이
  // 아예 돌지 않는 상황에서 opacity:0인 채로 남는 것을 막는다.
  function reveal(out){
    var kids=Array.prototype.slice.call(out.children),i,d;
    for(i=0;i<kids.length;i++){
      d=Math.min(i,12)*55;
      kids[i].classList.add("rv");
      kids[i].style.animationDelay=d+"ms";}
    setTimeout(function(){
      kids.forEach(function(k){k.classList.remove("rv");k.style.animationDelay="";});},1300);}
  // 점수는 0에서 올라간다. 숫자가 멈추는 순간이 이 도구의 결과 발표다.
  function countUp(node,to,ms){
    if(!node)return;var t0=null,dur=ms||620;
    // 백그라운드 탭에서는 rAF가 멈춘다. 최종값을 먼저 써 두어야 점수 자리가 비지 않는다
    node.textContent=to;
    if(typeof requestAnimationFrame!=="function")return;
    function f(ts){
      if(t0===null)t0=ts;
      var p=Math.min(1,(ts-t0)/dur),e=1-Math.pow(1-p,3);
      node.textContent=Math.round(to*e);
      if(p<1)requestAnimationFrame(f);else node.textContent=to;}
    requestAnimationFrame(f);}
  // 막대도 0에서 채운다. 목표 폭은 인라인 style에 이미 들어 있으므로 잠깐 0으로 눌렀다 되돌린다.
  // rAF는 백그라운드 탭에서 멈춘다. 되돌리는 쪽은 타이머로 걸어야 막대가 0에 머물지 않는다
  function fillBars(out){
    var bars=out.querySelectorAll(".sj-bar .t i");
    Array.prototype.forEach.call(bars,function(b,i){
      var w=b.style.width;b.style.width="0";b.style.transition="width .7s cubic-bezier(.2,.8,.2,1) "+(i*90+120)+"ms";
      setTimeout(function(){b.style.width=w;},20);});}
  // 결과 카드에 등급 뱃지를 달고, 대길일 때만 한 번 번쩍인다.
  // 점수가 없는 도구(사주 명식)는 뱃지·번쩍임 없이 넘어간다.
  function gradeFx(out,score,grade){
    var card=out.querySelector(".out");if(!card)return;
    if(grade){var s=card.querySelector(".s");
      // 앞에 공백을 둔다. 없으면 스크린리더·복사 텍스트에서 "…의 날길"로 붙어 읽힌다
      if(s)s.insertAdjacentHTML("beforeend",' <span class="grade-tag g-'+grade+'">'+grade+'</span>');}
    if(typeof score!=="number"||!isFinite(score))return;
    var v=card.querySelector(".v");
    if(v){var small=v.querySelector("small"),txt=document.createElement("span");
      v.insertBefore(txt,v.firstChild);
      // 숫자만 0에서 올린다. 뒤에 붙는 "점 · 등급" 표기는 그대로 둔다
      Array.prototype.slice.call(v.childNodes).forEach(function(n){
        if(n!==txt&&n!==small&&n.nodeType===3)n.textContent="";});
      countUp(txt,score);}
    if(score>=85)card.classList.add("hit");}
  // ---------- 연속 확인 스트릭 ----------
  // 어제 봤으면 +1, 오늘 이미 봤으면 그대로, 끊겼으면 1부터 다시.
  function bumpStreak(){
    var p=loadPrefs(),today=new Date(),key=today.getFullYear()+"-"+(today.getMonth()+1)+"-"+today.getDate();
    if(p.stDay===key)return {n:p.stN||1,fresh:false};
    var y=new Date(today.getFullYear(),today.getMonth(),today.getDate()-1);
    var yKey=y.getFullYear()+"-"+(y.getMonth()+1)+"-"+y.getDate();
    var n=(p.stDay===yKey)?(p.stN||1)+1:1;
    savePrefs({stDay:key,stN:n});
    return {n:n,fresh:true};}
  function streakHtml(s){
    var cal="";for(var i=0;i<7;i++)cal+='<i class="'+(i<Math.min(s.n,7)?"on":"")+'"></i>';
    var msg=s.n<=1?"오늘부터 세어 볼게요. 내일도 오세요.":
      s.n<7?"<b>"+s.n+"일</b> 연속으로 물어보러 왔군요.":
      "<b>"+s.n+"일</b> 연속이에요. 이쯤이면 습관이에요.";
    return '<div class="streak"><span>🔥</span><span>'+msg+'</span><span class="cal">'+cal+'</span></div>';}
  // ---------- 오늘의 부적 ----------
  // 하루 한 번만 열린다. 같은 날 다시 눌러도 같은 문장이 나오도록 날짜+점수로 뽑는다.
  var BUJEOK=[
   ["막힌 문 앞에서 돌아서지 말 것","오늘 한 번 더 두드리면 열리는 문이 있어요. 두 번은 말고 한 번만 더 해요."],
   ["작게 시작한 것을 끝까지","크게 벌인 것보다 작게 끝낸 것이 오늘 나를 살려요."],
   ["말보다 한 박자 늦게","오늘 참은 한마디가 이번 주를 조용하게 만들어요."],
   ["먼저 연락하는 쪽이 이긴다","자존심은 내일도 쓸 수 있어요. 오늘은 관계를 먼저 놓으세요."],
   ["지갑은 닫고 귀는 열고","오늘 들어온 이야기는 값이 나가고, 오늘 나간 돈은 값이 없어요."],
   ["몸이 먼저 보낸 신호를 믿으세요","오늘 피곤한 건 게을러서가 아니에요. 일찍 누우세요."],
   ["아는 사람에게 물을 것","혼자 사흘 걸릴 일이 오늘은 한 통이면 풀려요."],
   ["오늘 적어둔 것이 내일의 증거","머리에만 두지 말고 날짜 찍히는 곳에 남기세요."]];
  function bujeokHtml(score,grade){
    var p=loadPrefs(),now=new Date(),key=now.getFullYear()+"-"+(now.getMonth()+1)+"-"+now.getDate();
    var idx=(now.getDate()+now.getMonth()*31+score)%BUJEOK.length,b=BUJEOK[idx];
    var first=(p.bjDay!==key);
    if(first)savePrefs({bjDay:key});
    return '<div class="bujeok">'+bosalImg("talisman","bj-bosal","부적을 든 아기보살")+'<div class="k">오늘의 부적 · '+(grade||"")+'</div>'+
      '<div class="w">'+b[0]+'</div><div class="m">'+b[1]+'</div>'+
      '<div class="m" style="margin-top:12px;opacity:.6">'+(first?"오늘 몫은 이걸로 다 썼어요. 내일 새로 한 장 나와요.":"오늘은 이미 받아 갔어요. 부적은 하루 한 장이에요.")+'</div></div>';}
  // 결과 렌더 후 한 번에 거는 마무리 연출. o={score,grade,streak,bujeok}
  function askFx(el,o){
    var out=el.querySelector("#out");if(!out)return;o=o||{};
    if(o.streak)out.insertAdjacentHTML("afterbegin",streakHtml(bumpStreak()));
    if(o.sumO){out.insertAdjacentHTML("afterbegin",sumCard(o.sumO));var so=o.sumO,mx=so.axes.reduce(function(m,a){return a[1]>m[1]?a:m;});
      bindSave(el,{btn:".sj-sum .ss-save",ev:"sum_img",file:"한장요약",draw:function(cb){var bx=out.querySelector(".sj-sum"),tx=function(q){var n=bx&&bx.querySelector(q);return n?n.textContent:"";};
        cb(sumCanvas({ttl:so.ttl,sub:so.sub,arch:tx(".ss-arch-t")||so.arch,archd:tx(".ss-arch-d")||so.archd,chips:bx?[].map.call(bx.querySelectorAll(".ss-chips span"),function(n){return n.textContent;}):so.chips,
        radar:{lab:so.axes.map(function(a){return a[0];}),val:so.axes.map(function(a){return a[1];}),top:100},line:"가장 힘 있는 쪽은 "+mx[0]+"("+mx[1]+"점)이에요.",
        pcts:so.pct&&so.pct.v<=60?[[so.pct.v,so.pct.t]]:[]}));}});bindSumShare(out);}
    if(o.bujeok){
      // 공유 버튼 '앞'에 넣는다. parentNode 기준으로 넣으면 #out 밖으로 빠져나간다
      var sb=out.querySelector(".share-btn");
      if(sb)sb.insertAdjacentHTML("beforebegin",bujeokHtml(o.score,o.grade));
      else out.insertAdjacentHTML("beforeend",bujeokHtml(o.score,o.grade));}
    // 긴 풀이는 분류 + 핵심 한 문장으로 접는다. 첫 칸 하나만 펼쳐 둔다
    var pc=el.querySelectorAll(".ppl-c.on");
    if(pc.length===1&&el.querySelectorAll(".ppl").length===1&&!out.querySelector(".nm-done")){var pn=((pc[0].firstChild&&pc[0].firstChild.nodeValue)||"").trim();if(pn&&!/^(나|내|저|본인|자신)$/.test(pn))nmSwap(out,nmHon(pn));}
    plainWords(out);foldAll(out,{open:o.open||1});sjToon(out,o.toon);
    gradeFx(out,o.score,o.grade);reveal(out);fillBars(out);
    var top=out.querySelector(".out");
    if(o.score!=null&&top&&!out.querySelector(".bosal-say")){
      var ln=o.say||BOSAL_LINE.filter(function(x){return o.score>=x[0];})[0][1];
      top.insertAdjacentHTML("afterend",bosalSay(o.pose||bosalPose(o.score),ln));}
    if(top&&top.scrollIntoView)try{top.scrollIntoView({behavior:"smooth",block:"center"});}catch(e){}}
  // 물어보기 배선 — 초기엔 대기 화면, 버튼을 눌러야 짚어 보고 답이 나온다
  function askWire(el,go,steps,waitMsg,seer){
    var btn=el.querySelector("#go"),out=el.querySelector("#out");
    if(out)out.innerHTML=askWait(waitMsg);
    if(btn)btn.addEventListener("click",function(){if(seer)seerThink(out,btn,steps,go,seer);else askThink(out,btn,steps,go);});}
  /* 꼬리질문 — 결과 뒤에 보살이 "더 궁금한 게 있나요? 어떤 내용이에요?" 하고 묻는다. 칩을 누르면 답이 나오고,
     그 답에서 이어지는 다음 질문을 또 내민다(pool[k].next). 처음 묻는 화면(재물·일 고르기, 타로 고민 고르기)은 그대로 두고 그 뒤에만 붙는다.
     cfg: {tool, intro, first:[키], skip:[이미 물은 키], load:function(cb), pool:{키:{label, next:[키], ans:function(){return html;}}}} */
  function tailAsk(host,cfg){
    if(!host||!cfg)return;
    var asked={},RMq=!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    (cfg.skip||[]).forEach(function(k){asked[k]=1;});
    host.innerHTML='<div class="tail"><div class="tail-h">'+bosalImg("magnifier","tail-bs","돋보기로 보는 아기보살")+'<div class="tail-say">'+cfg.intro+'</div></div>'+
      '<div class="tail-log" aria-live="polite"></div><div class="tail-chips"></div></div>';
    var log=host.querySelector(".tail-log"),chips=host.querySelector(".tail-chips");
    function rest(){return Object.keys(cfg.pool).filter(function(k){return !asked[k];});}
    function draw(list,more){
      chips.innerHTML=list.map(function(k){return '<span class="tail-chip" role="button" tabindex="0" data-k="'+k+'">'+cfg.pool[k].label+'</span>';}).join("")+
        (more?'<span class="tail-chip tail-more" role="button" tabindex="0" data-more="1">다른 것도 물어볼래</span>':"");}
    function offer(ids){
      var r=rest();
      if(!r.length){chips.innerHTML='<p class="tail-end">궁금한 건 여기까지 다 짚었어요. 다른 걸 또 보고 싶으면 위에서 다시 물어보세요.</p>';return;}
      var list=(ids||[]).filter(function(k){return cfg.pool[k]&&!asked[k];}).slice(0,3);
      if(!list.length)list=r.slice(0,3);
      draw(list,r.length>list.length);}
    chips.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("tail-chip")){e.preventDefault();e.target.click();}});
    chips.addEventListener("click",function(e){
      var b=e.target.closest&&e.target.closest(".tail-chip");if(!b)return;
      if(b.dataset.more){draw(rest(),false);return;}
      var k=b.dataset.k,q=cfg.pool[k];if(!q||asked[k])return;
      asked[k]=1;chips.innerHTML="";
      log.insertAdjacentHTML("beforeend",'<div class="tail-q">'+q.label+'</div><div class="tail-a tail-wait" aria-label="보살이 짚어 보는 중"><span></span><span></span><span></span></div>');
      var slot=log.lastElementChild;
      track("tail_ask",{tool:cfg.tool});
      function run(){
        var h="";try{h=q.ans();}catch(err){h="";}
        setTimeout(function(){
          slot.className="tail-a";
          slot.innerHTML=h||'<p>이 물음에 답할 글을 아직 못 불러왔어요. 잠시 뒤에 다시 물어보세요.</p>';
          if(typeof plainWords==="function")try{plainWords(slot);}catch(err){}
          try{sjTextFix(slot,false);}catch(err){}
          try{slot.scrollIntoView({behavior:RMq?"auto":"smooth",block:"nearest"});}catch(err){}
          offer(q.next);},RMq?0:800);}
      if(cfg.load)cfg.load(run);else run();});
    offer(cfg.first);}
  // 풀이가 긴 도구 — o.total이 있으면 단계 수와 무관하게 그 시간을 나눠 쓴다. 나머지는 기존 최소 시간을 둔다.
  function seerThink(out,btn,steps,done,o){
    o=o||{};
    var total=o.total||Math.max(o.min||4000,steps.length*600),per=total/Math.max(1,steps.length),n=0,was=btn?btn.textContent:"";
    if(btn){btn.disabled=true;btn.textContent="보살이 짚어 보는 중…";}
    out.innerHTML='<div class="tr-seer"><div class="tr-aura"></div>'+
      '<img src="img/mascot-serious.webp" alt="진지하게 들여다보는 동네보살" width="335" height="560" onerror="this.remove()">'+
      '<p class="tr-seer-t">'+(o.title||"보살이 짚어 보는 중이에요")+'</p><p class="tr-seer-s" aria-live="polite"></p><div class="tr-seer-bar"><i></i></div></div>';
    try{out.scrollIntoView({behavior:"smooth",block:"center"});}catch(e){}
    var sEl=out.querySelector(".tr-seer-s"),bar=out.querySelector(".tr-seer-bar i");
    bar.style.transition="width "+total+"ms linear";
    setTimeout(function(){bar.style.width="100%";},40);
    function finish(){
      if(btn){btn.disabled=false;btn.textContent=was;}
      done();}
    if(o.total)setTimeout(finish,total);
    (function tick(){
      if(n<steps.length){sEl.textContent=steps[n++];if(!o.total||n<steps.length)setTimeout(tick,per);return;}
      if(!o.total)finish();})();}
  // 긴 결과는 앞 몇 덩어리만 차례로 띄우고, 나머지는 스크롤해 닿을 때 떠오르게 한다.
  // 스무 덩어리를 전부 줄 세워 띄우면 끝까지 기다리다 지친다
  function slowReveal(out,first,gap){
    first=first||6;gap=gap||380;
    var kids=Array.prototype.slice.call(out.children);
    var io=(typeof IntersectionObserver!=="undefined")?new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove("sj-wait");e.target.classList.add("tr-in");io.unobserve(e.target);}});},
      {rootMargin:"0px 0px -8% 0px"}):null;
    kids.forEach(function(k,i){
      if(i<first){k.classList.add("tr-in");k.style.animationDelay=(i*gap)+"ms";}
      else if(io){k.classList.add("sj-wait");io.observe(k);}});}
  /* [분류] + 핵심 한 문장만 보이고, 누르면 자세한 풀이가 펼쳐진다.
     핵심은 본문 첫 문장을 끌어올려 쓴다 — 도구마다 요약을 따로 쓰지 않아도 된다.
     opts.key 로 직접 정할 수도 있고, opts.open 이면 처음부터 펼쳐 둔다. */
  /* 명리 용어 → 쉬운 말. 처음 나올 때만 "쉬운 말(용어)"로 한 번 알려주고,
     그 뒤부터는 쉬운 말만 쓴다. 조사(은·는·이·가…)가 붙은 꼴만 바꾸므로
     "편관격"처럼 다른 낱말에 붙은 글자는 건드리지 않는다. */
  var PLAIN_WORDS=[
    ["십이운성","기운의 단계"],["신강","힘이 넉넉한 편"],["신약","채워 가며 크는 편"],
    ["용신","나를 받쳐 주는 기운"],["기신","나를 눌러 힘 빼는 기운"],
    ["일간","나를 뜻하는 글자"],["일지","태어난 날 글자"],["월지","태어난 달 글자"],["연지","태어난 해 글자"],
    ["천간","하늘 글자"],["지지","날짜 글자"],["본기","속 글자"],
    ["대운","10년 흐름"],["세운","올해 흐름"],["격국","타고난 그릇"],["신살","눈에 띄는 기운"],
    ["명식","사주 여덟 글자"],["원국","사주 여덟 글자"],["십성","열 가지 역할"],
    ["비겁","경쟁·자립의 기운"],["비견","나와 나란한 기운"],["겁재","나눠 갖는 기운"],
    ["식상","표현·재주의 기운"],["식신","느긋한 재주"],["상관","튀는 재주"],
    ["재성","돈 기운"],["정재","꾸준한 돈 기운"],["편재","크게 도는 돈 기운"],
    ["관성","일·책임의 기운"],["정관","반듯한 자리 기운"],["편관","밀어붙이는 기운"],
    ["인성","배움·도움의 기운"],["정인","기대게 해 주는 기운"],["편인","한발 물러서는 기운"],
    ["오행","다섯 기운"],["상생","서로 살리는 사이"],["상극","서로 누르는 사이"],
    ["삼합","셋이 뭉치는 짝"],["육합","둘이 맞는 짝"]];
  // 용어 풀이 상자와 표·칩은 그대로 둔다. 풀이 상자는 용어를 설명하는 곳이고,
  // 표는 칸이 좁아 긴 풀어쓴 말이 들어가면 줄이 깨진다
  // 조사 짝 — hub의 josa()는 "무받침/받침" 순서다
  var PLAIN_JOSA={"은":"는/은","는":"는/은","이":"가/이","가":"가/이","을":"를/을","를":"를/을",
    "과":"와/과","와":"와/과","으로":"로/으로","로":"로/으로","이라":"라/이라","라":"라/이라",
    "이란":"란/이란","란":"란/이란","이야":"야/이야","야":"야/이야"};
  var PLAIN_AMBIG={"세운":1,"상관":1,"인성":1,"지지":1};
  var PLAIN_SKIP="a,.sj-goods,.ss-traits,.sj-basis,.sj-ai,.yrs,.sj-gloss,.sj-daeun,.sj-grid,.sj-bars,.chips,.gh-pair,.sj-char,table";
  function plainTxt(t){if(typeof document==="undefined")return t;var d=document.createElement("div");d.textContent=t;plainWords(d);return d.textContent;}
  function plainWords(root){
    if(!root||typeof document==="undefined")return;
    var seen={},w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false),tn,nodes=[];
    while((tn=w.nextNode()))nodes.push(tn);
    nodes.forEach(function(t){
      var s=t.nodeValue;
      if(!s||!/[가-힣]/.test(s))return;
      if(t.parentElement&&t.parentElement.closest(PLAIN_SKIP))return;
      s=plainStr(s,seen);
      if(s!==t.nodeValue)t.nodeValue=s;
    });
  }
  /* 글 한 토막의 용어를 쉬운 말로. seen 은 한 화면 안에서 처음 나온 용어에만 괄호를 달려고 이어 쓴다.
     빌드도 이걸 쓴다 — 서버가 끼우는 오늘의 운세 글(today/*.json)이 화면과 같은 말이 되게 */
  function plainStr(s,seen){
    PLAIN_WORDS.forEach(function(pair){
        var term=pair[0],plain=pair[1];
        /* 앞에 한글이 붙지 않은 자리에서만 바꾼다("편관격"은 건드리지 않는다).
           뒤에 붙은 조사는 함께 붙잡아 바꿔 넣을 말에 맞게 다시 고른다
           — 그러지 않으면 "천간이"가 "위 글자이"가 된다. */
        // 조사 뒤에 "는/도/만"이 한 번 더 붙는 꼴(…에게는, …으로도)까지 받는다
        var re=new RegExp("(^|[^가-힣])"+term+"(에게서|에서|에게|까지|부터|처럼|보다|으로|이라|이란|이야|이며|이고|일세|은|는|이|가|을|를|과|와|의|에|로|라|란|야|며|고|도|만)?(는|도|만|은)?(?=[^가-힣]|$)","g");
        s=s.replace(re,function(m,pre,jo,jo2,off,str){
          if(pre==="("&&str.charAt(off+m.length)===")")return m;
          // 일상어와 겹치는 용어는 조사 없이 뒤에 낱말이 이어지면 그 말로 본다
          // ("질서로 세운 기반", "상관 없이", "인성 교육", "기가 지지 않는다")
          if(!jo&&PLAIN_AMBIG[term]&&/^\s+[가-힣]/.test(str.slice(off+m.length)))return m;
          var first=!seen[term],word=first?plain+"("+term+")":plain;
          seen[term]=1;
          // 조사는 괄호 앞의 말(쉬운 말)에 맞춘다 — "느긋한 재주(식신)를", "나를 뜻하는 글자(일간)는"
          var base=plain;
          return pre+word+(jo?(PLAIN_JOSA[jo]?josa(base,PLAIN_JOSA[jo]):jo):"")+(jo2||"");});
    });
    return s;}
  /* 그려진 결과의 .sj-sec 단락들을 [분류] + 핵심 한 문장 + 펼쳐보기로 바꾼다.
     제목(h3)이 분류가 되고 본문 첫 문장이 핵심으로 올라간다. 도구마다 원고를 고칠 필요 없이
     렌더 끝에서 한 번만 부르면 된다. opts.open = 처음부터 펼쳐 둘 앞쪽 개수. */
  function foldAll(out,opts){
    if(!out||typeof document==="undefined")return;
    opts=opts||{};
    var secs=Array.prototype.slice.call(out.querySelectorAll(".sj-sec")),n=0;
    secs.forEach(function(sec){
      var h3=sec.querySelector("h3");
      if(!h3||sec.classList.contains("sj-glance")||sec.classList.contains("fold-skip"))return;
      var label=h3.textContent.trim();
      h3.parentNode.removeChild(h3);
      /* 첫 문장 뽑기는 글자(textContent)로 한다. 문단이 <img>나 <span>으로 시작하는 곳이 있어
         마크업째 훑으면 문장 끝을 못 찾는다. 뽑은 만큼은 텍스트 노드에서 지워 중복을 없앤다. */
      var key="",first=sec.querySelector("p");
      if(first){
        /* <br>은 textContent에서 사라져 "…있어요.기운이…"처럼 두 문장이 붙는다.
           그러면 첫 문장 찾기가 문장 경계를 놓치고 두 문장을 한꺼번에 집어 올린다.
           훑을 때는 <br>을 줄바꿈으로 세고, 지울 때는 글자 노드에서만 뺀다. */
        var segs=[],scan="";
        (function collect(node){
          for(var c=node.firstChild;c;c=c.nextSibling){
            if(c.nodeType===3){segs.push({n:c,len:c.nodeValue.length});scan+=c.nodeValue;}
            else if(c.nodeName==="BR"){segs.push({br:1,len:1});scan+="\n";}
            else if(c.nodeType===1)collect(c);
          }
        })(first);
        var lead=scan.length-scan.replace(/^\s+/,"").length;
        var m=/^([\s\S]{6,120}?[.!?])(\s|$)/.exec(scan.slice(lead));
        if(m){
          key=m[1].trim();
          var left=lead+m[1].length;
          for(var i=0;i<segs.length&&left>0;i++){
            var sg=segs[i];
            if(sg.br){left-=1;continue;}
            if(sg.len<=left){left-=sg.len;sg.n.nodeValue="";}
            else{sg.n.nodeValue=sg.n.nodeValue.slice(left).replace(/^\s+/,"");left=0;}
          }
          // 앞에 남은 빈 태그와 줄바꿈을 걷어낸다. 안 그러면 본문이 빈 줄로 시작한다
          while(first.firstChild){
            var f=first.firstChild;
            if(f.nodeName==="BR"||(f.nodeType===3&&!f.nodeValue.trim())||
               (f.nodeType===1&&!f.textContent.trim()&&!f.querySelector("img"))){first.removeChild(f);continue;}
            break;
          }
          if(!first.textContent.trim()&&!first.querySelector("img,a"))first.parentNode.removeChild(first);
        }
      }
      var body=document.createElement("div");
      body.className="fold-body";
      while(sec.firstChild)body.appendChild(sec.firstChild);
      // 접을 내용이 없으면 화살표가 헛돈다. 그때는 details 대신 펼쳐진 한 줄로 둔다
      var has=body.textContent.trim().length>0||!!body.querySelector("img,table,.chips,.sj-daeun");
      /* 첫 문장을 뽑고 남은 글이 한두 줄(70자 미만)이면 접을 까닭이 없다 — 눌러서 한 문장 더 보는 카드가 줄줄이 이어지면 내용이 적어 보인다.
         그때는 접지 않고 제목·핵심 문장·남은 글을 그대로 펼쳐 둔다 */
      var flat=has&&body.textContent.trim().length<70&&!body.querySelector("img,table,.chips,.sj-daeun,a,input,button,select"),fold=has&&!flat;
      var d=document.createElement(fold?"details":"div");
      d.className="fold"+(fold?"":" fold-flat");
      if(has){var nth=n++;if(fold&&nth<(opts.open||0))d.open=true;}
      var s=document.createElement(fold?"summary":"div");
      s.className=fold?"":"fold-sum";
      s.innerHTML='<span class="fold-lab"></span><b class="fold-key"></b>';
      s.querySelector(".fold-lab").textContent=label;
      s.querySelector(".fold-key").textContent=key||label;
      d.appendChild(s);
      if(has)d.appendChild(body);
      sec.parentNode.replaceChild(d,sec);
    });
  }
  // 인쇄할 때는 접힌 것도 모두 펼쳐 준다. 접힌 채로 인쇄하면 핵심 문장만 찍힌다
  if(typeof window!=="undefined"&&window.addEventListener)
    window.addEventListener("beforeprint",function(){
      var d=document.querySelectorAll("details.fold");
      for(var i=0;i<d.length;i++)d[i].open=true;});
  // 생년월일 다이얼. 기존 input[type=date]를 감춘 채 값만 갱신하므로 각 도구의 계산 로직은 그대로다.
  // sel = 감출 input의 선택자, 돌릴 때마다 그 날짜의 일진 간지를 보여준다.
  function birthDial(el,sel,onChange){
    if(typeof document==="undefined")return null;
    var inp=el.querySelector(sel);if(!inp)return null;
    var host=inp.parentNode;if(!host)return null; // 검증 하네스의 mock DOM 대비
    var base=(inp.value||"1990-03-15").split("-");
    var Y=+base[0]||1990,M=+base[1]||3,D=+base[2]||15;
    var nowY=new Date().getFullYear();
    var wrap=document.createElement("div");wrap.className="dial";
    var gan=document.createElement("div");gan.className="dial-ganji";
    function pad(n){return n<10?"0"+n:""+n;}
    function daysIn(y,m){return new Date(y,m,0).getDate();}
    function build(unit,from,to,cur,suffix){
      var c=document.createElement("div");c.className="dial-col";c.dataset.unit=unit;
      c.tabIndex=0;c.setAttribute("role","listbox");c.setAttribute("aria-label",suffix);
      c.appendChild(Object.assign(document.createElement("div"),{className:"dial-pad"}));
      for(var v=from;v<=to;v++){
        var i=document.createElement("div");i.className="dial-item"+(v===cur?" on":"");
        i.textContent=v+suffix;i.dataset.v=v;i.setAttribute("role","option");
        c.appendChild(i);}
      c.appendChild(Object.assign(document.createElement("div"),{className:"dial-pad"}));
      return c;}
    var cols={y:build("y",1930,nowY,Y,"년"),m:build("m",1,12,M,"월"),d:build("d",1,daysIn(Y,M),D,"일")};
    wrap.appendChild(cols.y);wrap.appendChild(cols.m);wrap.appendChild(cols.d);
    var selBar=document.createElement("div");selBar.className="dial-sel";wrap.appendChild(selBar);
    /* 숫자 8자리를 직접 치는 칸이 기본이다(달력·다이얼은 폰에서 손이 많이 간다 — 궁합은 다이얼 둘이 화면 두 개 분량이었다).
       다이얼은 '돌려서 고르기'를 눌러야 펼쳐진다. 값은 늘 2000-01-01 꼴 문자열이라 각 도구의 계산은 그대로다 */
    inp.classList.add("dial-typed");
    inp.type="text";inp.inputMode="numeric";inp.maxLength=10;inp.placeholder="예) 19900315";inp.autocomplete="off";
    var err=document.createElement("p");err.className="tf-err";err.setAttribute("role","alert");
    var box=document.createElement("div");box.className="dial-box";
    var anchor=document.createElement("div");anchor.className="dial-anchor";
    var tog=document.createElement("span");tog.className="dial-tog";tog.setAttribute("role","button");tog.tabIndex=0;tog.setAttribute("aria-expanded","false");tog.textContent="돌려서 고르기";
    var after=inp.nextSibling;
    host.insertBefore(err,after);host.insertBefore(gan,after);host.insertBefore(anchor,after);host.insertBefore(tog,after);host.insertBefore(box,after);
    box.appendChild(wrap);
    function center(col){ // 스크롤 위치로 가운데 항목을 판정한다
      var items=col.querySelectorAll(".dial-item");
      var idx=Math.round(col.scrollTop/44);
      return items[Math.max(0,Math.min(items.length-1,idx))];}
    function mark(col){
      var it=center(col);if(!it)return;
      col.querySelectorAll(".dial-item").forEach(function(x){x.classList.toggle("on",x===it);});
      return +it.dataset.v;}
    function scrollTo(col,v,smooth){
      var items=col.querySelectorAll(".dial-item");
      for(var i=0;i<items.length;i++)if(+items[i].dataset.v===v){
        col.scrollTo({top:i*44,behavior:smooth?"smooth":"auto"});return;}}
    /* 연대 점프.
       연도 열은 97칸인데 화면에 3칸만 보인다. 1990(기본값)에서 1966까지 24칸,
       1,056px을 훑어야 한다. 검색 유입은 40~80년대생이 많아 그 거리가 매번 든다.
       10년 단위로 바로 뛰는 칩을 얹는다 — scrollTo/apply를 그대로 쓴다. */
    var era=document.createElement("div");era.className="dial-era";
    var eraFrom=1930, eraTo=Math.floor(nowY/10)*10;
    for(var e=eraFrom;e<=eraTo;e+=10){
      // button 을 쓰면 .tool button 의 !important 배경에 먹힌다. span 으로 피한다
      var chip=document.createElement("span");
      chip.className="dial-era-chip";chip.dataset.era=e;
      chip.setAttribute("role","button");chip.tabIndex=0;
      chip.textContent=(e%100<10?"0":"")+(e%100)+"년대";
      era.appendChild(chip);}
    box.insertBefore(era,wrap);
    era.addEventListener("keydown",function(ev){
      if(ev.key!=="Enter"&&ev.key!==" ")return;
      var t=ev.target.closest(".dial-era-chip");if(!t)return;
      ev.preventDefault();t.click();});
    era.addEventListener("click",function(ev){
      var t=ev.target.closest(".dial-era-chip");if(!t)return;
      var y=+t.dataset.era;
      // 그 연대의 첫 해로 간다. 이미 그 연대면 값은 그대로 두고 위치만 맞춘다
      var target=(Math.floor(Y/10)*10!==y)?y:Y;
      jumping=cols.y;
      scrollTo(cols.y,target,true);
      if(target!==Y)apply(cols.y,target);
      // smooth 스크롤에는 완료 이벤트가 없다. 목표에 닿으면 푼다.
      (function settle(tries){
        var items=cols.y.querySelectorAll('.dial-item');
        var want=-1;
        for(var i2=0;i2<items.length;i2++)if(+items[i2].dataset.v===target){want=i2*44;break;}
        if(want<0||Math.abs(cols.y.scrollTop-want)<2||tries>40){
          jumping=null;mark(cols.y);markEra();return;}
        setTimeout(function(){settle(tries+1);},50);
      })(0);
      markEra();});
    function markEra(){
      var cur=Math.floor(Y/10)*10;
      era.querySelectorAll(".dial-era-chip").forEach(function(c){
        c.classList.toggle("on",+c.dataset.era===cur);});}
    // 일 목록은 실제 일수가 바뀔 때만 다시 만든다. 매번 교체하면 스크롤이 끊긴다
    var dayCount=daysIn(Y,M);
    function rebuildDays(){
      var max=daysIn(Y,M);
      if(max===dayCount&&D<=max)return;
      dayCount=max;if(D>max)D=max;
      var fresh=build("d",1,max,D,"일");
      wrap.replaceChild(fresh,cols.d);cols.d=fresh;bind(fresh);scrollTo(fresh,D,false);}
    var wheelLock=false;
    var jumping=null;   // 연대 점프가 끝날 때까지 scroll 판정을 멈춘다
    // 현재 선택에서 n칸 이동 — 휠·키보드가 함께 쓴다
    function step(col,n){
      var items=col.querySelectorAll(".dial-item"),cur=center(col);
      for(var i=0;i<items.length;i++){
        if(items[i]!==cur)continue;
        var t=items[Math.max(0,Math.min(items.length-1,i+n))];
        col.scrollTo({top:(i+n<0?0:Math.min(items.length-1,i+n))*44,behavior:"smooth"});
        apply(col,+t.dataset.v);
        return;}}
    // 값 확정 — 단위에 따라 Y/M/D를 갱신하고 결과를 다시 계산한다
    function apply(col,v){
      if(col===cols.y&&typeof markEra==="function")setTimeout(markEra,0);
      var u=col.dataset.unit;
      if(u==="y"){if(Y===v)return;Y=v;rebuildDays();}
      else if(u==="m"){if(M===v)return;M=v;rebuildDays();}
      else{if(D===v)return;D=v;}
      mark(col);commit();}
    var selfSet=false; // commit이 만든 change를 직접입력 핸들러가 되받지 않게 하는 표시
    function commit(){
      var v=Y+"-"+pad(M)+"-"+pad(D);
      selfSet=true;inp.value=v;setTimeout(function(){selfSet=false;},0);
      try{ // 간지 미리보기 — 만세력 엔진 재사용
        var p=sjPillars(Y,M,D,null,0,false);
        gan.innerHTML='이 날의 일진 <b>'+SJ_SH[p.d.s]+SJ_BH[p.d.b]+'</b> ('+SJ_S[p.d.s]+SJ_B[p.d.b]+') · '+SJ_TTI[p.y.b]+'띠';
      }catch(e){gan.textContent="";}
      inp.dispatchEvent(new Event("change",{bubbles:true}));
      if(typeof onChange==="function")onChange(v);
      // 날짜를 돌리는 것만으로 답이 나오면 '물어본다'는 감각이 사라진다.
      // 다이얼은 입력만 바꾸고, 답은 물어보기 버튼에서만 나온다.
      }
    var timer=null;
    function bind(col){
      col.addEventListener("scroll",function(){
        if(jumping===col)return;   // 점프 애니메이션 중간값은 버린다
        var v=mark(col);if(v==null)return;
        clearTimeout(timer);
        timer=setTimeout(function(){apply(col,v);},90);});
      // 마우스 휠은 한 틱에 100px 안팎이라 44px 항목을 두세 칸씩 건너뛴다.
      // 기본 스크롤을 막고 한 틱 = 정확히 한 칸으로 고정한다.
      col.addEventListener("wheel",function(e){
        e.preventDefault();
        if(wheelLock)return;
        wheelLock=true;setTimeout(function(){wheelLock=false;},70);
        step(col, e.deltaY>0?1:-1);
      },{passive:false});
      // 클릭 후 드래그로 돌리기 — 손가락으로 굴리듯 위아래로 끈다
      var dragging=false,startY=0,startTop=0,dragMoved=0;
      col.addEventListener("pointerdown",function(e){
        dragging=true;dragMoved=0;startY=e.clientY;startTop=col.scrollTop;
        col.setPointerCapture(e.pointerId);col.style.scrollSnapType="none";});
      col.addEventListener("pointermove",function(e){
        if(!dragging)return;
        var dy=e.clientY-startY;dragMoved=Math.max(dragMoved,Math.abs(dy));
        col.scrollTop=startTop-dy;});
      function endDrag(e){
        if(!dragging)return;
        dragging=false;col.style.scrollSnapType="";
        try{col.releasePointerCapture(e.pointerId);}catch(_){}
        var it=center(col);if(!it)return;
        col.scrollTo({top:Math.round(col.scrollTop/44)*44,behavior:"smooth"});
        apply(col,+it.dataset.v);}
      col.addEventListener("pointerup",endDrag);
      col.addEventListener("pointercancel",endDrag);
      // 끌지 않고 눌렀다 뗀 경우만 클릭으로 본다 (6px 미만)
      col.addEventListener("click",function(e){
        if(dragMoved>6)return;
        var it=e.target.closest(".dial-item");if(!it)return;
        scrollTo(col,+it.dataset.v,true);apply(col,+it.dataset.v);});
      col.addEventListener("keydown",function(e){
        var d=e.key==="ArrowDown"?1:e.key==="ArrowUp"?-1:0;if(!d)return;
        e.preventDefault();
        step(col,d);});}
    bind(cols.y);bind(cols.m);bind(cols.d);
    // 직접 입력 → 다이얼 위치를 맞춘다 (달력에서 고르거나 타이핑한 경우)
    function syncFromInput(){
      if(selfSet)return;
      if(!/^\d{4}-\d{2}-\d{2}$/.test(inp.value||""))return; // 치는 도중의 반쪽 값(1983-06-2)을 다이얼이 06-02 로 채워 마지막 숫자를 밀어내지 않게
      var v=(inp.value||"").split("-");
      if(v.length<3)return;
      var y=+v[0],m=+v[1],d=+v[2];
      if(!y||!m||!d||y<1930||y>nowY)return;
      Y=y;M=m;D=d;rebuildDays();
      // 즉시 이동 — 부드럽게 굴리면 지나가는 중간 연도가 scroll 판정으로 확정돼 입력을 덮어쓴다(1987 입력 → 1988로 계산)
      scrollTo(cols.y,Y,false);scrollTo(cols.m,M,false);scrollTo(cols.d,D,false);
      mark(cols.y);mark(cols.m);mark(cols.d);commit();}
    // 숫자만 쳐도 1990-03-15 꼴로 이어 붙이고, 칸을 누르면 통째로 선택해 바로 덮어쓸 수 있게 한다
    inp.addEventListener("input",function(){if(this.selectionStart===this.value.length){var dg=this.value.replace(/[^0-9]/g,"").slice(0,8),f=dg.slice(0,4)+(dg.length>4?"-"+dg.slice(4,6):"")+(dg.length>6?"-"+dg.slice(6,8):"");if(f!==this.value)this.value=f;}err.textContent="";});
    inp.addEventListener("focus",function(){var e2=this;setTimeout(function(){e2.select();},0);});
    inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();var goBtn=el.querySelector("#go");if(goBtn)goBtn.click();}});
    function bdOk(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||"");if(!m)return false;var y=+m[1],mo=+m[2],d=+m[3],t=new Date(y,mo-1,d);return y>=1900&&t.getFullYear()===y&&t.getMonth()===mo-1&&t.getDate()===d&&t<=new Date();}
    // 틀린 값이면 이유를 밝히고 물어보기로 가지 않는다(조상 요소의 캡처 단계라 도구의 버튼 처리보다 먼저 돈다)
    el.addEventListener("click",function(e){var t=e.target;if(!t||!t.closest||!t.closest("#go")||host.offsetParent===null||bdOk(inp.value))return;
      var dg=inp.value.replace(/[^0-9]/g,"");err.textContent=dg.length===8?"없는 날짜예요. 다시 확인해 주세요.":"생년월일 8자리를 숫자로 입력해 주세요. 예) 19900315";
      e.stopImmediatePropagation();e.preventDefault();inp.focus();},true);
    function dialOpen(o){box.classList.toggle("open",o);tog.setAttribute("aria-expanded",String(o));tog.textContent=o?"접기":"돌려서 고르기";
      if(o)requestAnimationFrame(function(){scrollTo(cols.y,Y,false);scrollTo(cols.m,M,false);scrollTo(cols.d,D,false);mark(cols.y);mark(cols.m);mark(cols.d);});}
    tog.addEventListener("click",function(){dialOpen(!box.classList.contains("open"));});
    tog.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();dialOpen(!box.classList.contains("open"));}});
    inp.addEventListener("change",syncFromInput);
    inp.addEventListener("input",syncFromInput);
    // rAF는 백그라운드 탭에서 실행되지 않아 휠이 0(1930년)에 머문 채 값과 어긋난다.
    // 타이머로도 한 번 더 맞춰 초기 위치를 보장한다.
    function settle(){scrollTo(cols.y,Y,false);scrollTo(cols.m,M,false);scrollTo(cols.d,D,false);commit();}
    requestAnimationFrame(settle);setTimeout(settle,0);
    setTimeout(settle,180);
    lunarPick(host,inp,anchor,nowY);
    peopleChips(host,inp,host.querySelector(".lunar-pick")||anchor);
    return wrap;}
  /* 여러 사람 저장 — 나·가족·연인 생일을 이름표로 두고 눌러서 바로 넣는다. 기기 안(localStorage)에만, 8명까지.
     궁합처럼 입력이 둘인 도구는 칸마다 같은 목록을 쓴다 */
  function peopleChips(host,inp,before){
    var box=document.createElement("div");box.className="ppl";host.insertBefore(box,before);
    function get(){try{return JSON.parse(localStorage.getItem("dnbs_people")||"[]");}catch(e){return [];}}
    function put(a){try{localStorage.setItem("dnbs_people",JSON.stringify(a.slice(0,8)));}catch(e){}
      document.querySelectorAll(".ppl").forEach(function(b){if(b._draw)b._draw();});}
    function draw(){var a=get();
      box.innerHTML=a.map(function(x,i){return '<span class="ppl-c'+(x.b===inp.value?' on':'')+'" data-i="'+i+'" role="button" tabindex="0">'+escH(x.n)+'<i data-del="'+i+'" role="button" aria-label="'+escH(x.n)+' 지우기">×</i></span>';}).join("")+
        '<span class="ppl-add" role="button" tabindex="0">+ 지금 생일 저장</span>';}
    box._draw=draw;
    function fill(v){inp.value=v;inp.dispatchEvent(new Event("input",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}));draw();}
    function act(e){var t=e.target,a=get();
      if(t.dataset.del!=null){a.splice(+t.dataset.del,1);put(a);return;}
      var c=t.closest(".ppl-c");if(c){var x=a[+c.dataset.i];if(x)fill(x.b);return;}
      if(t.closest(".ppl-add")){t.outerHTML='<input class="ppl-n" maxlength="8" placeholder="이름 (예: 민지)" aria-label="저장할 이름"><span class="ppl-ok" role="button" tabindex="0">저장</span>';box.querySelector(".ppl-n").focus();return;}
      if(t.closest(".ppl-ok")){var n=(box.querySelector(".ppl-n").value||"").trim().slice(0,8);if(!n||!inp.value){draw();return;}
        a=a.filter(function(x){return x.n!==n;});a.unshift({n:n,b:inp.value});put(a);}}
    box.addEventListener("click",act);
    box.addEventListener("keydown",function(e){if(e.key==="Enter"){if(e.target.classList.contains("ppl-n")){e.preventDefault();box.querySelector(".ppl-ok").click();}else if(e.target.getAttribute("role")==="button"){e.preventDefault();e.target.click();}}});
    inp.addEventListener("change",function(){if(!box.querySelector(".ppl-n"))draw();});
    draw();}
  /* 음력 생일 — 40대 이상은 음력 생일을 기억한다. 열면 위 양력 칸의 날짜를 음력으로 바꿔 연·월·일 칸에 먼저 보여 주고(고칠 자리가 보이게),
     그 칸들을 고치면 바로(0.4초 뒤) 양력으로 바꿔 위 입력칸에 넣는다. 반대로 위 양력 칸을 고치면 음력 칸도 따라온다. 계산은 늘 양력 한 가지로 한다.
     예전엔 열어도 1월 1일 같은 엉뚱한 값이 떠 있고 [양력으로 넣기]를 따로 눌러야 해서 "음력 생일을 고쳐도 안 바뀐다"는 말이 나왔다.
     변환(KASI 기준 vendor-lunar.js)은 펼칠 때만 받는다. */
  function lunarPick(host,inp,before,nowY){
    var lp=document.createElement("details");lp.className="lunar-pick";
    var mo="",dd="";for(var i=1;i<=12;i++)mo+='<option value="'+i+'">'+i+'월</option>';for(i=1;i<=30;i++)dd+='<option value="'+i+'">'+i+'일</option>';
    lp.innerHTML='<summary>음력 생일이세요?</summary><div class="lp-row">'+
      '<input type="number" class="lp-y" min="1930" max="'+nowY+'" value="'+((inp.value||"1990").split("-")[0])+'" aria-label="음력 연도" inputmode="numeric">'+
      '<select class="lp-m" aria-label="음력 월">'+mo+'</select><select class="lp-d" aria-label="음력 일">'+dd+'</select>'+
      '<label class="lp-leap"><input type="checkbox" class="lp-l"> 윤달</label>'+
      '<span class="lp-go" role="button" tabindex="0">양력으로 넣기</span></div><p class="lp-note" aria-live="polite"></p>';
    host.insertBefore(lp,before);
    var note=lp.querySelector(".lp-note"),go=lp.querySelector(".lp-go"),busy=false,timer=0;
    // 변환 라이브러리는 열 때 한 번만 받고, 받은 뒤에 할 일을 이어서 한다
    function whenLib(cb){var K=window.KoreanLunarCalendar;if(K){cb(K);return;}
      var sc=document.getElementById("vendor-lunar");
      if(!sc){sc=document.createElement("script");sc.id="vendor-lunar";sc.src="vendor-lunar.js";document.head.appendChild(sc);}
      sc.addEventListener("load",function(){if(window.KoreanLunarCalendar)cb(window.KoreanLunarCalendar);});}
    function q(c){return lp.querySelector(c);}
    // 위 양력 칸 → 음력 칸: 지금 넣은 생일이 음력으로 며칠인지 보여 준다
    function fromSolar(){var v=inp.value||"";if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return;var p=v.split("-");
      whenLib(function(K){var cal=new K();if(!cal.setSolarDate(+p[0],+p[1],+p[2]))return;var L=cal.getLunarCalendar();
        busy=true;q(".lp-y").value=L.year;q(".lp-m").value=L.month;q(".lp-d").value=L.day;q(".lp-l").checked=!!L.intercalation;busy=false;
        note.textContent="지금 넣은 양력 "+(+p[0])+"년 "+(+p[1])+"월 "+(+p[2])+"일은 음력 "+L.year+"년 "+L.month+"월"+(L.intercalation?"(윤달)":"")+" "+L.day+"일이에요. 음력 생일이 다르면 이 칸을 고치세요. 고치면 바로 위 양력 칸이 바뀌어요.";});}
    // 음력 칸 → 위 양력 칸
    function apply(){
      whenLib(function(K){
        var y=+q(".lp-y").value,m=+q(".lp-m").value,d=+q(".lp-d").value,leap=q(".lp-l").checked,cal=new K();
        if(!y||!cal.setLunarDate(y,m,d,leap)){note.textContent="그 해에는 음력 "+m+"월"+(leap?"(윤달)":"")+" "+d+"일이 없어요. 날짜나 윤달 표시를 다시 보세요.";return;}
        var sl=cal.getSolarCalendar(),v=sl.year+"-"+String(sl.month).padStart(2,"0")+"-"+String(sl.day).padStart(2,"0");
        busy=true;inp.value=v;inp.dispatchEvent(new Event("input",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}));busy=false;
        note.textContent="음력 "+y+"년 "+m+"월"+(leap?"(윤달)":"")+" "+d+"일은 양력 "+sl.year+"년 "+sl.month+"월 "+sl.day+"일이에요. 위 생년월일 칸에 이 날짜를 넣었어요.";});}
    lp.addEventListener("toggle",function(){if(lp.open)fromSolar();});
    // 음력 칸을 고치면 잠깐 뒤 자동으로 넣는다(연도는 네 자리가 될 때까지 기다린다)
    function auto(e){if(busy||!e.target.closest(".lp-row")||e.target===go)return;
      if(e.target.classList.contains("lp-y")&&!/^\d{4}$/.test(e.target.value))return;
      clearTimeout(timer);timer=setTimeout(apply,400);}
    lp.addEventListener("input",auto);lp.addEventListener("change",auto);
    // 위 양력 칸을 손으로 고치면(완성된 날짜일 때) 열려 있는 음력 칸도 따라온다
    function sync(){if(lp.open&&!busy){clearTimeout(timer);timer=setTimeout(fromSolar,300);}}
    inp.addEventListener("input",sync);inp.addEventListener("change",sync);
    go.addEventListener("click",function(){clearTimeout(timer);apply();});
    go.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();clearTimeout(timer);apply();}});}

  // 오늘의 행운 아이템(2026-11-22 쿠팡 클릭 늘리기) — 오늘 일진 천간의 오행 색 + EL_GOODS 물건 하나, 날마다 바뀐다. 재미로 보는 추천, 장담 문구 금지
  function luckyBox(){if(typeof document==="undefined"||!document.querySelector(".cpx"))return "";
    var n=new Date(Date.now()+324e5),p=sjPillars(n.getUTCFullYear(),n.getUTCMonth()+1,n.getUTCDate(),12,0,false),e=SJ_EL[SJ_ES[p.d.s]],xs=EL_GOODS[e];if(!xs)return "";
    var g=xs[(p.d.b+p.d.s)%xs.length],c={목:"초록",화:"빨강",토:"노랑",금:"흰색",수:"검정"}[e];
    return '<div class="lk-box" style="display:flex;gap:12px;align-items:center;margin:16px 0 4px;padding:12px;border:1.5px solid #e6b25a;border-radius:12px;background:rgba(230,178,90,.08)">'+(g[2]?'<img src="'+g[2]+'" alt="'+g[0]+'" width="72" height="72" loading="lazy" decoding="async" style="border-radius:8px;flex:none;background:#fff">':'')+
      '<div style="min-width:0;font-size:14px;line-height:1.55"><b style="display:block;font-size:15px">오늘의 행운 색 '+c+' · 행운 아이템 '+g[0]+'</b><span style="font-size:12px;opacity:.75">오늘 일진의 '+e+' 기운으로 고른 재미로 보는 추천이에요. 내일은 바뀌어요. 쿠팡 파트너스 활동으로 수수료를 받아요.</span>'+
      '<a href="https://link.coupang.com/a/'+g[1]+'" target="_blank" rel="sponsored nofollow noopener" referrerpolicy="unsafe-url" onclick="try{navigator.sendBeacon(&quot;/api/hit&quot;,JSON.stringify({e:&quot;lucky_click&quot;}))}catch(x){}try{gtag(&quot;event&quot;,&quot;lucky_click&quot;,{color:&quot;'+c+'&quot;,item:&quot;'+g[0]+'&quot;,page:location.pathname})}catch(x){}" style="display:inline-block;margin-top:6px;padding:7px 12px;border-radius:999px;background:#E6B25A;color:#1b1406;font-weight:800;text-decoration:none">쿠팡에서 '+g[0]+' 보기 →</a></div></div>';}
  function shareBtn(){return luckyBox()+'<div class="sh-acts"><button type="button" class="save-btn">이미지 저장</button><button type="button" class="share-btn">내 결과 보내기</button><button type="button" class="inv-btn">친구도 보게 하기</button></div>'+
    '<p class="ss-acts-n">‘내 결과 보내기’는 내 결과를, ‘친구도 보게 하기’는 친구가 자기 운세를 보는 링크만 보내요.</p>'+Y27_LINE;}
  var Y27_LINE='<p class="y27-line" style="margin:14px 0 0;font-size:13.5px;line-height:1.9">2027 미리 보기 · <a href="newyear.html">2027 신년운세</a> · <a href="tojeong.html">2027 토정비결</a> · <a href="samjae.html">2027 삼재띠</a> · <a href="newyear.html#by-year">내 년생 운세</a></p>';
  // 캔버스는 자동 줄바꿈이 없다. 폭을 넘기기 직전 어절에서 끊어 줄 배열로 돌려준다
  function wrapText(ctx,text,maxW){
    var words=String(text).split(" "),lines=[],cur="";
    for(var i=0;i<words.length;i++){
      var test=cur?cur+" "+words[i]:words[i];
      if(ctx.measureText(test).width>maxW&&cur){lines.push(cur);cur=words[i];}else cur=test;}
    if(cur)lines.push(cur);return lines;}
  // 결과 카드 PNG. 점수 카드는 스토리·상태 사진에 바로 쓰도록 9:16(1080×1920), 사주 명식 카드는 3:4. 외부 라이브러리 없이 Canvas만 사용
  // 저장·공유 이미지에 찍히는 주소. 커스텀 도메인이 붙으면 여기 한 줄만 바꾼다
  var BRAND_URL="dongnebosal.com";
  function fortuneCard(o){
    if(typeof document==="undefined")return null;
    // 사주 카드(명식 있음)는 3:4. 나머지는 9:16 — 예전 1350 높이용 배치를 그대로 두고 oy 만큼 내려 가운데에 둔다
    var W=1080,H=o.pillars?1440:1920,oy=o.pillars?0:285,c=document.createElement("canvas");c.width=W;c.height=H;
    var x=c.getContext("2d");
    var g=x.createLinearGradient(0,0,0,H);
    g.addColorStop(0,"#0d1424");g.addColorStop(.55,"#131c30");g.addColorStop(1,"#0a0f1a");
    x.fillStyle=g;x.fillRect(0,0,W,H);
    // 별: 좌표는 결정적이어야 같은 결과가 같은 그림을 낸다
    x.fillStyle="rgba(255,255,255,.55)";
    for(var i=0;i<90;i++){var sx=(i*137.5)%W,sy=(i*89.3)%(H*.62),r=(i%3)*.7+.6;
      x.beginPath();x.arc(sx,sy,r,0,6.283);x.fill();}
    x.strokeStyle="rgba(212,175,110,.5)";x.lineWidth=2;x.strokeRect(48,48,W-96,H-96);
    var F='"Noto Sans KR","Malgun Gothic",sans-serif';
    x.textAlign="center";
    x.fillStyle="#d4af6e";x.font="600 34px "+F;
    // 사주 카드만 위로 당겨 공간을 번다. 다른 도구 카드는 예전 좌표 그대로
    x.fillText(o.tool||"오늘의 운세",W/2,o.pillars?150:168+oy);
    if(o.ident){x.fillStyle="#8b95a6";x.font="400 30px "+F;x.fillText(o.ident,W/2,o.pillars?204:224+oy);}
    if(o.pillars&&o.pillars.length){
      // 그림(왼쪽) + 명식 네 기둥(오른쪽). 그림을 못 불러오면 기둥이 폭 전체를 쓴다
      var top=252,side=300,px0=o.art?96+side+28:100,pwid=o.art?W-100-px0:W-200;
      if(o.art){
        x.save();x.beginPath();
        if(x.roundRect)x.roundRect(96,top,side,side,20);else x.rect(96,top,side,side);
        x.clip();x.drawImage(o.art,96,top,side,side);x.restore();
        x.strokeStyle="rgba(212,175,110,.4)";x.lineWidth=2;
        x.beginPath();if(x.roundRect)x.roundRect(96,top,side,side,20);else x.rect(96,top,side,side);x.stroke();}
      var pw=pwid/o.pillars.length;
      for(var q=0;q<o.pillars.length;q++){
        var col=o.pillars[q], cx=px0+pw*q+pw/2, bx=px0+pw*q+5;
        x.fillStyle="rgba(255,255,255,.045)";x.fillRect(bx,top,pw-10,side);
        x.strokeStyle="rgba(212,175,110,.28)";x.lineWidth=1;x.strokeRect(bx,top,pw-10,side);
        x.fillStyle="#8b95a6";x.font="600 23px "+F;x.fillText(col[0],cx,top+42);
        x.fillStyle=col[3]||"#fff";x.font="800 66px "+F;x.fillText(col[1],cx,top+156);
        x.fillStyle=col[4]||"#fff";x.font="800 66px "+F;x.fillText(col[2],cx,top+262);}
      // 오행 분포 한 줄 — 어느 기운이 많고 비었는지
      if(o.bars&&o.bars.length){
        var bw=(W-200)/o.bars.length, byy=top+side+64;
        for(var z=0;z<o.bars.length;z++){
          var e=o.bars[z], ex=100+bw*z+bw/2;
          x.textAlign="right";x.fillStyle=e[2]||"#8b95a6";x.font="700 30px "+F;x.fillText(e[0],ex-4,byy);
          x.textAlign="left";x.fillStyle="#fff";x.font="800 34px "+F;x.fillText(String(e[1]),ex+6,byy);}
        x.textAlign="center";}
      // 상위 % 띠(사주 한 장 요약과 같은 값) — 있으면 그 높이만큼 아래 글을 내린다
      var bo=0;
      if(o.badge){x.font="800 30px "+F;var bwd=x.measureText(o.badge).width+64,bx0=(W-bwd)/2,by0=top+side+104;
        x.fillStyle="rgba(230,178,90,.16)";x.beginPath();if(x.roundRect)x.roundRect(bx0,by0,bwd,54,27);else x.rect(bx0,by0,bwd,54);x.fill();
        x.strokeStyle="rgba(230,178,90,.7)";x.lineWidth=2;x.stroke();x.fillStyle="#f0c46e";x.fillText(o.badge,W/2,by0+38);bo=74;}
      x.strokeStyle="rgba(212,175,110,.25)";x.lineWidth=1;
      x.beginPath();x.moveTo(140,top+side+104+bo);x.lineTo(W-140,top+side+104+bo);x.stroke();
      // 핵심 문장 — 결과 맨 위 한 줄. 원문의 줄 나눔(<br>)을 그대로 살린다
      x.fillStyle="#fff";x.font="800 46px "+F;
      var hs=String(o.headline||"").split("\n"),hl=[];
      for(var h=0;h<hs.length;h++)hl=hl.concat(wrapText(x,hs[h],W-200));
      hl=hl.slice(0,3);
      var hy=top+side+176+bo;
      for(var j=0;j<hl.length;j++)x.fillText(hl[j],W/2,hy+j*60);
      // 본문 200자 내외 — 줄 수를 넘기면 마지막 줄을 말줄임한다
      if(o.body){
        x.fillStyle="#c3ccd9";x.font="400 30px "+F;
        var bl=wrapText(x,o.body,W-220),by=hy+hl.length*60+34,cap=o.badge?7:9;
        if(bl.length>cap){bl=bl.slice(0,cap);bl[cap-1]=bl[cap-1].replace(/.$/,"…");}
        for(var k=0;k<bl.length;k++)x.fillText(bl[k],W/2,by+k*45);}
    }else{
      if(o.score!=null){
        x.fillStyle="#fff";x.font="900 210px "+F;x.fillText(String(o.score),W/2,470+oy);
        x.fillStyle="#d4af6e";x.font="700 60px "+F;x.fillText(o.grade||"",W/2,556+oy);
        // 상위 % 띠(사주 카드와 같은 모양) — 등급과 핵심 문장 사이
        if(o.badge){x.font="800 28px "+F;var sbw=x.measureText(o.badge).width+60,sbx=(W-sbw)/2,sby=590+oy;
          x.fillStyle="rgba(230,178,90,.16)";x.beginPath();if(x.roundRect)x.roundRect(sbx,sby,sbw,48,24);else x.rect(sbx,sby,sbw,48);x.fill();
          x.strokeStyle="rgba(230,178,90,.7)";x.lineWidth=2;x.stroke();x.fillStyle="#f0c46e";x.fillText(o.badge,W/2,sby+34);}}
      else if(o.big){ // 점수 없는 카드(내 일주): 큰 이름 + 한자
        x.fillStyle="#fff";x.font="900 168px "+F;x.fillText(o.big,W/2,470+oy);
        x.fillStyle="#d4af6e";x.font="700 60px "+F;x.fillText(o.grade||"",W/2,556+oy);}
      x.fillStyle="#fff";x.font="800 54px "+F;
      var hl2=wrapText(x,o.headline||"",W-200),hy2=(o.score!=null||o.big?700:520)+oy+(o.badge&&o.score!=null?40:0),endY=hy2+(Math.min(hl2.length,3)-1)*74;
      for(var j2=0;j2<hl2.length&&j2<3;j2++){x.fillText(hl2[j2],W/2,hy2+j2*74);}
      if(o.body){
        x.fillStyle="#c3ccd9";x.font="400 38px "+F;
        var bl2=wrapText(x,o.body,W-220),by2=hy2+hl2.length*74+56,cap2=o.bosalImg||o.photo?4:6;if(bl2.length>cap2){bl2=bl2.slice(0,cap2);bl2[cap2-1]=bl2[cap2-1].replace(/.$/,"…");}
        for(var k2=0;k2<bl2.length&&k2<cap2;k2++){x.fillText(bl2[k2],W/2,by2+k2*60);}
        endY=by2+(Math.min(bl2.length,cap2)-1)*60;}
      // 그림(내 일주 그림처럼 바탕이 있는 그림) — 글이 끝난 아래부터 브랜드 위까지 남는 높이(220~440)에 비율 그대로, 둥근 모서리 + 금빛 테
      if(o.photo){var ph=o.photo,mh=Math.max(220,Math.min(440,H-218-(endY+70))),mw=Math.round(ph.width*mh/ph.height);if(mw>W-240){mw=W-240;mh=Math.round(ph.height*mw/ph.width);}
        var pxx=(W-mw)/2,pyy=H-218-mh;
        x.save();x.beginPath();if(x.roundRect)x.roundRect(pxx,pyy,mw,mh,22);else x.rect(pxx,pyy,mw,mh);x.clip();x.drawImage(ph,pxx,pyy,mw,mh);x.restore();
        x.strokeStyle="rgba(212,175,110,.55)";x.lineWidth=2;x.beginPath();if(x.roundRect)x.roundRect(pxx,pyy,mw,mh,22);else x.rect(pxx,pyy,mw,mh);x.stroke();}
      // 아기보살 — 점수에 맞는 자세. 본문을 네 줄로 줄여 겹치지 않게 한다
      else if(o.bosalImg){var bh=300,bw=Math.round(o.bosalImg.width*bh/o.bosalImg.height);x.drawImage(o.bosalImg,(W-bw)/2,H-218-bh,bw,bh);}}
    // 저장 이미지는 출처를 달고 돌아다닌다. 도메인이 안 보이면 퍼져도 유입이 없다
    // 주소 기준선이 테두리(H-48)와 4px 떨어져 'g' 꼬리가 선을 넘었다. 블록째 올려 테두리와 띄운다
    x.fillStyle="#d4af6e";x.font="700 46px "+F;x.fillText("동네보살",W/2,H-158);
    x.fillStyle="#8b95a6";x.font="400 30px "+F;x.fillText("무료 사주 · 오늘의 운세",W/2,H-118);
    x.fillStyle="#d4af6e";x.font="600 34px "+F;x.fillText(BRAND_URL,W/2,H-76);
    return c;}
  /* 한 장 요약 아래 버튼 셋(2026-10-11 사용자 "저장이랑 공유가 같이 있어야지… 내 운세를 공유하는 건지 상대방에게 보내는 건지"):
     저장 = 그림 파일, 내 결과 보내기 = 이 카드 그림+한 줄(내 결과), 친구도 보게 하기 = 내 결과 없이 '너도 봐' 링크 */
  var SUM_ACTS='<div class="ss-acts"><button type="button" class="ss-save">이미지 저장</button><button type="button" class="ss-brag">내 결과 보내기</button><button type="button" class="ss-inv">친구도 보게 하기</button></div>'+
    '<p class="ss-acts-n">‘내 결과 보내기’는 이 카드를, ‘친구도 보게 하기’는 친구가 자기 운세를 보는 링크만 보내요.</p>';
  function bindSumShare(el){var box=el.querySelector(".sj-sum");if(!box)return;var sv=box.querySelector(".ss-save"),br=box.querySelector(".ss-brag"),iv=box.querySelector(".ss-inv");
    var base=location.href.split("#")[0].split("?")[0],tt=function(q){var n=box.querySelector(q);return n?n.textContent.trim():"";},page=((document.querySelector("h1")||{}).textContent||"동네보살").trim();
    if(br&&!br._b){br._b=1;var bi=br.textContent;br.addEventListener("click",function(){track("share_click",{tool:location.pathname});
      var pc=box.querySelector(".ss-pc em"),txt="내 "+tt(".ss-ttl").replace(/^.*님 /,"").replace("한 장 요약","결과")+" — "+tt(".ss-arch-t")+(pc?" (상위 "+pc.textContent+"%)":"")+". 너는 어떻게 나와?",url=base+"?from=share";
      function plain(){shareOut(br,page,txt+" "+url,bi);}
      if(!(sv&&sv._draw)||!navigator.canShare){plain();return;}
      br.textContent="만드는 중...";sv._draw(function(c){try{c.toBlob(function(blob){var f=null;try{f=new File([blob],"dongnebosal.png",{type:"image/png"});}catch(e){}
        if(f&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:txt+" "+url}).catch(function(){}).then(function(){br.textContent=bi;});}else{br.textContent=bi;plain();}},"image/png");}catch(e){br.textContent=bi;plain();}});});}
    if(iv&&!iv._b){iv._b=1;var ii=iv.textContent;iv.addEventListener("click",function(){track("invite_make",{tool:location.pathname});
      shareOut(iv,page,page+" — 가입 없이 무료로 바로 나와요. 너는 어떻게 나올지 봐 봐! "+base+"?from=invite",ii);});}}
  function bindSave(el,opts){
    var b=el.querySelector(opts&&opts.btn||".save-btn");if(!b)return;var lab=b.textContent;
    function make(cb){if(opts&&opts.draw){opts.draw(cb);return;}
      var o2=typeof opts==="function"?opts():opts;
      if(o2&&o2.score!=null&&!o2.pillars){var bi=new Image();
        bi.onload=function(){o2.bosalImg=bi;cb(fortuneCard(o2));};bi.onerror=function(){cb(fortuneCard(o2));};
        bi.src="img/bosal/"+(o2.pose||bosalPose(o2.score))+".webp";return;}
      cb(fortuneCard(o2));}
    b._draw=make;
    b.addEventListener("click",function(){
      track(opts&&opts.ev||"image_save",{tool:location.pathname});
      var name=(opts&&opts.file||"dongnebosal")+".png";
      function reset(){b.textContent=lab;}
      function finish(c){
        if(!c){reset();return;}
        try{c.toBlob(function(blob){
          if(!blob){b.textContent="저장 실패";return;}
          var f=null;
          try{f=new File([blob],name,{type:"image/png"});}catch(e){}
          if(f&&navigator.canShare&&navigator.canShare({files:[f]})){
            navigator.share({files:[f]}).catch(function(){}).then(reset);
          }else{
            var u=URL.createObjectURL(blob),a=document.createElement("a");
            a.href=u;a.download=name;document.body.appendChild(a);a.click();
            document.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(u);},1500);
            reset();}
        },"image/png");}catch(e){b.textContent="저장 실패";}}
      b.textContent="만드는 중...";
      make(finish);});}   // 카드 그림처럼 불러와야 그릴 수 있는 이미지는 draw 가 다 그린 뒤 캔버스를 넘긴다
  function ymd3(y,m,d){return y+"."+String(m).padStart(2,"0")+"."+String(d).padStart(2,"0");}
  // 신년운세 깊이 풀이 한 칸을 그린다(접지 않고 펼친 채로). 달·일 종류별 줄, 약속 목록, 근거 고지까지
  function nySecHtml(s){var h='<div class="sj-sec gh-deep fold-skip"><h3>'+s.h+'</h3>';
    (s.p||[]).forEach(function(x){h+='<p>'+x+'</p>';});
    if(s.rows)h+='<div class="gh-yrs">'+s.rows.map(function(r){return '<div class="gh-yr"><div><b>'+r.h+'</b> <span class="gh-v '+r.c+'">'+r.v+'</span></div><div class="gh-yl">'+r.sub+'</div><p class="ny-mt">'+r.t+'</p></div>';}).join("")+'</div>';
    if(s.list)h+='<ol class="gh-tips">'+s.list.map(function(x){return '<li>'+x+'</li>';}).join("")+'</ol>';
    if(s.n)h+='<p class="gh-note">'+s.n+'</p>';return h+'</div>';}
  // 별자리 운세 깊이 풀이 한 칸을 그린다(접지 않고 펼친 채로). 이번주 표(days)와 근거 고지까지
  function hsSecHtml(s){var h='<div class="sj-sec gh-deep fold-skip"><h3>'+s.h+'</h3>';
    (s.p||[]).forEach(function(x){h+='<p>'+x+'</p>';});
    if(s.days)h+='<div class="sj-daeun" tabindex="0" role="group" aria-label="'+s.h+'">'+s.days.map(function(d){return '<div class="sj-du"><div class="a">'+d.d+'</div><div class="g" style="font-size:14px;color:'+d.c+'">'+d.g+'</div><div class="a">'+d.m+'</div></div>';}).join("")+'</div>';
    if(s.n)h+='<p class="gh-note">'+s.n+'</p>';return h+'</div>';}
  // 생년월일 숫자 입력: 8자리만 치면 1995.01.01 꼴로 이어 붙이고, 틀리면 이유를 밝히며 결과로 가지 않는다
  function bdFmt(v){var d=v.replace(/[^0-9]/g,"").slice(0,8);return d.slice(0,4)+(d.length>4?"."+d.slice(4,6):"")+(d.length>6?"."+d.slice(6,8):"");}
  function bdParse(v,err){var d=v.replace(/[^0-9]/g,""),msg="";
    if(d.length!==8)msg="생년월일 8자리를 숫자로 입력해 주세요. 예) 19900315";
    else{var y=+d.slice(0,4),m=+d.slice(4,6),dd=+d.slice(6,8),t=new Date(y,m-1,dd);if(y<1900||t.getFullYear()!==y||t.getMonth()!==m-1||t.getDate()!==dd||t>new Date())msg="없는 날짜예요. 다시 확인해 주세요.";}
    if(msg){if(err)err.textContent=msg;return "";}if(err)err.textContent="";return d.slice(0,4)+"-"+d.slice(4,6)+"-"+d.slice(6,8);}
  function bdBind(el,sel,errSel){var inp=el.querySelector(sel),err=el.querySelector(errSel),btn=el.querySelector("#go");if(!inp)return;
    inp.addEventListener("input",function(){if(this.selectionStart===this.value.length){var f=bdFmt(this.value);if(f!==this.value)this.value=f;}if(err)err.textContent="";});
    inp.addEventListener("focus",function(){var e=this;setTimeout(function(){e.select();},0);});
    inp.addEventListener("keydown",function(e){if(e.key==="Enter"&&btn){e.preventDefault();btn.click();}});
    if(btn)btn.addEventListener("click",function(e){if(!bdParse(inp.value,err)){e.stopImmediatePropagation();inp.focus();}});}
  // 태어난 시각 칸 — 0930·930·9:30·9시 30분·오후 2시 30분·14 처럼 사람이 적는 꼴을 HH:MM 으로 읽는다.
  // 못 읽으면 이유(err)를 돌려준다: 조용히 버리면 시주 카드만 빠진 채 결과가 나와 왜 빠졌는지 모른다
  function clockSay(H,M){function z(n){return n<10?"0"+n:""+n;}
    var w=H===0?"밤 12시":H<6?"새벽 "+H+"시":H<12?"오전 "+H+"시":H===12?"낮 12시":H<18?"오후 "+(H-12)+"시":H<21?"저녁 "+(H-12)+"시":"밤 "+(H-12)+"시";
    return w+(M?" "+M+"분":"")+" ("+z(H)+":"+z(M)+")";}
  function clockParse(s){s=String(s==null?"":s).trim();if(!s)return {ok:true,v:"",say:"",err:""};
    var pm=/오후|저녁|밤|낮|p\.?m/i.test(s),am=/오전|새벽|아침|a\.?m/i.test(s),night=/밤/.test(s),
      t=s.replace(/오전|오후|새벽|아침|저녁|밤|낮|[ap]\.?m\.?/ig,"").trim(),H=-1,M=0,m;
    if((m=/^(\d{1,2})\s*[:.시]\s*(\d{1,2})\s*분?$/.exec(t))){H=+m[1];M=+m[2];}
    else if((m=/^(\d{1,2})\s*시?$/.exec(t)))H=+m[1];
    else if((m=/^(\d)(\d{2})$/.exec(t))){H=+m[1];M=+m[2];}
    else if((m=/^(\d{2})(\d{2})$/.exec(t))){H=+m[1];M=+m[2];}
    if(H>=0){if(pm&&H<12)H+=12;if(H===12&&night)H=0;if(H===12&&am&&!pm)H=0;}
    if(H<0||H>23||M>59)return {ok:false,v:"",say:"",err:"시각을 읽지 못했어요. 숫자 4자리(24시간제)로 적어 주세요. 예) 오전 9시 30분은 0930, 오후 2시 30분은 1430이에요."};
    return {ok:true,v:(H<10?"0"+H:""+H)+":"+(M<10?"0"+M:""+M),say:clockSay(H,M),err:""};}
  // 이름을 물었으면 결과에서 그 이름으로 부른다("민지 님"). 엄마·아빠처럼 이미 호칭이면 님을 더 붙이지 않는다
  function nmHon(n){n=String(n||"").trim();if(!n)return "";return /(님|씨|엄마|아빠|어머니|아버지|할머니|할아버지|언니|오빠|누나|형|동생|이모|삼촌|고모|남편|아내|남친|여친|아들|딸|친구)$/.test(n)?n:n+" 님";}
  // 결과 글의 섹션마다 첫 "자네"를 이름으로 바꾼다(한 섹션에 한 번). 조사는 이름의 받침에 맞춘다. 종합(.sj-synth)은 글 쓸 때 이미 이름을 넣는다
  function sjTextFix(root,six){if(!root||typeof document==="undefined")return;var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false),t,J={"이에요":"예요","이니":"니","이라":"라","이고":"고","이며":"며"};
    while((t=w.nextNode())){var v=t.nodeValue,o=v;v=v.replace(/올해\((\d{4}년)\)(이에요|이니|이라|이고|이며)/g,function(m,y,j){return "올해("+y+")"+J[j];});
      if(six&&!(t.parentElement&&t.parentElement.closest("h3,summary,.fold-lab")))v=v.replace(/여덟 글자/g,"여섯 글자");if(v!==o)t.nodeValue=v;}}
  /* 결과 전체 중복 걷기(2026-10-11 검수: '적어 두세요'·'몫 나누기'가 한 결과에 5번). 같은 문장은 두 번째부터 빼고,
     같은 처방 낱말은 결과 전체에서 2번까지만 남긴다. 제목·요약 줄·근거 주석은 손대지 않는다 */
  function sjDedupe(root){if(!root||typeof document==="undefined")return;
    var KEYS=["적어 두","문서로","글로 남","몫","역할을 나눠","비상금","저축","쉬는 날","잠을 지키","한 번 더 따져","하루 묵혀","하룻밤","손실 한도","보증"],seen={},cnt={};
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false),t,L=[];while((t=w.nextNode()))L.push(t);
    L.forEach(function(t){var pe=t.parentElement;if(!pe||pe.closest("h3,summary,.fold-lab,.fold-key,.note,.gh-note,.tail,.sj-confirm,.sj-warn,.ss-traits,.yr-h,.sj-goods,.sh-acts,.lk-box"))return;
      var parts=t.nodeValue.split(/(?<=[.!?])\s+/),out=[],ch=false;
      var drop=false,DEM=/^(그|그러면|그래야|그렇게|이렇게|그 덕|그만큼|그러니)\s/;
      parts.forEach(function(x){if(drop&&DEM.test(x.trim())){ch=true;return;}drop=false;var n=x.replace(/[^가-힣]/g,"");if(n.length<12){out.push(x);return;}
        if(seen[n]&&/[.!?]$/.test(x.trim())){ch=true;drop=true;return;}seen[n]=1;
        var hit=KEYS.filter(function(k){return x.indexOf(k)>=0;}),over=hit.some(function(k){return (cnt[k]||0)>=2;});
        if(over&&/[.!?]$/.test(x.trim())){ch=true;drop=true;return;}hit.forEach(function(k){cnt[k]=(cnt[k]||0)+1;});out.push(x);});
      var nv=(ch?out.join(" "):t.nodeValue).replace(/(^|[^가-힣(·])([목화토금수]) 기운/g,function(m,a,e){return a+({목:"나무",화:"불",토:"흙",금:"쇠",수:"물"})[e]+" 기운";});
      if(nv!==t.nodeValue)t.nodeValue=nv;});}
  /* 조립 단계 거르개(2026-10-12 구조 개편). 칸 글(HTML 문자열)을 문장으로 나눠 이 사람의 프로필(PF)과 어긋나는 문장을 뺀다 —
     힘의 세기와 반대인 말, 나이에 안 맞는 말(45+ 새 만남, 35 미만 노후·교육비), 성향 반대말 쌍 중 이 사람이 아닌 쪽(sjAxes 가 고름).
     화면 글을 고치던 예전 방식(sjAgeFix·sjConsist)과 달리 굵은 글씨가 문장 안에 그대로 있어 조각이 생기지 않는다. 뺀 문장 뒤 지시어 문장도 함께 뺀다 */
  var SJ_TRAIT_PAIRS=[
    [/결단이 빠르|빠른 결단|결단력|맺고 끊음이 (확실|분명)|단호하|시작이 늦는 법이 없|앞장서(서)? 이끄|굽히지 않고 앞장|벌이는 데 거침이 없|스스로 정하고 이끄/, /결정(을|은|이)? ?(미루|남에게 넘기|다 넘기|늦어)|망설이|우유부단|결정할 때를 놓치|신중함이 더해져|한 번 더 살펴보는 편|시작이 (늦어지|느려지)|미루기 쉬|첫발이 무겁|답이 늦어|때를 놓치|내 선택을 맡기|알아보느라 기회|기회를 놓치기|뒤로 밀리기 쉬|혼자 고르는 일이 낯설|미루다 (좋은 )?때를 놓치|결론이 늦어지|고개부터 젓|뻗어야 할 때를 지나치/],
    [/말수가 많|수다|분위기를 띄우|사교적|침묵을 깨|말이 잘 통하고|말이 (생각보다 )?(반 박자 )?앞서|말솜씨가|금세 말을 트|표현이 분명|표현도 시원|뒤끝 없이 털어|곧장 말로 나오|크게 표현|화끈하게 표현/, /천천히 열어|마음에 담아 두기 쉬|속으로 먼저 정리|속마음은 잘 보여 주지 않|말수(가|는) 적|속(내|마음)를? (잘 )?(드러내지|내비치지) 않|과묵|표현이 서툴|말없이|입을 다물/],
    [/과감하|달려들|밀어붙이는 (편|사람|힘|성격)|일단 부딪쳐/, /신중한 편|변화를 미루|조심부터|선뜻 나서지 못/],   // '발 빠르게 움직여 보세요' 같은 처방은 성향이 아니라 뺌
    [/남 걱정에|양보가 앞서|내 마음을 뒤로|맞춰 주다 내 뜻|맞추다 내 뜻/, /지기 싫어|승부욕|경쟁이 붙어야|한마디 더 얹|자존심이 강|내 방식이 뚜렷|고집이 세질/],
    [/혼자 꾸리|혼자 한 분야|간섭만 없으면|1인 사업|혼자 일하|혼자 몰두할|혼자 (깊이 )?파고드는|혼자 깊어지는/, /동업하는 인연|팀 프로젝트|함께 여는|힘을 합치|여러 사람을 넉넉히 품|사람들 틈에서 (오히려 )?힘이|북적일수록|혼자 하는 일에서는 흥이/],   // 일하는 방식(2026-10-12 검수)
    [/알뜰|실속을? 챙기|차곡차곡 모으/, /통장을 통째로|잔액도 모르|한몫 잡고 싶|씀씀이가 (크|커)|덜컥 판에|한턱을 크게|나가는 길도 많|어디에 썼는지 안 보이/],
    [/경쟁 속에서 (오히려 )?힘이 나|겨루며 힘을|경쟁이 붙어도 밀리지/, /견주는 일이 많은 날|겨루고 나면 (기운이|진이)|경쟁이 이어지면 지치/],   // 경쟁에서 힘이 나는지·빠지는지(검수)
    [/한 가지를 오래 파고드는|깊은 집중력|한곳을 깊이 파|집중력으로 완성도|차분히 꾸려 가는/, /눈이 금방 그리로 옮겨|이것저것 벌이|관심이 자주 옮겨|마무리가 흐려지|책상에 붙어 같은 일을 되풀이하는 자리보다|바깥을 돌며/],   // 집중↔산만
    [/감정을 차분하게 다스리/, /마음이 크게 움직|감정이 섬세해서/],   // 감정의 결
    [/한곳에 머물기보다|움직일 때 기회/, /정해진 틀대로|정해진 일을 성실히/],   // 머묾↔움직임
    [/천천히 (만나|다가와|싹|스며)/, /뜨겁게 달아오르|먼저 다가가/],   // 인연의 속도
    [/수입이 안정|꾸준히 들어오|고르게 들어와/, /몰리는 달과 잠잠한 달|들쭉날쭉|바닥 보는 달/],   // 수입의 결(검수)
    [/기대는 사랑보다|나란히 서는 사랑/, /품어 주고 챙겨 주는 짝|받는 쪽에만/],   // 짝 사이(검수)
    [/끈기|끝까지 해내|붙들고 있다가|끝까지 버티/, /금방 식기도|쉽게 식|금방 시들|흥미가 식어|끝낸 것 없이|일이 멈추기 쉬/],   // 끈기(검수)
    [/마무리가 (술술|꼼꼼|반듯|깔끔)|깔끔한 마무리|끝까지 책임지는|마감이 든든|맺고 끊는 일이 잘/, /(뒷)?마무리에서 (빈틈|놓치)|마무리가 (약|늘어)|끝맺음이 늘어|뒷정리가 밀려|끝내지 못한|끝낸 것 없이|일이 멈추기 쉬|손이 덜 가는/],
    [/남이 짠 틀보다|스스로 정한 규칙|내 방식대로 일을 넓혀|정해진 자리 기운이 드러나지/, /틀을 곁에 둘수록|든든한 (사람과 )?틀|절차가 분명한 일터|관리 담당 자리|조직의 곳간|윗사람이 가장 먼저 찾는/]];   // 틀 안·밖(검수)   // 일의 마무리(검수: 시각 칸 '술술'↔직업운 '빈틈')   // 돈 다루는 결
  var SJ_OTHER=/곁에 두면 편안한 사람|맞는 짝은|짝은 |잘 맞는 사람은|동료와는|동료가|윗사람|상대가|상대는|배우자는|사람과는|사람이면|사람을 만나|사람에게 끌/,
    SJ_STRONG_CLAIM=/힘이 두 겹|혼자 힘으로 (서|설|끝까지)|스스로 서는 힘이 (강|세|센|있)|혼자 서는 힘도 세|혼자 당당히 서는|혼자서도 제 자리를 지키|넉넉히 스스로 서는/,
    SJ_WEAK_CLAIM=/힘을 채워 가며 크는|기대며 클수록|기댈 조직과 사람부터/,
    SJ_NEW_LOVE=/소개팅|새 연애|연애 초반|썸|설레는 만남|새 인연|새로운 인연|인연이 싹|만남의 자리|사람 만나는 자리|결혼 준비|여러 인연을 만나/,
    SJ_YOUNG_BAN=/손주|자녀 교육비|교육비|뒷바라지|퇴근한 짝|연금|은퇴|노후 자금|자녀 진학|결혼한 뒤에도/,
    SJ_RX={미루기:/묵혀|하룻밤|하루만 (미뤄|두)|하루 묵|한 박자 늦|하루(쯤)? 두고|다음 날 다시 보고|먼저 마무리|마무리한 뒤|하루 지나 정해|아침으로 미뤄/,기록:/적어 (두|보)|기록(해|을|으로)|메모|한 줄씩|한 장에 정리|세 줄로 정리|공책|숫자로 다시 정리/,자립:/혼자 힘으로|제 힘으로 서|스스로 서는|제 발로/,통장:/통장|따로 떼어|따로 묶어|저축부터|절반은|손대지 않는 곳|손이 닿지 않는 곳|지킬 몫을 먼저|저축을 한 칸/,샘:/나가기도 쉬|새기 쉬|나가는 곳도|새는 (곳|돈)/,몫:/몫(을|부터) (미리 )?(나눠|정해)|역할을 (미리 )?나눠|내 몫을 정해|내가 맡겠다고|어디를 맡을지|금액을 (해마다 )?미리 정해|비율을 종이에|규칙을 분명히 정해|줄 것과 지킬 것|내주는 선|구간을 선으로|차례를 미리|한 조각은 처음부터|끝나는 날과 빠지는/,숨:/숨을 (세 번|한 번)|열까지 세고|자리를 잠시 떠|어깨를 한 번 털/,말끝:/말끝|말이 날카롭|날 선|한 박자 늦춰|부드럽게 (건네|말)|한마디 하기 전에|옳은 말|부드러운 말|다정한 말|대안을 (곁들|붙)|대안 하나를|다듬어서|둘만 있을 때|순서 하나만 바꿔|표현을 부드럽게/,나돌봄:/나를 (돌보|위한|챙)|내 취미에|혼자만의 시간|아무 책임도 없는 날/,
      새로열기:/새 문을 열|창을 (일부러 )?열어|새로운 곳을 걸/,져주기:/져 주는|한 발 물러|공을 (조금 )?떼어|이겨야 할 판/,힘쓰기:/힘을 (쓸 곳|좋은 곳에|밖으로)|쓸 길을 열어/,깊이파기:/남다른 기술|깊이 파는|깊게 파 두/,작게:/작게라도|작게 시작|작게 먼저|작은 한 걸음|다지(며|고|어|는|기)|다져/,운동:/운동|땀이 날|땀 흘리/,편하게:/편한 (시간|옷차림)|격식을 (조금 )?내려놓|계획 없이 떠나|규칙을 어겼는지|틀에 너무 갇히지|반듯함에 여유/,걷기:/걷(고|기|는|어|다)|걸어|걸으|산책|동네 한 바퀴|몸을 (먼저 )?움직/,배우기:/새로 배우|배우는 일 하나|공부를 시작|배우고 시작하/,끝내기:/한 가지는? [^.]{0,12}끝내|끝낼 일 하나|마감일을 미리|오늘 바로 시작/,넘겨주기:/실수는 (웃으며 )?넘겨|여유와 칭찬/,곁에두기:/든든한 (사람과|자리)|곁에 둘수록|곁에 두면 (그 힘|타고난 힘)|든든한 (선배|자리)|좋은 사람과 든든한|곁에 두면/,쉬기:/빈칸|쉼과|쉬는 시간|쉬어 가|충전하는 시간|목록 없이|쉬는 날|빈 날|아무것도 안 하는 시간|쉬어 줘야|쉴 때는 푹|내려놓을 일|쉬는 법|쉼 한 칸|기대어 쉬는/,빌려:/빌려(주|달라|준)/,일정:/일정하게|끼니와 잠|끼니 시각/,확인받기:/숫자를 보여|짝꿍에게 넘겨|한 번 더 봐 줄|확인받아/,한도:/한도를 정해|한 달 한도|한 해 한도|정해진 만큼만|쓸 금액을 정해|금액을 정해 두고/,베풀기:/먼저 (도와|베풀|사 들고)|후배에게 나누|알려 주는 (것부터|작은 자리)|도와줄 일을|강의나 자료로|가르치는 자리/,배움:/배운 것을|바로 써 보세요/,윗사람:/윗사람과 (말|의견)이? ?(엇갈|부딪|갈리)/,서운:/서운한 (건|마음|일)|혼자 (오래 )?앓|말로 꺼내|털어놓|마음을 (한 줄씩 )?표현|속마음을 말이나 글로|꺼내 보세요|들려줘|내 목소리를 분명히|꺼내 보여 주|내 마음이 보여야|곁의 사람에게 보여 주|가까운 사람에게 이야기|말로 옮겨|이야기를 들려/,정하기:/내가 (먼저 )?정(해|하)|혼자 정해|내 손으로 (내리|정)|달력에 박아|직접 정|정할 일 하나/,마감:/마감/,고집:/고집이 세/,혼자:/혼자 다 (지|짊어|해내려)|혼자 끙끙|혼자 붙들/,도움:/도움을? (먼저 )?청|도움 받을 줄|도움은 청|어깨를 빌려|남에게 건네|나눠 맡|부탁해 보|넘겨 보|일을 나눠|맡겨 보|함께 맡을수록|위로 올려 보내/,골라쓰기:/골라 쓰면/,벌여:/벌여 놓은/,반반:/반반|고르게 짜인/},
    SJ_SENIOR_BAN=/이직|전업|승진|명함|입사|취업|신입|퇴근하고도|자녀 진학|뒷바라지|교육비|합격|자격증|시험 접수|수업 필기|필기|제안서|공부를 시작|저축을 한 칸|가게를 꾸리|거래처를 늘리|시험 (접수|공부|준비)|시험을 (보|준비)|볼 수 있는 시험|빨리 자라|계단을 오르|처음 몇 해는 더디|더 큰 자리를 맡을/,
    SJ_RXADD=(function(X,a){Object.keys(a).forEach(function(k){X[k]=X[k]?new RegExp(X[k].source+"|"+a[k]):new RegExp(a[k]);});return 1;})(SJ_RX,{
      빌려:"빌려 ?주|돈을 섞|대신 내는 돈|액수와 기한|비율을 글로",벌인일:"우선순위|벌여 놓은 일|일의 개수를 정해|끝맺음을 (꼼꼼히 )?챙겨|꼭 끝낼 일|할 일을 적어|기한을 정해 두고|마감일을 정해",
      한도:"한도|가계부|계산서|금액까지만|금액을 정하",미루기:"사흘|하루만 더|다음 날 다시|다음 달로 미뤄|묵혔다",
      말꺼내기:"말이나 글로|소리 내어 말|말할 자리를 일부러|짝에게 말해|알려야|한 문장씩|둘이 먼저 이야기|함께 이야기해",
      편하게:"발길 닿는|마음 가는 대로|일정표를 (아예 )?비우|틀 밖으로",혼자쉼:"조용한 곳에서|생각을 비워|혼자만의 시간|종이에 한 장|직함을? 내려놓|잠들기 전",
      작게:"작은 일 하나를",넘겨주기:"혼자 다 지지|혼자 끌어안지|나눠 맡",말끝:"귀띔|조용히 건네|다음 날 고쳐",져주기:"점수판|순위를 들여다보지|어제의 나",
      약속:"약속 하나를|작은 약속",붙들기:"붙들고 가세요|분명히 붙들고",젊어서:"젊어서 (모은|부어)",끼니:"끼니|한 끼|천천히 밥",
      결정연습:"작은 결정|고르는 연습|기준을 미리 정해|작은 일부터",남의눈:"남의 눈|체면|남의 평가|평판"}),
    SJ_DEM=/^(그|그러면|그래야|그렇게|이렇게|그 덕|그만큼|그러니|그래서|그럴 땐|그럴 때|그런|그때|그럴수록)\s|만으로도 충분|그때 일|그것만으로/;
  // 성향 쌍마다 이 사람이 어느 쪽인지 — 조립된 글에서 많이 나온 쪽, 같으면 프로필(일간·힘·무리)로 정한다. 한쪽만 나오면 거를 것 없음(null)
  function sjAxes(text,PF){var S=String(text).replace(/<[^>]+>/g," ").split(/(?<=[.!?])\s+/).filter(function(x){return !SJ_OTHER.test(x);}),
      hint=[PF.ds===6||PF.ds===7||PF.str==="strong"?0:1,PF.ds===2||PF.ds===3||PF.G.식상>=2?0:1,PF.str==="strong"?0:1,PF.G.비겁>=3?1:0,PF.str==="strong"?0:1,PF.G.재성>=3?1:0,PF.G.비겁>=2?0:1,0,1,0,0,PF.G.재성>=3?1:0,0,0,PF.str==="weak"?1:0,PF.G.관성?1:0];   /* 축 순서: 결단·말·과감·양보·혼자·돈·경쟁·집중·감정·머묾·수입·짝·끈기·마무리·틀 */
    /* 사주 근거가 있는 축(일간·힘의 세기·무리 개수로 정한 hint)은 명식으로 정한다 — 문장 다수결이면 원고를 고칠 때 사람의 성향 판정까지 바뀌었다(2026-10-19, Codex 감사).
       근거가 없는 축(집중·감정·머묾·인연 속도·짝 사이·끈기)만 조립된 문장 다수결을 쓴다 */
    var BYCHART={0:1,1:1,2:1,3:1,4:1,5:1,6:1,11:1,14:1,15:1};
    return SJ_TRAIT_PAIRS.map(function(pr,i){var a=0,b=0;S.forEach(function(x){if(pr[0].test(x))a++;if(pr[1].test(x))b++;});return !a||!b?null:BYCHART[i]?hint[i]:a>b?0:b>a?1:hint[i];});}
  function sjBadSent(t,PF){
    if(PF.str==="weak"&&SJ_STRONG_CLAIM.test(t))return true;
    if(PF.str==="strong"&&SJ_WEAK_CLAIM.test(t))return true;
    if(PF.str==="mid"&&(SJ_WEAK_CLAIM.test(t)||/힘이 넉넉해|힘이 두 겹|힘이 넉넉한 (사람|편)/.test(t)))return true;
    if(PF.age>=45&&SJ_NEW_LOVE.test(t))return true;
    if(PF.age<35&&SJ_YOUNG_BAN.test(t))return true;
    if(PF.age<50&&/손주|용돈 관리|자녀에게 너무 기대/.test(t))return true;
    if(PF.age<25&&/보증|동업/.test(t))return true;
    if(PF.age>=50&&/시기가 먼저 찾아와요|언젠가 내 이름을 건/.test(t))return true;
    if(PF.age>=60&&/나중에 크게 돌아와요|다음 10년에 그대로 쓰이|자격이나 배울 것|자격 하나가/.test(t))return true;
    if(PF.age>=55&&SJ_SENIOR_BAN.test(t))return true;
    if(/^맞는 짝은|^잘 맞는 짝은/.test(t))return true;   // 짝 모습은 '여덟 글자' 칸의 태어난 날 자리 한곳에서만
    /* 달마다 칸(PF.noKw)은 달마다 처방이 달라 한도에서 뺀다(그 달 처방이 잘려 첫 문장만 남던 것) — 성향 축 검사는 그대로 */
    {var K=PF.kw||(PF.kw={}),hit=Object.keys(SJ_RX).filter(function(k){return SJ_RX[k].test(t);}),ONE={서운:1,혼자:1,숨:1,말끝:1,윗사람:1,반반:1,나돌봄:1,도움:1,정하기:1,미루기:1,골라쓰기:1,쉬기:1,넘겨주기:1,빌려:1,몫:1,작게:1,한도:1,새로열기:1,져주기:1,힘쓰기:1,곁에두기:1,통장:1,배우기:1,걷기:1,일정:1,운동:1,편하게:1,기록:1,베풀기:1,끝내기:1,벌인일:1,말꺼내기:1,혼자쉼:1,약속:1,붙들기:1,젊어서:1,끼니:1,결정연습:1};
    if(!PF.noKw&&hit.some(function(k){return (K[k]||0)>=(ONE[k]?1:2);}))return true;}
    if(!PF.G.인성&&/배우는 일을 즐겨|공부로 익힌 것이 잘 통하|배움의 힘을 일찍/.test(t))return true;
    /* 신살 이름 줄('혼자 깊어지는 시간(화개) — …')은 사실을 적은 목록이라 성향 축으로 빼지 않는다 — 빠지면 '눈에 띄는 기운 3가지'에 2개만 남았다(2026-10-19) */
    if(!/\([가-힣]{2,5}\) —/.test(t)&&(PF.ax||[]).some(function(k,i){return k!=null&&!SJ_OTHER.test(t)&&SJ_TRAIT_PAIRS[i][1-k].test(t);}))return true;
    /* 주제 사용량은 살아남은 문장만 센다(2026-10-17: 성향 검사로 빠질 문장이 한도를 먼저 써서 뒤 문장이 대신 빠지던 것). sjFit 이 뒤에서 또 빼면 sjKwUndo 로 되돌린다 */
    hit.forEach(function(k){K[k]=(K[k]||0)+1;});PF._hit=hit;return false;}
  function sjKwUndo(PF,hit){(hit||[]).forEach(function(k){if(PF.kw&&PF.kw[k])PF.kw[k]--;});}
  function sjFit(h,PF){if(!h||!PF)return h;if(PF.age>=55)h=sjOldW(String(h));if(PF.age>=45)h=String(h).replace(/예술·연애·대인 관계/g,"예술·대인 관계");
    var out=String(h).split(/(<br\s*\/?>|<\/?p[^>]*>|<\/?div[^>]*>|<h3[^>]*>[\s\S]*?<\/h3>|<span[^>]*>[\s\S]*?<\/span>|<img[^>]*>)/).map(function(seg){if(/^<(br|\/?p|\/?div|h3|span|img)\b/.test(seg))return seg;/* 제목·문단·회색 주석은 문장 나누기 전에 떼어 둔다(칸 첫 문장을 뺄 때 제목 글자까지 지워졌음) */var drop=false;
      var adv=0,parts=seg.split(/(?<=[.!?])\s+/),txt=parts.map(function(x){return x.replace(/<[^>]+>/g,"").replace(/^[^—]{0,14}—\s*/,"").trim();}),
        isA=txt.map(function(t){return /(보세요|두세요|하세요|주세요|마세요|챙기세요|지키세요|드세요|내세요|정하세요|놓으세요|남기세요)[.!]?$/.test(t);}),
        lab=/^\s*(<[^>]+>)*<b>(<[^>]+>|[^<]){1,80}?<\/b>/.test(parts[0]||""),segDrop=false;   /* 이름표 안에 링크(<a>)가 있어도 이름표로 본다 */   /* 이름표(<b>…</b>)로 시작하는 줄의 첫 문장이 빠지면 줄을 통째로 뺀다 — 이름표 없이 뒷문장만 남던 것(검수) */
      var dr=[],hs=[];
      parts.forEach(function(x,i){var t=txt[i];if(segDrop||drop&&SJ_DEM.test(t)){dr[i]=1;return;}PF._hit=null;drop=t.length>6&&sjBadSent(t,PF);hs[i]=drop?null:PF._hit;if(!drop&&PF.advLim&&!(i===0&&lab)&&isA[i]){if(adv>=1&&(i===parts.length-1||isA[i+1])){drop=true;sjKwUndo(PF,hs[i]);}adv++;}   /* 처방 뒤에 그 결과 문장이 이어지면 빼지 않는다(결과 문장만 홀로 남던 것) */
        if(drop&&i===0&&lab)segDrop=true;dr[i]=drop?1:0;});
      if(segDrop)hs.forEach(function(h,i){if(i>0)sjKwUndo(PF,h);});
      if(!PF.noKw&&parts.length===2&&dr[0]+dr[1]===1){sjKwUndo(PF,hs[dr[0]?1:0]);dr=[1,1];}   /* 두 문장짜리 줄(진단+처방)에서 하나만 빠지면 남은 쪽이 받을 말 없이 끊겨 둘 다 뺀다(검수). 달마다 칸은 제외 */
      return parts.map(function(x,i){return dr[i]?(x.match(/<[^>]+>/g)||[]).join(""):x;}).filter(function(x){return x!=="";}).join(" ");}).join("");
    if(PF.age<25)out=out.replace(/살림/g,"생활");
    if(PF.age<35)out=out.replace(/자식과 아랫사람|자녀와 아랫사람/g,"후배와 아랫사람").replace(/노후(를|가|는)?/g,function(m,j){return "훗날"+(j?{를:"을",가:"이",는:"은"}[j]:"");}).replace(/늘그막에도/g,"나이 들어서도").replace(/늘그막에?는?/g,"나이 들수록");
    return out.replace(/<b>\s*<\/b>/g,"").replace(/(<br\s*\/?>\s*){3,}/g,"<br><br>").replace(/<p>\s*(<br\s*\/?>\s*)*<\/p>/g,"").replace(/(<p>)\s*(<br\s*\/?>\s*)+/g,"$1").replace(/(<br\s*\/?>\s*)+(<\/p>)/g,"$2");}
  function sjOldW(out){[[/제안서를 내 보세요/g,"생각을 말로 꺼내 보세요"],[/저축을 한 칸 늘려 보세요/g,"여윳돈을 조금 더 떼어 두세요"],[/월급날/g,"수입이 들어오는 날"],[/월급이 오르면/g,"수입이 늘면"],[/월급/g,"수입"],[/부모님께/g,"집안 어른께"],[/부모나 윗사람/g,"윗사람"],[/시험·계약·자격 쪽/g,"계약·문서 쪽"],[/합격이나 계약 소식/g,"계약이나 좋은 소식"],[/공부를 시작해 보세요/g,"관심 가는 것 하나를 배워 보세요"],[/부모님/g,"집안 어른"],[/연애 초반/g,"관계 초반"]].forEach(function(r){out=out.replace(r[0],r[1]);});return out;}
  function nmSwap(root,n){if(!root||!n||typeof document==="undefined")return;var JO={"는":"는/은","가":"가/이","를":"를/을","와":"와/과"};
    [].forEach.call(root.querySelectorAll(".sj-sec,.tf-me"),function(sec){
      if(sec.classList.contains("sj-synth")||sec.classList.contains("nm-done"))return;
      var w=document.createTreeWalker(sec,NodeFilter.SHOW_TEXT,null,false),tn;
      while((tn=w.nextNode())){
        if(tn.parentElement&&tn.parentElement.closest(".gh-note,.note"))continue;
        var s=tn.nodeValue,m=/자네(는|가|를|와|에게는|에게|의|도|만|한테|께)?(?![가-힣])/.exec(s);
        if(m){tn.nodeValue=s.slice(0,m.index)+n+(m[1]?(JO[m[1]]?josa(n,JO[m[1]]):m[1]):"")+s.slice(m.index+m[0].length);sec.classList.add("nm-done");return;}}});
    // 2026-10-11 해요체로 바꾸며 '자네'가 사라져 위 치환은 거의 안 걸린다 → 칸 제목에 이름을 붙인다('민지 님의 재물운'). 문장 속엔 끼우지 않는다(조사가 틀리기 쉬움)
    [].forEach.call(root.querySelectorAll(".sj-sec > h3"),function(h){if(h.getAttribute("data-nm"))return;var t=h.firstChild;if(!t||t.nodeType!==3)return;var v=t.nodeValue;
      if(/^(재물운|직업운|애정운|건강운|타고난 성격|타고난 그릇 모양|눈에 띄는 기운|다섯 기운의 균형|달마다 흐름|해마다 흐름|10년마다 바뀌는 흐름)/.test(v))t.nodeValue=n+"의 "+v;
      else if(/^내 /.test(v))t.nodeValue=n+"의 "+v.slice(2);
      else if(/^나와 /.test(v))t.nodeValue=n+josa(n,"와/과")+" "+v.slice(3);
      else if(/^나를 /.test(v))t.nodeValue=n+josa(n,"를/을")+" "+v.slice(3);
      else if(/^나에게 /.test(v))t.nodeValue=n+"에게 "+v.slice(4);
      else return;h.setAttribute("data-nm","1");});}
  /* 사주 종합 — 원고 D(content_saju_easy.js → sj/easy.json)에서 이 사람의 일간·힘의 세기·짜임(월지 십성)·눈에 띄는 별·비어 있는 기운·지금의 큰 흐름과 올해로 쉬운 문장을 골라 잇는다.
     f = {ds,strong,yong:용신 오행 이름,wolTg,sin:[신살 이름],miss:[비어 있는 십성 무리],duTg,seTg,duOk,seOk,nm:"민지 님"|""}. 문단(HTML) 배열을 돌려준다. 순수 함수 — verify 가 무작위 명식으로 검사한다 */
  var DU_NM={"비견":"자립과 동료","겁재":"사람과 어울림","식신":"표현과 결실","상관":"변화와 도전","편재":"큰돈과 기회","정재":"안정과 축적","편관":"큰 과제와 시험","정관":"명예와 자리","편인":"공부와 전환","정인":"귀인과 문서"};   // 10년 흐름 이름 — 종합·한눈에·10년 칸이 같은 이름을 쓴다
  var SJ_MISS_LAB={재성:"돈",관성:"일과 책임",인성:"배움과 도움",식상:"재주와 표현",비겁:"동료와 자립"};
  function sjEasy(f,D){
    var N=f.nm?f.nm+josa(f.nm,"는/은"):"",sk=f.strong?"strong":"weak",du=D.du[f.duTg],se=D.se[f.seTg],fk=f.duOk&&f.seOk?"both":f.duOk?"du":f.seOk?"se":"none",Yo=SJ_YONG[f.yong],
      sn=(f.sin||[]).filter(function(k){return D.sin[k];}).slice(0,1),ms=(f.miss||[]).filter(function(k){return D.miss[k];}).slice(0,3),p=[];
    p.push('<b>쉽게 말하면</b> — '+(N?N+' ':'')+D.il[f.ds]+josa(D.il[f.ds],"예요/이에요")+'. '+(f.mid?'나를 돕는 힘과 덜어 내는 힘이 반반이라, 힘이 한쪽으로 쏠리지 않는 사주예요.':D.str[sk])+' '+(!f.strong&&!f.mid&&D.gyW&&D.gyW[f.wolTg]||D.gy[f.wolTg]));
    // 2026-10-11 '왜 이렇게 보냐면' — 이 사람의 실제 값(태어난 계절·가장 많은 기운·비어 있는 기운·힘의 세기)을 한 흐름으로 엮는다(같은 조각을 받는 사람이 겹치지 않게)
    if(f.G&&f.cnt){var GK=["관성","재성","식상","인성","비겁"],top=GK.reduce(function(a,b){return (f.G[b]||0)>(f.G[a]||0)?b:a;}),ELW=["나무","불","흙","쇠","물"],
      ss=["겨울","겨울","봄","봄","봄","여름","여름","여름","가을","가을","가을","겨울"][f.mb],emp=f.cnt.map(function(n,i){return n?null:ELW[i];}).filter(Boolean),
      WHY={비겁:["내 힘으로 밀고 나가는 힘이 세서, 스스로 정하고 이끄는 자리에서 빛나요.","곁에 나와 닮은 사람이 많아, 함께할 때 힘이 붙어요."],
        식상:["넉넉한 힘을 말과 재주로 풀어낼 때 가장 잘 풀려요.","재주가 많은 대신 힘이 쉽게 빠지니, 쉬어 가며 하나씩 꺼내면 좋아요."],
        재성:["힘이 넉넉해 돈을 크게 굴려도 잘 버텨요.","돈이 많이 오가는 만큼 지치기 쉬우니, 지킬 만큼만 쥐면 좋아요."],
        관성:["책임이 큰 자리에서 오히려 실력이 드러나요.","책임이 자주 몰려오니 혼자 다 지지 말고 나눠 맡을 때 잘 풀려요."],
        인성:["생각과 배움이 깊어, 배운 것을 밖으로 꺼내 쓸 때 빛나요.","도와주는 사람과 배움이 곁에 많아, 기대며 클수록 좋아요."]};
      var WHYM={비겁:"내 힘과 곁의 사람이 함께 받쳐 주니, 스스로 정하되 함께 갈 때 빛나요.",식상:"재주와 표현을 꺼내 쓸 수 있어, 만든 것을 보여 줄 때 잘 풀려요.",
        재성:"돈을 다루는 감각이 있어, 차근차근 넓혀 갈 때 잘 풀려요.",관성:"책임을 맡을 힘이 있어, 맡은 일을 반듯하게 해낼 때 인정받아요.",인성:"배움과 도움이 곁에 있어, 배운 것을 꺼내 쓸 때 빛나요."};   // 고르게 짜인 사람에게 '힘이 넉넉해'가 붙었음(검수)
      var tops=GK.filter(function(k){return (f.G[k]||0)===(f.G[top]||0);});
      p.push('<b>왜 이렇게 보냐면</b> — '+ss+'에 태어났고, '+(tops.length>=4?'여러 기운이 비슷한 칸 수로 고르게 들어 있어요.':tops.length>1?tops.map(function(k){return SJ_MISS_LAB[k];}).join('·')+'의 기운이 나란히 가장 많아요.':'사주 글자 가운데 '+SJ_MISS_LAB[top]+'의 기운이 가장 많아요.')+(emp.length?' 반대로 '+emp.join("·")+' 기운은 비어 있어요.':'')+' '+(tops.length>1?'이 기운들을 함께 쓸 때 가장 잘 풀려요.':f.mid?WHYM[top]:WHY[top][f.strong?0:1]));}
    p.push('<b>대표 강점</b> — '+D.str3[f.ds]+josa(D.str3[f.ds],"예요/이에요")+'.');
    p.push('<b>이렇게 하면 술술 풀려요</b> — '+D.good[f.wolTg]);   // D.strat 은 '쉽게 말하면'·'정리하면'과 같은 말이라 뺌(2026-10-11 중복)
    // 2026-10-12 '네 가지 한눈에'(일·돈·사람·몸)는 바로 아래 네 운 칸과 같은 말을 두 번 해 칸끼리 엇갈렸다 → 뺌
    p.push('<b>이것만 챙기면 더 좋아져요</b> — '+D.care[f.wolTg]);
    p.push('<b>오늘부터 해 볼 작은 습관</b> — '+D.habit[f.ds]);
    sn.forEach(function(k){p.push('<b>'+sjSinLink(k,D.sin[k][0])+'</b> — '+D.sin[k][1]);});
    ms.forEach(function(k){p.push('<b>채우면 좋은 자리 · '+SJ_MISS_LAB[k]+'</b> — '+D.miss[k]);});
    p.push('<b>지금 시기</b> — '+(f.duStatus?f.duStatus+' ': '10년마다 바뀌는 큰 흐름(대운)은 <b>'+(DU_NM[f.duTg]||du[0])+'</b>의 시기'+(f.duSpan?' ('+f.duSpan+')':'')+', ')+'올해는 <b>'+se[0]+'</b>'+josa(se[0],"예요/이에요")+'. '+(f.duStatus?'':D.fit[fk].replace(/^게다가 /,"")));   // 그해·10년의 결 풀이는 '해마다 흐름'·'10년' 칸 한곳에서(같은 해를 두 번 다른 말로 풀어 엇갈렸음)
    p.push('<b>정리하면</b> — '+(N?N+' ':'')+(f.mid?'고르게 짜인 힘을 어디에 쓸지만 정하면 어디서든 든든한 사람이에요.':D.close[sk]));
    return p;}
  // 점수·등급·한 줄 결론·첫 문장으로 만드는 저장 카드. 생년월일·이름은 이미지에 넣지 않는다(카드는 SNS에 그대로 올라간다)
  function saveScore(el,file,tool,ident,score,grade,headline,body,pose,badge){
    bindSave(el,{file:file,tool:tool,ident:ident,score:score,grade:grade,headline:headline,body:String(body||"").replace(/<[^>]*>/g,"").split(".")[0]+".",pose:pose,badge:badge||""});}
  // 용신 기운 물건(쿠팡 파트너스, 2026-10-10) — 사주(명식 표 아래)·오늘의 운세·띠 운세 '오늘의 행운' 뒤. 맨 위 대가 문구는 페이지에 이미 있다
  // 2026-10-24 검색 링크 → 상품 하나 링크(파트너스 상품 링크)+그 상품 썸네일. [이름, 단축 코드, 썸네일]. 품절되면 그 칸만 다시 만든다
  var EL_GOODS={목:[["공기정화식물","h6een2KxTE","https://thumbnail10.coupangcdn.com/thumbnails/remote/212x212ex/image/vendor_inventory/8fa9/a1e8c82e11fddea2c099e9acd1ccdd5e3fd76463030aa71d18c53c98465c.jpg"],["초록색 지갑","h6eimzSGKy","https://t1a.coupangcdn.com/thumbnails/remote/212x212ex/image/rs_quotation_api/3xrwg9to/d4e193cb53724660b23be98baf287839.jpg"],["원목 책상 정리함","h6elCoJG3N","https://thumbnail10.coupangcdn.com/thumbnails/remote/212x212ex/image/vendor_inventory/7e44/fee0ac75c4e9423eed82c00746d91306e182f6568196ee833627424f1292.jpg"]],
    화:[["빨간 장지갑","h6eakJMQ4i","https://thumbnail11.coupangcdn.com/thumbnails/remote/212x212ex/image/vendor_inventory/image_audit/prod/b179286e-08a3-4751-be49-7657bc23fff9_fixing_v2.png"],["향초 캔들","h6eo3ESKY0","https://thumbnail14.coupangcdn.com/thumbnails/remote/212x212ex/image/vendor_inventory/53cf/4d035b06b4cd022784150521cad0d881d6291d9faaec060e29a5c15d5aca.jpg"],["레드 머그컵","h6esb1NlMO","https://t3c.coupangcdn.com/thumbnails/remote/212x212ex/image/retail/images/12112926-5d43-4216-8586-ff20ec33af8a15875970909508930445.png"]],
    토:[["노란색 지갑","h6ewoQjTMa","https://thumbnail11.coupangcdn.com/thumbnails/remote/212x212ex/image/vendor_inventory/7f0d/01f655bd461efc3c2ddb62d101c9b5f9c4b4d49ecd6c2fc63e49797f070b.jpg"],["황토 베개","h6ezxlm03U","https://thumbnail1.coupangcdn.com/thumbnails/remote/212x212ex/image/vendor_inventory/59e5/184cc0172cc28f8c863c578a0b332eb3d3f3b7cca7b15ef4cf8c51af0f72.jpg"],["도자기 그릇","h6eCOHs0FU","https://t4a.coupangcdn.com/thumbnails/remote/212x212ex/image/vendor_inventory/1af7/270035c5b09ac8a6fb17e0bf00f06acabe90a6de68c1a7c54d6330865cb2.jpg"]],
    금:[["실버 925 팔찌","h6eFWCpx0e","https://thumbnail3.coupangcdn.com/thumbnails/remote/212x212ex/image/vendor_inventory/f17b/825c5fac363207c8c73e2559e979eec89626ea8820647b95264a04667c4f.png"],["흰색 지갑","h6eJSJmHwy","https://thumbnail14.coupangcdn.com/thumbnails/remote/212x212ex/image/retail/images/2024/10/31/17/6/23e1929d-af82-4df5-91b4-b6f4997df999.jpg"],["스테인리스 텀블러","h6eNsujqQC","https://thumbnail5.coupangcdn.com/thumbnails/remote/212x212ex/image/vendor_inventory/b03b/57f34125786572178c6285165393bc7eec35c4ebe65ead4e6e347938f100.jpg"]],
    수:[["검정 장지갑","h6eQGsqYay","https://t3c.coupangcdn.com/thumbnails/remote/212x212ex/image/vendor_inventory/7d2e/ee7dd23695b20bf6b0bc7e4ebcac63330fa8cdc0fcb90e1c40d2f1305a1e.png"],["가습기","h6e5IzYRbw","https://thumbnail3.coupangcdn.com/thumbnails/remote/212x212ex/image/retail/images/323618008542155-4fc1aca1-01d2-410e-a476-9abb9c4030b6.jpg"],["미니 어항","h6e9p9c6qy","https://thumbnail9.coupangcdn.com/thumbnails/remote/212x212ex/image/vendor_inventory/4986/dd0dab9ff04021b51f640dbd47dd3c625f1026296e0022de9fed976bd2cc.jpg"]]};
  function goodsRow(e,lab){var r=cpRow(EL_GOODS[e],(lab||'나를 받쳐 주는 '+e+' 기운 물건')+' — 쿠팡에서 바로 보기');   // 아래 링크 = 오행 쪽(ohaeng-*.html, 2026-10-24)
    var g=EL_GOODS[e],A=function(x){return '<a href="https://link.coupang.com/a/'+x[1]+'" target="_blank" rel="sponsored nofollow noopener" referrerpolicy="unsafe-url" style="font-weight:700;color:inherit;text-decoration:underline;text-decoration-color:rgba(240,140,60,.85);text-decoration-thickness:2px;text-underline-offset:3px" onclick="try{navigator.sendBeacon(&quot;/api/hit&quot;,JSON.stringify({e:&quot;goods_inline&quot;}))}catch(x){}">'+x[0]+'</a>';};
    // 풀이 문장 안 물건 이름 링크(2026-11-05 사용자: 자연스럽게 클릭) — 카드만 있을 땐 광고로 보고 지나친다
    var lead=r&&'<p class="gl" style="font-size:14px;line-height:1.7;margin:12px 0 2px">'+e+' 기운은 '+A(g[0])+', '+A(g[1])+'처럼 매일 손 닿는 물건으로 채우는 게 가장 쉬워요.</p>';
    return r&&lead+r+'<p style="font-size:12.5px;margin:2px 0 10px"><a href="ohaeng-'+{목:"mok",화:"hwa",토:"to",금:"geum",수:"su"}[e]+'.html">'+e+' 기운 채우는 색·숫자·습관 자세히 보기 →</a></p>';}
  // 썸네일(g[2])이 있으면 사진 카드 3칸, 없으면(검색 링크) 글자 칩. 사진 카드 CSS 는 build_site.js GOODS_CSS 와 같게 둔다
  function cpRow(items,title){return "";   // 2026-11-29 쿠팡 끔(build_site.js NO_CP). 되살릴 땐 이 return 을 지운다
    if(!document.querySelector(".cpx"))return "";   // 맨 위 대가 문구(.cpx)가 없는 쪽(일진 60쪽 등)엔 싣지 않는다 — 쿠팡 표시 가이드
    var card=items[0][2];
    return '<div class="sj-goods"><style>.sj-goods{margin:10px 0 2px}.sj-goods b{display:block;font-size:13px;margin-bottom:6px}.sj-goods a{display:inline-block;margin:0 6px 6px 0;padding:7px 12px;border-radius:999px;border:1px solid rgba(240,140,60,.5);background:rgba(240,140,60,.12);font-size:13px;font-weight:700;text-decoration:none;color:inherit}.sj-goods small{display:block;font-size:11px;opacity:.65}.sj-goods .gd{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:396px;margin:0 0 6px}.sj-goods a.gc{display:flex;flex-direction:column;margin:0;padding:6px;border-radius:12px;font-size:12.5px;line-height:1.35;text-align:center}.sj-goods a.gc img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:8px;background:#fff;margin-bottom:5px}.sj-goods a.gc i{font-style:normal;font-size:11px;font-weight:600;opacity:.7;margin-top:2px}</style><b>'+title+'</b>'+(card?'<div class="gd">':'')+
    items.map(function(g){return '<a'+(card?' class="gc"':'')+' href="https://link.coupang.com/a/'+g[1]+'" target="_blank" rel="sponsored nofollow noopener" referrerpolicy="unsafe-url" onclick="try{navigator.sendBeacon(&quot;/api/hit&quot;,JSON.stringify({e:&quot;goods_click&quot;}))}catch(x){}">'+(card?'<img src="'+g[2]+'" alt="'+g[0]+'" width="212" height="212" loading="lazy" decoding="async">'+g[0]+'<i>쿠팡에서 보기 →</i>':g[0]+' →')+'</a>';}).join("")+(card?'</div>':'')+'<small>쿠팡 파트너스 링크라 구매 시 동네보살이 수수료를 받아요.</small></div>';}
  // 공유 글을 내보내는 공통 끝: 기기 공유창 → 클립보드 → 옛 복사 순. url 키를 함께 주면 대상 앱이 링크만 집어가고 text 를 버리므로 본문에 url 을 녹여 통째로 넘긴다
  function shareOut(b,title,full,idle){
    function done(){b.textContent="복사됨! 카톡에 붙여넣으세요";setTimeout(function(){b.textContent=idle;},2200);}
    function legacy(){ // clipboard API가 거부돼도 동작하는 최후 폴백
      var ta=document.createElement("textarea");ta.value=full;ta.style.position="fixed";ta.style.opacity="0";
      document.body.appendChild(ta);ta.select();
      try{document.execCommand("copy");done();}catch(e){b.textContent="복사 실패 — 길게 눌러 직접 복사하세요";}
      document.body.removeChild(ta);}
    if(navigator.share){navigator.share({title:title,text:full}).catch(function(){});}
    else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(full).then(done,legacy);}
    else legacy();}
  // 공유·초대 링크 = 쿼리·해시를 걷어낸 이 페이지 주소 + ?from=share(공유로 들어온 방문을 세는 표시) + 결과를 실은 쿼리 q.
  // 생년월일은 q 에 넣지 않는다(이름궁합처럼 이름만 받는 도구의 이름·띠 번호 정도). sel·ev 를 주면 다른 버튼(초대)에도 쓴다
  function bindShare(el,title,text,q,sel,ev){var b=el.querySelector(sel||".share-btn");if(!b)return;var idle=b.textContent;
    b.addEventListener("click",function(){
      track(ev||"share_click",{tool:location.pathname});
      var url=location.href.split("#")[0].split("?")[0]+"?from=share"+(q?"&"+q:""),sv=sel?null:el.querySelector(".save-btn");
      if(!(sv&&sv._draw&&navigator.canShare)){shareOut(b,title,text+" "+url,idle);return;}
      b.textContent="만드는 중...";sv._draw(function(c){try{c.toBlob(function(blob){var f=null;try{f=new File([blob],"dongnebosal.png",{type:"image/png"});}catch(e){}
        if(f&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:text+" "+url}).catch(function(){}).then(function(){b.textContent=idle;});}else{b.textContent=idle;shareOut(b,title,text+" "+url,idle);}},"image/png");}catch(e){b.textContent=idle;shareOut(b,title,text+" "+url,idle);}});});}
  // 친구도 보게 하기 — 내 결과 없이 이 도구 링크만. 버튼이 어디에 그려지든 한 번에 받는다
  if(typeof document!=="undefined")document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest(".inv-btn");if(!b)return;
    var page=((document.querySelector("h1")||{}).textContent||"동네보살").trim();track("invite_make",{tool:location.pathname});
    shareOut(b,page,page+" — 가입 없이 무료로 바로 나와요. 너는 어떻게 나올지 봐 봐! "+location.href.split("#")[0].split("?")[0]+"?from=invite",b.textContent);});
  /* 내 일주 카드 — 양력 생일(또는 사주 결과의 일주)로 60갑자 가운데 내 일주를 찾아 '나는 ○○일주 — 별명' 한 칸을 그린다.
     별명·첫 문장은 일주 60편 원고(content_ilju60.js)에서 빌드가 만든 sj/ilju.json 에서 받는다. 저장 카드(이미지)와 공유(그 일주 페이지로 가는 링크)가 달린다.
     생일·이름은 카드 이미지에도 공유 링크에도 넣지 않는다. 일주 번호 k: k%10 이 일간, k%12 가 일지(일주 페이지 순서와 같다) */
  function ilKey(ds,db){for(var k=ds;k<60;k+=10)if(k%12===db)return k;return -1;}
  var IL_DATA=null;
  // 필수 원고는 진행 중인 요청까지 공유한다. HTTP·네트워크·JSON 오류는 한 번만 재시도한 뒤 기본 풀이를 쓴다.
  var SJ_JSON={};
  function sjJson(url){
    if(url in SJ_JSON)return SJ_JSON[url];
    function load(retry){
      if(typeof fetch!=="function")return Promise.resolve(null);
      return fetch(url).then(function(r){return r.ok?r.json():null;}).then(function(j){
        return j|| (retry?null:load(1));
      }).catch(function(){return retry?null:load(1);});}
    return SJ_JSON[url]=load(0);}
  function iljuCardKey(host,k,sea){
    if(!host||k<0||typeof fetch!=="function")return;
    function paint(J){var o=J[k];if(!o||host.querySelector(".ilc"))return;
      var box=document.createElement("div");box.className="ilc";
      // 일주 그림(o.i)이 있는 일주는 카드 맨 위에 그 그림을 싣고, 저장 이미지에도 일간 그림 대신 쓴다
      box.innerHTML=(o.i?'<img class="ilc-img" src="'+escH(o.i)+'" width="'+(+o.iw||0)+'" height="'+(+o.ih||0)+'" alt="'+escH(o.ko)+'일주 그림" decoding="async">':'')+
        '<div class="ilc-k">나의 일주</div><div class="ilc-n">'+escH(o.ko)+'일주 <small>'+escH(o.han)+'</small></div><div class="ilc-t">'+escH(sea?String(o.t).replace(/(한겨울|늦겨울|초겨울|겨울|한여름|늦여름|초여름|여름|이른 봄|늦봄|봄날|봄|초가을|늦가을|가을)(의|날)?\s+/g,""):o.t)+'</div><p class="ilc-d">'+escH(sea?String(o.d).replace(/(한겨울|늦겨울|초겨울|겨울|한여름|늦여름|초여름|여름|이른 봄|늦봄|봄날|봄|초가을|늦가을|가을)(의|날)?\s+/g,""):o.d)+'</p>'+
        '<div class="ilc-b"><button type="button" class="save-btn">이미지로 저장</button><button type="button" class="ilc-share">친구에게 알려주기</button></div>'+
        '<a class="ilc-a" href="ilju-'+o.en+'.html">'+escH(o.ko)+'일주 자세히 보기 →</a>';
      host.appendChild(box);
      bindSave(box,{draw:function(finish){var im=new Image();
        function go(x){var c={tool:"나의 일주",ident:"태어난 날의 두 글자가 그리는 나",big:o.ko+"일주",grade:o.han,headline:o.t,body:o.d};
          if(o.i)c.photo=x;else c.bosalImg=x;finish(fortuneCard(c));}
        im.onload=function(){go(im);};im.onerror=function(){go(null);};im.src=o.i||"img/char/ilgan-"+o.g+".webp";}});
      box.querySelector(".ilc-share").addEventListener("click",function(){var b=this;track("share_click",{tool:location.pathname});
        shareOut(b,o.ko+"일주","나는 "+o.ko+"일주("+o.han+") — "+o.t+". 내 일주는 뭘까? 동네보살에서 확인: "+location.origin+"/ilju-"+o.en+".html?from=share","친구에게 알려주기");});}
    if(IL_DATA)return paint(IL_DATA);
    sjJson("sj/ilju.json").then(function(j){if(j){IL_DATA=j;paint(j);}else host.innerHTML='<p class="note">일주 설명을 불러오지 못했어요. 위의 기본 풀이를 참고해 주세요.</p>';});}
  function iljuCard(host,y,m,d){var p=sjPillars(y,m,d,null,0,false);iljuCardKey(host,ilKey(p.d.s,p.d.b));}

  // ---------- TOOLS ----------
  
var TOOLS=[];
window.mountTool=function(id,elId){var t=TOOLS.filter(function(x){return x.id===id;})[0];if(!t)return;var el=document.getElementById(elId);t.render(el);if(location.hash==="#go"&&(id==="todayfortune"||id==="saju")){try{var hh=JSON.parse(sessionStorage.getItem("dnbs_hb")||"null"),bi=el.querySelector("#d");sessionStorage.removeItem("dnbs_hb");if(hh&&hh.v&&Date.now()-hh.t<6e5&&bi){bi.value=id==="todayfortune"?hh.v.replace(/-/g,"."):hh.v;bi.dispatchEvent(new Event("change",{bubbles:true}));var gi=el.querySelector("#g");if(hh.g&&gi){gi.value=hh.g;gi.dispatchEvent(new Event("change",{bubbles:true}));setTimeout(function(){history.replaceState(null,"",location.pathname+location.search);},600);}}}catch(e){}}if(location.hash==="#go"){var g=el.querySelector("#go"),ni=el.querySelector("#d");if(g&&!(ni&&ni.inputMode==="numeric"&&!ni.value))setTimeout(function(){g.click();},250);}var lv=function(){[].forEach.call(el.querySelectorAll("h3:not([aria-level])"),function(h){h.setAttribute("aria-level","2");});};lv();if(window.MutationObserver)new MutationObserver(lv).observe(el,{childList:true,subtree:true});var Q="input,select,textarea";[].forEach.call(el.querySelectorAll("label:not([for])"),function(l){if(l.querySelector(Q))return;var c=null;for(var n=l.nextElementSibling;n&&!c&&n.tagName!=="LABEL";n=n.nextElementSibling)c=n.matches(Q)?n:n.querySelector(Q);if(c&&c.id)l.htmlFor=c.id;});};