import React, { useState } from 'react';
import ContextMenu from '../ContextMenu/ContextMenu';
import styles from './Sidebar.module.css';

function Sidebar({ fileTree, onFileSelect, onCreateFile, onCreateFolder, onDelete, currentFile }) {
  const [expandedFolders, setExpandedFolders] = useState(new Set());
  const [contextMenu, setContextMenu] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const toggleFolder = (folderPath) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderPath)) {
      newExpanded.delete(folderPath);
    } else {
      newExpanded.add(folderPath);
    }
    setExpandedFolders(newExpanded);
  };

  const handleFolderContextMenu = (e, folderPath, itemType) => {
    e.preventDefault();
    setSelectedItem({ path: folderPath, type: itemType });
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const handleContextCreateFile = () => {
    onCreateFile(selectedItem.path);
    setContextMenu(null);
  };

  const handleContextCreateFolder = () => {
    onCreateFolder(selectedItem.path);
    setContextMenu(null);
  };

  const handleContextDelete = () => {
    onDelete(selectedItem.path, selectedItem.type);
    setContextMenu(null);
  };

  const renderTree = (items, depth = 0) => {
    return items.map((item) => (
      <div key={item.path}>
        {item.type === 'folder' ? (
          <div>
            <div
              className={styles.folderItem}
              style={{ paddingLeft: `${depth * 20}px` }}
              onClick={() => toggleFolder(item.path)}
              onContextMenu={(e) => handleFolderContextMenu(e, item.path, 'folder')}
            >
              <span className={styles.expandIcon}>
                {expandedFolders.has(item.path) ? '▼' : '▶'}
              </span>
              <span>{item.name}</span>
            </div>
            {expandedFolders.has(item.path) && item.children && (
              <div>{renderTree(item.children, depth + 1)}</div>
            )}
          </div>
        ) : (
          <div
            className={`${styles.fileItem} ${
              currentFile === item.path ? styles.active : ''
            }`}
            style={{ paddingLeft: `${(depth + 1) * 20}px` }}
            onClick={() => onFileSelect(item.path)}
            onContextMenu={(e) => handleFolderContextMenu(e, item.path, 'file')}
          >
            📄 {item.name}
          </div>
        )}
      </div>
    ));
  };

  return (
    <div className={styles.sidebar}>
      <div className={styles.header}>
        <h2>Notes-MD</h2>
      </div>

      <div className={styles.actions}>
        <button onClick={() => onCreateFile(null)} title="New File">
          + File
        </button>
        <button onClick={() => onCreateFolder(null)} title="New Folder">
          + Folder
        </button>
      </div>

      <div className={styles.fileTree}>{renderTree(fileTree)}</div>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onCreateFile={handleContextCreateFile}
          onCreateFolder={handleContextCreateFolder}
          onDelete={handleContextDelete}
          isFolder={selectedItem?.type === 'folder'}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}

export default Sidebar;
