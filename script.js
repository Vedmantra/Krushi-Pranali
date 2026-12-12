(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const rupee = n => '₹' + n.toLocaleString('en-IN');
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  // Google Apps Script web app URL (see sheets.gs); leave empty to keep data in the browser only
  const SHEET_URL = 'https://script.google.com/macros/s/AKfycbzHpBLKnn-KuHvtI3AwZGZhUN7kijcK63xAKAv5Am2Rf4gemsdSWtRD_jpLwM8At0dy2w/exec';
  // text/plain body + no-cors avoids a CORS preflight, which Apps Script can't answer
  const toSheet = (type, data) => {
    if (!SHEET_URL) return;
    fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify({ type, ...data }) }).catch(() => {});
  };

  /* ---------- Warli art symbols (shared by every page) ---------- */
  document.body.insertAdjacentHTML('afterbegin', `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <symbol id="w-tree" viewBox="0 0 40 60">
      <g stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none">
        <line x1="20" y1="59" x2="20" y2="6"/>
        <line x1="20" y1="16" x2="9" y2="8"/><line x1="20" y1="16" x2="31" y2="8"/>
        <line x1="20" y1="26" x2="6" y2="17"/><line x1="20" y1="26" x2="34" y2="17"/>
        <line x1="20" y1="36" x2="7" y2="28"/><line x1="20" y1="36" x2="33" y2="28"/>
        <line x1="20" y1="46" x2="10" y2="40"/><line x1="20" y1="46" x2="30" y2="40"/>
      </g>
      <circle cx="20" cy="5" r="3.6" fill="currentColor"/>
    </symbol>
    <symbol id="w-body" viewBox="0 0 40 60">
      <circle cx="20" cy="7" r="6" fill="currentColor"/>
      <path d="M11 15 H29 L20 30 Z M20 30 L10 46 H30 Z" fill="currentColor"/>
      <g stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
        <line x1="15" y1="46" x2="12" y2="59"/><line x1="25" y1="46" x2="28" y2="59"/>
      </g>
    </symbol>
    <symbol id="w-person" viewBox="0 0 40 60">
      <use href="#w-body" width="40" height="60"/>
      <g stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
        <line x1="13" y1="17" x2="4" y2="26"/><line x1="27" y1="17" x2="36" y2="10"/>
      </g>
    </symbol>
    <symbol id="w-sit" viewBox="0 0 24 42">
      <circle cx="12" cy="6" r="5" fill="currentColor"/>
      <path d="M5 13 H19 L12 25 Z M12 25 L4 34 H20 Z" fill="currentColor"/>
      <g stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none">
        <path d="M6 15 L2 24 L8 28"/><path d="M18 15 L22 24 L16 28"/>
        <path d="M5 34 L2 41 M19 34 L22 41"/>
      </g>
    </symbol>
    <symbol id="w-cow" viewBox="0 0 80 50">
      <path d="M8 14 H58 L46 30 H20 Z M20 14 L33 30 L46 14" fill="currentColor"/>
      <g stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none">
        <line x1="12" y1="15" x2="10" y2="48"/><line x1="20" y1="28" x2="20" y2="48"/>
        <line x1="46" y1="28" x2="46" y2="48"/><line x1="54" y1="15" x2="55" y2="48"/>
        <line x1="8" y1="14" x2="2" y2="30"/>
        <line x1="62" y1="10" x2="58" y2="1"/><line x1="70" y1="10" x2="74" y2="1"/>
      </g>
      <circle cx="66" cy="13" r="6" fill="currentColor"/>
    </symbol>
    <symbol id="w-hut" viewBox="0 0 50 46">
      <g stroke="currentColor" stroke-width="2.6" fill="none" stroke-linejoin="round">
        <path d="M2 20 L25 3 L48 20 Z"/><rect x="8" y="20" width="34" height="24"/>
      </g>
      <rect x="20" y="28" width="10" height="16" fill="currentColor"/>
    </symbol>
    <symbol id="w-carrier" viewBox="0 0 40 72">
      <!-- fodder basket on the head -->
      <g stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none">
        <path d="M12 6 L9 1 M16 6 L15 0 M20 6 L21 0 M24 6 L26 0 M28 6 L32 1"/>
      </g>
      <path d="M6 5 H34 L29 12 H11 Z" fill="currentColor"/>
      <use href="#w-body" x="0" y="12" width="40" height="60"/>
      <g stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
        <line x1="13" y1="29" x2="8" y2="10"/><line x1="27" y1="29" x2="32" y2="10"/>
      </g>
    </symbol>
    <symbol id="w-umbrella" viewBox="0 0 40 72">
      <path d="M6 12 Q20 -4 34 12 Z" fill="currentColor"/>
      <line x1="20" y1="10" x2="20" y2="24" stroke="currentColor" stroke-width="2.4"/>
      <use href="#w-person" x="0" y="14" width="40" height="58"/>
    </symbol>
    <symbol id="w-grass" viewBox="0 0 30 20">
      <g stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none">
        <path d="M15 20 L15 3 M15 20 Q11 10 5 5 M15 20 Q19 10 25 5 M15 20 Q8 15 1 13 M15 20 Q22 15 29 13"/>
      </g>
    </symbol>
    <symbol id="w-crop" viewBox="0 0 40 60">
      <!-- jowar / millet stalks with grain heads -->
      <g stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none">
        <path d="M8 60 Q7 36 10 16 M20 60 L20 8 M32 60 Q33 36 30 16"/>
        <path d="M8 46 L1 39 M8 36 L14 30 M20 48 L12 41 M20 38 L28 31 M20 28 L13 22 M32 46 L39 39 M32 36 L26 30"/>
      </g>
      <g fill="currentColor"><ellipse cx="10" cy="12" rx="3.4" ry="7"/><ellipse cx="20" cy="8" rx="3.6" ry="7.5"/><ellipse cx="30" cy="12" rx="3.4" ry="7"/></g>
    </symbol>
    <symbol id="w-feed" viewBox="0 0 124 60">
      <!-- a farmer feeding grass to his cow -->
      <use href="#w-body" width="40" height="60"/>
      <g stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none">
        <line x1="13" y1="17" x2="6" y2="28"/><line x1="27" y1="17" x2="40" y2="23"/>
        <path d="M40 23 L47 12 M40 23 L49 17 M40 23 L50 23 M40 23 L49 29 M40 23 L46 33" stroke-width="1.8"/>
      </g>
      <use href="#w-cow" width="80" height="50" transform="translate(122 8) scale(-1 1)"/>
    </symbol>
    <symbol id="w-plough" viewBox="0 0 150 64">
      <!-- bullock pulling a wooden plough, farmer behind it -->
      <use href="#w-cow" width="80" height="50" transform="translate(82 10) scale(-1 1)"/>
      <g stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none">
        <line x1="14" y1="16" x2="32" y2="27"/>
        <line x1="28" y1="25" x2="104" y2="52"/>
        <path d="M104 52 L113 63 M104 52 L112 30"/>
      </g>
      <g stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="1 5"><line x1="90" y1="62" x2="150" y2="62"/></g>
      <use href="#w-body" x="110" y="3" width="40" height="60"/>
      <g stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none">
        <line x1="123" y1="20" x2="112" y2="31"/><line x1="137" y1="20" x2="146" y2="8"/>
      </g>
    </symbol>
    <symbol id="w-harvest" viewBox="0 0 48 60">
      <!-- farmer with a sickle and a bundle of crop -->
      <use href="#w-body" width="40" height="60"/>
      <g stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none">
        <line x1="13" y1="17" x2="5" y2="27"/><line x1="27" y1="17" x2="36" y2="24"/>
        <path d="M36 24 Q47 20 44 9 Q41 16 34 15"/>
        <path d="M5 27 L1 13 M5 27 L4 12 M5 27 L8 13" stroke-width="1.8"/>
      </g>
    </symbol>
  </defs></svg>`);

  /* ---------- language ---------- */
  const MR = {
    'brand': 'कृषि प्रणाली', 'nav.organic': 'सेंद्रिय शेती', 'nav.product': 'गांडूळखत', 'nav.enquiry': 'चौकशी',
    'home.kicker': 'कृषि: सर्व समृद्धीदा:', 'home.h1a': 'भरघोस पीक', 'home.h1b': 'उगवते न दिसणाऱ्या', 'home.h1c': 'मातीतून.',
    'digin': 'खोल पाहा', 'ourvermi': 'आमचे गांडूळखत', 'surface': 'पृष्ठभाग', 'below30': '३० सेमीच्या खाली',
    'soil1.h': 'पृष्ठभागाचा थर', 'soil1.p': 'गळलेली पाने, सेंद्रिय कचरा आणि जनावरांचे शेण कुजवण्यास सुरुवात करतात. उपयुक्त सूक्ष्मजीवांना सक्रिय करतात.',
    'soil2.h': 'वरचा मातीचा थर', 'soil2.p': 'झाडांच्या मुळांभोवतीची माती भुसभुशीत करून सुधारतात. मुळांना हवा, पाणी आणि अन्नद्रव्ये मिळण्यास मदत करतात.',
    'soil3.h': 'मधला मातीचा थर', 'soil3.p': 'मातीचे कण एकत्र बांधून मातीची स्थिर रचना तयार करण्यास मदत करतात. मातीची पाणी धरून ठेवण्याची क्षमता वाढवतात.',
    'soil4.h': 'खालचा मातीचा थर', 'soil4.p': 'खोल बोगदे तयार करतात, ज्यामुळे मातीत हवा खेळती राहते. पावसाचे पाणी जमिनीत खोलवर मुरण्यास मदत करतात.',
    'trail.kicker': 'गांडुळाच्या वाटेवर', 'trail.h': 'आपली माती आठवते तशी शेती.', 'trail.sub': 'गांडुळाच्या मागे चला: देशी शेणापासून तुमच्या मातीपर्यंत पाच पायऱ्या.',
    's1.h': 'देशी गाईचे शेण', 's1.p': 'देशी गाईंचे ताजे शेण — इथून सगळी सुरुवात होते.',
    's2.h': 'पालापाचोळा व पिकांचे अवशेष', 's2.p': 'गळलेली पाने आणि पिकांचे अवशेष मिसळले जातात. काहीही वाया जात नाही.',
    's3.h': 'गांडुळांचे काम', 's3.p': 'लाल गांडुळे आठवडाभर हळूहळू सगळे खाऊन त्याचे विघटन करतात.',
    's4.h': 'गांडूळखत तयार', 's4.p': 'काळे, भुसभुशीत, नत्र-स्फुरद-पालाश, सूक्ष्म अन्नद्रव्ये व एन्झाइम्सनी समृद्ध.',
    's5.h': 'तुमच्या मातीत गांडूळखत मिसळा.', 's5.p': 'वाफे आणि कुंड्यांत मिसळा, किंवा मुळांभोवती पसरा.', 'getvermi': 'गांडूळखत घ्या →',
    'chaupal.h': 'झाडाखाली आमच्यासोबत बसा.', 'chaupal.sub': 'आमच्या गावात प्रत्येक चांगला निर्णय चावडीवर होतो. तुमच्या मातीबद्दल काहीही विचारा.',
    'ml.1': 'नमस्कार, मी', 'ml.2': 'गाव', 'ml.3': 'मी पिकवतो', 'ml.4': 'आणि मला हवे आहे', 'ml.5': 'गांडूळखत. मला फोन करा',
    'sendit': 'पाठवा', 'ml.thx': 'धन्यवाद,', 'ml.thx2': 'आम्ही तुम्हाला', 'ml.thx3': 'वर एका दिवसात फोन करू.', 'ml.again': 'आणखी एक चौकशी पाठवा', 'ml.or': 'बोलायचं आहे? फोन करा', 'ml.or2': 'किंवा', 'ml.wa': 'WhatsApp वर मेसेज करा',
    'bag': 'पिशवी', 'crumb.home': 'मुख्यपृष्ठ', 'crumb.products': 'उत्पादने', 'product': 'गांडूळखत', 'badge': '१००% देशी गाईचे शेण',
    'pdp.lede': 'गांडुळांद्वारे १००% देशी गाईचे शेण, पिकांचे अवशेष आणि पालापाचोळा यांपासून तयार केलेले, पोषक घटकांनी समृद्ध असे सेंद्रिय मृदा खत आणि मृदा सुधारक.',
    'tag.slow': 'हळूहळू पोषण', 'tag.burn': 'पिकांना जळत नाही', 'tag.npk': 'N · P · K + सूक्ष्म अन्नद्रव्ये', 'tag.pots': 'कुंडीपासून शेतापर्यंत',
    'choose': 'पॅक निवडा', 'pack.1': 'कुंडी व बाल्कनी', 'pack.5': 'परसबाग · सर्वोत्तम किंमत', 'pack.2': 'गच्ची व लहान वाफे',
    'pack.bulk': 'शेती व रोपवाटिका · किंमत विचारा', 'bulk': 'घाऊक', 'onreq': 'मागणीनुसार', 'total': 'एकूण',
    'buynow': 'आता खरेदी करा', 'addbag': 'पिशवीत टाका', 'delivery': 'डिलिव्हरी', 'delivery.v': 'संपूर्ण महाराष्ट्र · ३–६ दिवस',
    'payment': 'पेमेंट', 'bulkorders': 'घाऊक ऑर्डर', 'bulkorders.v': 'शेती व रोपवाटिकांचे स्वागत',
    'l10': '१० सेमी · हे काय आहे', 'l10.h': 'गांडुळांनी बनवलेले मातीचे अन्न.',
    'l25': '२५ सेमी · मुख्य फायदे', 'l25.h': 'तुमची माती तुमचे आभार मानेल.',
    'b1': 'प्रत्येक पिकाला पोषण', 'b2': 'उत्तम माती घडवते', 'b3': 'सुरक्षित व सौम्य',
    'l40': '४० सेमी · गांडूळ थर', 'l40.h': 'जमिनीखाली बदलणाऱ्या सहा गोष्टी.',
    'details.h': 'उत्पादन माहिती', 'faq.h': 'प्रश्न',
    'madeby': 'कृषि प्रणाली निर्मित', 'what': 'काय', 'what.sub': 'आहे हे?', 'what.h': 'गांडुळांनी बनवलेले मातीचे अन्न.',
    'what.p1': 'गांडूळखत हे एक सेंद्रिय, पोषक घटकांनी समृद्ध असे मातीचे खत आणि मृदा सुधारक आहे. \'रेड विग्लर्स\' (लाल गांडुळे) सारख्या गांडुळांद्वारे शेण, भाजीपाल्याचे अवशेष, पिकांचे अवशेष आणि इतर सेंद्रिय पदार्थांचे विघटन करून हे खत तयार केले जाते.',
    'what.p2': 'या प्रक्रियेतून गडद रंगाचे, भुसभुशीत खत मिळते, जे जमिनीची भौतिक, रासायनिक आणि जैविक गुणवत्ता सुधारते. विशेष म्हणजे, हे खत शेतातील अशा टाकाऊ पदार्थांपासून तयार होते, जे अन्यथा फेकून दिले गेले असते.',
    't.dung': '१००% देशी गाईचे शेण', 't.wigglers': 'लाल गांडुळांनी बनवलेले',
    'why': 'का', 'why.sub': 'वापरावे?', 'why.h': 'तुमची माती तुमचे आभार मानेल.',
    'w1': 'प्रत्येक पिकाला पोषण पुरवते', 'w1.p': 'नायट्रोजन, फॉस्फरस, पोटॅशियम, सूक्ष्म पोषक घटक आणि फायदेशीर एन्झाइम्स.',
    'w2': 'सेंद्रिय कार्बनचे प्रमाण वाढवते', 'w2.p': 'सेंद्रिय पदार्थांची भर घालते, ज्यावर सुपीक जमीन अवलंबून असते.',
    'w3': 'अधिक पाणी धरून ठेवते', 'w3.p': 'विशेषतः सेंद्रिय पदार्थांचे प्रमाण कमी असलेल्या हलक्या जमिनींमध्ये हे उपयुक्त ठरते.',
    'w4': 'जमीन सैल करते', 'w4.p': 'उत्तम पोत आणि हवा खेळती राहण्याची सोय, ज्यामुळे हवा आणि मुळे मुक्तपणे हालचाल करू शकतात.',
    'w5': 'जमिनीतील जीवसृष्टीला जागृत करते', 'w5.p': 'जमिनीखालील उपयुक्त सूक्ष्मजीवांच्या क्रियाशीलतेला चालना देते.',
    'w6': 'सुरक्षित आणि सौम्य', 'w6.p': 'जळजळ न होणारे आणि हळूहळू पोषक घटक देणारे; अगदी घरातील कुंड्या आणि रोपांसाठीही उपयुक्त.',
    'how': 'कसे', 'how.sub': 'वापरावे?', 'how.h': 'थोडेसेही खूप उपयोगी.',
    'h1': 'कुंडी व बाल्कनी', 'h2': 'परसबाग', 'h3': 'फळझाडे', 'h4': 'शेत',
    'when': 'केव्हा टाकावे', 'n1': 'पेरणीपूर्वी', 'n2': 'लागवडीच्या वेळी', 'n3': 'हंगामभर', 'n4': 'पावसाळ्यापूर्वी',
    'tip1': 'टाकल्यानंतर हलके पाणी द्या', 'tip2': 'वापरात नसताना पॅक बंद ठेवा', 'tip3': 'थंड, कोरड्या जागी ठेवा', 'tip4': 'कोणत्याही पिकाला, कोणत्याही टप्प्यावर सुरक्षित',
    'ready': 'तुमच्या मातीसाठी तयार?', 'pack': 'पॅक', 'each': 'प्रत्येकी',
    'yourbag': 'तुमची पिशवी', 'empty': 'तुमची पिशवी रिकामी आहे.', 'subtotal': 'उप-एकूण', 'shipping': 'डिलिव्हरी',
    'checkout': 'ऑर्डर करा', 'backbag': 'पिशवीकडे परत', 'placeorder': 'ऑर्डर पक्की करा', 'thanks': 'ऑर्डर झाली!', 'continue': 'खरेदी सुरू ठेवा',
    'co.details': 'डिलिव्हरीचा तपशील', 'co.name': 'पूर्ण नाव', 'co.phone': 'मोबाईल नंबर', 'co.address': 'पत्ता', 'co.city': 'शहर / गाव', 'co.pin': 'पिन कोड',
    'co.cod': 'कॅश ऑन डिलिव्हरी', 'co.cod.s': 'माल मिळाल्यावर पैसे द्या', 'co.card': 'कार्ड', 'co.card.s': 'डेबिट किंवा क्रेडिट',
    'co.free': 'मोफत', 'co.freeover': 'पेक्षा जास्त ऑर्डरवर मोफत', 'co.remove': 'काढा',
    'co.err': 'ही माहिती आवश्यक आहे', 'co.err.phone': 'योग्य १० अंकी मोबाईल नंबर टाका', 'co.err.pin': '६ अंकी पिन कोड टाका',
    'co.added': 'पिशवीत टाकले', 'co.done': 'ऑर्डर', 'co.call': 'डिलिव्हरी पक्की करण्यासाठी आम्ही या नंबरवर फोन करू:'
  };
  const PH_MR = {
    'ml.phname': 'तुमचे नाव', 'ml.phvillage': 'तुमचे गाव', 'ml.phcrop': 'तुमचे पीक',
    'co.phname': 'उदा. रमेश पाटील', 'co.phphone': '98765 43210', 'co.phaddress': 'घर क्र., गल्ली, खूण', 'co.phcity': 'उदा. बारामती', 'co.phpin': '६ अंकी पिन'
  };
  const i18nNodes = $$('[data-i18n]');
  i18nNodes.forEach(n => n.dataset.en = n.innerHTML);
  $$('[data-ph]').forEach(n => n.dataset.phEn = n.placeholder);
  let lang = store.get('kp-lang', 'en');
  const t = (key, en) => (lang === 'mr' && MR[key]) || en;
  const onLang = [];
  function applyLang() {
    i18nNodes.forEach(n => { n.innerHTML = lang === 'mr' && MR[n.dataset.i18n] ? MR[n.dataset.i18n] : n.dataset.en; });
    $$('[data-ph]').forEach(n => { n.placeholder = lang === 'mr' ? PH_MR[n.dataset.ph] : n.dataset.phEn; });
    document.documentElement.lang = lang === 'mr' ? 'mr' : 'en';
    document.body.classList.toggle('lang-mr', lang === 'mr');
    $$('.js-lang').forEach(b => b.textContent = lang === 'mr' ? 'मराठी ⇄ EN' : 'EN ⇄ मराठी');
    onLang.forEach(fn => fn());
  }
  $$('.js-lang').forEach(b => b.addEventListener('click', () => {
    lang = lang === 'en' ? 'mr' : 'en';
    store.set('kp-lang', lang);
    applyLang();
  }));

  /* ---------- header ---------- */
  const topbar = $('.topbar');
  const onScroll = () => topbar.classList.toggle('is-scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('.burger'), nav = $('#nav');
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded', nav.classList.toggle('is-open')));
  $$('a', nav).forEach(a => a.addEventListener('click', () => { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', false); }));

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2400);
  }

  /* ---------- sloped ground with Warli figures standing on it ----------
     data-hill = "t:y,…" control points (t = 0…1 across the page, y = px from the top of .hill).
     Each figure's data-x is a 0…1 position across the content width. */
  const hills = $$('.hill');
  function layoutHills() {
    hills.forEach(hill => {
      const W = hill.clientWidth, H = hill.clientHeight;
      // keep the slope gentle on narrow screens by flattening the curve towards its lowest point
      const raw = hill.dataset.hill.split(',').map(p => p.split(':').map(Number));
      const base = Math.max(...raw.map(p => p[1])), k = Math.min(1, W / 1100);
      const pts = raw.map(([t, y]) => [t, base - (base - y) * k]);
      const yAt = t => {
        t = Math.min(1, Math.max(0, t));
        let i = 0;
        while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
        const [t0, y0] = pts[i], [t1, y1] = pts[i + 1];
        const u = (t - t0) / (t1 - t0);
        return y0 + (y1 - y0) * (1 - Math.cos(Math.PI * u)) / 2;
      };

      hill._groundAt = x => yAt(x / W);
      let soil = $('.hill__soil', hill);
      if (!soil) { soil = document.createElement('div'); soil.className = 'hill__soil'; hill.prepend(soil); }
      const edge = [];
      for (let k = 0; k <= 80; k++) edge.push(`${(W * k / 80).toFixed(1)}px ${yAt(k / 80).toFixed(1)}px`);
      soil.style.clipPath = `polygon(${edge.join(',')}, ${W}px ${H}px, 0px ${H}px)`;

      const wrapW = Math.min(1180, W - 32), left0 = (W - wrapW) / 2;
      const figs = $$('svg', hill);
      const xs = figs.map(f => +f.dataset.x);
      const lo = Math.min(...xs), hi = Math.max(...xs);
      const spread = W < 860 && hi > lo; // on small screens use the full width
      let lastRight = -Infinity;
      figs.forEach((f, i) => {
        f.classList.remove('is-skip');
        const cs = getComputedStyle(f);
        const w = parseFloat(cs.width), h = parseFloat(cs.height);
        const fx = spread ? (xs[i] - lo) / (hi - lo) : xs[i];
        const cx = Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, left0 + fx * wrapW));
        if (cx - w / 2 < lastRight + 4) { f.classList.add('is-skip'); return; }
        lastRight = cx + w / 2;
        const y = yAt(cx / W);
        const angle = Math.atan2(yAt((cx + 8) / W) - yAt((cx - 8) / W), 16) * 180 / Math.PI;
        f.style.transform = `translate(${(cx - w / 2).toFixed(1)}px, ${(y - h + 3).toFixed(1)}px) rotate(${angle.toFixed(2)}deg)`;
      });
      hill.classList.add('is-ready');
    });
  }
  if (hills.length) {
    layoutHills();
    let raf;
    addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(layoutHills); });
  }

  /* =====================================================
     HOME PAGE
     ===================================================== */

  /* rain falling from the clouds */
  // each cloud has its own .rain strip (as wide as the cloud, starting under it), so the rain moves with the cloud
  const rains = $$('.rain');
  const groundHill = $('.hill--home');
  if (rains.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const kinds = ['', '', 'drop--leaf', 'drop--faint'];
    const drops = [];
    rains.forEach(rain => {
      const count = Math.round(+rain.dataset.drops * (innerWidth < 600 ? 0.6 : 1));
      for (let i = 0; i < count; i++) {
        const d = document.createElement('span');
        // about a third of the drops evaporate part-way down instead of reaching the ground
        const vapor = Math.random() < 0.35;
        d.className = 'drop ' + kinds[i % kinds.length] + (vapor ? ' drop--vapor' : '');
        d.dataset.f = vapor ? (0.3 + Math.random() * 0.35).toFixed(2) : 1;
        d.style.left = (Math.random() * 100).toFixed(1) + '%';
        d.style.setProperty('--s', (0.75 + Math.random() * 0.5).toFixed(2));
        d.style.animationDuration = (2.2 + Math.random() * 1.8).toFixed(2) + 's';
        d.style.animationDelay = (-Math.random() * 4).toFixed(2) + 's';
        d.appendChild(document.createElement('i'));
        rain.appendChild(d);
        drops.push(d);
      }
    });
    // fall distance = from under the cloud down to the soil surface beneath it
    const setDist = () => rains.forEach(rain => {
      const r = rain.getBoundingClientRect();
      let fall = 260;
      if (groundHill?._groundAt) {
        const h = groundHill.getBoundingClientRect();
        fall = h.top + groundHill._groundAt(r.left + r.width / 2 - h.left) - r.top - 8;
      }
      $$('.drop', rain).forEach(d => d.style.setProperty('--d', Math.max(40, Math.round(fall * d.dataset.f)) + 'px'));
    });
    setDist();
    addEventListener('resize', () => setTimeout(setDist, 150));
    document.fonts?.ready.then(setDist);
  }

  /* ---------- big Warli "tree of life" under which the village sits ---------- */
  const bigTree = $('.chaupal__tree');
  if (bigTree) {
    // seeded random so the tree looks the same on every visit
    let seed = 7;
    const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const f1 = n => n.toFixed(1);
    const CX = 380, CY = 270, RX = 272, RY = 240, GROUND = 560;
    // crown = a round, slightly tall oval that narrows towards the bottom, with a clear gap around the trunk
    const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    const inCrown = (x, y) =>
      inEll(x, y, CX, CY, RX, RY) && !(y > 400 && Math.abs(x - CX) < 50 + (y - 400) * 0.7);
    // distance from (x, y) along (dx, dy) to the crown edge
    const toEdge = (x, y, dx, dy) => {
      let s = 0;
      while (s < 500 && inCrown(x + dx * s, y + dy * s)) s += 2;
      return s;
    };
    let limbs = '', spines = '', leaves = '';
    const frond = (x, y, ang, max) => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const L = Math.min(max, toEdge(x, y, dx, dy) * 0.96);
      if (L < 12) return;
      spines += `M${f1(x)} ${f1(y)}L${f1(x + dx * L)} ${f1(y + dy * L)}`;
      for (let s = 5; s < L - 2; s += 5) {
        const px = x + dx * s, py = y + dy * s, ll = 10 * (1 - (s / L) * 0.55);
        for (const side of [-1, 1]) {
          const a2 = ang + side * 0.95;
          leaves += `M${f1(px)} ${f1(py)}l${f1(Math.cos(a2) * ll)} ${f1(Math.sin(a2) * ll)}`;
        }
      }
    };
    const N = 13, SPAN = 100;
    // evenly spread limbs, plus extra ones for the low side branches
    const angles = [...Array(N)].map((_, i) => -SPAN + (2 * SPAN * i) / (N - 1)).concat([-134, -122, -110, 110, 122, 134]);
    angles.forEach((deg, i) => {
      const phi = deg * Math.PI / 180;   // 0 = straight up
      const sy = 440 - Math.max(0, 1 - Math.abs(deg) / SPAN) * 290;
      const reach = toEdge(CX, CY, Math.sin(phi), -Math.cos(phi)) * 0.86;
      const ex = CX + Math.sin(phi) * reach, ey = CY - Math.cos(phi) * reach;
      const qx = CX + (ex - CX) * 0.25, qy = sy - 30 - (sy - ey) * 0.35;
      limbs += `M${CX} ${f1(sy)}Q${f1(qx)} ${f1(qy)} ${f1(ex)} ${f1(ey)}`;
      let side = i % 2 ? 1 : -1;
      for (let t = 0.22; t <= 1.001; t += 0.11) {
        const u = 1 - t;
        const x = u * u * CX + 2 * u * t * qx + t * t * ex, y = u * u * sy + 2 * u * t * qy + t * t * ey;
        const tx = 2 * u * (qx - CX) + 2 * t * (ex - qx), ty = 2 * u * (qy - sy) + 2 * t * (ey - qy);
        const base = Math.atan2(ty, tx);
        frond(x, y, base + side * (0.7 + rnd() * 0.25), 74);
        frond(x, y, base - side * (0.7 + rnd() * 0.25), 60);
        side = -side;
      }
      frond(ex, ey, Math.atan2(ey - CY, ex - CX), 60);
    });
    // trunk, a little wavy and wider at the foot
    const trunkL = [], trunkR = [];
    for (let y = GROUND; y >= 130; y -= 18) {
      const k = (GROUND - y) / (GROUND - 130), w = 15 - k * 11 + (y > GROUND - 40 ? (y - GROUND + 40) * 0.35 : 0), sway = Math.sin(y / 60) * 3;
      trunkL.push(`${f1(CX - w + sway)} ${y}`); trunkR.unshift(`${f1(CX + w + sway)} ${y}`);
    }
    // roots spreading under the ground line
    let roots = '';
    [-1, 1].forEach(sd => [0.25, 0.6, 1].forEach((k, j) => {
      const ex = CX + sd * (60 + k * 230), ey = GROUND + 30 + (2 - j) * 22;
      roots += `M${CX + sd * 6} ${GROUND}Q${f1(CX + sd * (20 + k * 60))} ${f1(ey - 4)} ${f1(ex)} ${f1(ey)}`;
      const mx = (CX + ex) / 2 + sd * 20, my = GROUND + 18 + (2 - j) * 14;
      roots += `M${f1(mx)} ${f1(my)}q${f1(sd * 18)} ${f1(10 + rnd() * 8)} ${f1(sd * 30)} ${f1(18 + rnd() * 10)}`;
    }));
    roots += `M${CX} ${GROUND}q-4 40 4 74`;
    let hills = '';
    [[30, 225], [540, 735]].forEach(([a, b]) => { for (let x = a; x < b;) { const w = 22 + rnd() * 18, h = 9 + rnd() * 10; hills += `M${f1(x)} ${GROUND}l${f1(w / 2)} ${f1(-h)}l${f1(w / 2)} ${f1(h)}Z`; x += w + 2; } });
    const bird = (x, y, s, flip, d) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g class="bird" style="--d:${d}s">
        <path class="bird__wing" d="M-6 -2 L-18 -24 L4 -3 Z M0 -2 L2 -28 L10 -3 Z"/>
        <ellipse cx="0" cy="0" rx="14" ry="4.6"/><circle cx="15" cy="-3" r="4.2"/><path d="M18 -4 L25 -2 L18 -1 Z M-12 0 L-26 -7 L-22 0 L-26 7 Z"/></g></g>`;
    const sit = [-134, -96, -58, 34, 72, 110].map(dx => CX + dx).map(x => `<use href="#w-sit" x="${x}" y="${GROUND - 42}" width="24" height="42"/>`).join('');
    bigTree.innerHTML = `
      <g class="bt-ground"><line x1="16" y1="${GROUND}" x2="744" y2="${GROUND}"/><path class="bt-hills" d="${hills}"/></g>
      <path class="bt-roots" d="${roots}"/>
      <g class="bt-crown">
        <path class="bt-limbs" d="${limbs}"/><path class="bt-spines" d="${spines}"/><path class="bt-leaves" d="${leaves}"/>
      </g>
      <path class="bt-trunk" d="M${trunkL.join('L')}L${trunkR.join('L')}Z"/>
      ${sit}
      <g class="bt-birds">${bird(120, 92, 1, false, 0)}${bird(178, 44, .8, false, -.6)}${bird(240, 40, .7, false, -1.1)}${bird(590, 56, .85, true, -.3)}${bird(664, 104, 1, true, -.9)}${bird(84, 196, .75, false, -1.4)}${bird(694, 214, .8, true, -.2)}</g>`;
  }

  /* ---------- soil layers: an earthworm resting in its burrow, rain seeping down ---------- */
  const strataFx = $('.strata__fx');
  if (strataFx) {
    const SVGNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.classList.add('strata__svg');
    strataFx.appendChild(svg);
    const SEGS = 16;

    function build() {
      const W = strataFx.clientWidth, H = strataFx.clientHeight;
      const small = W < 720;
      const R = small ? 7 : 11, k = small ? 0.8 : 1, bead = 6.5 * k, gap = 10.5 * k;
      svg.setAttribute('width', W); svg.setAttribute('height', H);
      const wrapW = Math.min(1180, W - 32), left0 = (W - wrapW) / 2;
      const xa = small ? W - 62 : left0 + wrapW * 0.66, xb = small ? W - 22 : left0 + wrapW * 0.95;
      // the burrow mouth opens on the ground surface, never up into the village above it
      const mx = small ? xa : left0 + wrapW * 0.85;
      let my = 22;
      if (groundHill?._groundAt) {
        const h = groundHill.getBoundingClientRect(), fx = strataFx.getBoundingClientRect();
        my = Math.max(my, h.top + groundHill._groundAt(mx - h.left) - fx.top + R * 1.6);
      }
      // zig-zag burrow from the bottom of the deepest layer up to the mouth
      const n = small ? 7 : 6, pts = [], top = my + 40;
      for (let i = 0; i < n; i++) pts.push([i % 2 ? xb : xa, H - 70 - i * (H - 70 - top) / (n - 1)]);
      pts.push([mx, my]);
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        d += `C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
      }
      svg.innerHTML = `<path class="strata__tunnel-edge" d="${d}" stroke-width="${R * 2.9 + 6}"/>
        <path class="strata__tunnel" d="${d}" stroke-width="${R * 2.9}"/>
        <path class="strata__path" d="${d}"/><g class="strata__worm"></g>`;
      const path = $('.strata__path', svg), L = path.getTotalLength();
      // one worm in every layer, resting in the burrow where it crosses the middle of that layer
      const worm = $('.strata__worm', svg);
      const wormAt = pos => {
        const at = i => {
          const s = Math.max(0, Math.min(L, pos - i * gap)), a = path.getPointAtLength(s), b = path.getPointAtLength(Math.min(L, s + 2));
          const ang = Math.atan2(b.y - a.y, b.x - a.x), wig = Math.sin(s * 0.06) * bead * 0.6;
          return { x: a.x - Math.sin(ang) * wig, y: a.y + Math.cos(ang) * wig, ang };
        };
        // tail first so the head is drawn on top
        let html = '';
        for (let i = SEGS - 1; i >= 1; i--) {
          const p = at(i);
          html += `<circle class="seg" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${bead.toFixed(1)}"/>`;
        }
        const h = at(0);
        return html + `<g class="worm-head" transform="translate(${h.x.toFixed(1)} ${h.y.toFixed(1)}) rotate(${(h.ang * 180 / Math.PI).toFixed(1)})">
          <circle class="seg" r="${11 * k}"/>
          <circle class="eye" cx="${3 * k}" cy="${-4 * k}" r="${2.6 * k}"/><circle class="eye" cx="${3 * k}" cy="${4 * k}" r="${2.6 * k}"/>
          <circle class="pupil" cx="${4 * k}" cy="${-4 * k}" r="${1.3 * k}"/><circle class="pupil" cx="${4 * k}" cy="${4 * k}" r="${1.3 * k}"/>
          <path class="smile" d="M${7.5 * k} ${-3 * k} Q${9.5 * k} 0 ${7.5 * k} ${3 * k}"/></g>`;
      };
      const samples = [];
      for (let s = 0; s <= L; s += 4) samples.push([s, path.getPointAtLength(s).y]);
      worm.innerHTML = $$('.stratum').map(st => {
        const mid = st.offsetTop + st.offsetHeight / 2 - strataFx.offsetTop;
        const [s] = samples.reduce((best, c) => Math.abs(c[1] - mid) < Math.abs(best[1] - mid) ? c : best);
        return wormAt(Math.min(L - 20, s + SEGS * gap / 2));
      }).join('');
    }

    build();
    let rz;
    addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(build, 150); });
    document.fonts?.ready.then(build);

    // a drop that lands sometimes carries on into the soil, right where it fell; a few go really deep
    let live = 0;
    $$('.rain .drop:not(.drop--vapor)').forEach(drop => drop.addEventListener('animationiteration', () => {
      if (live > 6 || Math.random() > 0.2 || !groundHill?._groundAt) return;
      const rain = drop.parentElement.getBoundingClientRect(), fx = strataFx.getBoundingClientRect(), h = groundHill.getBoundingClientRect();
      const fall = parseFloat(drop.style.getPropertyValue('--d')) || 0;
      const x = rain.left + rain.width * parseFloat(drop.style.left) / 100 - fall * 0.4;
      const y = h.top + groundHill._groundAt(x - h.left);
      if (y > fx.bottom || y < fx.top - 40) return;
      const deep = Math.random() < 0.35, dist = fx.height * (deep ? 0.55 + Math.random() * 0.4 : 0.08 + Math.random() * 0.3);
      const seep = document.createElement('span');
      seep.className = 'seep';
      seep.style.left = (x - fx.left).toFixed(1) + 'px';
      seep.style.top = (y - fx.top).toFixed(1) + 'px';
      seep.style.setProperty('--d', Math.round(dist) + 'px');
      seep.style.setProperty('--s', drop.style.getPropertyValue('--s') || 1);
      seep.style.animationDuration = (3 + dist / 45).toFixed(2) + 's';
      seep.appendChild(document.createElement('i'));
      seep.addEventListener('animationend', () => { seep.remove(); live--; });
      strataFx.appendChild(seep);
      live++;
    }));
  }

  /* earthworm trail: draws itself as you scroll.
     Desktop uses the fixed SVG path; on phones the worm is rebuilt to zig-zag
     left → right → left past each step, and the soil bands hold 2 · 2 · 1 steps. */
  const trail = $('#trail');
  if (trail) {
    const stage = $('.trail__stage', trail);
    const steps = $$('.step', trail);
    const SVGNS = 'http://www.w3.org/2000/svg';
    const desk = { reveal: $('#trailReveal') };
    desk.len = desk.reveal.getTotalLength();
    desk.reveal.style.strokeDasharray = desk.len;
    const stops = [0.12, 0.27, 0.5, 0.7, 0.88]; // fraction of the desktop path where each step sits
    let mob = null;

    const buildMobile = () => {
      $('.trail__mobile', stage)?.remove();
      mob = null;
      if (innerWidth > 860) { trail.style.removeProperty('--b1'); trail.style.removeProperty('--b2'); return; }
      const W = stage.clientWidth, R = 17, xL = R + 6, xR = W - R - 6;
      const pts = steps.map((s, i) => ({ x: i % 2 ? xR : xL, top: s.offsetTop + 20, bot: s.offsetTop + s.offsetHeight, out: i % 2 ? 1 : -1 }));
      let d = `M ${xL} ${pts[0].top - 46} Q ${xL + 12} ${pts[0].top - 24} ${xL} ${pts[0].top}`;
      pts.forEach((p, i) => {
        if (i) {
          const q = pts[i - 1], g = p.top - q.bot;
          d += ` C ${q.x} ${q.bot + g * 0.9} ${p.x} ${p.top - g * 0.9} ${p.x} ${p.top}`;
        }
        d += ` Q ${p.x + p.out * 12} ${(p.top + p.bot) / 2} ${p.x} ${p.bot}`;
      });
      const last = pts[pts.length - 1];
      d += ` C ${last.x} ${last.bot + 30} ${W * 0.45} ${last.bot + 20} ${W * 0.4} ${last.bot + 40}`;

      const svg = document.createElementNS(SVGNS, 'svg');
      svg.setAttribute('class', 'trail__mobile');
      svg.setAttribute('width', W); svg.setAttribute('height', stage.offsetHeight);
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = `
        <defs><mask id="trailMaskM" maskUnits="userSpaceOnUse" x="-20" y="-80" width="${W + 40}" height="${stage.offsetHeight + 160}">
          <path class="trail__reveal" d="${d}"/></mask></defs>
        <g mask="url(#trailMaskM)">
          <path class="trail__beads" d="${d}"/>
          <circle cx="${xL}" cy="${pts[0].top - 46}" r="8" fill="#eba487"/>
          <circle cx="${W * 0.4}" cy="${last.bot + 40}" r="10" fill="#eba487"/>
        </g>
        <g class="trail__nums">${pts.map((p, i) => `<circle cx="${p.x}" cy="${p.top}" r="${R}"/><text x="${p.x}" y="${p.top + 5}">${i + 1}</text>`).join('')}</g>`;
      stage.prepend(svg);
      const reveal = $('.trail__reveal', svg);
      mob = { reveal, len: reveal.getTotalLength() };
      reveal.style.strokeDasharray = mob.len;

      // soil band edges: between steps 2|3 and 4|5
      const off = stage.offsetTop;
      const mid = (a, b) => off + (steps[a].offsetTop + steps[a].offsetHeight + steps[b].offsetTop) / 2;
      trail.style.setProperty('--b1', mid(1, 2) + 'px');
      trail.style.setProperty('--b2', mid(3, 4) + 'px');
    };

    const update = () => {
      const r = trail.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / (r.height * 0.85)));
      const path = mob || desk;
      path.reveal.style.strokeDashoffset = path.len * (1 - p);
      steps.forEach((s, i) => s.classList.toggle('is-in',
        mob ? s.getBoundingClientRect().top < innerHeight * 0.85 : p >= stops[i] - 0.06));
    };
    const relayout = () => { buildMobile(); update(); };
    addEventListener('scroll', update, { passive: true });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(relayout, 120); });
    relayout();
    document.fonts?.ready.then(relayout);
  }

  /* sentence enquiry form */
  const madlib = $('#madlib');
  if (madlib) {
    const field = n => madlib.elements.namedItem(n);
    const phone = field('kp_mobile'), qtyIn = field('kp_qty');
    const err = $('#mlErr');
    // the quantity box grows with the number so "kg" sits right after it
    const ctx = document.createElement('canvas').getContext('2d');
    const fitQty = () => {
      if (!qtyIn.value) { qtyIn.style.width = ''; return; }
      const cs = getComputedStyle(qtyIn);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      qtyIn.style.width = Math.ceil(ctx.measureText(qtyIn.value).width + 14) + 'px';
    };
    const digitsOnly = (f, max) => f.addEventListener('input', () => { f.value = f.value.replace(/\D/g, '').slice(0, max); });
    digitsOnly(phone, 10);
    digitsOnly(qtyIn, 6);
    qtyIn.addEventListener('input', fitQty);
    if (new URLSearchParams(location.search).get('need') === 'bulk') { qtyIn.value = '100'; fitQty(); }

    madlib.addEventListener('submit', e => {
      e.preventDefault();
      const bad = $$('input', madlib).filter(f => { f.value = f.value.trim(); return !f.checkValidity() || (f === qtyIn && !(+f.value > 0)); });
      if (bad.length) {
        err.textContent = bad[0] === phone && phone.value
          ? 'Please enter a valid 10-digit mobile number.'
          : 'Please fill in the blanks.';
        bad[0].focus();
        return;
      }
      err.textContent = '';
      const data = {
        name: field('kp_person').value, village: field('kp_place').value, crop: field('kp_crop').value,
        quantity: qtyIn.value + ' kg', phone: '+91 ' + phone.value, at: new Date().toISOString()
      };
      const list = store.get('kp-enquiries', []);
      list.push(data);
      store.set('kp-enquiries', list);
      toSheet('enquiry', data);
      $('#mlName').textContent = data.name;
      $('#mlPhone').textContent = data.phone;
      madlib.hidden = true; $('#mlDone').hidden = false;
      madlib.reset(); fitQty();
    });
    $('#mlAgain').addEventListener('click', () => { $('#mlDone').hidden = true; madlib.hidden = false; field('kp_person').focus(); });
  }

  /* =====================================================
     PRODUCT PAGE
     ===================================================== */
  const PACKS = {
    '1kg':  { label: '1 kg',  price: 99,   img: 'assets/pack-hand.jpg' },
    '2kg':  { label: '2 kg',  price: 189,  img: 'assets/pack-two.jpg' },
    '5kg':  { label: '5 kg',  price: 399,  img: 'assets/pack-garden.jpg' }
  };
  const FREE_SHIP_OVER = 499, SHIP_FEE = 49;

  /* gallery */
  const mainImg = $('#mainImg');
  if (mainImg) {
    $$('#thumbs button').forEach(b => b.addEventListener('click', () => {
      if (b.classList.contains('is-active')) return;
      $$('#thumbs button').forEach(x => x.classList.remove('is-active'));
      b.classList.add('is-active');
      mainImg.classList.add('fade');
      setTimeout(() => { mainImg.src = b.dataset.src; mainImg.alt = $('img', b).alt; }, 180);
    }));
    mainImg.addEventListener('load', () => mainImg.classList.remove('fade'));
  }

  /* pack + quantity */
  const packsEl = $('#packs');
  let pack = '5kg', qty = 1;
  function updateTotals() {
    if (!packsEl) return;
    const bulk = pack === 'bulk';
    const [minus, plus] = $$('#stepper button');
    $('#qty').textContent = qty;
    minus.disabled = bulk || qty <= 1;
    plus.disabled = bulk || qty >= 99;
    const onReq = t('onreq', 'On request');
    const total = bulk ? onReq : rupee(PACKS[pack].price * qty);
    $('#total').textContent = total;
    $$('.js-price').forEach(e => e.textContent = bulk ? t('nav.enquiry', 'Enquiry') : total);
    $('#ctaPack').textContent = bulk ? t('bulk', 'Bulk') : PACKS[pack].label;
    $('#ctaUnit').textContent = bulk ? onReq : rupee(PACKS[pack].price);
    $('#addBag').disabled = bulk;
  }
  onLang.push(updateTotals);
  if (packsEl) {
    $$('.pack', packsEl).forEach(p => p.addEventListener('click', () => {
      $$('.pack', packsEl).forEach(x => { x.classList.remove('is-active'); x.setAttribute('aria-checked', 'false'); });
      p.classList.add('is-active'); p.setAttribute('aria-checked', 'true');
      pack = p.dataset.pack;
      updateTotals();
    }));
    $$('#stepper button').forEach(b => b.addEventListener('click', () => {
      qty = Math.min(99, Math.max(1, qty + Number(b.dataset.step)));
      updateTotals();
    }));
  }

  /* bag */
  const drawer = $('#bag');
  let bag = store.get('kp-bag', {});
  Object.keys(bag).forEach(k => { if (!PACKS[k]) delete bag[k]; });
  const bagCount = () => Object.values(bag).reduce((a, b) => a + b, 0);
  const subtotal = () => Object.entries(bag).reduce((s, [k, q]) => s + PACKS[k].price * q, 0);
  const shipping = () => (subtotal() === 0 || subtotal() >= FREE_SHIP_OVER ? 0 : SHIP_FEE);

  function renderBag() {
    if (!drawer) return;
    $('#bagCount').textContent = bagCount();
    const entries = Object.entries(bag);
    $('#bagList').innerHTML = entries.map(([k, q]) => `
      <li data-k="${k}">
        <img src="${PACKS[k].img}" alt="">
        <div><b>${t('product', 'Vermicompost')} · ${PACKS[k].label}</b><small>${rupee(PACKS[k].price)} ${t('each', 'each')}</small>
          <div class="mini"><button data-d="-1" aria-label="Decrease">−</button><span>${q}</span><button data-d="1" aria-label="Increase">+</button></div>
        </div>
        <div style="text-align:right"><b>${rupee(PACKS[k].price * q)}</b><button class="rm">${t('co.remove', 'Remove')}</button></div>
      </li>`).join('');
    $('#bagEmpty').hidden = entries.length > 0;
    if (!$('#bagView').hidden) $('#bagFoot').hidden = entries.length === 0;
    const ship = shipping();
    $('#bagSubtotal').textContent = rupee(subtotal());
    const free = t('co.free', 'Free');
    $('#bagShip').textContent = subtotal() === 0 ? '—' : !ship ? free
      : lang === 'mr' ? `${rupee(ship)} (${rupee(FREE_SHIP_OVER)} ${t('co.freeover')})` : `${rupee(ship)} (free over ${rupee(FREE_SHIP_OVER)})`;
    $('#bagTotal').textContent = $('#coTotal').textContent = rupee(subtotal() + ship);

    // order summary shown at the top of the checkout form
    $('#summary').innerHTML = entries.map(([k, q]) => `
      <div class="summary__row">
        <img src="${PACKS[k].img}" alt="">
        <div><b>${t('product', 'Vermicompost')} · ${PACKS[k].label}</b><small>${q} × ${rupee(PACKS[k].price)}</small></div>
        <span>${rupee(PACKS[k].price * q)}</span>
      </div>`).join('') + `
      <div class="summary__sums">
        <div class="sum"><span>${t('subtotal', 'Subtotal')}</span><b>${rupee(subtotal())}</b></div>
        <div class="sum sum--muted"><span>${t('shipping', 'Delivery')}</span><span>${ship ? rupee(ship) : free}</span></div>
      </div>`;
  }
  onLang.push(renderBag);
  function saveBag() { store.set('kp-bag', bag); renderBag(); }
  function addToBag(k, q) {
    bag[k] = Math.min(99, (bag[k] || 0) + q);
    saveBag();
    const btn = $('#bagBtn');
    btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
  }

  if (drawer) {
    const overlay = $('#overlay');
    let lastFocus = null;
    // one view at a time: bag, checkout or done
    const view = v => {
      $('#bagView').hidden = v !== 'bag';
      $('#checkout').hidden = v !== 'co';
      $('#orderDone').hidden = v !== 'done';
      $('#bagFoot').hidden = v !== 'bag' || !bagCount();
      $('#hBag').hidden = v === 'co'; $('#hCo').hidden = v !== 'co';
    };
    const showBag = () => { view('bag'); renderBag(); };
    const showCheckout = () => {
      if (!bagCount()) return;
      view('co'); renderBag();
      $('#checkout').scrollTop = 0;
      setTimeout(() => $('#checkout input').focus({ preventScroll: true }), 320);
    };
    const openDrawer = () => {
      lastFocus = document.activeElement;
      showBag();
      overlay.hidden = false;
      requestAnimationFrame(() => { overlay.classList.add('is-open'); drawer.classList.add('is-open'); });
      drawer.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      setTimeout(() => $('.x', drawer).focus(), 60);
    };
    const closeDrawer = () => {
      overlay.classList.remove('is-open'); drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
      setTimeout(() => { overlay.hidden = true; }, 250);
      lastFocus?.focus?.();
    };

    $('#bagBtn').addEventListener('click', openDrawer);
    overlay.addEventListener('click', closeDrawer);
    $$('[data-close]', drawer).forEach(b => b.addEventListener('click', closeDrawer));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer(); });
    $('#toCheckout').addEventListener('click', showCheckout);
    $('#backToBag').addEventListener('click', showBag);

    $('#bagList').addEventListener('click', e => {
      const li = e.target.closest('li'); if (!li) return;
      const k = li.dataset.k;
      if (e.target.matches('.rm')) delete bag[k];
      else if (e.target.dataset.d) { bag[k] += Number(e.target.dataset.d); if (bag[k] < 1) delete bag[k]; }
      else return;
      saveBag();
    });

    $('#addBag').addEventListener('click', () => {
      if (pack === 'bulk') return;
      addToBag(pack, qty);
      toast(lang === 'mr' ? `${qty} × ${PACKS[pack].label} ${t('co.added')}` : `Added ${qty} × ${PACKS[pack].label} to bag`);
    });
    const buyNow = () => {
      if (pack === 'bulk') { location.href = 'index.html?need=bulk#enquiry'; return; }
      addToBag(pack, qty);
      openDrawer(); showCheckout();
    };
    $('#buyNow').addEventListener('click', buyNow);
    $('#buyNow2').addEventListener('click', buyNow);

    /* checkout form */
    const co = $('#checkout');
    $$('input, textarea', co).forEach(f => f.addEventListener('input', () => {
      if (f.inputMode === 'numeric') f.value = f.value.replace(/\D/g, '');
      // mobile reads as 98765 43210
      if (f.name === 'kp_phone' && f.value.length > 5) f.value = f.value.slice(0, 5) + ' ' + f.value.slice(5, 10);
      if (f.classList.contains('invalid') && f.checkValidity()) {
        f.classList.remove('invalid');
        if (f.nextElementSibling?.classList.contains('err')) f.nextElementSibling.remove();
      }
    }));
    co.addEventListener('submit', e => {
      e.preventDefault();
      $$('.err', co).forEach(x => x.remove());
      let ok = true;
      $$('input:not([type=radio]), textarea', co).forEach(f => {
        f.classList.remove('invalid');
        if (f.checkValidity() && f.value.trim()) return;
        ok = false;
        f.classList.add('invalid');
        const s = document.createElement('span');
        s.className = 'err';
        const MSG = { kp_phone: t('co.err.phone', 'Enter a valid 10-digit mobile number'), kp_pin: t('co.err.pin', 'Enter a 6-digit PIN code') };
        s.textContent = (f.value.trim() && MSG[f.name]) || t('co.err', 'This field is required');
        f.after(s);
      });
      if (!ok) { $('.invalid', co).focus(); return; }
      const data = Object.fromEntries([...new FormData(co)].map(([k, v]) => [k.replace(/^kp_/, ''), v]));
      const id = 'KP' + Date.now().toString().slice(-6);
      const total = subtotal() + shipping();
      const orders = store.get('kp-orders', []);
      orders.push({ id, ...data, items: { ...bag }, total, at: new Date().toISOString() });
      store.set('kp-orders', orders);
      $('#orderMsg').textContent = lang === 'mr'
        ? `${t('co.done')} ${id} · ${rupee(total)} · ${data.pay}. ${t('co.call')} ${data.phone}.`
        : `Order ${id} · ${rupee(total)} via ${data.pay}. We'll call ${data.phone} to confirm delivery to ${data.city}.`;
      toSheet('order', {
        id, ...data, phone: '+91 ' + data.phone,
        items: Object.entries(bag).map(([k, q]) => `${PACKS[k].label} × ${q}`).join(', '),
        subtotal: subtotal(), shipping: shipping(), total, message: $('#orderMsg').textContent, at: new Date().toISOString()
      });
      bag = {}; saveBag(); co.reset();
      view('done');
    });
  }

  /* faq: one open at a time */
  $$('#faq .faq__q').forEach(q => q.addEventListener('click', () => {
    const item = q.parentElement, open = !item.classList.contains('is-open');
    $$('#faq .faq__item').forEach(it => {
      const on = it === item && open;
      it.classList.toggle('is-open', on);
      $('.faq__q', it).setAttribute('aria-expanded', on);
    });
  }));

  applyLang();
  renderBag();
})();
