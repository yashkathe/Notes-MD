import React from 'react';
import styles from './Editor.module.css';

function Editor({ currentFile, content, setContent, onSave }) {
  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      onSave();
    }
  };

  return (
    <div className={styles.editor}>
      <div className={styles.header}>
        <h3 className={styles.fileName}>
          {currentFile ? currentFile : 'No file selected'}
        </h3>
        <button className={styles.saveBtn} onClick={onSave} disabled={!currentFile}>
          Save
        </button>
      </div>

      <textarea
        className={styles.textarea}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Select a file to edit or create a new one..."
        disabled={!currentFile}
      />
    </div>
  );
}

export default Editor;
