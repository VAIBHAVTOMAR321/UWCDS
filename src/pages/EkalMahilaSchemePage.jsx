import React from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { imageUrl } from '../utils/imageUrl.js';

/** Converted from the supplied mukhyamantri-ekal-mahila-swarojgar-yojana.html; original wording and structure retained. */
export default function EkalMahilaSchemePage() {
  return (
    <div className="scheme-detail-page">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <nav className="scheme-detail-breadcrumb" aria-label="Breadcrumb"><a href="/">मुखपृष्ठ</a><span aria-hidden="true">/</span><span>मुख्यमंत्री एकल महिला स्वरोजगार योजना</span></nav>
  <section className="scheme-detail-hero">
    <div className="scheme-detail-hero-inner">
      <p className="scheme-detail-kicker">UWCDS · महिला स्वरोजगार</p>
      <h1>मुख्यमंत्री एकल महिला स्वरोजगार योजना</h1>
      <p>एकल एवं निराश्रित महिलाओं को स्वरोजगार के अवसरों के माध्यम से आर्थिक रूप से स्वावलंबी बनाने की पहल।</p>
    </div>
  </section>
  <div className="scheme-detail-main">
    <div className="scheme-detail-sidebar">
      <aside className="scheme-detail-aside">
        <h2>योजना की मुख्य बातें</h2>
        <ul>
          <li><i className="fa-solid fa-indian-rupee-sign" aria-hidden="true"></i><span>अधिकतम ₹1.5 लाख तक सहायता का अनुरोध</span></li>
          <li><i className="fa-solid fa-percent" aria-hidden="true"></i><span>परियोजना लागत में लाभार्थी का 25% अंशदान</span></li>
          <li><i className="fa-solid fa-briefcase" aria-hidden="true"></i><span>स्वरोजगार हेतु चुने गए व्यवसाय की परियोजना</span></li>
        </ul>
      </aside>
      <figure className="scheme-detail-image">
        <img src={imageUrl('p7.jpeg')} alt="मुख्यमंत्री एकल महिला स्वरोजगार योजना के कार्यक्रम में महिलाएँ" />
        <figcaption>मुख्यमंत्री एकल महिला स्वरोजगार योजना</figcaption>
      </figure>
    </div>
    <div className="scheme-detail-content">
      <section className="scheme-detail-card">
        <h2>योजना का उद्देश्य</h2>
        <p>इस योजना के माध्यम से पात्र महिलाओं को अपना व्यवसाय शुरू करने के लिए वित्तीय सहायता का अनुरोध करने का अवसर मिलता है। चयनित व्यवसाय और परियोजना विवरण के आधार पर स्वरोजगार को बढ़ावा देना तथा महिलाओं की आर्थिक आत्मनिर्भरता में सहयोग करना इसका प्रमुख उद्देश्य है।</p>
      </section>
      <section className="scheme-detail-card">
        <h2>वित्तीय सहायता और लाभार्थी अंशदान</h2>
        <div className="scheme-detail-stats">
          <div className="scheme-detail-stat"><strong>₹1.5 लाख</strong><span>चयनित व्यवसाय के लिए अधिकतम सहायता राशि का अनुरोध</span></div>
          <div className="scheme-detail-stat"><strong>25%</strong><span>परियोजना लागत में लाभार्थी का योगदान; ऋण या निजी स्रोत से</span></div>
        </div>
        <p>दर्शाई गई राशि अधिकतम सीमा है, सुनिश्चित स्वीकृति नहीं। सहायता की पात्रता और अंतिम स्वीकृत राशि लागू योजना नियमों एवं परियोजना के मूल्यांकन पर निर्भर करती है।</p>
      </section>
      <section className="scheme-detail-card" id="patrata">
        <h2>पात्रता के वर्ग</h2>
        <ul>
          <li>एकल या निराश्रित महिलाएँ।</li>
          <li>विधवा, परित्यक्ता या तलाकशुदा महिलाएँ।</li>
          <li>किन्नर महिलाएँ तथा अपराध या एसिड हमले से प्रभावित महिलाएँ।</li>
          <li>अवयस्क बच्चों या अविवाहित पुत्री के पालन-पोषण की जिम्मेदारी उठाने वाली आर्थिक रूप से कमजोर महिलाएँ।</li>
        </ul>
        <p>आवेदन से पहले अपनी श्रेणी के लिए लागू प्रमाण-पत्र और नवीनतम पात्रता शर्तों की पुष्टि करें।</p>
      </section>
      <section className="scheme-detail-card" id="vyavasay">
        <h2>अपने हुनर से चुनें व्यवसाय</h2>
        <p>परियोजना प्रस्ताव तैयार करने के लिए उपलब्ध स्वरोजगार क्षेत्रों के उदाहरण:</p>
        <ul className="scheme-detail-option-grid">
          <li>कृषि / बागवानी</li>
          <li>पशुपालन</li>
          <li>मुर्गी पालन</li>
          <li>भेड़ / बकरी पालन</li>
          <li>मत्स्य पालन</li>
          <li>फल एवं खाद्य प्रसंस्करण</li>
          <li>ब्यूटी पार्लर</li>
          <li>बुटीक / टेलरिंग</li>
          <li>जनरल स्टोर</li>
          <li>सिलाई / कढ़ाई</li>
          <li>ढाबा / सर्विस सेंटर</li>
          <li>कंप्यूटर / डेटा एंट्री</li>
        </ul>
      </section>
      <section className="scheme-detail-card" id="dastavez">
        <h2>आवेदन से पहले आवश्यक दस्तावेज</h2>
        <p>अपनी लागू श्रेणी और परियोजना के अनुसार संबंधित प्रमाण-पत्र तैयार रखें। नीचे दी गई सूची सामान्य तैयारी के लिए है; अंतिम आवश्यकताएँ विभागीय निर्देशों से तय होंगी।</p>
        <ul className="scheme-detail-checklist">
          <li>आधार और मोबाइल नंबर</li>
          <li>स्थायी निवास प्रमाण-पत्र</li>
          <li>जन्मतिथि प्रमाण</li>
          <li>श्रेणी प्रमाण-पत्र</li>
          <li>पारिवारिक आय प्रमाण</li>
          <li>पेंशन प्रमाण-पत्र (यदि लागू)</li>
          <li>व्यवसाय / परियोजना का विवरण</li>
          <li>प्रशिक्षण या अनुभव का विवरण (यदि उपलब्ध)</li>
          <li>नोटरीकृत घोषणा-पत्र और दोहरा लाभ न लेने का स्व-घोषणा प्रमाण-पत्र</li>
        </ul>
      </section>
      <section className="scheme-detail-card" id="prakriya">
        <h2>आपकी योजना, सरल कदम</h2>
        <ol className="scheme-detail-steps">
          <li><strong>व्यवसाय योजना तैयार करें</strong><span>चुने गए व्यवसाय और अनुमानित परियोजना लागत का विवरण बनाएं।</span></li>
          <li><strong>अंशदान और दस्तावेज़ जुटाएँ</strong><span>परियोजना लागत में 25% लाभार्थी अंशदान तथा लागू प्रमाण-पत्र तैयार रखें।</span></li>
          <li><strong>विभागीय प्रक्रिया से आवेदन करें</strong><span>आवेदन जमा करने का वर्तमान माध्यम और पात्रता विभागीय निर्देशों से सत्यापित करें।</span></li>
        </ol>
        <a className="scheme-detail-action" href="/registration">पंजीकरण प्रारूप खोलें <i className="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
        <a className="scheme-detail-action" href="/login">आवेदक लॉगिन <i className="fa-solid fa-right-to-bracket" aria-hidden="true"></i></a>
      </section>
      <section className="scheme-detail-card scheme-source-note">
        <h2>आवेदन से पहले ध्यान दें</h2>
        <p>पोर्टल का पंजीकरण प्रारूप अभी ऑनलाइन जमा नहीं होता। आवेदन की वर्तमान स्थिति, पात्रता, दस्तावेज और सहायता की शर्तों की जानकारी विभागीय निर्देशों से प्राप्त करें।</p>
        <a className="scheme-detail-action" href="https://wecd.uk.gov.in/schemes-programmes/" target="_blank" rel="noopener noreferrer">विभागीय योजनाएँ देखें <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
      </section>
    </div>
  </div>
</main> <footer className="reference-footer">
  <div className="reference-container reference-footer-inner">
    <a className="reference-footer-brand" href="/"><img src={imageUrl('p4.jpeg')} alt="" /><span><strong>UWCDS</strong><br />Uttarakhand Women & Child Development Society</span></a>
    <div className="reference-footer-links"><strong>महत्वपूर्ण लिंक</strong><a href="/">मुखपृष्ठ</a><a href="/#yojana">एकल महिला योजना</a></div>
    <div className="reference-footer-links"><strong>अन्य योजनाएँ</strong><a href="/uttarakhand-mahila-samekit-vikas-yojana">समेकित विकास योजना</a><a href="/mukhyamantri-mahila-satat-ajivika-yojana">सतत आजीविका योजना</a></div>
    <p className="reference-footer-motto">सशक्त नारी – समृद्ध उत्तराखंड</p>
  </div>
</footer> 
    </div>
  );
}
