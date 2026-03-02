import styles from "./CreateRequest.module.css";

const CreateRequestPage = () => {
  return (
    <div className={styles.createRequestWrapper}>
      {/* Header Section */}
      <div className={styles.header}>
        <h2 className={styles.headerTitle}>Create Request</h2>
      </div>

      {/* Main Content */}
      <div className={styles.content}>
        <h1 className={styles.mainTitle}>What do you need?</h1>
        
        <div className={styles.inputContainer}>
          <textarea 
            className={styles.textArea} 
            placeholder='e.g. "Bread, blankets"'
          />
        </div>

        <div className={styles.buttonGroup}>
          <button className={styles.primaryBtn}>Process with AI</button>
          <button className={styles.secondaryBtn}>Manual Form</button>
        </div>

        <p className={styles.footerNote}>AI can make mistakes, so double-check it.</p>
      </div>
    </div>
  );
};

export default CreateRequestPage;