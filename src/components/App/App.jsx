import React, { useState, useEffect } from 'react';
import Sidebar from '../Sidebar/Sidebar';
import Editor from '../Editor/Editor';
import Modal from '../Modal/Modal';
import styles from './App.module.css';

function App() {
  const [fileTree, setFileTree] = useState([]);
  const [currentFile, setCurrentFile] = useState(null);
  const [content, setContent] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [parentFolder, setParentFolder] = useState(null);

  useEffect(() => {
    loadFileTree();
  }, []);

  const loadFileTree = async () => {
    const tree = await window.electron.getFileTree();
    setFileTree(tree);
  };

  const handleFileSelect = async (filePath) => {
    const result = await window.electron.readFile(filePath);
    if (result.success) {
      setCurrentFile(filePath);
      setContent(result.content);
    }
  };

  const handleSave = async () => {
    if (currentFile) {
      const result = await window.electron.writeFile(currentFile, content);
      if (result.success) {
        console.log('File saved');
      }
    }
  };

  const handleCreateFile = (parentPath) => {
    setParentFolder(parentPath);
    setModalType('file');
    setModalOpen(true);
  };

  const handleCreateFolder = (parentPath) => {
    setParentFolder(parentPath);
    setModalType('folder');
    setModalOpen(true);
  };

  const handleDelete = async (itemPath, itemType) => {
    if (window.confirm(`Are you sure you want to delete this ${itemType}?`)) {
      const result = await window.electron.deleteItem(itemPath, itemType);
      if (result.success) {
        if (currentFile === itemPath) {
          setCurrentFile(null);
          setContent('');
        }
        loadFileTree();
      }
    }
  };

  const handleModalSubmit = async (name) => {
    if (modalType === 'file') {
      const fileName = name.endsWith('.md') ? name : `${name}.md`;
      const filePath = parentFolder ? `${parentFolder}/${fileName}` : fileName;
      const result = await window.electron.createFile(filePath);
      if (result.success) {
        loadFileTree();
      }
    } else if (modalType === 'folder') {
      const folderPath = parentFolder ? `${parentFolder}/${name}` : name;
      const result = await window.electron.createFolder(folderPath);
      if (result.success) {
        loadFileTree();
      }
    }
    setModalOpen(false);
  };

  return (
    <div className={styles.appContainer}>
      <button
        className={styles.toggleBtn}
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        ☰
      </button>

      {sidebarOpen && (
        <Sidebar
          fileTree={fileTree}
          onFileSelect={handleFileSelect}
          onCreateFile={handleCreateFile}
          onCreateFolder={handleCreateFolder}
          onDelete={handleDelete}
          currentFile={currentFile}
        />
      )}

      <Editor
        currentFile={currentFile}
        content={content}
        setContent={setContent}
        onSave={handleSave}
      />

      <Modal
        isOpen={modalOpen}
        title={modalType === 'file' ? 'New File' : 'New Folder'}
        placeholder={modalType === 'file' ? 'note.md' : 'folder name'}
        onSubmit={handleModalSubmit}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

export default App;
