import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './roleSelect.module.css';

const RoleSelect = () => {
  const navigate = useNavigate();
  const [showSuccess, setShowSuccess] = useState(false); // Controls the pop-up visibility

  const handleRoleSelection = (role: string) => {
    console.log("Selected Role:", role);
    setShowSuccess(true); // Show the pop-up instead of navigating immediately
  };

  return (
    <div className={styles.roleContainer}>
      <h1 className={styles.title}>What You Want To Be?</h1>
      <p className={styles.subtitle}>Let's Create Account Together</p>

      <div className={styles.buttonGroup}>
        <button className={styles.providerBtn} onClick={() => handleRoleSelection('Provider')}>
          Provider
        </button>
        <button className={styles.beneficiaryBtn} onClick={() => handleRoleSelection('Beneficiary')}>
          Beneficiary
        </button>
      </div>

      {/* --- SUCCESS POP-UP (MODAL) --- */}
      {showSuccess && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3 className={styles.modalTitle}>Signed Up Successfully!</h3>
            <button 
              className={styles.loginNowBtn} 
              onClick={() => navigate('/login')}
            >
              Login now &gt;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleSelect;