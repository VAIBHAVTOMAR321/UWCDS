import React from 'react';
import { resolveApplicationFileUrl } from '../utils/applicationDisplay.js';

const getAttachmentPath = (...values) => values.find(
  (value) => typeof value === 'string' && value.trim(),
)?.trim() || '';

export default function ReviewAttachmentButtons({ registration }) {
  const attachments = [
    {
      label: 'DPO दस्तावेज़ देखें',
      path: getAttachmentPath(
        registration?.district_doc,
        registration?.application_step_4?.district_doc,
      ),
    },
    {
      label: 'सोसाइटी दस्तावेज़ देखें',
      path: getAttachmentPath(
        registration?.scociety_doc,
        registration?.society_doc,
        registration?.application_step_4?.scociety_doc,
        registration?.application_step_4?.society_doc,
      ),
    },
  ]
    .map((attachment) => ({
      ...attachment,
      url: resolveApplicationFileUrl(attachment.path),
    }))
    .filter((attachment) => attachment.url);

  if (attachments.length === 0) return null;

  return (
    <div className="d-flex flex-wrap gap-1 mt-1">
      {attachments.map(({ label, url }) => (
        <a
          key={label}
          className="btn btn-sm btn-outline-info"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {label}
        </a>
      ))}
    </div>
  );
}
