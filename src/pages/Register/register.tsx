import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EyeOff, Eye, MapPin, ChevronLeft } from 'lucide-react';
import styles from './Register.module.css';

const Register = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    location: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateAccount = () => {
    setShowSuccess(true);
  };

  return (
    <div className={styles.registerContainer}>
      {/* Back Button */}
      <button className={styles.backBtn} onClick={() => navigate(-1)}>
        <ChevronLeft size={24} />
      </button>

      <h1 className={styles.title}>Create Account</h1>
      <p className={styles.subtitle}>Let's Create Account Together</p>

      <div className={styles.inputGroup}>
        <label className={styles.label}>Your Name</label>
        <input 
          type="text" 
          name="name"
          className={styles.textInput} 
          placeholder="ex: Ali Abudulah Hasim" 
          onChange={handleInputChange}
        />
      </div>

      <div className={styles.inputGroup}>
        <label className={styles.label}>Email Address</label>
        <input 
          type="email" 
          name="email"
          className={styles.textInput} 
          placeholder="ex: aahasim@gmail.com" 
          onChange={handleInputChange}
        />
      </div>

      <div className={styles.inputGroup}>
        <label className={styles.label}>Password</label>
        <div className={styles.passwordWrapper}>
          <input 
            type={showPassword ? "text" : "password"} 
            name="password"
            className={styles.textInput} 
            placeholder="ex: 123@abc" 
            onChange={handleInputChange}
          />
          <div className={styles.iconWrapper} onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
          </div>
        </div>
      </div>

      <div className={styles.inputGroup}>
        <label className={styles.label}>Location</label>
        <div className={styles.locationWrapper}>
          <input 
            type="text" 
            name="location"
            className={styles.textInput} 
            placeholder="Kuala Lumpur" 
            onChange={handleInputChange}
          />
          <MapPin size={20} className={styles.locationIcon} /> {/* */}
        </div>
      </div>

      <button 
        className={styles.createBtn}
        onClick={handleCreateAccount}>
            Create Account
      </button>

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

export default Register;