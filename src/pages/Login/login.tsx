import styles from './Login.module.css';
import { EyeOff, Eye } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  //Alert when no email and password 
    const handleLogin = () => {
        if(email.trim() === '' || password.trim() === ''){
            alert("Please fill in all information before logging in.");
        }else{
            console.log("Logging in with:", email, password);
        }
    };

    return (
        <div className={styles.loginContainer}>
            <h2 className={styles.welcomeText}>Welcome Back You've Been Missed!</h2>
            
            {/* We will build the actual inputs in the next step */}
            <div className={styles.userInput}>
                <label className={styles.label}>Email Address</label>
                <input 
                    type="email" 
                    className={styles.textInput} 
                    placeholder='example@hotmail.com' 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    />
            </div>

            <div className={styles.userInput}>
                    <label className={styles.label}>Password</label>
                    <div className={styles.passwordWrapper}>
                        <input 
                            type={showPassword ? "text" : "password"} 
                            className={styles.textInput} 
                            placeholder="ex: 123@abc" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            />
                        {/* Once click the icon show the input */}
                        <div onClick={togglePasswordVisibility} className={styles.eyeIconWrapper}>
                            {showPassword ? (
                            <Eye size={20} className={styles.eyeIcon} />
                            ) : (
                            <EyeOff size={20} className={styles.eyeIcon} />
                            )}
                        </div>
                </div>
                <p className={styles.recoveryText}>Recovery Password</p>
            </div>
            
            <button 
                className={styles.loginBtn} 
                onClick={handleLogin}>
                Login
            </button>
            
            <button 
                className={styles.signBtn}
                onClick={()=> navigate('/register')}>
                    Register Account
            </button>

            <p className={styles.footerText}>
                Don't Have An Account? <span className={styles.signUpLink}>Sign Up For Free</span>
            </p>

        </div>
    );
};

export default Login;