import React from 'react';
import SiteHeader from '../components/SiteHeader.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import ContactAccessibilityBar from '../components/ContactAccessibilityBar.jsx';
import { imageUrl } from '../utils/imageUrl.js';

/** Converted from the supplied uttarakhand-mahila-samekit-vikas-yojana.html; original wording and structure retained. */
export default function IntegratedDevelopmentPage() {
  return (
    <div className="scheme-detail-page">
       <ContactAccessibilityBar /> <SiteHeader /> <main id="main-content">
  <nav className="scheme-detail-breadcrumb" aria-label="Breadcrumb"><a href="/">मुखपृष्ठ</a><span aria-hidden="true">/</span><span>उत्तराखण्ड महिला समेकित विकास योजना</span></nav>
  <section className="scheme-detail-hero">
    <div className="scheme-detail-hero-inner">
      <p className="scheme-detail-kicker">UWCDS · महिला सशक्तिकरण</p>
      <h1>उत्तराखण्ड महिला समेकित विकास योजना</h1>
      <p>महिलाओं की विशिष्ट आवश्यकताओं को केंद्र में रखकर परियोजनाओं, समूहों और सामुदायिक भागीदारी के माध्यम से समावेशी विकास को प्रोत्साहित करना।</p>
    </div>
  </section>
  <div className="scheme-detail-main">
    <div className="scheme-detail-sidebar">
      <aside className="scheme-detail-aside">
        <h2>एक नज़र में</h2>
        <ul>
          <li><i className="fa-solid fa-bullseye" aria-hidden="true"></i><span>महिलाओं की सामाजिक, आर्थिक और राजनीतिक भागीदारी</span></li>
          <li><i className="fa-solid fa-people-group" aria-hidden="true"></i><span>महिला स्वयं सहायता समूहों और संस्थाओं के साथ परियोजनाएँ</span></li>
          <li><i className="fa-solid fa-chart-line" aria-hidden="true"></i><span>लाभकारी स्वरोजगार और समन्वय को बढ़ावा</span></li>
        </ul>
      </aside>
      <figure className="scheme-detail-image">
        <img src={imageUrl('p5.jpeg')} alt="उत्तराखण्ड महिला समेकित विकास योजना" />
        <figcaption>उत्तराखण्ड महिला समेकित विकास योजना</figcaption>
      </figure>
    </div>
    <div className="scheme-detail-content">
      <section className="scheme-detail-card">
        <h2>योजना की दृष्टि</h2>
        <p>सशक्त महिलाओं का निर्माण, जो निर्णय प्रक्रिया में प्रतिभाग कर सामाजिक, आर्थिक एवं राजनीतिक प्रगति में प्रभावी योगदान सुनिश्चित करें।</p>
        <h3>मुख्य उद्देश्य</h3>
        <p>महिला विकासपरक परियोजनाओं को वित्तीय स्वीकृति देना, ताकि महिलाओं की विशिष्ट आवश्यकताओं की पूर्ति हो और महिला सशक्तिकरण के विभिन्न आयामों को संबोधित किया जा सके।</p>
      </section>
      <section className="scheme-detail-card">
        <h2>कार्य के प्रमुख क्षेत्र</h2>
        <ul>
          <li>महिलाओं के कार्यभार में कमी लाने वाली गतिविधियाँ।</li>
          <li>दृष्टिकोण परिवर्तन और लैंगिक संवेदनशीलता को बढ़ावा।</li>
          <li>पंचायती राज संस्थाओं की निर्णय प्रक्रिया में महिलाओं की सक्रिय भागीदारी।</li>
          <li>लाभकारी स्वरोजगार और विभागीय/सामुदायिक समन्वय।</li>
        </ul>
      </section>
      <section className="scheme-detail-card">
        <h2>योजना के प्रमुख आँकड़े</h2>
        <div className="scheme-detail-stats">
          <div className="scheme-detail-stat"><strong>105</strong><span>कुल स्वीकृत परियोजनाएँ</span></div>
          <div className="scheme-detail-stat"><strong>2,500</strong><span>कुल महिला स्वयं सहायता समूह</span></div>
          <div className="scheme-detail-stat"><strong>62,790</strong><span>कुल महिला लाभार्थी</span></div>
          <div className="scheme-detail-stat"><strong>43</strong><span>वर्तमान में संचालित परियोजनाएँ</span></div>
          <div className="scheme-detail-stat"><strong>757</strong><span>वर्तमान में संचालित समूह</span></div>
          <div className="scheme-detail-stat"><strong>11,357</strong><span>वर्तमान लाभार्थी</span></div>
          <div className="scheme-detail-stat"><strong>13</strong><span>वित्तीय वर्ष 2024-25 एवं 2025-26 हेतु स्वीकृत परियोजनाएँ</span></div>
          <div className="scheme-detail-stat"><strong>1,220</strong><span>उक्त परियोजनाओं में सम्मिलित लाभार्थी</span></div>
        </div>
      </section>
      <section className="scheme-detail-card scheme-source-note">
        <h2>नवीनतम जानकारी</h2>
        <p>यहाँ दिए गए आँकड़े योजना से संबंधित उपलब्ध विभागीय विवरण के अनुसार हैं। परियोजनाओं, लाभार्थियों और वर्तमान आवेदन स्थिति के लिए नवीनतम विभागीय आदेश देखें।</p>
      </section>
    </div>
  </div>
</main> <footer className="reference-footer">
  <div className="reference-container reference-footer-inner">
    <a className="reference-footer-brand" href="/"><img src={imageUrl('p4.jpeg')} alt="" /><span><strong>UWCDS</strong><br />Uttarakhand Women & Child Development Society</span></a>
    <div className="reference-footer-links"><strong>महत्वपूर्ण लिंक</strong><a href="/">मुखपृष्ठ</a><a href="/#yojana">एकल महिला योजना</a></div>
    <div className="reference-footer-links"><strong>अन्य योजनाएँ</strong><a href="/mukhyamantri-mahila-satat-ajivika-yojana">सतत आजीविका योजना</a><a href="/bal-kalyan-nidhi">बाल कल्याण निधि</a></div>
    <p className="reference-footer-motto">सशक्त नारी – समृद्ध उत्तराखंड</p>
  </div>
</footer> 
    </div>
  );
}
