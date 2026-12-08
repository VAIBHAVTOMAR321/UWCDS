import React from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { imageUrl } from '../utils/imageUrl.js';

/** Converted from the supplied mukhyamantri-mahila-satat-ajivika-yojana.html; original wording and structure retained. */
export default function SustainableLivelihoodPage() {
  return (
    <div className="scheme-detail-page">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <nav className="scheme-detail-breadcrumb" aria-label="Breadcrumb"><a href="/">मुखपृष्ठ</a><span aria-hidden="true">/</span><span>मुख्यमंत्री महिला सतत आजीविका योजना</span></nav>
  <section className="scheme-detail-hero">
    <div className="scheme-detail-hero-inner">
      <p className="scheme-detail-kicker">UWCDS · प्रशिक्षण और स्वावलंबन</p>
      <h1>मुख्यमंत्री महिला सतत आजीविका योजना</h1>
      <p>निराश्रित, विधवा और निर्बल वर्ग की महिलाओं तथा किशोरियों को कौशल प्रशिक्षण और आजीविका के अवसरों से जोड़ने की पहल।</p>
    </div>
  </section>
  <div className="scheme-detail-main">
    <div className="scheme-detail-sidebar">
      <aside className="scheme-detail-aside">
        <h2>मुख्य प्रावधान</h2>
        <ul>
          <li><i className="fa-solid fa-graduation-cap" aria-hidden="true"></i><span>प्रशिक्षण अवधि में ₹1,000 छात्रवृत्ति का प्रावधान</span></li>
          <li><i className="fa-solid fa-toolbox" aria-hidden="true"></i><span>सफल प्रशिक्षण के बाद परिसम्पत्ति हेतु ₹50,000 तक अनुदान</span></li>
          <li><i className="fa-solid fa-users" aria-hidden="true"></i><span>योजना के अंतर्गत कुल 5,859 लाभार्थी</span></li>
        </ul>
      </aside>
      <figure className="scheme-detail-image">
        <img src={imageUrl('p9.jpeg')} alt="मुख्यमंत्री महिला सतत आजीविका योजना" />
        <figcaption>मुख्यमंत्री महिला सतत आजीविका योजना</figcaption>
      </figure>
    </div>
    <div className="scheme-detail-content">
      <section className="scheme-detail-card">
        <h2>योजना का उद्देश्य</h2>
        <p>निराश्रित, विधवा और निर्बल वर्ग की महिलाओं को सामाजिक एवं आर्थिक सशक्तिकरण देना, आर्थिक सुरक्षा का आधार प्रदान करना और स्वरोजगार के अवसरों के माध्यम से स्वावलंबन की ओर अग्रसर करना।</p>
        <h3>प्रशिक्षण क्षेत्र</h3>
        <p>प्रमुख प्रशिक्षण क्षेत्रों में सिलाई, ब्यूटी पार्लर, ई-रिक्शा, खाद्य प्रसंस्करण, डेयरी प्रबंधन, मधुमक्खी पालन, जड़ी-बूटी, हस्तकला, कताई-बुनाई, मशरूम उत्पादन, उद्यमिता और एलईडी प्रशिक्षण शामिल हैं।</p>
      </section>
      <section className="scheme-detail-card">
        <h2>प्रशिक्षण का संक्षिप्त विवरण</h2>
        <ul>
          <li><strong>2016-17:</strong> देहरादून और हरिद्वार में सिलाई/ब्यूटी पार्लर प्रशिक्षण; ई-रिक्शा परिसम्पत्ति वितरण।</li>
          <li><strong>2018-19:</strong> खाद्य प्रसंस्करण प्रशिक्षण और विभिन्न जनपदों में ई-रिक्शा वितरण।</li>
          <li><strong>2021-22:</strong> नौ संस्थाओं के माध्यम से विभिन्न प्रशिक्षणों में 2,725 लाभार्थी।</li>
          <li><strong>2022-24:</strong> आठ संस्थाओं के माध्यम से 1,500 लाभार्थी।</li>
          <li><strong>2024-26:</strong> सात संस्थाओं के माध्यम से 1,200 लाभार्थी।</li>
        </ul>
        <div className="scheme-detail-stats">
          <div className="scheme-detail-stat"><strong>5,859</strong><span>कुल लाभार्थी</span></div>
          <div className="scheme-detail-stat"><strong>₹1,000</strong><span>प्रशिक्षण अवधि हेतु छात्रवृत्ति का प्रावधान</span></div>
          <div className="scheme-detail-stat"><strong>₹50,000</strong><span>सफल प्रशिक्षण के बाद परिसम्पत्ति अनुदान की अधिकतम राशि</span></div>
        </div>
      </section>
      <section className="scheme-detail-card scheme-source-note">
        <h2>पात्रता और आवेदन की जानकारी</h2>
        <p>प्रशिक्षण, छात्रवृत्ति और अनुदान की उपलब्धता समय-समय पर बदल सकती है। नवीनतम पात्रता, आवेदन और प्रशिक्षण कार्यक्रम की जानकारी के लिए विभागीय निर्देश देखें।</p>
        <a className="scheme-detail-action" href="https://wecd.uk.gov.in/schemes-programmes/" target="_blank" rel="noopener noreferrer">विभागीय योजनाएँ देखें <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>
      </section>
    </div>
  </div>
</main> <footer className="reference-footer">
  <div className="reference-container reference-footer-inner">
    <a className="reference-footer-brand" href="/"><img src={imageUrl('p4.jpeg')} alt="" /><span><strong>UWCDS</strong><br />Uttarakhand Women & Child Development Society</span></a>
    <div className="reference-footer-links"><strong>महत्वपूर्ण लिंक</strong><a href="/">मुखपृष्ठ</a><a href="/#yojana">एकल महिला योजना</a></div>
    <div className="reference-footer-links"><strong>अन्य योजनाएँ</strong><a href="/meri-saheli-sanitary-napkin-yojana">मेरी सहेली योजना</a><a href="/anganwadi-kalyan-kosh">आंगनवाड़ी कल्याण कोष</a></div>
    <p className="reference-footer-motto">सशक्त नारी – समृद्ध उत्तराखंड</p>
  </div>
</footer> 
    </div>
  );
}
