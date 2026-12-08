import React from 'react';

const QuickReplies = ({ replies = [], onSelect, disabled = false }) => {
  if (!replies.length) return null;

  return (
    <div className="quick-replies">
      {replies.map((label, idx) => (
        <button
          key={idx}
          type="button"
          className="quick-reply-btn"
          disabled={disabled}
          onClick={() => onSelect(label)}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

export default QuickReplies;
