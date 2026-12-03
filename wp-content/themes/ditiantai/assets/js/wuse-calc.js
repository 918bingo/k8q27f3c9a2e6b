/**
 * WuseCalc — 地天泰「五色人」日柱計算模組
 *
 * 給中文頁與日後的英文頁共用。本檔只做計算與結構化結果，不寫死某一頁的 DOM。
 * 依賴 6tail lunar-javascript（MIT，與基準方案的 lunar-python 同一套算法）。
 *
 * 瀏覽器：先引入 assets/lunar.js，再引入本檔，讀全域 WuseCalc。
 * Node：const WuseCalc = require('./wuse-calc.js');
 *
 * —— 主要 API ——
 *
 * WuseCalc.compute(input) -> result
 *   input:
 *     year, month, day          公曆年月日；若 calendar 為 'lunar' 則為農曆
 *     calendar                  'solar'（默認）或 'lunar'
 *     leap                      農曆閏月時為 true
 *     hour, minute, second      當地鐘表時間（0–23 時），秒默認 0
 *     city                      城市名（繁中）或城市對象；未提供則不做真太陽時
 *     lon                       覆蓋經度（東正西負）
 *     tz                        IANA 時區名、'LMT'（地方平時），或 'UTC+08:00'
 *     fold                      夏令時回撥的重複時刻：0=第一次，1=第二次
 *     useTrueSolarTime          選了城市後默認 true；無城市則 false
 *     timeBasis                 新疆城市：'beijing'（默認，按北京時間）或 'xinjiang'
 *     iconBase                  圖示路徑前綴，默認 'assets/'
 *
 *   result.ok 為 true 時主要欄位：
 *     solarInput                所用公曆日期 {y,m,d}
 *     clock / utc / beijing / tst / stdClock   各為 {y,m,d,h,min,sec, text}
 *     dayPillar                 默認派（23:00 換日）的日柱與五色
 *     altDayPillar              晚子時時，另一派（0:00 換日）的日柱；否則為 null
 *     inLateZi                  真太陽時（或鐘表時）落在 23:00–24:00
 *     usedTrueSolarTime
 *     lon, lonCorrMin, eotMin, utcOffsetHours, dstHours
 *     ambiguousClock, nonexistentClock
 *     yearRange                 'ok' | 'before1900' | 'after2099'
 *     isSouthern, isXinjiang, usedLmt
 *     notes[]                   {code, zh, en} 提示，可直接顯示
 *     line.zh / line.en         結果卡固定句式
 *
 * WuseCalc.lunarToSolar(y, m, d, leap)
 * WuseCalc.solarToLunar(y, m, d)  農曆轉公曆；失敗拋 {code:'NO_LEAP'|'NO_MONTH'|'SHORT_MONTH'}
 * WuseCalc.findCity(name)               城市查找，找不到回 null（不擅自猜測）
 * WuseCalc.CITIES                       預覽用城市表（經度 + 時區）
 * WuseCalc.formatPillarLine(pillar, calendar, lang)
 * WuseCalc.STEM_META / GAN / ZHI / I18N
 *
 * 規則（規格書已確認的默認）：五色只看日干；子時默認 23:00 換日；
 * 選了城市後默認開真太陽時；換年只用立春（本模組算日柱，年柱不影響五色）；
 * 年份默認 1900–2099，以外加提示仍可算。
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    var lunar;
    try { lunar = require('./lunar.js'); }
    catch (e) { lunar = require('./assets/lunar.js'); }
    module.exports = factory(lunar);
  } else {
    root.WuseCalc = factory(root);
  }
})(typeof self !== 'undefined' ? self : this, function (lib) {
  var Solar = lib.Solar;
  var Lunar = lib.Lunar;
  var LunarYear = lib.LunarYear;
  var LunarMonth = lib.LunarMonth;

  var GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var GAN_PY = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
  var ZHI_PY = ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'];

  var STEM_META = {
    '甲': { el: '木', elEn: 'Wood', yy: '陽', yyEn: 'Yang', color: '木青（綠）', colorEn: 'Cyan-green (Wood)', theme: '人脈', themeEn: 'Connections', icon: '02-mu.png', alt: '木：網絡樹' },
    '乙': { el: '木', elEn: 'Wood', yy: '陰', yyEn: 'Yin',  color: '木青（綠）', colorEn: 'Cyan-green (Wood)', theme: '人脈', themeEn: 'Connections', icon: '02-mu.png', alt: '木：網絡樹' },
    '丙': { el: '火', elEn: 'Fire', yy: '陽', yyEn: 'Yang', color: '火赤', colorEn: 'Red (Fire)', theme: '行動', themeEn: 'Action', icon: '04-huo.png', alt: '火：火焰' },
    '丁': { el: '火', elEn: 'Fire', yy: '陰', yyEn: 'Yin',  color: '火赤', colorEn: 'Red (Fire)', theme: '行動', themeEn: 'Action', icon: '04-huo.png', alt: '火：火焰' },
    '戊': { el: '土', elEn: 'Earth', yy: '陽', yyEn: 'Yang', color: '土黃', colorEn: 'Yellow (Earth)', theme: '積累財富', themeEn: 'Wealth Accumulation', icon: '05-tu.png', alt: '土：山' },
    '己': { el: '土', elEn: 'Earth', yy: '陰', yyEn: 'Yin',  color: '土黃', colorEn: 'Yellow (Earth)', theme: '積累財富', themeEn: 'Wealth Accumulation', icon: '05-tu.png', alt: '土：山' },
    '庚': { el: '金', elEn: 'Metal', yy: '陽', yyEn: 'Yang', color: '金白', colorEn: 'White (Metal)', theme: '財富', themeEn: 'Wealth', icon: '01-jin.png', alt: '金：方孔錢與元寶' },
    '辛': { el: '金', elEn: 'Metal', yy: '陰', yyEn: 'Yin',  color: '金白', colorEn: 'White (Metal)', theme: '財富', themeEn: 'Wealth', icon: '01-jin.png', alt: '金：方孔錢與元寶' },
    '壬': { el: '水', elEn: 'Water', yy: '陽', yyEn: 'Yang', color: '水黑', colorEn: 'Black (Water)', theme: '情感', themeEn: 'Emotion / Relationships', icon: '03-shui.png', alt: '水：兩人一心' },
    '癸': { el: '水', elEn: 'Water', yy: '陰', yyEn: 'Yin',  color: '水黑', colorEn: 'Black (Water)', theme: '情感', themeEn: 'Emotion / Relationships', icon: '03-shui.png', alt: '水：兩人一心' }
  };

  function describeStem(gan, iconBase) {
    var meta = STEM_META[gan];
    if (!meta) return null;
    var base = iconBase == null ? 'assets/' : iconBase;
    return {
      gan: gan,
      ganPy: GAN_PY[GAN.indexOf(gan)],
      el: meta.el,
      elEn: meta.elEn,
      yy: meta.yy,
      yyEn: meta.yyEn,
      yinyang: meta.yy + meta.el,
      yinyangEn: meta.yyEn + ' ' + meta.elEn,
      color: meta.color,
      colorEn: meta.colorEn,
      theme: meta.theme,
      themeEn: meta.themeEn,
      icon: base + meta.icon,
      iconFile: meta.icon,
      alt: meta.alt
    };
  }

  function describePillar(ganZhi, iconBase) {
    var gan = ganZhi.charAt(0);
    var zhi = ganZhi.charAt(1);
    var stem = describeStem(gan, iconBase);
    stem.zhi = zhi;
    stem.zhiPy = ZHI_PY[ZHI.indexOf(zhi)];
    stem.pillar = ganZhi;
    return stem;
  }

  function formatPillarLine(pillar, calendar, lang) {
    var calZh = calendar === 'lunar' || calendar === '農曆' ? '農曆' : '公曆';
    var calEn = calendar === 'lunar' || calendar === '農曆' || calendar === 'Lunar' ? 'Lunar' : 'Solar';
    if (lang === 'en') {
      return 'Day ' + pillar.ganPy + ' ' + pillar.zhiPy + ' · ' + pillar.ganPy + ' (' + pillar.yinyangEn + ') · ' + calEn;
    }
    return '日柱 ' + pillar.pillar + ' · ' + pillar.gan + '（' + pillar.yinyang + '）· ' + calZh;
  }

  /* —— 城市表（預覽用，含經度與時區；不是完整世界地名庫） —— */
  var CITIES = [
    { name: '臺北', lon: 121.56, lat: 25.04, zone: 'Asia/Taipei', aliases: '台北,Taipei' },
    { name: '新北', lon: 121.47, lat: 25.01, zone: 'Asia/Taipei' },
    { name: '桃園', lon: 121.30, lat: 24.99, zone: 'Asia/Taipei', aliases: '桃园' },
    { name: '新竹', lon: 120.97, lat: 24.81, zone: 'Asia/Taipei' },
    { name: '臺中', lon: 120.67, lat: 24.15, zone: 'Asia/Taipei', aliases: '台中' },
    { name: '嘉義', lon: 120.45, lat: 23.48, zone: 'Asia/Taipei', aliases: '嘉义' },
    { name: '臺南', lon: 120.21, lat: 22.99, zone: 'Asia/Taipei', aliases: '台南' },
    { name: '高雄', lon: 120.30, lat: 22.63, zone: 'Asia/Taipei' },
    { name: '屏東', lon: 120.49, lat: 22.68, zone: 'Asia/Taipei', aliases: '屏东' },
    { name: '基隆', lon: 121.74, lat: 25.13, zone: 'Asia/Taipei' },
    { name: '宜蘭', lon: 121.75, lat: 24.76, zone: 'Asia/Taipei', aliases: '宜兰' },
    { name: '花蓮', lon: 121.61, lat: 23.97, zone: 'Asia/Taipei', aliases: '花莲' },
    { name: '臺東', lon: 121.14, lat: 22.76, zone: 'Asia/Taipei', aliases: '台东' },
    { name: '香港', lon: 114.17, lat: 22.32, zone: 'Asia/Hong_Kong', aliases: 'Hong Kong' },
    { name: '澳門', lon: 113.54, lat: 22.20, zone: 'Asia/Macau', aliases: '澳门,Macau' },
    { name: '新加坡', lon: 103.82, lat: 1.35, zone: 'Asia/Singapore', aliases: 'Singapore' },
    { name: '吉隆坡', lon: 101.69, lat: 3.14, zone: 'Asia/Kuala_Lumpur', aliases: 'Kuala Lumpur' },
    { name: '檳城', lon: 100.33, lat: 5.41, zone: 'Asia/Kuala_Lumpur', aliases: '槟城,Penang' },
    { name: '北京', lon: 116.40, lat: 39.90, zone: 'Asia/Shanghai', aliases: 'Beijing', lmtBefore: 1901 },
    { name: '天津', lon: 117.20, lat: 39.12, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '上海', lon: 121.47, lat: 31.23, zone: 'Asia/Shanghai', aliases: 'Shanghai', lmtBefore: 1901 },
    { name: '重慶', lon: 106.55, lat: 29.56, zone: 'Asia/Shanghai', aliases: '重庆', lmtBefore: 1901 },
    { name: '廣州', lon: 113.26, lat: 23.13, zone: 'Asia/Shanghai', aliases: '广州,Guangzhou', lmtBefore: 1901 },
    { name: '深圳', lon: 114.06, lat: 22.54, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '東莞', lon: 113.75, lat: 23.02, zone: 'Asia/Shanghai', aliases: '东莞', lmtBefore: 1901 },
    { name: '成都', lon: 104.07, lat: 30.67, zone: 'Asia/Shanghai', aliases: 'Chengdu', lmtBefore: 1901 },
    { name: '武漢', lon: 114.31, lat: 30.59, zone: 'Asia/Shanghai', aliases: '武汉', lmtBefore: 1901 },
    { name: '西安', lon: 108.94, lat: 34.26, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '杭州', lon: 120.16, lat: 30.27, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '寧波', lon: 121.54, lat: 29.87, zone: 'Asia/Shanghai', aliases: '宁波', lmtBefore: 1901 },
    { name: '南京', lon: 118.80, lat: 32.06, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '蘇州', lon: 120.62, lat: 31.30, zone: 'Asia/Shanghai', aliases: '苏州', lmtBefore: 1901 },
    { name: '廈門', lon: 118.09, lat: 24.48, zone: 'Asia/Shanghai', aliases: '厦门', lmtBefore: 1901 },
    { name: '福州', lon: 119.31, lat: 26.07, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '青島', lon: 120.38, lat: 36.07, zone: 'Asia/Shanghai', aliases: '青岛', lmtBefore: 1901 },
    { name: '濟南', lon: 117.12, lat: 36.65, zone: 'Asia/Shanghai', aliases: '济南', lmtBefore: 1901 },
    { name: '大連', lon: 121.61, lat: 38.91, zone: 'Asia/Shanghai', aliases: '大连', lmtBefore: 1901 },
    { name: '瀋陽', lon: 123.43, lat: 41.80, zone: 'Asia/Shanghai', aliases: '沈阳', lmtBefore: 1901 },
    { name: '長春', lon: 125.32, lat: 43.82, zone: 'Asia/Shanghai', aliases: '长春', lmtBefore: 1901 },
    { name: '哈爾濱', lon: 126.53, lat: 45.80, zone: 'Asia/Shanghai', aliases: '哈尔滨', lmtBefore: 1901 },
    { name: '長沙', lon: 112.94, lat: 28.23, zone: 'Asia/Shanghai', aliases: '长沙', lmtBefore: 1901 },
    { name: '鄭州', lon: 113.63, lat: 34.75, zone: 'Asia/Shanghai', aliases: '郑州', lmtBefore: 1901 },
    { name: '昆明', lon: 102.71, lat: 25.04, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '合肥', lon: 117.23, lat: 31.82, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '南昌', lon: 115.86, lat: 28.68, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '南寧', lon: 108.37, lat: 22.82, zone: 'Asia/Shanghai', aliases: '南宁', lmtBefore: 1901 },
    { name: '海口', lon: 110.32, lat: 20.04, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '貴陽', lon: 106.63, lat: 26.65, zone: 'Asia/Shanghai', aliases: '贵阳', lmtBefore: 1901 },
    { name: '太原', lon: 112.55, lat: 37.87, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '石家莊', lon: 114.51, lat: 38.04, zone: 'Asia/Shanghai', aliases: '石家庄', lmtBefore: 1901 },
    { name: '洛陽', lon: 112.45, lat: 34.62, zone: 'Asia/Shanghai', aliases: '洛阳,Luoyang', lmtBefore: 1901 },
    { name: '拉薩', lon: 91.12, lat: 29.65, zone: 'Asia/Shanghai', aliases: '拉萨', lmtBefore: 1901 },
    { name: '銀川', lon: 106.23, lat: 38.49, zone: 'Asia/Shanghai', aliases: '银川', lmtBefore: 1901 },
    { name: '西寧', lon: 101.78, lat: 36.62, zone: 'Asia/Shanghai', aliases: '西宁', lmtBefore: 1901 },
    { name: '蘭州', lon: 103.83, lat: 36.06, zone: 'Asia/Shanghai', aliases: '兰州', lmtBefore: 1901 },
    { name: '呼和浩特', lon: 111.75, lat: 40.84, zone: 'Asia/Shanghai', lmtBefore: 1901 },
    { name: '烏魯木齊', lon: 87.62, lat: 43.83, zone: 'Asia/Shanghai', aliases: '乌鲁木齐,Urumqi,Ürümqi', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '喀什', lon: 75.99, lat: 39.47, zone: 'Asia/Shanghai', aliases: 'Kashi,Kashgar', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '庫爾勒', lon: 86.15, lat: 41.76, zone: 'Asia/Shanghai', aliases: '库尔勒', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '伊寧', lon: 81.32, lat: 43.91, zone: 'Asia/Shanghai', aliases: '伊宁,伊犁', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '克拉瑪依', lon: 84.87, lat: 45.60, zone: 'Asia/Shanghai', aliases: '克拉玛依', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '阿克蘇', lon: 80.27, lat: 41.17, zone: 'Asia/Shanghai', aliases: '阿克苏', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '和田', lon: 79.91, lat: 37.11, zone: 'Asia/Shanghai', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '哈密', lon: 93.51, lat: 42.82, zone: 'Asia/Shanghai', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '吐魯番', lon: 89.19, lat: 42.95, zone: 'Asia/Shanghai', aliases: '吐鲁番', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '昌吉', lon: 87.30, lat: 44.01, zone: 'Asia/Shanghai', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '石河子', lon: 86.04, lat: 44.31, zone: 'Asia/Shanghai', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '阿勒泰', lon: 88.14, lat: 47.85, zone: 'Asia/Shanghai', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '塔城', lon: 82.98, lat: 46.75, zone: 'Asia/Shanghai', xinjiang: true, localZone: 'Asia/Urumqi', lmtBefore: 1901 },
    { name: '東京', lon: 139.69, lat: 35.68, zone: 'Asia/Tokyo', aliases: '东京,Tokyo' },
    { name: '橫濱', lon: 139.64, lat: 35.44, zone: 'Asia/Tokyo', aliases: '横滨,Yokohama' },
    { name: '大阪', lon: 135.50, lat: 34.69, zone: 'Asia/Tokyo', aliases: 'Osaka' },
    { name: '京都', lon: 135.77, lat: 35.01, zone: 'Asia/Tokyo', aliases: 'Kyoto' },
    { name: '名古屋', lon: 136.91, lat: 35.18, zone: 'Asia/Tokyo' },
    { name: '福岡', lon: 130.40, lat: 33.59, zone: 'Asia/Tokyo', aliases: '福冈' },
    { name: '札幌', lon: 141.35, lat: 43.06, zone: 'Asia/Tokyo' },
    { name: '首爾', lon: 126.98, lat: 37.57, zone: 'Asia/Seoul', aliases: '首尔,汉城,Seoul' },
    { name: '釜山', lon: 129.08, lat: 35.18, zone: 'Asia/Seoul', aliases: 'Busan' },
    { name: '曼谷', lon: 100.50, lat: 13.76, zone: 'Asia/Bangkok', aliases: 'Bangkok' },
    { name: '河內', lon: 105.85, lat: 21.03, zone: 'Asia/Bangkok', aliases: '河内,Hanoi' },
    { name: '胡志明市', lon: 106.63, lat: 10.82, zone: 'Asia/Ho_Chi_Minh', aliases: '西貢,西贡' },
    { name: '金邊', lon: 104.93, lat: 11.56, zone: 'Asia/Phnom_Penh', aliases: '金边' },
    { name: '仰光', lon: 96.17, lat: 16.84, zone: 'Asia/Yangon' },
    { name: '雅加達', lon: 106.85, lat: -6.21, zone: 'Asia/Jakarta', aliases: '雅加达,Jakarta', southern: true },
    { name: '峇里島', lon: 115.22, lat: -8.34, zone: 'Asia/Makassar', aliases: '巴厘岛,Bali', southern: true },
    { name: '馬尼拉', lon: 120.98, lat: 14.60, zone: 'Asia/Manila', aliases: '马尼拉,Manila' },
    { name: '雪梨', lon: 151.21, lat: -33.87, zone: 'Australia/Sydney', aliases: '悉尼,Sydney', southern: true },
    { name: '墨爾本', lon: 144.96, lat: -37.81, zone: 'Australia/Melbourne', aliases: '墨尔本,Melbourne', southern: true },
    { name: '布里斯本', lon: 153.03, lat: -27.47, zone: 'Australia/Brisbane', aliases: 'Brisbane', southern: true },
    { name: '珀斯', lon: 115.86, lat: -31.95, zone: 'Australia/Perth', aliases: 'Perth', southern: true },
    { name: '奧克蘭', lon: 174.76, lat: -36.85, zone: 'Pacific/Auckland', aliases: '奥克兰,Auckland', southern: true },
    { name: '紐約', lon: -74.01, lat: 40.71, zone: 'America/New_York', aliases: '纽约,New York' },
    { name: '芝加哥', lon: -87.63, lat: 41.88, zone: 'America/Chicago', aliases: 'Chicago' },
    { name: '休士頓', lon: -95.37, lat: 29.76, zone: 'America/Chicago', aliases: '休斯敦,Houston' },
    { name: '洛杉磯', lon: -118.24, lat: 34.05, zone: 'America/Los_Angeles', aliases: '洛杉矶,Los Angeles' },
    { name: '三藩市', lon: -122.42, lat: 37.77, zone: 'America/Los_Angeles', aliases: '舊金山,旧金山,San Francisco' },
    { name: '溫哥華', lon: -123.12, lat: 49.28, zone: 'America/Vancouver', aliases: '温哥华,Vancouver' },
    { name: '多倫多', lon: -79.38, lat: 43.65, zone: 'America/Toronto', aliases: '多伦多,Toronto' },
    { name: '蒙特婁', lon: -73.57, lat: 45.50, zone: 'America/Toronto', aliases: '蒙特利尔,Montreal' },
    { name: '檀香山', lon: -157.86, lat: 21.31, zone: 'Pacific/Honolulu', aliases: 'Honolulu' },
    { name: '倫敦', lon: -0.13, lat: 51.51, zone: 'Europe/London', aliases: '伦敦,London' },
    { name: '巴黎', lon: 2.35, lat: 48.86, zone: 'Europe/Paris', aliases: 'Paris' },
    { name: '柏林', lon: 13.41, lat: 52.52, zone: 'Europe/Berlin', aliases: 'Berlin' },
    { name: '阿姆斯特丹', lon: 4.90, lat: 52.37, zone: 'Europe/Amsterdam' },
    { name: '蘇黎世', lon: 8.54, lat: 47.38, zone: 'Europe/Zurich', aliases: '苏黎世' },
    { name: '維也納', lon: 16.37, lat: 48.21, zone: 'Europe/Vienna', aliases: '维也纳' },
    { name: '羅馬', lon: 12.50, lat: 41.90, zone: 'Europe/Rome', aliases: '罗马' },
    { name: '馬德里', lon: -3.70, lat: 40.42, zone: 'Europe/Madrid', aliases: '马德里' },
    { name: '里斯本', lon: -9.14, lat: 38.72, zone: 'Europe/Lisbon' },
    { name: '斯德哥爾摩', lon: 18.07, lat: 59.33, zone: 'Europe/Stockholm' },
    { name: '赫爾辛基', lon: 24.94, lat: 60.17, zone: 'Europe/Helsinki' },
    { name: '雅典', lon: 23.73, lat: 37.98, zone: 'Europe/Athens' },
    { name: '伊斯坦堡', lon: 28.98, lat: 41.01, zone: 'Europe/Istanbul', aliases: '伊斯坦布尔' }
  ];

  function normKey(s) {
    return String(s || '')
      .trim()
      .replace(/\s+/g, '')
      .replace(/台/g, '臺')
      .replace(/巿/g, '市')
      .replace(/市$/g, '');
  }

  function cityKeys(c) {
    var keys = [normKey(c.name)];
    if (c.aliases) {
      c.aliases.split(',').forEach(function (a) { keys.push(normKey(a)); });
    }
    return keys;
  }

  function findCity(name) {
    var key = normKey(name);
    if (!key) return null;
    var i, keys;
    for (i = 0; i < CITIES.length; i++) {
      keys = cityKeys(CITIES[i]);
      if (keys.indexOf(key) !== -1) return CITIES[i];
    }
    return null;
  }

  function filterCities(q) {
    var key = normKey(q);
    if (!key) return CITIES.slice(0, 12);
    return CITIES.filter(function (c) {
      return cityKeys(c).some(function (k) { return k.indexOf(key) !== -1; });
    }).slice(0, 20);
  }

  function lunarToSolar(y, m, d, leap) {
    var leapMonth = LunarYear.fromYear(y).getLeapMonth();
    if (leap) {
      if (leapMonth !== m) {
        var err = new Error('NO_LEAP');
        err.code = 'NO_LEAP';
        err.leapMonth = leapMonth;
        throw err;
      }
    }
    var lm = LunarMonth.fromYm(y, leap ? -m : m);
    if (!lm) {
      var err2 = new Error('NO_MONTH');
      err2.code = 'NO_MONTH';
      throw err2;
    }
    var count = lm.getDayCount();
    if (d > count) {
      var err3 = new Error('SHORT_MONTH');
      err3.code = 'SHORT_MONTH';
      err3.dayCount = count;
      throw err3;
    }
    var solar = Lunar.fromYmd(y, leap ? -m : m, d).getSolar();
    return { y: solar.getYear(), m: solar.getMonth(), d: solar.getDay() };
  }

  
  function solarToLunar(y, m, d) {
    if (!isCivilValid(y, m, d)) {
      var bad = new Error('INVALID_DATE');
      bad.code = 'INVALID_DATE';
      throw bad;
    }
    var lunar = Solar.fromYmd(y, m, d).getLunar();
    var lm = lunar.getMonth();
    return { y: lunar.getYear(), m: Math.abs(lm), d: lunar.getDay(), leap: lm < 0 };
  }

