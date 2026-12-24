import { Link } from 'react-router-dom';
import styles from './NotFound.module.css';

export const NotFound = () => (
  <div className={`container ${styles.wrap}`}>
    <span className={styles.code}>404</span>
    <h1>Reel Not Found</h1>
    <p>The page you requested does not exist in this cinema archive.</p>
    <Link to="/" className={styles.btn}>
      Return to Discover
    </Link>
  </div>
);
