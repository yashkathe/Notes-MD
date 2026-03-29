import React from 'react';
import styles from './ContextMenu.module.css';

function ContextMenu({ x, y, onCreateFile, onCreateFolder, onDelete, isFolder, onClose }) {
  React.useEffect(() => {
    const handleClickOutside = () => onClose();
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [onClose]);

  return (
    <div className={styles.contextMenu} style={{ top: `${y}px`, left: `${x}px` }}>
      {isFolder ? (
        <>
          <button onClick={onCreateFile}>+ Create File</button>
          <button onClick={onCreateFolder}>+ Create Folder</button>
          <hr className={styles.separator} />
          <button onClick={onDelete} className={styles.deleteBtn}>
            🗑️ Delete
          </button>
        </>
      ) : (
        <button onClick={onDelete} className={styles.deleteBtn}>
          🗑️ Delete
        </button>
      )}
    </div>
  );
}

export default ContextMenu;