function isCivilValid(y, m, d) {
    if (!y || m < 1 || m > 12 || d < 1 || d > 31) return false;
    if (y === 1582 && m === 10 && d >= 5 && d <= 14) return false;
    try {
      var s = Solar.fromYmd(y, m, d);
      return s.getYear() === y && s.getMonth() === m && s.getDay() === d;
    } catch (e) {
      return false;
    }
  }

  /* 均時差（分）。Meeus《天文算法》第 28 章低精度公式，與基準腳本相同。 */
  function equationOfTimeMinutes(jdUt) {
    var T = (jdUt - 2451545.0) / 36525.0;
    var L0 = (280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360;
    if (L0 < 0) L0 += 360;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;
    var eps = 23.439291 - 0.0130042 * T;
    var y = Math.pow(Math.tan((eps * Math.PI) / 180 / 2), 2);
    var Lr = (L0 * Math.PI) / 180;
    var Mr = (((M % 360) + 360) % 360) * Math.PI / 180;
    var E = y * Math.sin(2 * Lr)
      - 2 * e * Math.sin(Mr)
      + 4 * e * y * Math.sin(Mr) * Math.cos(2 * Lr)
      - 0.5 * y * y * Math.sin(4 * Lr)
      - 1.25 * e * e * Math.sin(2 * Mr);
    return (E * 180 / Math.PI) * 4.0;
  }

  function pad2(n) {
    n = Math.floor(Math.abs(n));
    return (n < 10 ? '0' : '') + n;
  }

  function solarParts(s) {
    return {
      y: s.getYear(),
      m: s.getMonth(),
      d: s.getDay(),
      h: s.getHour(),
      min: s.getMinute(),
      sec: s.getSecond(),
      text: s.toYmdHms()
    };
  }

  function parseFixedOffset(tz) {
    var m = /^UTC([+-])(\d{1,2})(?::(\d{2}))?$/.exec(tz);
    if (!m) return null;
    var sign = m[1] === '-' ? -1 : 1;
    return sign * (parseInt(m[2], 10) + (m[3] ? parseInt(m[3], 10) : 0) / 60);
  }

  function zonePartsAt(iana, utcMs) {
    var dtf = new Intl.DateTimeFormat('en-US', {
      timeZone: iana,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hourCycle: 'h23'
    });
    var parts = dtf.formatToParts(new Date(utcMs));
    var map = {};
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].type !== 'literal') map[parts[i].type] = parts[i].value;
    }
    var asUTC = Date.UTC(+map.year, +map.month - 1, +map.day, +map.hour, +map.minute, +map.second);
    return { map: map, offsetHours: (asUTC - utcMs) / 3600000 };
  }

  /* 找出所有「鐘表時間剛好是這一時刻」的世界時。夏令時回撥會有兩個。 */
  function findLocalInstants(iana, y, m, d, h, min, sec) {
    var matches = [];
    var i, guess, t, p, key;
    var seen = {};
    for (guess = -14; guess <= 14; guess += 0.25) {
      t = Date.UTC(y, m - 1, d, h, min, sec) - guess * 3600000;
      p = zonePartsAt(iana, t);
      if (+p.map.year === y && +p.map.month === m && +p.map.day === d &&
          +p.map.hour === h && +p.map.minute === min && +p.map.second === sec) {
        key = String(t);
        if (!seen[key]) {
          seen[key] = true;
          matches.push({ utcMs: t, offsetHours: p.offsetHours });
        }
      }
    }
    matches.sort(function (a, b) { return a.utcMs - b.utcMs; });
    return matches;
  }

  function offsetNear(iana, y, m, d, h, min, sec, hourShift) {
    var dt = new Date(Date.UTC(y, m - 1, d, h, min, sec) + hourShift * 3600000);
    /* 用附近一個「肯定存在」的本地時刻估偏移：先用 0 偏移當猜測再校正一次 */
    var guess = Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), dt.getUTCHours(), dt.getUTCMinutes(), dt.getUTCSeconds());
    var off = zonePartsAt(iana, guess).offsetHours;
    var t = guess - off * 3600000;
    return zonePartsAt(iana, t).offsetHours;
  }

  /* 以該世界時前後約半年的偏移取最小者為標準時，再判斷當下是否在日光節約時。
     不能只用 ±180 天兩點：十一月的前後半年都會落到五月，兩點都是夏令時。 */
  function inferDstHours(iana, utcMs, currentOffset) {
    var minOff = currentOffset;
    var k, off;
    for (k = -6; k <= 6; k++) {
      off = zonePartsAt(iana, utcMs + k * 30 * 86400000).offsetHours;
      if (off < minOff) minOff = off;
    }
    return currentOffset > minOff + 0.01 ? currentOffset - minOff : 0;
  }

  /**
   * 把當地鐘表時間換成時區偏移。
   * 回傳 { offsetHours, dstHours, ambiguous, nonexistent, foldUsed }
   */
  function resolveOffset(iana, y, m, d, h, min, sec, fold) {
    var matches = findLocalInstants(iana, y, m, d, h, min, sec);
    var ambiguous = matches.length > 1;
    var nonexistent = matches.length === 0;
    var chosen;
    if (matches.length) {
      chosen = matches[Math.min(fold || 0, matches.length - 1)];
    } else {
      /* 空隙時（夏令時撥快跳過的一小時）：與基準腳本相同，用轉換前一側的偏移。 */
      var before = offsetNear(iana, y, m, d, h, min, sec, -3);
      chosen = { offsetHours: before, utcMs: Date.UTC(y, m - 1, d, h, min, sec) - before * 3600000 };
    }
    var utcMs = chosen.utcMs != null ? chosen.utcMs : (Date.UTC(y, m - 1, d, h, min, sec) - chosen.offsetHours * 3600000);
    var dstHours = inferDstHours(iana, utcMs, chosen.offsetHours);
    return {
      offsetHours: chosen.offsetHours,
      dstHours: dstHours,
      ambiguous: ambiguous,
      nonexistent: nonexistent,
      foldUsed: fold || 0,
      matchCount: matches.length
    };
  }

  function pillarsOf(solar, sect) {
    var ec = solar.getLunar().getEightChar();
    ec.setSect(sect);
    return { year: ec.getYear(), month: ec.getMonth(), day: ec.getDay(), time: ec.getTime() };
  }

  function note(code, zh, en) {
    return { code: code, zh: zh, en: en };
  }

  function yearRangeOf(y) {
    if (y < 1900) return 'before1900';
    if (y > 2099) return 'after2099';
    return 'ok';
  }

  function compute(opts) {
    opts = opts || {};
    var calendar = opts.calendar === 'lunar' ? 'lunar' : 'solar';
    var year = +opts.year;
    var month = +opts.month;
    var day = +opts.day;
    var hour = opts.hour == null ? 12 : +opts.hour;
    var minute = opts.minute == null ? 0 : +opts.minute;
    var second = opts.second == null ? 0 : +opts.second;
    var iconBase = opts.iconBase;
    var fold = opts.fold ? 1 : 0;
    var city = null;
    if (opts.city) {
      city = typeof opts.city === 'string' ? findCity(opts.city) : opts.city;
      if (typeof opts.city === 'string' && !city) {
        var unknown = new Error('UNKNOWN_CITY');
        unknown.code = 'UNKNOWN_CITY';
        throw unknown;
      }
    }

    var solarYmd;
    if (calendar === 'lunar') {
      solarYmd = lunarToSolar(year, month, day, !!opts.leap);
    } else {
      if (!isCivilValid(year, month, day)) {
        var bad = new Error('INVALID_DATE');
        bad.code = 'INVALID_DATE';
        throw bad;
      }
      solarYmd = { y: year, m: month, d: day };
    }

    var lon = opts.lon != null ? +opts.lon : (city && city.lon != null ? +city.lon : null);
    var tz = opts.tz || null;
    var timeBasis = opts.timeBasis === 'xinjiang' ? 'xinjiang' : 'beijing';
    var isXinjiang = !!(city && city.xinjiang);
    var isSouthern = !!(city && (city.southern || (city.lat != null && city.lat < 0)));
    var usedLmt = false;

    if (!tz) {
      if (isXinjiang && timeBasis === 'xinjiang' && city.localZone) {
        tz = city.localZone;
      } else if (city && city.lmtBefore && solarYmd.y < city.lmtBefore) {
        tz = 'LMT';
      } else if (city && city.zone) {
        tz = city.zone;
      }
    }
    if (tz === 'LMT') usedLmt = true;

    var useTst;
    if (opts.useTrueSolarTime != null) useTst = !!opts.useTrueSolarTime;
    else useTst = lon != null;

    var local = Solar.fromYmdHms(solarYmd.y, solarYmd.m, solarYmd.d, hour, minute, second);
    var offH, dstH = 0, ambiguous = false, nonexistent = false;

    if (usedLmt) {
      if (lon == null) {
        var noLon = new Error('NEED_LONGITUDE');
        noLon.code = 'NEED_LONGITUDE';
        throw noLon;
      }
      offH = lon / 15.0;
      dstH = 0;
    } else if (tz && parseFixedOffset(tz) != null) {
      offH = parseFixedOffset(tz);
      dstH = 0;
    } else if (tz) {
      var res = resolveOffset(tz, solarYmd.y, solarYmd.m, solarYmd.d, hour, minute, second, fold);
      offH = res.offsetHours;
      dstH = res.dstHours;
      ambiguous = res.ambiguous;
      nonexistent = res.nonexistent;
    } else {
      offH = 8;
      dstH = 0;
    }

    var jdLocal = local.getJulianDay();
    var jdUt = jdLocal - offH / 24.0;
    var beijing = Solar.fromJulianDay(jdUt + 8 / 24.0);
    var stdClock = Solar.fromJulianDay(jdLocal - dstH / 24.0);
    var eot = equationOfTimeMinutes(jdUt);
    var lonCorr = 0;
    if (lon != null && !usedLmt) {
      lonCorr = lon * 4.0 - (offH - dstH) * 60.0;
    }
    var tstSolar;
    if (useTst && lon != null) {
      tstSolar = Solar.fromJulianDay(jdUt + lon / 360.0 + eot / 1440.0);
    } else {
      tstSolar = stdClock;
    }

    var rec1 = pillarsOf(tstSolar, 1);
    var rec2 = pillarsOf(tstSolar, 2);
    var inLateZi = tstSolar.getHour() >= 23;
    var dayPillar = describePillar(rec1.day, iconBase);
    var altDayPillar = inLateZi && rec2.day !== rec1.day ? describePillar(rec2.day, iconBase) : (inLateZi ? describePillar(rec2.day, iconBase) : null);
    if (altDayPillar && altDayPillar.pillar === dayPillar.pillar) {
      /* 仍標記晚子時，但兩派日柱相同時不必另給對照卡。 */
      altDayPillar = describePillar(rec2.day, iconBase);
    }

    var notes = [];
    var yRange = yearRangeOf(solarYmd.y);
    if (yRange === 'before1900') {
      notes.push(note('HISTORICAL',
        '此年早於一九〇〇年，已按歷史模式計算。早期的節氣與時刻精度有限，僅供參考。',
        'This year is before 1900 (historical mode). Early solar-term times are less certain; for reference only.'));
    } else if (yRange === 'after2099') {
      notes.push(note('YEAR_AFTER_2099',
        '此年晚於二〇九九年，已超出常用範圍，結果僅供參考。',
        'This year is after 2099, outside the usual range; the result is for reference only.'));
    }
    if (usedLmt) {
      notes.push(note('LMT',
        '標準時區建立前，已按出生地的地方平時計算，並加入均時差。',
        'Before standard time zones, this uses local mean time plus the equation of time.'));
    }
    if (!useTst || lon == null) {
      notes.push(note('NO_TST',
        '未選出生城市，已按鐘點時刻計算，未做真太陽時校正。若知道出生城市，結果可能更準。',
        'No birth city was chosen, so true solar time was not applied. A city can make the result more precise.'));
    }
    if (isXinjiang) {
      if (timeBasis === 'xinjiang') {
        notes.push(note('XINJIANG_LOCAL',
          '已按新疆時間計算。若當時鐘錶用的是北京時間，請改選。',
          'Calculated using Xinjiang time. Switch if the clock was on Beijing time.'));
      } else {
        notes.push(note('XINJIANG_BEIJING',
          '新疆出生者，默認按北京時間計算。若當時鐘錶用的是新疆時間，請改選。',
          'For Xinjiang, Beijing time is the default. Switch if the clock was on Xinjiang time.'));
      }
    }
    if (isSouthern) {
      notes.push(note('SOUTHERN',
        '南半球出生者，目前仍按與北半球相同的方法排日柱。這只是說明，不改變計算。',
        'Southern-hemisphere births use the same method as the north. This note does not change the calculation.'));
    }
    if (dstH) {
      notes.push(note('DST',
        '已按當地當時的日光節約時扣除。若記錄裡寫的已是標準時間，結果會不同。',
        'Daylight saving time in effect at the time has been subtracted. Results differ if the record was already in standard time.'));
    }
    if (ambiguous) {
      notes.push(note('AMBIGUOUS_CLOCK',
        '這一時刻在當地夏令時回撥時出現過兩次。目前按第' + (fold ? '二' : '一') + '次計算，若不對請改選另一次。',
        'This clock time occurred twice when daylight saving ended. Using the ' + (fold ? 'second' : 'first') + ' occurrence; switch if needed.'));
    }
    if (nonexistent) {
      notes.push(note('NONEXISTENT_CLOCK',
        '這一時刻在當地夏令時撥快時並不存在，請核對出生證明。以下結果暫按撥快前的時間標準試算。',
        'This clock time did not exist when daylight saving sprang forward. Please check the birth record. The figure below uses the offset from before the change.'));
    }
    if (inLateZi) {
      var alt = describePillar(rec2.day, iconBase);
      notes.push(note('LATE_ZI',
        '您出生在晚子時（真太陽時二十三時至二十四時）。本站默認按二十三時換日，日干為' + dayPillar.gan + '（對應' + dayPillar.color + '）。若按另一流派（零時換日），日干為' + alt.gan + '（對應' + alt.color + '）。',
        'The birth falls in the late Zi hour (true solar time 23:00–24:00). By default the day changes at 23:00, so the day stem is ' + dayPillar.ganPy + ' (' + dayPillar.colorEn + '). The other school (day change at 00:00) gives ' + alt.ganPy + ' (' + alt.colorEn + ').'));
    }
    if (useTst && lon != null) {
      var sameDate = tstSolar.getYear() === local.getYear() && tstSolar.getMonth() === local.getMonth() && tstSolar.getDay() === local.getDay();
      if (!sameDate && !inLateZi) {
        notes.push(note('TST_DATE_CHANGED',
          '校正後，真太陽時落在公曆' + tstSolar.getYear() + '年' + tstSolar.getMonth() + '月' + tstSolar.getDay() + '日。',
          'After the true-solar-time correction, the time falls on ' + tstSolar.toYmd() + '.'));
      }
    }

    var calLabel = calendar === 'lunar' ? '農曆' : '公曆';
    var utcSolar = Solar.fromJulianDay(jdUt);

    return {
      ok: true,
      calendar: calendar,
      solarInput: solarYmd,
      clock: solarParts(local),
      utc: solarParts(utcSolar),
      beijing: solarParts(beijing),
      tst: solarParts(tstSolar),
      stdClock: solarParts(stdClock),
      lon: lon,
      tz: tz || null,
      timeBasis: isXinjiang ? timeBasis : null,
      utcOffsetHours: offH,
      dstHours: dstH,
      lonCorrMin: Math.round(lonCorr * 10) / 10,
      eotMin: Math.round(eot * 10) / 10,
      usedTrueSolarTime: !!(useTst && lon != null),
      usedLmt: usedLmt,
      inLateZi: inLateZi,
      dayPillar: dayPillar,
      yearPillar: describePillar(rec1.year, iconBase),
      monthPillar: describePillar(rec1.month, iconBase),
      timePillar: rec1.time ? describePillar(rec1.time, iconBase) : null,
      altDayPillar: inLateZi ? describePillar(rec2.day, iconBase) : null,
      pillars: { sect1: rec1, sect2: rec2 },
      ambiguousClock: ambiguous,
      nonexistentClock: nonexistent,
      fold: fold,
      yearRange: yRange,
      isSouthern: isSouthern,
      isXinjiang: isXinjiang,
      city: city ? { name: city.name, lon: city.lon, zone: city.zone, xinjiang: !!city.xinjiang, southern: isSouthern } : null,
      notes: notes,
      line: {
        zh: formatPillarLine(dayPillar, calendar, 'zh-Hant'),
        en: formatPillarLine(dayPillar, calendar, 'en')
      }
    };
  }

  return {
    GAN: GAN,
    ZHI: ZHI,
    GAN_PY: GAN_PY,
    ZHI_PY: ZHI_PY,
    STEM_META: STEM_META,
    CITIES: CITIES,
    findCity: findCity,
    filterCities: filterCities,
    lunarToSolar: lunarToSolar,
    solarToLunar: solarToLunar,
    isCivilValid: isCivilValid,
    isGregorianValid: isCivilValid,
    equationOfTimeMinutes: equationOfTimeMinutes,
    resolveOffset: resolveOffset,
    describeStem: describeStem,
    describePillar: describePillar,
    formatPillarLine: formatPillarLine,
    pillarsOf: pillarsOf,
    compute: compute
  };
});
