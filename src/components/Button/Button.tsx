//Button component
import styles from './Button.module.css';

interface ButtonProps {
  text: string;
  onClick?: () => void;
  type?: "button" | "submit";
}

export const Button = ({ text, onClick, type = "button" }: ButtonProps) => {
  return (
    <button type={type} className={styles.orangeButton} onClick={onClick}>
      {text}
    </button>
  );
};
