import React from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { imageUrl } from '../utils/imageUrl.js';

/** Converted from the supplied index.html; original wording and structure retained. */
export default function HomePage() {
  return (
    <div className="reference-home">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <section className="reference-hero scheme-carousel" id="yojana" data-carousel="" data-interval="7000" aria-label="UWCDS की सात योजनाएँ">
    <div className="scheme-carousel-track">
      <article className="scheme-carousel-slide slide-active" data-slide="" aria-hidden="false">
        <div className="reference-hero-photo" aria-hidden="true"><img src={imageUrl('p7.jpeg')} alt="" fetchpriority="high" /></div>
        <div className="reference-container reference-hero-inner">
          <div className="reference-hero-copy">
            <p className="reference-hero-eyebrow">UWCDS · एकल महिला स्वरोजगार</p>
            <h1 id="scheme-slide-title-1">मुख्यमंत्री एकल महिला<br /><span>स्वरोजगार योजना</span></h1>
            <p className="reference-hero-lede">अपने चुने हुए व्यवसाय की स्थापना के लिए आर्थिक सहायता प्राप्त करें।</p>
            <div className="reference-hero-actions"> <a className="reference-button reference-button-primary" href="/registration"><i className="fa-solid fa-pen-to-square" aria-hidden="true"></i> आवेदन करें</a> <a className="reference-button reference-button-outline" href="/login">आवेदक लॉगिन</a> <a className="reference-button reference-button-outline" href="#yojana">योजना की जानकारी</a> </div>
            <div className="reference-hero-stats" aria-label="मुख्यमंत्री एकल महिला स्वरोजगार योजना की मुख्य जानकारी">
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-indian-rupee-sign" aria-hidden="true"></i></span>
                <p><strong>अधिकतम<br />₹1.5 लाख</strong><small>तक सहायता</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-percent" aria-hidden="true"></i></span>
                <p><strong>25% लाभार्थी</strong><small>अंशदान</small></p>
              </div>
              <div>
                <span className="reference-stat-icon reference-check"><i className="fa-solid fa-check" aria-hidden="true"></i></span>
                <p><strong>सरल आवेदन</strong><small>प्रक्रिया</small></p>
              </div>
            </div>
          </div>
        </div>
      </article>
      <article className="scheme-carousel-slide" data-slide="" aria-hidden="true">
        <div className="reference-hero-photo" aria-hidden="true"><img data-src={imageUrl('p5.jpeg')} alt="" loading="lazy" /></div>
        <div className="reference-container reference-hero-inner">
          <div className="reference-hero-copy">
            <p className="reference-hero-eyebrow">UWCDS · महिला विकास</p>
            <h1 id="scheme-slide-title-2">उत्तराखण्ड महिला<br /><span>समेकित विकास योजना</span></h1>
            <p className="reference-hero-lede">महिलाओं की भागीदारी, नेतृत्व और आजीविका को बढ़ावा देने वाली परियोजनाएँ।</p>
            <div className="reference-hero-actions"><a className="reference-button reference-button-primary" href="/uttarakhand-mahila-samekit-vikas-yojana">योजना विवरण देखें <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></a></div>
            <div className="reference-hero-stats" aria-label="उत्तराखण्ड महिला समेकित विकास योजना के प्रमुख आँकड़े">
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-diagram-project" aria-hidden="true"></i></span>
                <p><strong>43</strong><small>संचालित परियोजनाएँ</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-people-group" aria-hidden="true"></i></span>
                <p><strong>757</strong><small>संचालित समूह</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-users" aria-hidden="true"></i></span>
                <p><strong>11,357</strong><small>वर्तमान लाभार्थी</small></p>
              </div>
            </div>
          </div>
        </div>
      </article>
      <article className="scheme-carousel-slide" data-slide="" aria-hidden="true">
        <div className="reference-hero-photo" aria-hidden="true"><img data-src={imageUrl('p9.jpeg')} alt="" loading="lazy" /></div>
        <div className="reference-container reference-hero-inner">
          <div className="reference-hero-copy">
            <p className="reference-hero-eyebrow">UWCDS · कौशल और आजीविका</p>
            <h1 id="scheme-slide-title-3">मुख्यमंत्री महिला<br /><span>सतत आजीविका योजना</span></h1>
            <p className="reference-hero-lede">प्रशिक्षण और परिसंपत्ति सहायता से महिलाओं को स्वावलंबन की ओर बढ़ाना।</p>
            <div className="reference-hero-actions"><a className="reference-button reference-button-primary" href="/mukhyamantri-mahila-satat-ajivika-yojana">योजना विवरण देखें <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></a></div>
            <div className="reference-hero-stats" aria-label="मुख्यमंत्री महिला सतत आजीविका योजना के प्रमुख आँकड़े">
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-users" aria-hidden="true"></i></span>
                <p><strong>5,859</strong><small>कुल लाभार्थी</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-indian-rupee-sign" aria-hidden="true"></i></span>
                <p><strong>₹1,000</strong><small>प्रशिक्षण छात्रवृत्ति</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-toolbox" aria-hidden="true"></i></span>
                <p><strong>₹50,000</strong><small>अधिकतम परिसम्पत्ति अनुदान</small></p>
              </div>
            </div>
          </div>
        </div>
      </article>
      <article className="scheme-carousel-slide" data-slide="" aria-hidden="true">
        <div className="reference-hero-photo" aria-hidden="true"><img data-src={imageUrl('p10.jpeg')} alt="" loading="lazy" /></div>
        <div className="reference-container reference-hero-inner">
          <div className="reference-hero-copy">
            <p className="reference-hero-eyebrow">UWCDS · स्वास्थ्य और स्वच्छता</p>
            <h1 id="scheme-slide-title-4">मेरी सहेली<br /><span>सैनेटरी नैपकिन योजना</span></h1>
            <p className="reference-hero-lede">किशोरियों और महिलाओं के लिए सुरक्षित, सुलभ मासिक धर्म स्वच्छता सामग्री।</p>
            <div className="reference-hero-actions"><a className="reference-button reference-button-primary" href="/meri-saheli-sanitary-napkin-yojana">योजना विवरण देखें <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></a></div>
            <div className="reference-hero-stats" aria-label="मेरी सहेली सैनेटरी नैपकिन योजना के प्रमुख आँकड़े">
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-pump-soap" aria-hidden="true"></i></span>
                <p><strong>10,013</strong><small>वेंडिंग मशीनें · 2023-24</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-box" aria-hidden="true"></i></span>
                <p><strong>लगभग 7.73 करोड़</strong><small>नैपकिन वितरित · 2025-26 तक</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-indian-rupee-sign" aria-hidden="true"></i></span>
                <p><strong>₹2.50/पैड</strong><small>वितरण दर · 2024-25 से</small></p>
              </div>
            </div>
          </div>
        </div>
      </article>
      <article className="scheme-carousel-slide" data-slide="" aria-hidden="true">
        <div className="reference-hero-photo" aria-hidden="true"><img data-src={imageUrl('p8.jpeg')} alt="" loading="lazy" /></div>
        <div className="reference-container reference-hero-inner">
          <div className="reference-hero-copy">
            <p className="reference-hero-eyebrow">UWCDS · आंगनवाड़ी कर्मियों का कल्याण</p>
            <h1 id="scheme-slide-title-5">आंगनवाड़ी<br /><span>कल्याण कोष</span></h1>
            <p className="reference-hero-lede">कोष के उद्देश्य और उपलब्ध आधिकारिक जानकारी को सरल रूप में जानें।</p>
            <div className="reference-hero-actions"><a className="reference-button reference-button-primary" href="/anganwadi-kalyan-kosh">योजना विवरण देखें <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></a></div>
            <div className="reference-hero-stats" aria-label="आंगनवाड़ी कल्याण कोष की जानकारी">
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-indian-rupee-sign" aria-hidden="true"></i></span>
                <p><strong>पुष्टि आवश्यक</strong><small>सहायता राशि</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-user-check" aria-hidden="true"></i></span>
                <p><strong>पुष्टि आवश्यक</strong><small>पात्रता</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-file-lines" aria-hidden="true"></i></span>
                <p><strong>विभागीय निर्देश</strong><small>आवेदन प्रक्रिया</small></p>
              </div>
            </div>
          </div>
        </div>
      </article>
      <article className="scheme-carousel-slide" data-slide="" aria-hidden="true">
        <div className="reference-hero-photo" aria-hidden="true"><img data-src={imageUrl('p6.jpeg')} alt="" loading="lazy" /></div>
        <div className="reference-container reference-hero-inner">
          <div className="reference-hero-copy">
            <p className="reference-hero-eyebrow">UWCDS · बाल विकास और शिक्षा</p>
            <h1 id="scheme-slide-title-6">बाल कल्याण निधि<br /><span>किशोरी बालिका प्रोत्साहन</span></h1>
            <p className="reference-hero-lede">बच्चों के सर्वांगीण विकास और बालिकाओं की शिक्षा को प्रोत्साहित करने की पहल।</p>
            <div className="reference-hero-actions"><a className="reference-button reference-button-primary" href="/bal-kalyan-nidhi">योजना विवरण देखें <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></a></div>
            <div className="reference-hero-stats" aria-label="बाल कल्याण निधि के प्रमुख आँकड़े">
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-calendar" aria-hidden="true"></i></span>
                <p><strong>2006</strong><small>निधि स्थापना वर्ष</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-mobile-screen-button" aria-hidden="true"></i></span>
                <p><strong>149</strong><small>बालिकाएँ · 11 अक्टूबर 2026</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-award" aria-hidden="true"></i></span>
                <p><strong>2,178</strong><small>लाभार्थी · 2020-26</small></p>
              </div>
            </div>
          </div>
        </div>
      </article>
      <article className="scheme-carousel-slide" data-slide="" aria-hidden="true">
        <div className="reference-hero-photo" aria-hidden="true"><img data-src={imageUrl('p8.jpeg')} alt="" loading="lazy" /></div>
        <div className="reference-container reference-hero-inner">
          <div className="reference-hero-copy">
            <p className="reference-hero-eyebrow">UWCDS · महिला एवं बाल कल्याण</p>
            <h1 id="scheme-slide-title-7">मुख्यमंत्री महिला एवं बाल<br /><span>बहुमुखी निधि</span></h1>
            <p className="reference-hero-lede">इस निधि के उद्देश्य और नवीनतम विभागीय दिशा-निर्देश देखें।</p>
            <div className="reference-hero-actions"><a className="reference-button reference-button-primary" href="/mukhyamantri-mahila-bal-bahumukhi-nidhi">योजना विवरण देखें <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></a></div>
            <div className="reference-hero-stats" aria-label="मुख्यमंत्री महिला एवं बाल बहुमुखी निधि की जानकारी">
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-indian-rupee-sign" aria-hidden="true"></i></span>
                <p><strong>पुष्टि आवश्यक</strong><small>सहायता राशि</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-user-check" aria-hidden="true"></i></span>
                <p><strong>पुष्टि आवश्यक</strong><small>पात्रता</small></p>
              </div>
              <div>
                <span className="reference-stat-icon"><i className="fa-solid fa-file-lines" aria-hidden="true"></i></span>
                <p><strong>विभागीय निर्देश</strong><small>आवेदन प्रक्रिया</small></p>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
    <button className="scheme-carousel-arrow scheme-carousel-previous" type="button" data-previous="" aria-label="पिछली योजना"><i className="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
    <button className="scheme-carousel-arrow scheme-carousel-next" type="button" data-next="" aria-label="अगली योजना"><i className="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
    <div className="scheme-carousel-pagination" role="group" aria-label="योजना चुनें"> <button type="button" data-go-to="0" aria-label="मुख्यमंत्री एकल महिला स्वरोजगार योजना" aria-pressed="true" className="is-current"></button> <button type="button" data-go-to="1" aria-label="उत्तराखण्ड महिला समेकित विकास योजना" aria-pressed="false"></button> <button type="button" data-go-to="2" aria-label="मुख्यमंत्री महिला सतत आजीविका योजना" aria-pressed="false"></button> <button type="button" data-go-to="3" aria-label="मेरी सहेली सैनेटरी नैपकिन योजना" aria-pressed="false"></button> <button type="button" data-go-to="4" aria-label="आंगनवाड़ी कल्याण कोष" aria-pressed="false"></button> <button type="button" data-go-to="5" aria-label="बाल कल्याण निधि" aria-pressed="false"></button> <button type="button" data-go-to="6" aria-label="मुख्यमंत्री महिला एवं बाल बहुमुखी निधि" aria-pressed="false"></button> </div>
  </section>
  <section className="home-dashboard" aria-label="विभागीय जानकारी और नवीनतम अपडेट्स">
    <div className="reference-container home-dashboard-grid">
      <div className="home-dashboard-left">
        <div className="home-leaders" aria-label="विभागीय अधिकारी">
          <article className="home-leader-card">
            <img src={imageUrl('p3.png')} alt="श्री चन्द्रेश कुमार यादव, सचिव" loading="lazy" />
            <div>
              <h2>श्री चन्द्रेश कुमार यादव (आई.ए.एस.)</h2>
              <p className="home-card-eyebrow">सचिव, महिला सशक्तीकरण एवं बाल विकास विभाग , </p>
              <p className="home-card-eyebrow">अध्यक्ष, प्रबंध कार्यकारिणी एवं
उपाध्यक्ष, महासभा, </p>
              <p> उत्तराखंड महिला एवं बाल विकास समिति </p>
            </div>
          </article>
          <article className="home-leader-card">
            <img src={imageUrl('p1.png')} alt="श्री बंशी लाल राणा, निदेशक" loading="lazy" />
            <div>
              <h2>श्री बंशी लाल राणा (आई.ए.एस.)</h2>
              <p className="home-card-eyebrow">निदेशक</p>
              <p className="home-card-eyebrow">महिला सशक्तीकरण एवं बाल विकास विभाग<br />उत्तराखंड</p>
              <p className="home-card-eyebrow"> उपाध्यक्ष, प्रबंध कार्यकारिणी एवं कार्यकारी सचिव महासभा </p>
              <p className="home-card-eyebrow"> उत्तराखंड महिला एवं बाल विकास समिति </p>
            </div>
          </article>
        </div>
        <section className="home-dashboard-card" aria-labelledby="home-quick-links-title">
          <div className="home-dashboard-card-heading">
            <span className="home-dashboard-icon" aria-hidden="true"><i className="fa-solid fa-bolt"></i></span>
            <h2 id="home-quick-links-title">त्वरित लिंक <span>Quick Links</span></h2>
          </div>
          <ul className="home-shortcut-list">
            <li><a href="#yojana"><i className="fa-solid fa-layer-group" aria-hidden="true"></i><span>सभी योजनाएँ</span><i className="fa-solid fa-arrow-up-right-from-square home-link-arrow" aria-hidden="true"></i></a></li>
            <li><a href="/mukhyamantri-ekal-mahila-swarojgar-yojana"><i className="fa-solid fa-hand-holding-heart" aria-hidden="true"></i><span>एकल महिला योजना</span><i className="fa-solid fa-arrow-up-right-from-square home-link-arrow" aria-hidden="true"></i></a></li>
            <li><a href="/registration"><i className="fa-solid fa-file-pen" aria-hidden="true"></i><span>आवेदन / पंजीकरण</span><i className="fa-solid fa-arrow-up-right-from-square home-link-arrow" aria-hidden="true"></i></a></li>
            <li><a href="/about-uwcds"><i className="fa-solid fa-building-columns" aria-hidden="true"></i><span>UWCDS का परिचय</span><i className="fa-solid fa-arrow-up-right-from-square home-link-arrow" aria-hidden="true"></i></a></li>
          </ul>
        </section>
        <section className="home-dashboard-card" aria-labelledby="home-important-links-title">
          <div className="home-dashboard-card-heading">
            <span className="home-dashboard-icon home-dashboard-icon-green" aria-hidden="true"><i className="fa-solid fa-link"></i></span>
            <h2 id="home-important-links-title">महत्वपूर्ण लिंक <span>Important Links</span></h2>
          </div>
          <ul className="home-important-list">
            <li><a href="https://wecd.uk.gov.in/" target="_blank" rel="noopener noreferrer">विभागीय वेबसाइट <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a></li>
            <li><a href="https://www.nandagaurauk.in" target="_blank" rel="noopener noreferrer">नंदा गौरा योजना पोर्टल <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a></li>
            <li><a href="https://wecdukaward.in/?from=wecduk" target="_blank" rel="noopener noreferrer">मुख्यमंत्री बाल वीरता पुरस्कार <span className="home-link-status">आवेदन बंद</span></a></li>
            <li><a href="https://wecd.uk.gov.in/flipbook/6915" target="_blank" rel="noopener noreferrer">तीलू रौतेली पुरस्कार 2026 शासनादेश <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a></li>
          </ul>
        </section>
      </div>
      <section className="home-dashboard-card home-updates-card" data-home-updates="" aria-labelledby="home-updates-title">
        <div className="home-updates-heading">
          <div className="home-dashboard-card-heading">
            <span className="home-dashboard-icon home-dashboard-icon-gold" aria-hidden="true"><i className="fa-solid fa-bullhorn"></i></span>
            <h2 id="home-updates-title">नवीनतम अपडेट्स <span>Latest Updates</span></h2>
          </div>
          <div className="home-updates-actions"> <button className="home-updates-toggle" type="button" data-updates-toggle="" aria-pressed="false" aria-label="अपडेट्स स्क्रॉल रोकें" title="अपडेट्स स्क्रॉल रोकें"><i className="fa-solid fa-pause" aria-hidden="true"></i></button> <a className="home-view-all" href="https://wecd.uk.gov.in/" target="_blank" rel="noopener noreferrer">सभी देखें <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></a> </div>
        </div>
        <p className="home-updates-source">विभागीय वेबसाइट पर प्रकाशित सूचनाएँ · आवेदन की स्थिति संबंधित आधिकारिक पोर्टल पर जाँचें।</p>
        <div className="home-updates-viewport" aria-label="विभागीय सूचनाएँ">
          <div className="home-updates-track" data-updates-track="">
            <ol className="home-updates-list" data-update-list="">
              <li className="home-update-item">
                <time className="home-update-date" dateTime="2026-09-26"><span>26</span><small>सितम्बर 2026</small></time>
                <div className="home-update-copy">
                  <span className="home-update-tag">आवेदन बंद</span>
                  <h3>मुख्यमंत्री बाल वीरता पुरस्कार, उत्तराखण्ड</h3>
                  <p>आवेदन अवधि 27 सितम्बर से 17 अक्टूबर 2026 तक थी।</p>
                  <a href="https://wecdukaward.in/?from=wecduk" target="_blank" rel="noopener noreferrer">आधिकारिक पोर्टल देखें <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
                </div>
              </li>
              <li className="home-update-item">
                <span className="home-update-date"><span>2026–27</span><small>वित्तीय वर्ष</small></span>
                <div className="home-update-copy">
                  <span className="home-update-tag home-update-tag-current">आधिकारिक पोर्टल</span>
                  <h3>नंदा गौरा योजना के आवेदन</h3>
                  <p>वित्तीय वर्ष 2026–27 की जानकारी और आवेदन प्रक्रिया देखें।</p>
                  <a href="https://www.nandagaurauk.in" target="_blank" rel="noopener noreferrer">नंदा गौरा पोर्टल खोलें <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
                </div>
              </li>
              <li className="home-update-item">
                <time className="home-update-date" dateTime="2026-09-05"><span>05</span><small>सितम्बर 2026</small></time>
                <div className="home-update-copy">
                  <span className="home-update-tag">विभागीय दस्तावेज़</span>
                  <h3>मुख्यमंत्री महालक्ष्मी किट — लैब टेस्टिंग रिपोर्ट</h3>
                  <p>विभाग द्वारा प्रकाशित परीक्षण रिपोर्ट।</p>
                  <a href="https://cdnbbsr.s3waas.gov.in/s38a20a8621978632d76c43dfd28b67767/uploads/2026/09/202609051571179607.pdf" target="_blank" rel="noopener noreferrer">रिपोर्ट देखें <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
                </div>
              </li>
              <li className="home-update-item">
                <time className="home-update-date" dateTime="2026-07-04"><span>04</span><small>जुलाई 2026</small></time>
                <div className="home-update-copy">
                  <span className="home-update-tag">एकल महिला योजना</span>
                  <h3>मुख्यमंत्री एकल महिला स्वरोजगार योजना — आवेदन फॉर्म</h3>
                  <p>विभागीय वेबसाइट पर उपलब्ध आधिकारिक आवेदन प्रारूप।</p>
                  <a href="https://cdnbbsr.s3waas.gov.in/s38a20a8621978632d76c43dfd28b67767/uploads/2026/07/20260704491757982.pdf" target="_blank" rel="noopener noreferrer">आवेदन फॉर्म देखें <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
                </div>
              </li>
            </ol>
          </div>
        </div>
        <a className="home-updates-footer-link" href="https://wecd.uk.gov.in/" target="_blank" rel="noopener noreferrer">सभी विभागीय अपडेट्स देखें <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
      </section>
    </div>
  </section>
</main> <footer className="reference-footer" id="sampark">
  <div className="reference-container reference-footer-inner">
    <a className="reference-footer-brand" href="/"> <img src={imageUrl('p4.jpeg')} alt="" /> <span><strong>UWCDS</strong><br />Uttarakhand Women & Child Development Society</span> </a>
    <div className="reference-footer-links"><strong>महत्वपूर्ण लिंक</strong><a href="/">मुखपृष्ठ</a><a href="#yojana">हमारी योजनाएँ</a><a href="/about-uwcds">About UWCDS</a></div>
    <div className="reference-footer-links"><strong>सहायता</strong><a href="/mukhyamantri-ekal-mahila-swarojgar-yojana#patrata">पात्रता</a><a href="/mukhyamantri-ekal-mahila-swarojgar-yojana#dastavez">आवश्यक दस्तावेज</a><a href="/registration">नया पंजीकरण</a></div>
    <p className="reference-footer-motto">सशक्त नारी – समृद्ध उत्तराखंड</p>
  </div>
</footer>  
    </div>
  );
}
