import React from 'react';
import { imageUrl } from '../utils/imageUrl.js';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <a className="brand brand-footer" href="/">
          <span className="brand-mark" aria-hidden="true"><img src={imageUrl('p4.jpeg')} alt="उत्तराखंड सरकार" loading="lazy" /></span>
          <span className="brand-copy"><strong>उत्तराखंड सरकार</strong><small>एकल महिला स्वरोजगार योजना</small></span>
        </a>
        <p>मुख्यमंत्री एकल महिला स्वरोजगार योजना<br /><span>योजना जानकारी एवं आवेदन प्रारूप</span></p>
        <a className="footer-top" href="#main-content">पृष्ठ के शीर्ष पर ↑</a>
        <p className="footer-credit">Designed by <a href="https://brainrock.in/" target="_blank" rel="noopener noreferrer">Brainrock</a></p>
      </div>
    </footer>
  );
}
